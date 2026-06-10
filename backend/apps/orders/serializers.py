from rest_framework import serializers
from .models import Cart, CartItem, Order, OrderItem
from apps.products.serializers import ProductListSerializer


class CartItemSerializer(serializers.ModelSerializer):
    product = ProductListSerializer(read_only=True)
    product_id = serializers.IntegerField(write_only=True)
    subtotal = serializers.ReadOnlyField()

    class Meta:
        model = CartItem
        fields = ('id', 'product', 'product_id', 'quantity', 'size', 'subtotal')


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    total = serializers.ReadOnlyField()
    item_count = serializers.ReadOnlyField()

    class Meta:
        model = Cart
        fields = ('id', 'items', 'total', 'item_count')


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ('id', 'product', 'vendor', 'product_name',
                  'product_price', 'quantity', 'size', 'subtotal')


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    customer_email = serializers.CharField(source='customer.email', read_only=True)

    class Meta:
        model = Order
        fields = ('id', 'order_id', 'customer', 'customer_email', 'status',
                  'payment_method', 'payment_status', 'shipping_address',
                  'city', 'state', 'zipcode', 'subtotal', 'shipping_cost',
                  'total', 'notes', 'items', 'created_at', 'updated_at')
        read_only_fields = ('id', 'order_id', 'customer', 'status',
                            'payment_status', 'subtotal', 'total', 'created_at')


class OrderCreateSerializer(serializers.Serializer):
    """Serializer for placing an order from cart."""
    shipping_address = serializers.CharField()
    city = serializers.CharField(max_length=100)
    state = serializers.CharField(max_length=100)
    zipcode = serializers.CharField(max_length=20)
    payment_method = serializers.ChoiceField(choices=Order.PaymentMethod.choices)
    notes = serializers.CharField(required=False, allow_blank=True, default='')


class OrderStatusUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Order
        fields = ('status',)

    def validate_status(self, value):
        valid = [s[0] for s in Order.Status.choices]
        if value not in valid:
            raise serializers.ValidationError(f"Invalid status. Must be one of: {valid}")
        return value
