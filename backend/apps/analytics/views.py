from rest_framework import permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from .services import get_vendor_analytics, get_admin_analytics
from apps.accounts.permissions import IsVendor, IsAdmin


class VendorAnalyticsView(APIView):
    """Vendor: Get sales analytics dashboard data."""
    permission_classes = [IsVendor]

    def get(self, request):
        data = get_vendor_analytics(request.user)
        return Response(data)


class AdminAnalyticsView(APIView):
    """Admin: Get platform-wide analytics dashboard data."""
    permission_classes = [IsAdmin]

    def get(self, request):
        data = get_admin_analytics()
        return Response(data)
