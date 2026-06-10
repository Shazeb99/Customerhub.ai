from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status

User = get_user_model()


class AuthenticationTests(TestCase):
    """Tests for user registration and authentication."""

    def setUp(self):
        self.client = APIClient()
        self.register_url = '/api/auth/register/'
        self.login_url = '/api/auth/login/'

    def test_customer_registration(self):
        data = {
            'email': 'test@example.com',
            'username': 'testuser',
            'password': 'TestPass123!',
            'password2': 'TestPass123!',
            'role': 'customer',
            'first_name': 'Test',
            'last_name': 'User',
        }
        response = self.client.post(self.register_url, data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(User.objects.filter(email='test@example.com').exists())

    def test_vendor_registration(self):
        data = {
            'email': 'vendor@example.com',
            'username': 'vendoruser',
            'password': 'TestPass123!',
            'password2': 'TestPass123!',
            'role': 'vendor',
            'first_name': 'Vendor',
            'last_name': 'User',
            'store_name': 'My Store',
        }
        response = self.client.post(self.register_url, data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        user = User.objects.get(email='vendor@example.com')
        self.assertTrue(hasattr(user, 'vendor_profile'))
        self.assertEqual(user.vendor_profile.status, 'pending')

    def test_admin_registration_blocked(self):
        data = {
            'email': 'admin@example.com',
            'username': 'adminuser',
            'password': 'TestPass123!',
            'password2': 'TestPass123!',
            'role': 'admin',
        }
        response = self.client.post(self.register_url, data)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_password_mismatch(self):
        data = {
            'email': 'test2@example.com',
            'username': 'testuser2',
            'password': 'TestPass123!',
            'password2': 'WrongPass123!',
            'role': 'customer',
        }
        response = self.client.post(self.register_url, data)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_login_success(self):
        User.objects.create_user(
            email='login@example.com', username='loginuser',
            password='TestPass123!', role='customer'
        )
        response = self.client.post(self.login_url, {
            'email': 'login@example.com',
            'password': 'TestPass123!',
        })
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)

    def test_login_wrong_password(self):
        User.objects.create_user(
            email='login2@example.com', username='loginuser2',
            password='TestPass123!', role='customer'
        )
        response = self.client.post(self.login_url, {
            'email': 'login2@example.com',
            'password': 'WrongPass!',
        })
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)


class ProfileTests(TestCase):
    """Tests for user profile endpoints."""

    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email='profile@example.com', username='profileuser',
            password='TestPass123!', role='customer'
        )
        from apps.accounts.models import CustomerProfile
        CustomerProfile.objects.create(user=self.user)

    def test_get_profile_authenticated(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.get('/api/auth/profile/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['email'], 'profile@example.com')

    def test_get_profile_unauthenticated(self):
        response = self.client.get('/api/auth/profile/')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)


class VendorApprovalTests(TestCase):
    """Tests for vendor approval by admin."""

    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_user(
            email='admin@example.com', username='adminuser',
            password='TestPass123!', role='admin', is_staff=True
        )
        self.vendor = User.objects.create_user(
            email='vendor@example.com', username='vendoruser',
            password='TestPass123!', role='vendor'
        )
        from apps.accounts.models import VendorProfile
        self.vendor_profile = VendorProfile.objects.create(
            user=self.vendor, store_name='Test Store', status='pending'
        )

    def test_admin_can_approve_vendor(self):
        self.client.force_authenticate(user=self.admin)
        response = self.client.patch(
            f'/api/auth/vendors/{self.vendor_profile.pk}/approval/',
            {'status': 'approved'}
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.vendor_profile.refresh_from_db()
        self.assertEqual(self.vendor_profile.status, 'approved')

    def test_non_admin_cannot_approve(self):
        customer = User.objects.create_user(
            email='cust@example.com', username='custuser',
            password='TestPass123!', role='customer'
        )
        self.client.force_authenticate(user=customer)
        response = self.client.patch(
            f'/api/auth/vendors/{self.vendor_profile.pk}/approval/',
            {'status': 'approved'}
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
