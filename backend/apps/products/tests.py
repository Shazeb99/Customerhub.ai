from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status
from apps.products.models import Category, Product
from apps.accounts.models import VendorProfile

User = get_user_model()


class ProductTests(TestCase):
    """Tests for product endpoints."""

    def setUp(self):
        self.client = APIClient()

        # Create vendor
        self.vendor = User.objects.create_user(
            email='vendor@test.com', username='vendor',
            password='TestPass123!', role='vendor'
        )
        VendorProfile.objects.create(
            user=self.vendor, store_name='Test Store', status='approved'
        )

        # Create admin
        self.admin = User.objects.create_user(
            email='admin@test.com', username='admin',
            password='TestPass123!', role='admin', is_staff=True
        )

        # Create category and product
        self.category = Category.objects.create(
            name='Electronics', slug='electronics'
        )
        self.product = Product.objects.create(
            vendor=self.vendor, category=self.category,
            name='Test Product', slug='test-product',
            description='A test product', price=999.00,
            stock=10, status='approved', image='products/test.jpg'
        )

    def test_list_approved_products(self):
        response = self.client.get('/api/products/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data['results']), 1)

    def test_product_search(self):
        response = self.client.get('/api/products/?search=Test')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data['results']), 1)

    def test_vendor_create_product(self):
        self.client.force_authenticate(user=self.vendor)
        data = {
            'name': 'New Product',
            'slug': 'new-product',
            'description': 'A new product',
            'price': 499.00,
            'stock': 20,
            'category': self.category.pk,
            'image': '',
        }
        response = self.client.post('/api/products/vendor/my-products/', data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        new_product = Product.objects.get(slug='new-product')
        self.assertEqual(new_product.status, 'pending')

    def test_admin_approve_product(self):
        pending = Product.objects.create(
            vendor=self.vendor, category=self.category,
            name='Pending Product', slug='pending-product',
            description='Pending', price=100, stock=5,
            status='pending', image='products/test.jpg'
        )
        self.client.force_authenticate(user=self.admin)
        response = self.client.patch(
            f'/api/products/admin/{pending.pk}/approval/',
            {'status': 'approved'}
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        pending.refresh_from_db()
        self.assertEqual(pending.status, 'approved')


class CartAndOrderTests(TestCase):
    """Tests for cart and order flow."""

    def setUp(self):
        self.client = APIClient()

        self.vendor = User.objects.create_user(
            email='vendor@test.com', username='vendor',
            password='TestPass123!', role='vendor'
        )
        VendorProfile.objects.create(
            user=self.vendor, store_name='Store', status='approved'
        )

        self.customer = User.objects.create_user(
            email='customer@test.com', username='customer',
            password='TestPass123!', role='customer'
        )

        self.category = Category.objects.create(name='Test', slug='test')
        self.product = Product.objects.create(
            vendor=self.vendor, category=self.category,
            name='Cart Product', slug='cart-product',
            description='For cart testing', price=500.00,
            stock=10, status='approved', image='products/test.jpg'
        )

    def test_add_to_cart(self):
        self.client.force_authenticate(user=self.customer)
        response = self.client.post('/api/orders/cart/add/', {
            'product_id': self.product.pk,
            'quantity': 2
        })
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['item_count'], 1)

    def test_place_order(self):
        self.client.force_authenticate(user=self.customer)
        # Add to cart
        self.client.post('/api/orders/cart/add/', {
            'product_id': self.product.pk,
            'quantity': 1
        })
        # Place order
        response = self.client.post('/api/orders/', {
            'shipping_address': '123 Test St',
            'city': 'Mumbai',
            'state': 'MH',
            'zipcode': '400001',
            'payment_method': 'cod',
        })
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['status'], 'confirmed')

        # Stock should be reduced
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 9)

    def test_cannot_order_empty_cart(self):
        self.client.force_authenticate(user=self.customer)
        response = self.client.post('/api/orders/', {
            'shipping_address': '123 Test St',
            'city': 'Mumbai',
            'state': 'MH',
            'zipcode': '400001',
            'payment_method': 'cod',
        })
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
