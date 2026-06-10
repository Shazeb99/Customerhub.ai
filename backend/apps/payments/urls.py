from django.urls import path
from . import views

urlpatterns = [
    path('simulate/', views.SimulatePaymentView.as_view(), name='simulate-payment'),
    path('detail/<int:order_id>/', views.PaymentDetailView.as_view(), name='payment-detail'),
]
