from django.urls import path
from .views import RewardStatusView, SpinWheelView, ScratchCardView, ReferralView

urlpatterns = [
    path('status/', RewardStatusView.as_view(), name='reward-status'),
    path('spin-wheel/', SpinWheelView.as_view(), name='spin-wheel'),
    path('scratch-card/', ScratchCardView.as_view(), name='scratch-card'),
    path('apply-referral/', ReferralView.as_view(), name='apply-referral'),
]
