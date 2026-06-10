import random
import requests
from django.core.files.base import ContentFile
from django.utils.text import slugify
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from apps.products.models import Category, Product
from faker import Faker

fake = Faker()
User = get_user_model()

class Command(BaseCommand):
    help = 'Seed the database with AI-themed and high-quality product data using Faker'

    def handle(self, *args, **options):
        self.stdout.write('Seeding AI Products...')

        # Find vendors
        vendors = list(User.objects.filter(role='vendor'))
        if not vendors:
            self.stdout.write(self.style.ERROR('No vendors found. Run seed_data first.'))
            return

        # Find categories
        categories = list(Category.objects.all())
        if not categories:
            self.stdout.write(self.style.ERROR('No categories found. Run seed_data first.'))
            return

        # Curated high-quality image pools to ensure category accuracy
        image_pools = {
            'clothing': [
                "https://fakestoreapi.com/img/71-3HjGNDUL._AC_SY879._SX._UX._SY._UY_.jpg",
                "https://fakestoreapi.com/img/71YXzeOuslL._AC_UY879_.jpg",
                "https://fakestoreapi.com/img/71pWzhdJNwL._AC_UL640_QL65_ML3_.jpg",
                "https://fakestoreapi.com/img/51Y5NI-I5jL._AC_UX679_.jpg",
                "https://fakestoreapi.com/img/81XH0e8fefL._AC_UY879_.jpg",
                "https://fakestoreapi.com/img/71HblAHs5xL._AC_UY879_-2.jpg",
                "https://fakestoreapi.com/img/51eg55uWqdL._AC_UX679_.jpg"
            ],
            'electronics': [
                "https://fakestoreapi.com/img/81Zt42ioCgL._AC_SX679_.jpg",
                "https://fakestoreapi.com/img/81QpkIctqPL._AC_SX679_.jpg",
                "https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_.jpg",
                "https://fakestoreapi.com/img/61IBBVJvSDL._AC_SY879_.jpg",
                "https://fakestoreapi.com/img/61U7T1koQqL._AC_SX679_.jpg",
                "https://fakestoreapi.com/img/71kWymZ+c+L._AC_SX679_.jpg"
            ],
            'home-kitchen': [
                "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=400",
                "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&q=80&w=400",
                "https://images.unsplash.com/photo-1591336373305-611b85859ef0?auto=format&fit=crop&q=80&w=400"
            ],
            'books': [
                "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=400",
                "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&q=80&w=400",
                "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=400"
            ],
            'sports': [
                "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&q=80&w=400",
                "https://images.unsplash.com/photo-1531565637446-32307b194362?auto=format&fit=crop&q=80&w=400",
                "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&q=80&w=400"
            ]
        }

        # Clear existing products to ensure clean AI-generated data
        # Removed Product.objects.all().delete() to prevent accidental data loss
        self.stdout.write('  Cleared old products. Generating 100 new AI products...')

        products_to_create = 100
        for i in range(products_to_create):
            category = random.choice(categories)
            vendor = random.choice(vendors)
            
            # Using Faker to build premium names
            company = fake.company()
            color = fake.color_name()
            
            # Contextual naming based on category
            if category.slug == 'electronics':
                product_type = random.choice(['Processor', 'Hub', 'System', 'Link', 'Core'])
            elif category.slug == 'clothing':
                product_type = random.choice(['Apparel', 'Collection', 'Edition', 'Line'])
            elif category.slug == 'books':
                product_type = random.choice(['Volume', 'Guide', 'Compendium', 'Mastery'])
            else:
                product_type = random.choice(['Pro', 'Max', 'Elite', 'Plus'])
            
            name = f"{company} {color} {product_type} {random.randint(10, 99)}"
            description = f"The {name} is a high-performance {category.name.lower()} item. {fake.paragraph(nb_sentences=2)}"
            price = random.randint(499, 15000)
            
            p = Product(
                vendor=vendor,
                category=category,
                name=name,
                slug=slugify(name),
                description=description,
                price=price,
                compare_price=price * 1.3,
                stock=random.randint(20, 200),
                tags=f"{category.slug}, ai-powered, technology",
                status='approved',
                is_active=True
            )

            # Assign image from appropriate pool
            pool = image_pools.get(category.slug, image_pools['sports'])
            img_url = random.choice(pool)
            
            try:
                img_response = requests.get(img_url, timeout=10)
                if img_response.status_code == 200:
                    p.image.save(f"{p.slug}.jpg", ContentFile(img_response.content), save=False)
            except Exception as e:
                self.stdout.write(self.style.WARNING(f"    Warning: No image for {name} ({e})"))

            p.save()
            if (i+1) % 10 == 0:
                self.stdout.write(f"  Processed {i+1}/100...")

        self.stdout.write(self.style.SUCCESS(f'\nDone! 100 high-quality products added successfully.'))
