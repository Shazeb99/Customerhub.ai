from django.urls import path
from . import views

urlpatterns = [
    path('vendor/', views.VendorAnalyticsView.as_view(), name='vendor-analytics'),
    path('admin/', views.AdminAnalyticsView.as_view(), name='admin-analytics'),
]
