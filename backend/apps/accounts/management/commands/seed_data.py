"""
Management command to seed the database with initial data.
Usage: python manage.py seed_data
"""
import random
import json
import urllib.request
from django.core.files.base import ContentFile
from django.utils.text import slugify
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from apps.accounts.models import VendorProfile, CustomerProfile
from apps.products.models import Category, Product
from apps.ai_engine.models import FAQEntry

User = get_user_model()


class Command(BaseCommand):
    help = 'Seed the database with initial data for development'

    def handle(self, *args, **options):
        self.stdout.write('Seeding database...')

        # Create admin user
        admin, created = User.objects.get_or_create(
            email='admin@customerhub.ai',
            defaults={
                'username': 'admin',
                'role': 'admin',
                'first_name': 'Admin',
                'last_name': 'User',
                'is_staff': True,
                'is_superuser': True,
            }
        )
        if created:
            admin.set_password('admin123')
            admin.save()
            self.stdout.write(self.style.SUCCESS('  Created admin user'))

        # Create vendor users
        vendors_data = [
            {'email': 'vendor1@test.com', 'username': 'techstore', 'first_name': 'Tech', 'last_name': 'Store', 'store_name': 'TechStore Pro'},
            {'email': 'vendor2@test.com', 'username': 'fashionhub', 'first_name': 'Fashion', 'last_name': 'Hub', 'store_name': 'Fashion Hub'},
        ]
        for vd in vendors_data:
            store_name = vd.pop('store_name')
            vendor, created = User.objects.get_or_create(
                email=vd['email'],
                defaults={**vd, 'role': 'vendor'}
            )
            if created:
                vendor.set_password('vendor123')
                vendor.save()
                VendorProfile.objects.create(
                    user=vendor, store_name=store_name, status='approved',
                    store_description=f'Welcome to {store_name}!'
                )
                self.stdout.write(self.style.SUCCESS(f'  Created vendor: {vd["email"]}'))

        # Create customer
        customer, created = User.objects.get_or_create(
            email='customer@test.com',
            defaults={
                'username': 'johndoe',
                'role': 'customer',
                'first_name': 'John',
                'last_name': 'Doe',
            }
        )
        if created:
            customer.set_password('customer123')
            customer.save()
            CustomerProfile.objects.create(
                user=customer, shipping_address='123 Main St',
                city='Mumbai', state='Maharashtra', zipcode='400001'
            )
            self.stdout.write(self.style.SUCCESS('  Created customer user'))

        # Create categories
        categories_data = [
            {'name': 'Electronics', 'slug': 'electronics', 'description': 'Electronic gadgets and devices'},
            {'name': 'Clothing', 'slug': 'clothing', 'description': 'Fashion and apparel'},
            {'name': 'Books', 'slug': 'books', 'description': 'Books and educational material'},
            {'name': 'Home & Kitchen', 'slug': 'home-kitchen', 'description': 'Home appliances and kitchen items'},
            {'name': 'Sports', 'slug': 'sports', 'description': 'Sports equipment and accessories'},
        ]
        for cd in categories_data:
            Category.objects.get_or_create(slug=cd['slug'], defaults=cd)
        self.stdout.write(self.style.SUCCESS('  Created categories'))

        # Create sample products
        # Removed Product.objects.all().delete() to prevent accidental data loss
        self.stdout.write('  Fetching FakeStore API products...')
        vendor1 = User.objects.get(email='vendor1@test.com')
        vendor2 = User.objects.get(email='vendor2@test.com')
        electronics = Category.objects.get(slug='electronics')
        clothing = Category.objects.get(slug='clothing')
        books = Category.objects.get(slug='books')
        home = Category.objects.get(slug='home-kitchen')
        sports = Category.objects.get(slug='sports')
        
        vendors = [vendor1, vendor2]
        categories_map = {
            "electronics": electronics,
            "jewelery": clothing,  # Map it to clothing/fashion for now
            "men's clothing": clothing,
            "women's clothing": clothing
        }
        all_categories = [electronics, clothing, books, home, sports]

        products_created = 0

        # Part 1: Fakestore API (20 products)
        try:
            req = urllib.request.Request('https://fakestoreapi.com/products', headers={'User-Agent': 'Mozilla/5.0'})
            response = urllib.request.urlopen(req)
            data = json.loads(response.read().decode('utf-8'))
            for item in data:
                cat = categories_map.get(item['category'], electronics)
                vendor = random.choice(vendors)
                price = float(item['price']) * 80  # Convert roughly to INR
                
                slug_val = slugify(item['title'])
                if Product.objects.filter(slug=slug_val).exists():
                    slug_val = f"{slug_val}-{random.randint(100, 999)}"

                p = Product(
                    vendor=vendor,
                    category=cat,
                    name=item['title'][:300],
                    slug=slug_val,
                    description=item['description'],
                    price=price,
                    compare_price=price * 1.2,
                    stock=random.randint(10, 200),
                    tags=f"{item['category'].replace(' ', '')}, deals, popular",
                    status='approved'
                )
                
                # Download image
                try:
                    img_req = urllib.request.Request(item['image'], headers={'User-Agent': 'Mozilla/5.0'})
                    img_data = urllib.request.urlopen(img_req).read()
                    p.image.save(f"{slug_val}.jpg", ContentFile(img_data), save=False)
                except Exception as e:
                    self.stdout.write(self.style.WARNING(f"  Failed image for {item['title']}: {e}"))
                
                p.save()
                products_created += 1
        except Exception as e:
            self.stdout.write(self.style.ERROR(f'  FakeStore API error: {e}'))

        # Part 2: Fallback Random Generator to reach 40
        self.stdout.write(f'  Generating random products (currently at {products_created}/40)...')
        adjectives = ['Premium', 'Lightweight', 'Heavy Duty', 'Ergonomic', 'Smart', 'Advanced', 'Classic', 'Ultra']
        nouns = ['Device', 'Kit', 'Apparel', 'Accessories', 'Bundle', 'System', 'Gear']
        
        while products_created < 40:
            cat = random.choice(all_categories)
            vendor = random.choice(vendors)
            name = f"{random.choice(adjectives)} {cat.name} {random.choice(nouns)} {random.randint(1, 99)}"
            desc = f"Experience the best with this {name}. Designed for high performance and everyday reliability."
            price = random.randint(500, 5000)
            
            slug_val = slugify(name)
            if Product.objects.filter(slug=slug_val).exists():
                slug_val = f"{slug_val}-{random.randint(100, 999)}"
                
            p = Product(
                vendor=vendor,
                category=cat,
                name=name,
                slug=slug_val,
                description=desc,
                price=price,
                compare_price=price + random.randint(100, 500),
                stock=random.randint(10, 100),
                tags=f"{cat.slug}, essential, new",
                status='approved'
            )
            
            # Use random Picsum photo
            try:
                img_url = f"https://picsum.photos/seed/{slug_val}/400"
                img_req = urllib.request.Request(img_url, headers={'User-Agent': 'Mozilla/5.0'})
                img_data = urllib.request.urlopen(img_req).read()
                p.image.save(f"{slug_val}.jpg", ContentFile(img_data), save=False)
            except Exception:
                pass
            
            p.save()
            products_created += 1

        self.stdout.write(self.style.SUCCESS(f'  Created {products_created} products successfully'))

        # Create FAQ entries
        faqs = [
            {'question': 'How do I create an account?', 'answer': 'Click the "Register" button on the top right, fill in your details, and choose your role (Customer or Vendor).', 'category': 'Account'},
            {'question': 'How do I reset my password?', 'answer': 'Go to the login page and click "Forgot Password". Enter your email and follow the instructions sent to your inbox.', 'category': 'Account'},
            {'question': 'What payment methods do you accept?', 'answer': 'We accept Cash on Delivery (COD) and online payments through Razorpay (test mode).', 'category': 'Payments'},
            {'question': 'How long does shipping take?', 'answer': 'Standard shipping takes 3-7 business days. Free shipping is available on qualifying orders.', 'category': 'Shipping'},
            {'question': 'Can I return a product?', 'answer': 'Yes, you can initiate a return within 7 days of delivery. Contact the vendor through your order details page.', 'category': 'Returns'},
            {'question': 'How do I become a vendor?', 'answer': 'Register with the Vendor role, provide your store details, and wait for admin approval. Once approved, you can start listing products.', 'category': 'Vendor'},
            {'question': 'How do I track my order?', 'answer': 'Go to "My Orders" in your dashboard. Each order shows its current status and tracking information.', 'category': 'Orders'},
            {'question': 'Is my payment information secure?', 'answer': 'Yes, all payments are processed through secure, encrypted channels. We do not store your payment card details.', 'category': 'Security'},
        ]
        for faq in faqs:
            FAQEntry.objects.get_or_create(question=faq['question'], defaults=faq)
        self.stdout.write(self.style.SUCCESS('  Created FAQ entries'))

        self.stdout.write(self.style.SUCCESS('\nDatabase seeding complete!'))
        self.stdout.write('\nTest accounts:')
        self.stdout.write('  Admin:    admin@customerhub.ai / admin123')
        self.stdout.write('  Vendor 1: vendor1@test.com / vendor123')
        self.stdout.write('  Vendor 2: vendor2@test.com / vendor123')
        self.stdout.write('  Customer: customer@test.com / customer123')
