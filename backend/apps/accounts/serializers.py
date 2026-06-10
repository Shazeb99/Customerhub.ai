from rest_framework import serializers
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.utils import timezone
from .models import VendorProfile, CustomerProfile

User = get_user_model()


class RegisterSerializer(serializers.ModelSerializer):
    """Serializer for user registration."""
    password = serializers.CharField(write_only=True, validators=[validate_password])
    password2 = serializers.CharField(write_only=True)
    store_name = serializers.CharField(required=False, allow_blank=True)

    class Meta:
        model = User
        fields = ('email', 'username', 'password', 'password2', 'role',
                  'first_name', 'last_name', 'phone', 'store_name')

    def validate(self, attrs):
        if attrs['password'] != attrs.pop('password2'):
            raise serializers.ValidationError({"password": "Passwords do not match."})
        if attrs.get('role') == User.Role.VENDOR and not attrs.get('store_name'):
            raise serializers.ValidationError({"store_name": "Store name is required for vendors."})
        if attrs.get('role') == User.Role.ADMIN:
            raise serializers.ValidationError({"role": "Cannot register as admin."})
        return attrs

    def create(self, validated_data):
        store_name = validated_data.pop('store_name', '')
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)
        user.save()

        # Create profile based on role
        if user.role == User.Role.VENDOR:
            # Auto-approve vendors for demo purposes
            VendorProfile.objects.create(
                user=user, 
                store_name=store_name, 
                status=VendorProfile.Status.APPROVED,
                approved_at=timezone.now()
            )
        elif user.role == User.Role.CUSTOMER:
            CustomerProfile.objects.create(user=user)

        return user


class UserSerializer(serializers.ModelSerializer):
    """Serializer for user details."""

    class Meta:
        model = User
        fields = ('id', 'email', 'username', 'first_name', 'last_name',
                  'role', 'phone', 'avatar', 'created_at')
        read_only_fields = ('id', 'email', 'role', 'created_at')


class VendorProfileSerializer(serializers.ModelSerializer):
    """Serializer for vendor profile."""
    user = UserSerializer(read_only=True)

    class Meta:
        model = VendorProfile
        fields = ('id', 'user', 'store_name', 'store_description',
                  'store_logo', 'address', 'status', 'approved_at', 'created_at')
        read_only_fields = ('id', 'status', 'approved_at', 'created_at')


class CustomerProfileSerializer(serializers.ModelSerializer):
    """Serializer for customer profile."""
    user = UserSerializer(read_only=True)

    class Meta:
        model = CustomerProfile
        fields = ('id', 'user', 'shipping_address', 'city',
                  'state', 'zipcode', 'created_at')
        read_only_fields = ('id', 'created_at')


class VendorApprovalSerializer(serializers.ModelSerializer):
    """Serializer for admin to approve/reject vendors."""

    class Meta:
        model = VendorProfile
        fields = ('id', 'status')

    def validate_status(self, value):
        if value not in [VendorProfile.Status.APPROVED, VendorProfile.Status.REJECTED,
                         VendorProfile.Status.SUSPENDED]:
            raise serializers.ValidationError("Invalid status value.")
        return value
