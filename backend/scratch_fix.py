import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from apps.products.models import Product
from apps.accounts.models import User

def cleanup_fake_products():
    fake_emails = ['vendor1@test.com', 'vendor2@test.com']
    fake_vendors = User.objects.filter(email__in=fake_emails)
    
    if not fake_vendors.exists():
        print("Fake vendors not found.")
        return

    fake_products = Product.objects.filter(vendor__in=fake_vendors)
    count = fake_products.count()
    
    # Delete images from filesystem
    for product in fake_products:
        if product.image:
            if os.path.isfile(product.image.path):
                try:
                    os.remove(product.image.path)
                    print(f"Deleted image: {product.image.path}")
                except Exception as e:
                    print(f"Could not delete image {product.image.path}: {e}")
                    
    # Delete from database
    fake_products.delete()
    print(f"Deleted {count} fake products.")
    
    # Delete fake vendors
    fake_vendors.delete()
    print("Deleted fake vendor accounts.")

if __name__ == '__main__':
    cleanup_fake_products()
