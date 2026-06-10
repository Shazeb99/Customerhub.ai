from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from apps.rewards.models import Badge, RewardAccount, UserBadge

User = get_user_model()

class Command(BaseCommand):
    help = 'Seed reward badges'

    def handle(self, *args, **options):
        badges_data = [
            {'name': 'First Order', 'description': 'Completed your very first purchase!', 'icon_type': 'first_order'},
            {'name': 'Tech Explorer', 'description': 'Explored the electronics category.', 'icon_type': 'tech_explorer'},
            {'name': 'Premium Buyer', 'description': 'Spent over ₹10,000 on the platform.', 'icon_type': 'premium_buyer'},
            {'name': 'Smart Shopper', 'description': 'Used AI insights to save money.', 'icon_type': 'smart_shopper'},
        ]

        for bd in badges_data:
            Badge.objects.get_or_create(name=bd['name'], defaults=bd)
        
        self.stdout.write(self.style.SUCCESS('Successfully seeded badges'))

        # Give test customer some points and a badge
        customer = User.objects.filter(email='customer@test.com').first()
        if customer:
            account, _ = RewardAccount.objects.get_or_create(user=customer)
            account.points = 1250
            account.lifetime_points = 1250
            account.save()
            
            badge = Badge.objects.first()
            if badge:
                UserBadge.objects.get_or_create(user=customer, badge=badge)
            
            self.stdout.write(self.style.SUCCESS('Updated test customer rewards'))
