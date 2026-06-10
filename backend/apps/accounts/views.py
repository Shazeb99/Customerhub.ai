from rest_framework import generics, status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from django.contrib.auth import get_user_model
from django.utils import timezone

from .serializers import (
    RegisterSerializer, UserSerializer, VendorProfileSerializer,
    CustomerProfileSerializer, VendorApprovalSerializer
)
from .models import VendorProfile
from .permissions import IsAdmin

User = get_user_model()


class RegisterView(generics.CreateAPIView):
    """Register a new user (customer or vendor)."""
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response({
            'message': 'Registration successful.',
            'user': UserSerializer(user).data
        }, status=status.HTTP_201_CREATED)


class ProfileView(APIView):
    """Get or update the current user's profile."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        data = UserSerializer(user).data

        if user.role == 'vendor' and hasattr(user, 'vendor_profile'):
            data['vendor_profile'] = VendorProfileSerializer(user.vendor_profile).data
        elif user.role == 'customer' and hasattr(user, 'customer_profile'):
            data['customer_profile'] = CustomerProfileSerializer(user.customer_profile).data

        return Response(data)

    def patch(self, request):
        user = request.user
        serializer = UserSerializer(user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()

        # Update profile-specific fields
        if user.role == 'vendor' and hasattr(user, 'vendor_profile'):
            profile_serializer = VendorProfileSerializer(
                user.vendor_profile, data=request.data, partial=True
            )
            if profile_serializer.is_valid():
                profile_serializer.save()
        elif user.role == 'customer' and hasattr(user, 'customer_profile'):
            profile_serializer = CustomerProfileSerializer(
                user.customer_profile, data=request.data, partial=True
            )
            if profile_serializer.is_valid():
                profile_serializer.save()

        return Response({'message': 'Profile updated.'})


class VendorListView(generics.ListAPIView):
    """Admin: List all vendor profiles."""
    serializer_class = VendorProfileSerializer
    permission_classes = [IsAdmin]
    queryset = VendorProfile.objects.select_related('user').all()

    def get_queryset(self):
        qs = super().get_queryset()
        status_filter = self.request.query_params.get('status')
        if status_filter:
            qs = qs.filter(status=status_filter)
        return qs


class VendorApprovalView(APIView):
    """Admin: Approve or reject a vendor."""
    permission_classes = [IsAdmin]

    def patch(self, request, pk):
        try:
            vendor = VendorProfile.objects.get(pk=pk)
        except VendorProfile.DoesNotExist:
            return Response({'error': 'Vendor not found.'}, status=status.HTTP_404_NOT_FOUND)

        serializer = VendorApprovalSerializer(vendor, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)

        if serializer.validated_data.get('status') == VendorProfile.Status.APPROVED:
            vendor.approved_at = timezone.now()

        serializer.save()
        return Response({
            'message': f'Vendor {serializer.data["status"]}.',
            'vendor': VendorProfileSerializer(vendor).data
        })


class UserListView(generics.ListAPIView):
    """Admin: List all users."""
    serializer_class = UserSerializer
    permission_classes = [IsAdmin]
    queryset = User.objects.all()

    def get_queryset(self):
        qs = super().get_queryset()
        role = self.request.query_params.get('role')
        if role:
            qs = qs.filter(role=role)
        return qs
