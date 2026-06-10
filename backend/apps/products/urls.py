from django.urls import path
from . import views

urlpatterns = [
    # Public
    path('categories/', views.CategoryListView.as_view(), name='category-list'),
    path('categories/<slug:slug>/', views.CategoryDetailView.as_view(), name='category-detail'),
    path('', views.ProductListView.as_view(), name='product-list'),
    path('<slug:slug>/', views.ProductDetailView.as_view(), name='product-detail'),

    # Reviews
    path('<int:product_id>/reviews/', views.ProductReviewListView.as_view(), name='product-reviews'),
    path('<int:product_id>/reviews/create/', views.ProductReviewCreateView.as_view(), name='review-create'),

    # Vendor
    path('vendor/my-products/', views.VendorProductListView.as_view(), name='vendor-products'),
    path('vendor/my-products/<int:pk>/', views.VendorProductDetailView.as_view(), name='vendor-product-detail'),

    # Admin
    path('admin/all/', views.AdminProductListView.as_view(), name='admin-products'),
    path('admin/<int:pk>/approval/', views.AdminProductApprovalView.as_view(), name='admin-product-approval'),

    # Wishlist
    path('wishlist/', views.WishlistView.as_view(), name='wishlist'),
    path('wishlist/<int:pk>/', views.WishlistDeleteView.as_view(), name='wishlist-delete'),
]
