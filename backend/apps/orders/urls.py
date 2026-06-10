from django.urls import path
from . import views

urlpatterns = [
    # Cart
    path('cart/', views.CartView.as_view(), name='cart'),
    path('cart/add/', views.CartAddItemView.as_view(), name='cart-add'),
    path('cart/update/<int:pk>/', views.CartUpdateItemView.as_view(), name='cart-update'),
    path('cart/remove/<int:pk>/', views.CartRemoveItemView.as_view(), name='cart-remove'),
    path('cart/clear/', views.CartClearView.as_view(), name='cart-clear'),

    # Customer orders
    path('', views.OrderCreateView.as_view(), name='order-create'),
    path('my-orders/', views.CustomerOrderListView.as_view(), name='customer-orders'),
    path('my-orders/<int:pk>/', views.CustomerOrderDetailView.as_view(), name='customer-order-detail'),

    # Vendor orders
    path('vendor/', views.VendorOrderListView.as_view(), name='vendor-orders'),
    path('vendor/<int:pk>/status/', views.VendorOrderStatusUpdateView.as_view(), name='vendor-order-status'),

    # Admin orders
    path('admin/all/', views.AdminOrderListView.as_view(), name='admin-orders'),
    path('admin/<int:pk>/status/', views.AdminOrderStatusUpdateView.as_view(), name='admin-order-status'),
]
