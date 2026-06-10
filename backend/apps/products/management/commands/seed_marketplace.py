import os
import requests
import random
from django.core.management.base import BaseCommand
from apps.products.models import Product, Category
from apps.accounts.models import User
from django.utils.text import slugify
from django.core.files.base import ContentFile

class Command(BaseCommand):
    help = "Seed the database with high-quality products and images (10 per category)"

    def handle(self, *args, **kwargs):
        # 1. Get a vendor
        vendor = User.objects.filter(role='vendor').first()
        if not vendor:
            self.stdout.write(self.style.ERROR("Error: No vendor account found. Please create one first."))
            return

        # 2. Define Data
        data = {
            "Electronics": [
                {"name": "Ultra-Wide Gaming Monitor 34\"", "price": 499, "desc": "Immersive curved display for gaming and productivity."},
                {"name": "Mechanical Wireless Keyboard", "price": 129, "desc": "Tactile switches with low-latency 2.4GHz wireless."},
                {"name": "Noise Cancelling Headphones", "price": 299, "desc": "Active noise cancellation with 40-hour battery life."},
                {"name": "Smart 4K Projector", "price": 899, "desc": "True 4K UHD with built-in streaming apps and speakers."},
                {"name": "Mirrorless Digital Camera", "price": 1200, "desc": "24MP full-frame sensor for professional photography."},
                {"name": "Powerful Gaming Laptop", "price": 1599, "desc": "Latest GPU and CPU for extreme performance."},
                {"name": "Ergonomic Vertical Mouse", "price": 59, "desc": "Reduce wrist strain with this wireless vertical design."},
                {"name": "High-Speed Mesh Wi-Fi 6 Router", "price": 199, "desc": "Coverage for the whole house with lightning-fast speeds."},
                {"name": "Fitness Smartwatch v2", "price": 249, "desc": "Track heart rate, sleep, and GPS workouts."},
                {"name": "Portable Power Bank 20000mAh", "price": 45, "desc": "Charge your devices on the go with PD fast charging."},
            ],
            "Clothing": [
                {"name": "Organic Cotton Classic Tee", "price": 25, "desc": "Soft, durable, and sustainably sourced cotton."},
                {"name": "Slim Fit Stretch Chinos", "price": 55, "desc": "Versatile trousers for work or weekend."},
                {"name": "Water-Resistant Windbreaker", "price": 75, "desc": "Lightweight protection for breezy days."},
                {"name": "Merino Wool V-Neck Sweater", "price": 85, "desc": "Naturally temperature-regulating luxury wool."},
                {"name": "Denim Jacket Vintage Wash", "price": 95, "desc": "Timeless style with a rugged build."},
                {"name": "Linen Blend Summer Shirt", "price": 40, "desc": "Breathable fabric for hot weather comfort."},
                {"name": "Compression Workout Leggings", "price": 35, "desc": "High-waist support for intense training."},
                {"name": "Cozy Oversized Hoodie", "price": 50, "desc": "Heavyweight fleece for ultimate warmth."},
                {"name": "Puffer Vest - Winter Edition", "price": 110, "desc": "Down-filled insulation for core warmth."},
                {"name": "Cargo Joggers with Tape Detail", "price": 60, "desc": "Modern streetwear fit with functional pockets."},
            ],
            "Fashion": [
                {"name": "Designer Leather Handbag", "price": 350, "desc": "Italian leather with gold-tone hardware."},
                {"name": "Luxury Silk Scarf", "price": 120, "desc": "Hand-painted patterns in 100% pure silk."},
                {"name": "Aviator Sunglasses Polarized", "price": 180, "desc": "Classic frame with UV400 protection."},
                {"name": "Diamond Pendant Necklace", "price": 500, "desc": "Ethically sourced diamond on 14k gold chain."},
                {"name": "Minimalist Analog Watch", "price": 220, "desc": "Sleek stainless steel with sapphire crystal."},
                {"name": "Suede Ankle Boots", "price": 140, "desc": "Premium suede with a comfortable block heel."},
                {"name": "Statement Belt - Gold Buckle", "price": 85, "desc": "Woven leather with a bold signature buckle."},
                {"name": "Boho Floral Maxi Dress", "price": 95, "desc": "Flowy silhouette for effortless elegance."},
                {"name": "Tailored Blazer - Navy", "price": 190, "desc": "Professional cut for meetings and events."},
                {"name": "Cashmere Knit Beanie", "price": 65, "desc": "Softest touch for cold winter evenings."},
            ],
            "Home": [
                {"name": "Smart Adjustable Standing Desk", "price": 450, "desc": "Dual motor for smooth height transitions."},
                {"name": "Memory Foam Orthopedic Pillow", "price": 65, "desc": "Perfect support for side and back sleepers."},
                {"name": "Abstract Canvas Wall Art", "price": 110, "desc": "Large modern art piece for living rooms."},
                {"name": "Ceramic Essential Oil Diffuser", "price": 45, "desc": "Ultrasonic mist with 7 color LED lights."},
                {"name": "Egyptian Cotton Towel Set", "price": 80, "desc": "Thick, plush, and highly absorbent towels."},
                {"name": "Modern Floor Lamp - Brass", "price": 130, "desc": "Elegant curve design for reading nooks."},
                {"name": "Velvet Throw Blanket", "price": 35, "desc": "Incredibly soft and warm for sofa nights."},
                {"name": "Indoor Green Monstera Plant", "price": 55, "desc": "Live plant to brighten your indoor space."},
                {"name": "Geometric Area Rug 5x7", "price": 150, "desc": "Low pile, easy to clean modern rug."},
                {"name": "Solid Oak Coffee Table", "price": 280, "desc": "Minimalist Scandi-style furniture."},
            ],
            "Home & Kitchen": [
                {"name": "Professional Air Fryer 5QT", "price": 120, "desc": "Healthy frying with 360-degree heat circulation."},
                {"name": "12-Piece Ceramic Cookware Set", "price": 250, "desc": "Non-stick surfaces with heat-resistant handles."},
                {"name": "Smart Coffee Maker - WiFi", "price": 180, "desc": "Schedule your brew via mobile app."},
                {"name": "Professional Chef's Knife", "price": 95, "desc": "High-carbon German steel, razor sharp."},
                {"name": "Cast Iron Dutch Oven 6QT", "price": 140, "desc": "Perfect for slow cooking and sourdough."},
                {"name": "Electric Gooseneck Kettle", "price": 75, "desc": "Precision pour for better hand-drip coffee."},
                {"name": "AeroPress Coffee Maker", "price": 40, "desc": "Iconic immersion brewer for travel and home."},
                {"name": "Bamboo Fiber Cutting Board", "price": 30, "desc": "Sustainable, knife-friendly cutting surface."},
                {"name": "High-Power Countertop Blender", "price": 160, "desc": "Crush ice and make smoothies in seconds."},
                {"name": "Insulated Food Container Set", "price": 50, "desc": "Keep meals hot or cold for hours."},
            ],
            "Sports": [
                {"name": "Pro Carbon Road Bike", "price": 1800, "desc": "Ultralight frame for racing and endurance."},
                {"name": "Durable Yoga Mat 6mm", "price": 45, "desc": "Non-slip grip for intense yoga sessions."},
                {"name": "Adjustable Dumbbell Set 50lb", "price": 299, "desc": "Replace 15 pairs of weights with one dial."},
                {"name": "Self-Cleaning Water Bottle", "price": 70, "desc": "UV-C LED technology purifies water in 60s."},
                {"name": "Basketball Pro Series G7", "price": 60, "desc": "Official size and weight with indoor/outdoor grip."},
                {"name": "Lightweight Running Shoes", "price": 110, "desc": "Reactive cushioning for long-distance comfort."},
                {"name": "Outdoor Camping Tent 4-Person", "price": 240, "desc": "Weatherproof dual-layer for family trips."},
                {"name": "Tennis Racket Elite Series", "price": 190, "desc": "Graphene frame for power and control."},
                {"name": "Portable Pickleball Set", "price": 130, "desc": "Complete net, paddles, and balls for any court."},
                {"name": "Hydration Pack - 2L Bladder", "price": 55, "desc": "Comfortable backpack for cycling and hiking."},
            ],
            "Books": [
                {"name": "The AI Revolution", "price": 25, "desc": "Exploring the future of machine intelligence."},
                {"name": "Mastering Python for Data", "price": 45, "desc": "Advanced techniques for data engineering."},
                {"name": "Minimalism in Design", "price": 35, "desc": "A visual guide to subtractive aesthetics."},
                {"name": "Historical Atlas of the World", "price": 50, "desc": "Detailed maps of human history."},
                {"name": "Modern Architecture Wonders", "price": 60, "desc": "Stunning photography of global structures."},
                {"name": "Healthy Cooking Unlocked", "price": 30, "desc": "Nutritious recipes for a busy lifestyle."},
                {"name": "Startup Scale: The Secret", "price": 28, "desc": "Growth strategies from Silicon Valley."},
                {"name": "Mystery of the Silent Hub", "price": 15, "desc": "A gripping sci-fi detective novel."},
                {"name": "Mindfulness & Growth", "price": 20, "desc": "Daily practices for mental clarity."},
                {"name": "Coffee Table Travel Guide", "price": 55, "desc": "100 bucket-list destinations around the world."},
            ],
            "General": [
                {"name": "Reusable Smart Notebook", "price": 30, "desc": "Scan and upload your notes to the cloud."},
                {"name": "LED Moon Lamp - Rechargeable", "price": 25, "desc": "3D printed moon surface with adjustable glow."},
                {"name": "Universal Travel Adapter", "price": 20, "desc": "Works in over 150 countries with USB-C ports."},
                {"name": "Desktop Fidget Cube Pro", "price": 15, "desc": "Satisfying clicks and rolls for focus."},
                {"name": "Self-Inking Signature Stamp", "price": 35, "desc": "Customized for your business needs."},
                {"name": "Miniature Zen Garden Kit", "price": 40, "desc": "Find peace at your office desk."},
                {"name": "Bamboo Desk Organizer Set", "price": 45, "desc": "Keep your workspace tidy and eco-friendly."},
                {"name": "Color Changing Smart Bulbs", "price": 50, "desc": "Control via voice or app (Pack of 2)."},
                {"name": "Noise Masking Sleep Buds", "price": 150, "desc": "Block out snores and city traffic noise."},
                {"name": "Pocket Film Projector", "price": 120, "desc": "Take the cinema anywhere with this tiny device."},
            ]
        }

        session = requests.Session()
        total_created = 0

        for cat_name, products in data.items():
            # Ensure category exists
            category, _ = Category.objects.get_or_create(
                name=cat_name,
                defaults={'slug': slugify(cat_name)}
            )
            
            self.stdout.write(f"\n--- Seeding Category: {cat_name} ---")

            for p_info in products:
                slug = slugify(p_info['name'])
                
                # Check if product exists
                if Product.objects.filter(slug=slug).exists():
                    self.stdout.write(f"Skipping (exists): {p_info['name']}")
                    continue

                # Fetch unique image from Unsplash
                img_keyword = p_info['name'].split()[0].lower() # Simple keyword
                img_url = f"https://source.unsplash.com/featured/800x600?{img_keyword},product"
                
                try:
                    img_response = session.get(img_url, timeout=10)
                    if img_response.status_code == 200:
                        image_content = ContentFile(img_response.content)
                        image_name = f"{slug}.jpg"
                    else:
                        self.stdout.write(self.style.WARNING(f"Could not fetch image for {p_info['name']}"))
                        image_content = None
                except Exception as e:
                    self.stdout.write(self.style.WARNING(f"Image fetch error: {e}"))
                    image_content = None

                product = Product(
                    vendor=vendor,
                    category=category,
                    name=p_info['name'],
                    slug=slug,
                    description=p_info['desc'],
                    price=p_info['price'],
                    stock=random.randint(10, 100),
                    status='approved',
                    is_active=True
                )
                
                if image_content:
                    product.image.save(image_name, image_content, save=False)
                
                product.save()
                total_created += 1
                self.stdout.write(f"Created: {p_info['name']} (${p_info['price']})")

        self.stdout.write(self.style.SUCCESS(f"\nDONE: Successfully seeded {total_created} high-quality products!"))
