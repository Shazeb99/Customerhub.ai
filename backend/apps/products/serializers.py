from rest_framework import serializers
from .models import Category, Product, ProductReview, Wishlist


class CategorySerializer(serializers.ModelSerializer):
    product_count = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ('id', 'name', 'slug', 'description', 'image', 'product_count')

    def get_product_count(self, obj):
        return obj.products.filter(status='approved', is_active=True).count()


class ProductReviewSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = ProductReview
        fields = ('id', 'user_name', 'rating', 'comment', 'created_at')
        read_only_fields = ('id', 'created_at')


class ProductListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for product lists."""
    vendor_name = serializers.CharField(source='vendor.vendor_profile.store_name', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    average_rating = serializers.ReadOnlyField()
    review_count = serializers.ReadOnlyField()

    class Meta:
        model = Product
        fields = ('id', 'name', 'slug', 'price', 'compare_price', 'image',
                  'category_name', 'vendor_name', 'stock', 'average_rating',
                  'review_count', 'available_sizes', 'created_at')


class ProductDetailSerializer(serializers.ModelSerializer):
    """Full serializer for product detail."""
    vendor_name = serializers.CharField(source='vendor.vendor_profile.store_name', read_only=True)
    vendor_id = serializers.IntegerField(source='vendor.id', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    reviews = ProductReviewSerializer(many=True, read_only=True)
    average_rating = serializers.ReadOnlyField()
    review_count = serializers.ReadOnlyField()

    class Meta:
        model = Product
        fields = ('id', 'vendor_id', 'vendor_name', 'category', 'category_name',
                  'name', 'slug', 'description', 'price', 'compare_price',
                  'stock', 'image', 'image2', 'image3', 'status', 'is_active',
                  'tags', 'available_sizes', 'average_rating', 'review_count', 'reviews',
                  'created_at', 'updated_at')
        read_only_fields = ('id', 'status', 'created_at', 'updated_at')


class ProductCreateSerializer(serializers.ModelSerializer):
    """Serializer for vendors to create/update products."""

    class Meta:
        model = Product
        fields = ('id', 'category', 'name', 'slug', 'description', 'price',
                  'compare_price', 'stock', 'image', 'image2', 'image3',
                  'tags', 'available_sizes', 'is_active')

    def validate_available_sizes(self, value):
        if isinstance(value, str):
            import json
            try:
                return json.loads(value)
            except json.JSONDecodeError:
                return []
        return value

    def create(self, validated_data):
        validated_data['vendor'] = self.context['request'].user
        # Automatically approve and activate for demo purposes
        validated_data['status'] = Product.Status.APPROVED
        validated_data['is_active'] = True
        return super().create(validated_data)


class ProductApprovalSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = ('id', 'status')

    def validate_status(self, value):
        if value not in [Product.Status.APPROVED, Product.Status.REJECTED]:
            raise serializers.ValidationError("Status must be 'approved' or 'rejected'.")
        return value


class WishlistSerializer(serializers.ModelSerializer):
    product = ProductListSerializer(read_only=True)
    product_id = serializers.IntegerField(write_only=True)

    class Meta:
        model = Wishlist
        fields = ('id', 'product', 'product_id', 'created_at')

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)
