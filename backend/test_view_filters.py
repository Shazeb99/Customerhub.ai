import os
import django
from django.test import RequestFactory

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.conf import settings
settings.ALLOWED_HOSTS = ['testserver', 'localhost', '127.0.0.1']

from apps.products.views import ProductListView
from apps.products.models import Product

def test_view(params):
    print(f"Testing with params: {params}")
    factory = RequestFactory()
    request = factory.get('/api/products/', params)
    view = ProductListView.as_view()
    response = view(request)
    data = response.data
    print(f"Count: {data.get('count')}")
    results = data.get('results', [])
    for p in results[:3]:
        # The serializer might return category name
        print(f" - {p['name']} (Category Slug: {p['category_slug'] if 'category_slug' in p else '?'}) Price: {p['price']}")

print("--- ALL PRODUCTS ---")
test_view({})

print("\n--- ELECTRONICS ONLY ---")
test_view({'category__slug': 'electronics'})

print("\n--- ORDERING BY PRICE ---")
test_view({'ordering': 'price'})
