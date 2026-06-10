from django.core.management.base import BaseCommand
from apps.products.models import Product, Category
from django.utils.text import slugify


def get_category(text):
    text = text.lower()

    if any(word in text for word in ["phone", "laptop", "tv", "camera", "headphone", "monitor", "keyboard"]):
        return "Electronics"

    elif any(word in text for word in ["shirt", "jeans", "shoes", "dress", "clothing", "t-shirt"]):
        return "Fashion"

    elif any(word in text for word in ["coffee", "tea", "snack", "food", "chocolate", "beverage"]):
        return "Food"

    elif any(word in text for word in ["watch", "bag", "wallet", "jewelry"]):
        return "Accessories"

    elif any(word in text for word in ["sofa", "table", "chair", "bed", "furniture", "kitchen", "lamp"]):
        return "Home"

    elif any(word in text for word in ["cream", "lotion", "makeup", "perfume", "beauty", "shampoo"]):
        return "Beauty"

    return "General"


class Command(BaseCommand):
    help = "Fix product categories automatically based on keyword matching"

    def handle(self, *args, **kwargs):
        products = Product.objects.all()
        count = 0

        for product in products:
            text = f"{product.name} {product.description}"
            category_name = get_category(text)

            # Handle the mandatory slug field for new categories
            category, created = Category.objects.get_or_create(
                name=category_name,
                defaults={'slug': slugify(category_name)}
            )

            if product.category != category:
                product.category = category
                product.save()
                count += 1
                self.stdout.write(f"[OK] Updated: {product.name} -> {category_name}")

        self.stdout.write(self.style.SUCCESS(f"SUCCESS: Successfully fixed {count} product categories!"))
