from django.urls import path
from . import views

urlpatterns = [
    # Chatbot
    path('chat/', views.ChatbotView.as_view(), name='chatbot'),
    path('chat/history/<str:session_id>/', views.ChatHistoryView.as_view(), name='chat-history'),

    # Recommendations
    path('recommendations/product/<int:product_id>/', views.ProductRecommendationView.as_view(), name='product-recommendations'),
    path('recommendations/personalized/', views.PersonalizedRecommendationView.as_view(), name='personalized-recommendations'),
    path('price-prediction/<int:product_id>/', views.PricePredictionView.as_view(), name='price-prediction'),

    # FAQ
    path('faq/', views.FAQListView.as_view(), name='faq-list'),
    path('faq/manage/', views.FAQManageView.as_view(), name='faq-manage'),
    path('faq/manage/<int:pk>/', views.FAQDetailView.as_view(), name='faq-detail'),
    path('smart-search/', views.SmartSearchView.as_view(), name='smart-search'),
]
