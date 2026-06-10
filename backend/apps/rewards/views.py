import random
from rest_framework import views, status, permissions
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from .models import RewardAccount, RewardActivity, Badge, UserBadge, Referral
from .serializers import (
    RewardAccountSerializer, RewardActivitySerializer, UserBadgeSerializer
)

class RewardStatusView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        account, created = RewardAccount.objects.get_or_create(user=request.user)
        activities = RewardActivity.objects.filter(user=request.user)[:10]
        badges = UserBadge.objects.filter(user=request.user)
        
        return Response({
            'account': RewardAccountSerializer(account).data,
            'recent_activities': RewardActivitySerializer(activities, many=True).data,
            'badges': UserBadgeSerializer(badges, many=True).data
        })

class SpinWheelView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        rewards = [
            {'points': 10, 'label': '10 Points'},
            {'points': 50, 'label': '50 Points'},
            {'points': 100, 'label': '100 Points'},
            {'points': 0, 'label': 'Try Again'},
            {'points': 5, 'label': '5 Points'},
            {'points': 25, 'label': '25 Points'},
        ]
        result = random.choice(rewards)
        
        if result['points'] > 0:
            account, _ = RewardAccount.objects.get_or_create(user=request.user)
            account.points += result['points']
            account.lifetime_points += result['points']
            account.save()
            
            RewardActivity.objects.create(
                user=request.user,
                activity_type=RewardActivity.ActivityType.SPIN_WHEEL,
                points=result['points'],
                description=f"Won {result['label']} from Daily Spin!"
            )
            
        return Response({
            'success': True,
            'result': result,
            'new_balance': account.points if result['points'] > 0 else None
        })

class ScratchCardView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        # Only allow after an order? For now, just a demo
        points = random.choice([50, 100, 150, 200, 500])
        account, _ = RewardAccount.objects.get_or_create(user=request.user)
        account.points += points
        account.lifetime_points += points
        account.save()
        
        RewardActivity.objects.create(
            user=request.user,
            activity_type=RewardActivity.ActivityType.SCRATCH_CARD,
            points=points,
            description=f"Scratched and won {points} points!"
        )
        
        return Response({
            'success': True,
            'points': points,
            'new_balance': account.points
        })

class ReferralView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        code = request.data.get('code')
        if not code:
            return Response({'error': 'Code is required'}, status=status.HTTP_400_BAD_REQUEST)
            
        try:
            referrer_account = RewardAccount.objects.get(referral_code=code)
            if referrer_account.user == request.user:
                return Response({'error': 'Cannot refer yourself'}, status=status.HTTP_400_BAD_REQUEST)
                
            # Check if user already used a code
            if Referral.objects.filter(referred_user=request.user).exists():
                return Response({'error': 'You have already used a referral code'}, status=status.HTTP_400_BAD_REQUEST)
                
            # Grant points to both
            points = 200
            
            # Referrer
            referrer_account.points += points
            referrer_account.lifetime_points += points
            referrer_account.save()
            RewardActivity.objects.create(
                user=referrer_account.user,
                activity_type=RewardActivity.ActivityType.REFERRAL,
                points=points,
                description=f"Referral bonus for inviting {request.user.email}"
            )
            
            # Referred User
            user_account, _ = RewardAccount.objects.get_or_create(user=request.user)
            user_account.points += points
            user_account.lifetime_points += points
            user_account.save()
            RewardActivity.objects.create(
                user=request.user,
                activity_type=RewardActivity.ActivityType.REFERRAL,
                points=points,
                description=f"Referral bonus for joining via {referrer_account.user.email}"
            )
            
            Referral.objects.create(
                referrer=referrer_account.user,
                referred_user=request.user,
                code_used=code,
                status='completed'
            )
            
            return Response({'success': True, 'message': 'Referral code applied! 200 points added.'})
            
        except RewardAccount.DoesNotExist:
            return Response({'error': 'Invalid referral code'}, status=status.HTTP_400_BAD_REQUEST)
