import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from apps.accounts.models import VendorProfile, User
from apps.products.models import Product

print("Checking Vendor Profiles...")
pending_vendors = VendorProfile.objects.filter(status='pending')
print(f"Total Pending Vendors: {pending_vendors.count()}")

for vp in pending_vendors:
    print(f"Approving vendor: {vp.store_name} (User: {vp.user.email})")
    vp.status = VendorProfile.Status.APPROVED
    from django.utils import timezone
    vp.approved_at = timezone.now()
    vp.save()

print("\nChecking Products...")
pending_products = Product.objects.filter(status='pending')
print(f"Total Pending Products: {pending_products.count()}")

for p in pending_products:
    print(f"Approving product: {p.name}")
    p.status = Product.Status.APPROVED
    p.is_active = True
    p.save()

print("\nCleanup complete.")
