from django.core.management.base import BaseCommand
from apps.products.models import Product
from apps.ai_engine.models import ProductPriceHistory
import random
from django.utils import timezone
from datetime import timedelta

class Command(BaseCommand):
    help = 'Seed product price history for prediction demo'

    def handle(self, *args, **options):
        products = Product.objects.all()
        history_created = 0

        for product in products:
            # Create 10-15 historical price points for each product
            current_price = float(product.price)
            for i in range(15, 0, -1):
                recorded_at = timezone.now() - timedelta(days=i*2)
                # Random walk the price
                current_price *= (1 + random.uniform(-0.05, 0.05))
                ProductPriceHistory.objects.get_or_create(
                    product=product,
                    price=round(current_price, 2),
                    defaults={'recorded_at': recorded_at}
                )
                history_created += 1
        
        self.stdout.write(self.style.SUCCESS(f'Successfully seeded {history_created} price history points'))
