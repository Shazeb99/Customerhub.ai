from rest_framework import generics, status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db import transaction

from .models import Cart, CartItem, Order, OrderItem
from .serializers import (
    CartSerializer, CartItemSerializer, OrderSerializer,
    OrderCreateSerializer, OrderStatusUpdateSerializer
)
from apps.accounts.permissions import IsAdmin, IsVendor, IsVendorOrAdmin
from apps.products.models import Product


# ── Cart ────────────────────────────────────────────────

class CartView(APIView):
    """Get current user's cart."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        cart, _ = Cart.objects.get_or_create(user=request.user)
        serializer = CartSerializer(cart)
        return Response(serializer.data)


class CartAddItemView(APIView):
    """Add item to cart."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        cart, _ = Cart.objects.get_or_create(user=request.user)
        product_id = request.data.get('product_id')
        quantity = int(request.data.get('quantity', 1))
        size = request.data.get('size')

        try:
            product = Product.objects.get(
                pk=product_id, status=Product.Status.APPROVED, is_active=True
            )
        except Product.DoesNotExist:
            return Response({'error': 'Product not found.'}, status=status.HTTP_404_NOT_FOUND)

        if quantity > product.stock:
            return Response(
                {'error': f'Only {product.stock} items available.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        cart_item, created = CartItem.objects.get_or_create(
            cart=cart, product=product, size=size,
            defaults={'quantity': quantity}
        )
        if not created:
            cart_item.quantity += quantity
            if cart_item.quantity > product.stock:
                return Response(
                    {'error': f'Only {product.stock} items available.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            cart_item.save()

        return Response(CartSerializer(cart).data, status=status.HTTP_200_OK)


class CartUpdateItemView(APIView):
    """Update cart item quantity."""
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, pk):
        try:
            item = CartItem.objects.get(pk=pk, cart__user=request.user)
        except CartItem.DoesNotExist:
            return Response({'error': 'Cart item not found.'}, status=status.HTTP_404_NOT_FOUND)

        quantity = int(request.data.get('quantity', 1))
        if quantity <= 0:
            item.delete()
        elif quantity > item.product.stock:
            return Response(
                {'error': f'Only {item.product.stock} items available.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        else:
            item.quantity = quantity
            item.save()

        cart = Cart.objects.get(user=request.user)
        return Response(CartSerializer(cart).data)


class CartRemoveItemView(APIView):
    """Remove item from cart."""
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request, pk):
        try:
            item = CartItem.objects.get(pk=pk, cart__user=request.user)
        except CartItem.DoesNotExist:
            return Response({'error': 'Cart item not found.'}, status=status.HTTP_404_NOT_FOUND)

        item.delete()
        cart = Cart.objects.get(user=request.user)
        return Response(CartSerializer(cart).data)


class CartClearView(APIView):
    """Clear entire cart."""
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request):
        cart, _ = Cart.objects.get_or_create(user=request.user)
        cart.items.all().delete()
        return Response({'message': 'Cart cleared.'})


# ── Orders ──────────────────────────────────────────────

class OrderCreateView(APIView):
    """Place an order from the cart."""
    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        serializer = OrderCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        try:
            cart = Cart.objects.prefetch_related('items__product').get(user=request.user)
        except Cart.DoesNotExist:
            return Response({'error': 'Cart is empty.'}, status=status.HTTP_400_BAD_REQUEST)

        if not cart.items.exists():
            return Response({'error': 'Cart is empty.'}, status=status.HTTP_400_BAD_REQUEST)

        # Validate stock
        for item in cart.items.all():
            if item.quantity > item.product.stock:
                return Response(
                    {'error': f'"{item.product.name}" only has {item.product.stock} in stock.'},
                    status=status.HTTP_400_BAD_REQUEST
                )

        # Create order
        subtotal = cart.total
        shipping_cost = 0  # Free shipping simulation
        order = Order.objects.create(
            customer=request.user,
            shipping_address=data['shipping_address'],
            city=data['city'],
            state=data['state'],
            zipcode=data['zipcode'],
            payment_method=data['payment_method'],
            notes=data.get('notes', ''),
            subtotal=subtotal,
            shipping_cost=shipping_cost,
            total=subtotal + shipping_cost,
            status=Order.Status.PENDING,
        )

        # Create order items and reduce stock
        for item in cart.items.all():
            OrderItem.objects.create(
                order=order,
                product=item.product,
                vendor=item.product.vendor,
                product_name=item.product.name,
                product_price=item.product.price,
                quantity=item.quantity,
                size=item.size,
                subtotal=item.subtotal,
            )
            item.product.stock -= item.quantity
            item.product.save()

        # If COD, mark as confirmed
        if order.payment_method == Order.PaymentMethod.COD:
            order.status = Order.Status.CONFIRMED
            order.save()

        # Clear cart
        cart.items.all().delete()

        # Grant Hub Rewards Points (₹100 = 10 Points)
        try:
            from apps.rewards.models import RewardAccount, RewardActivity
            points_to_grant = int(subtotal // 10) # Using floor division of (subtotal / 100) * 10
            if points_to_grant > 0:
                reward_account, _ = RewardAccount.objects.get_or_create(user=request.user)
                reward_account.points += points_to_grant
                reward_account.lifetime_points += points_to_grant
                reward_account.save()
                
                RewardActivity.objects.create(
                    user=request.user,
                    activity_type=RewardActivity.ActivityType.PURCHASE,
                    points=points_to_grant,
                    description=f"Points earned from Order #{order.id}"
                )
        except ImportError:
            pass # Rewards app might not be fully migrated yet

        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)


class CustomerOrderListView(generics.ListAPIView):
    """Customer: List own orders."""
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(
            customer=self.request.user
        ).prefetch_related('items')


class CustomerOrderDetailView(generics.RetrieveAPIView):
    """Customer: View own order detail."""
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(customer=self.request.user).prefetch_related('items')


class VendorOrderListView(generics.ListAPIView):
    """Vendor: List orders containing their products."""
    serializer_class = OrderSerializer
    permission_classes = [IsVendor]

    def get_queryset(self):
        return Order.objects.filter(
            items__vendor=self.request.user
        ).distinct().prefetch_related('items')


class VendorOrderStatusUpdateView(APIView):
    """Vendor: Update order status for their items."""
    permission_classes = [IsVendor]

    def patch(self, request, pk):
        try:
            order = Order.objects.filter(items__vendor=request.user).distinct().get(pk=pk)
        except Order.DoesNotExist:
            return Response({'error': 'Order not found.'}, status=status.HTTP_404_NOT_FOUND)

        serializer = OrderStatusUpdateSerializer(order, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(OrderSerializer(order).data)


class AdminOrderListView(generics.ListAPIView):
    """Admin: List all orders."""
    serializer_class = OrderSerializer
    permission_classes = [IsAdmin]

    def get_queryset(self):
        qs = Order.objects.all().prefetch_related('items')
        status_filter = self.request.query_params.get('status')
        if status_filter:
            qs = qs.filter(status=status_filter)
        return qs


class AdminOrderStatusUpdateView(APIView):
    """Admin: Update any order status."""
    permission_classes = [IsAdmin]

    def patch(self, request, pk):
        try:
            order = Order.objects.get(pk=pk)
        except Order.DoesNotExist:
            return Response({'error': 'Order not found.'}, status=status.HTTP_404_NOT_FOUND)

        serializer = OrderStatusUpdateSerializer(order, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(OrderSerializer(order).data)
