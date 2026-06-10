from rest_framework import serializers
from .models import RewardAccount, RewardActivity, Badge, UserBadge, Referral

class RewardAccountSerializer(serializers.ModelSerializer):
    tier_display = serializers.CharField(source='get_tier_display', read_only=True)
    
    class Meta:
        model = RewardAccount
        fields = [
            'points', 'lifetime_points', 'tier', 'tier_display', 
            'cashback_earned', 'referral_code'
        ]

class RewardActivitySerializer(serializers.ModelSerializer):
    type_display = serializers.CharField(source='get_activity_type_display', read_only=True)
    
    class Meta:
        model = RewardActivity
        fields = ['activity_type', 'type_display', 'points', 'description', 'created_at']

class BadgeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Badge
        fields = ['id', 'name', 'description', 'icon_type']

class UserBadgeSerializer(serializers.ModelSerializer):
    badge = BadgeSerializer(read_only=True)
    
    class Meta:
        model = UserBadge
        fields = ['badge', 'earned_at']
