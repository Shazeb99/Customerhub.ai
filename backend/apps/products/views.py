from rest_framework import generics, status, permissions, filters
from rest_framework.response import Response
from rest_framework.views import APIView
from django_filters.rest_framework import DjangoFilterBackend

from .models import Category, Product, ProductReview, Wishlist
from .serializers import (
    CategorySerializer, ProductListSerializer, ProductDetailSerializer,
    ProductCreateSerializer, ProductApprovalSerializer,
    ProductReviewSerializer, WishlistSerializer
)
from apps.accounts.permissions import IsVendor, IsAdmin, IsCustomer, IsVendorOrAdmin


# ── Categories ──────────────────────────────────────────

class CategoryListView(generics.ListAPIView):
    """Public: List all categories."""
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]


class CategoryDetailView(generics.RetrieveAPIView):
    """Public: Get category detail."""
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = 'slug'


# ── Public Product Views ────────────────────────────────

class ProductListView(generics.ListAPIView):
    """Public: List approved, active products with search & filter."""
    serializer_class = ProductListSerializer
    permission_classes = [permissions.AllowAny]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['category__slug']
    search_fields = ['name', 'description', 'tags']
    ordering_fields = ['price', 'created_at', 'name']

    def get_queryset(self):
        qs = Product.objects.filter(
            status=Product.Status.APPROVED, is_active=True
        ).select_related('vendor__vendor_profile', 'category')

        # Category filter
        category_slug = self.request.query_params.get('category__slug') or self.request.query_params.get('category')
        if category_slug:
            qs = qs.filter(category__slug=category_slug)

        # Price range filter
        min_price = self.request.query_params.get('min_price')
        max_price = self.request.query_params.get('max_price')
        if min_price:
            qs = qs.filter(price__gte=min_price)
        if max_price:
            qs = qs.filter(price__lte=max_price)

        # In stock filter
        in_stock = self.request.query_params.get('in_stock')
        if in_stock and in_stock.lower() == 'true':
            qs = qs.filter(stock__gt=0)

        return qs


class ProductDetailView(generics.RetrieveAPIView):
    """Public: Get product detail."""
    serializer_class = ProductDetailSerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = 'slug'

    def get_queryset(self):
        return Product.objects.filter(
            status=Product.Status.APPROVED, is_active=True
        ).select_related('vendor__vendor_profile', 'category').prefetch_related('reviews')


# ── Vendor Product Views ────────────────────────────────

class VendorProductListView(generics.ListCreateAPIView):
    """Vendor: List own products or create a new one."""
    permission_classes = [IsVendor]

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return ProductCreateSerializer
        return ProductListSerializer

    def get_queryset(self):
        return Product.objects.filter(
            vendor=self.request.user
        ).select_related('category')


class VendorProductDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Vendor: View, update, or delete own product."""
    permission_classes = [IsVendor]

    def get_serializer_class(self):
        if self.request.method in ('PUT', 'PATCH'):
            return ProductCreateSerializer
        return ProductDetailSerializer

    def get_queryset(self):
        return Product.objects.filter(vendor=self.request.user)


# ── Admin Product Views ─────────────────────────────────

class AdminProductListView(generics.ListAPIView):
    """Admin: List all products, filter by status."""
    serializer_class = ProductDetailSerializer
    permission_classes = [IsAdmin]

    def get_queryset(self):
        qs = Product.objects.select_related('vendor__vendor_profile', 'category').all()
        status_filter = self.request.query_params.get('status')
        if status_filter:
            qs = qs.filter(status=status_filter)
        return qs


class AdminProductApprovalView(APIView):
    """Admin: Approve or reject a product."""
    permission_classes = [IsAdmin]

    def patch(self, request, pk):
        try:
            product = Product.objects.get(pk=pk)
        except Product.DoesNotExist:
            return Response({'error': 'Product not found.'}, status=status.HTTP_404_NOT_FOUND)

        serializer = ProductApprovalSerializer(product, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({
            'message': f'Product {serializer.data["status"]}.',
            'product': ProductDetailSerializer(product).data
        })


# ── Reviews ─────────────────────────────────────────────

class ProductReviewCreateView(generics.CreateAPIView):
    """Customer: Add a review to a product."""
    serializer_class = ProductReviewSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        product = Product.objects.get(pk=self.kwargs['product_id'])
        serializer.save(user=self.request.user, product=product)


class ProductReviewListView(generics.ListAPIView):
    """Public: List reviews for a product."""
    serializer_class = ProductReviewSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return ProductReview.objects.filter(
            product_id=self.kwargs['product_id']
        ).select_related('user')


# ── Wishlist ────────────────────────────────────────────

class WishlistView(generics.ListCreateAPIView):
    """Customer: View and manage wishlist."""
    serializer_class = WishlistSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Wishlist.objects.filter(
            user=self.request.user
        ).select_related('product__vendor__vendor_profile', 'product__category')


class WishlistDeleteView(generics.DestroyAPIView):
    """Customer: Remove item from wishlist."""
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Wishlist.objects.filter(user=self.request.user)
