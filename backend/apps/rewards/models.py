from django.db import models
from django.conf import settings
from django.utils import timezone

class RewardAccount(models.Model):
    """Stores user reward balance and membership status."""
    
    class Tier(models.TextChoices):
        BRONZE = 'bronze', 'Bronze Member 🥉'
        SILVER = 'silver', 'Silver Member 🥈'
        GOLD = 'gold', 'Gold Member 🥇'
        PLATINUM = 'platinum', 'Platinum Member 💎'

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, 
        related_name='reward_account'
    )
    points = models.IntegerField(default=0)
    lifetime_points = models.IntegerField(default=0)
    tier = models.CharField(
        max_length=10, choices=Tier.choices, default=Tier.BRONZE
    )
    cashback_earned = models.DecimalField(
        max_digits=10, decimal_places=2, default=0.00
    )
    referral_code = models.CharField(max_length=20, unique=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def save(self, *args, **kwargs):
        if not self.referral_code:
            import uuid
            self.referral_code = str(uuid.uuid4())[:8].upper()
        
        # Update tier based on lifetime points
        if self.lifetime_points >= 5000:
            self.tier = self.Tier.PLATINUM
        elif self.lifetime_points >= 2000:
            self.tier = self.Tier.GOLD
        elif self.lifetime_points >= 500:
            self.tier = self.Tier.SILVER
        else:
            self.tier = self.Tier.BRONZE
            
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.user.email} - {self.points} pts ({self.tier})"

class RewardActivity(models.Model):
    """History of points earned or spent."""
    
    class ActivityType(models.TextChoices):
        PURCHASE = 'purchase', 'Purchase'
        REFERRAL = 'referral', 'Referral'
        SPIN_WHEEL = 'spin_wheel', 'Spin & Win'
        SCRATCH_CARD = 'scratch_card', 'Scratch Card'
        REDEEM = 'redeem', 'Redemption'

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE,
        related_name='reward_activities'
    )
    activity_type = models.CharField(max_length=20, choices=ActivityType.choices)
    points = models.IntegerField()
    description = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name_plural = "Reward Activities"
        ordering = ['-created_at']

class Badge(models.Model):
    """Collectible achievement badges."""
    name = models.CharField(max_length=100)
    description = models.TextField()
    icon_type = models.CharField(max_length=50) # e.g. 'first_order', 'tech_explorer'
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name

class UserBadge(models.Model):
    """Badges earned by users."""
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE,
        related_name='badges'
    )
    badge = models.ForeignKey(Badge, on_delete=models.CASCADE)
    earned_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'badge')

class Referral(models.Model):
    """Tracks referral relationships."""
    referrer = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE,
        related_name='referrals_made'
    )
    referred_user = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE,
        related_name='referral_info', null=True, blank=True
    )
    code_used = models.CharField(max_length=20)
    status = models.CharField(max_length=20, default='pending') # pending, completed
    created_at = models.DateTimeField(auto_now_add=True)
