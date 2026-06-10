from rest_framework import permissions


class IsAdmin(permissions.BasePermission):
    """Only allow admin users."""
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'admin'


class IsVendor(permissions.BasePermission):
    """Only allow approved vendor users."""
    def has_permission(self, request, view):
        if not request.user.is_authenticated or request.user.role != 'vendor':
            return False
        return hasattr(request.user, 'vendor_profile') and request.user.vendor_profile.is_approved


class IsVendorOrAdmin(permissions.BasePermission):
    """Allow approved vendors or admins."""
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        if request.user.role == 'admin':
            return True
        if request.user.role == 'vendor':
            return hasattr(request.user, 'vendor_profile') and request.user.vendor_profile.is_approved
        return False


class IsCustomer(permissions.BasePermission):
    """Only allow customer users."""
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'customer'


class IsOwnerOrAdmin(permissions.BasePermission):
    """Allow object owner or admin."""
    def has_object_permission(self, request, view, obj):
        if request.user.role == 'admin':
            return True
        if hasattr(obj, 'user'):
            return obj.user == request.user
        if hasattr(obj, 'vendor'):
            return obj.vendor == request.user
        return False
