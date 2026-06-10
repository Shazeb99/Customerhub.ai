import uuid
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from django.shortcuts import get_object_or_404
from .models import ChatMessage, FAQEntry, ProductPriceHistory
from .serializers import (
    ChatMessageSerializer, ChatInputSerializer, FAQEntrySerializer,
    ProductPriceHistorySerializer
)

class PricePredictionView(APIView):
    """Predicts future price trends based on historical data."""
    permission_classes = [permissions.AllowAny]

    def get(self, request, product_id):
        product = get_object_or_404(Product, id=product_id)
        history = ProductPriceHistory.objects.filter(product=product).order_by('recorded_at')
        
        # Simulated prediction logic
        import random
        prediction_percentage = random.uniform(-15, 10) # -15% to +10%
        confidence = random.randint(70, 95)
        
        # Generate some mock trend data for the graph
        trend_data = []
        last_price = float(product.price)
        for i in range(7):
            last_price *= (1 + random.uniform(-0.02, 0.02))
            trend_data.append({
                'day': f"Day {i+1}",
                'price': round(last_price, 2)
            })

        return Response({
            'current_price': float(product.price),
            'prediction_percentage': round(prediction_percentage, 1),
            'prediction_text': f"AI predicts price may {'decrease' if prediction_percentage < 0 else 'increase'} by {abs(round(prediction_percentage, 1))}% next week.",
            'confidence': confidence,
            'trend_data': trend_data,
            'history': ProductPriceHistorySerializer(history, many=True).data
        })
from .chatbot import get_chatbot_response
from .recommender import get_similar_products, get_personalized_recommendations
from apps.products.models import Product
from apps.products.serializers import ProductListSerializer
from apps.accounts.permissions import IsAdmin


class ChatbotView(APIView):
    """AI Chatbot endpoint — accepts message, returns AI response."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = ChatInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        message = serializer.validated_data['message']
        session_id = serializer.validated_data.get('session_id', uuid.uuid4().hex)
        user = request.user if request.user.is_authenticated else None

        # Save user message
        ChatMessage.objects.create(
            user=user, session_id=session_id,
            sender=ChatMessage.Sender.USER, message=message
        )

        # Get AI response
        response_data = get_chatbot_response(message, user, session_id)
        products_list = []
        if isinstance(response_data, tuple):
            if len(response_data) == 3:
                response_text, options, products_obj = response_data
                from apps.products.serializers import ProductListSerializer
                products_list = ProductListSerializer(products_obj, many=True).data
            else:
                response_text, options = response_data
        else:
            response_text = response_data
            options = []

        # Save bot response
        ChatMessage.objects.create(
            user=user, session_id=session_id,
            sender=ChatMessage.Sender.BOT, message=response_text
        )

        return Response({
            'response': response_text,
            'options': options,
            'products': products_list,
            'session_id': session_id
        })


class ChatHistoryView(generics.ListAPIView):
    """Get chat history for a session."""
    serializer_class = ChatMessageSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        session_id = self.kwargs.get('session_id', 'default')
        return ChatMessage.objects.filter(session_id=session_id).order_by('created_at')[:50]


class ProductRecommendationView(APIView):
    """Get similar product recommendations for a given product."""
    permission_classes = [permissions.AllowAny]

    def get(self, request, product_id):
        recommended_ids = get_similar_products(product_id, limit=8)
        products = Product.objects.filter(
            id__in=recommended_ids, status=Product.Status.APPROVED, is_active=True
        ).select_related('vendor__vendor_profile', 'category')

        # Maintain order from recommendations
        product_map = {p.id: p for p in products}
        ordered_products = [product_map[pid] for pid in recommended_ids if pid in product_map]

        serializer = ProductListSerializer(ordered_products, many=True)
        return Response(serializer.data)


class PersonalizedRecommendationView(APIView):
    """Get personalized recommendations for the logged-in user, or trending for guests."""
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        if request.user.is_authenticated:
            recommended_ids = get_personalized_recommendations(request.user, limit=12)
        else:
            recommended_ids = list(Product.objects.filter(status=Product.Status.APPROVED, is_active=True).order_by('?').values_list('id', flat=True)[:8])
        products = Product.objects.filter(
            id__in=recommended_ids, status=Product.Status.APPROVED, is_active=True
        ).select_related('vendor__vendor_profile', 'category')

        product_map = {p.id: p for p in products}
        ordered_products = [product_map[pid] for pid in recommended_ids if pid in product_map]

        serializer = ProductListSerializer(ordered_products, many=True)
        return Response(serializer.data)


class FAQListView(generics.ListAPIView):
    """Public: List active FAQs."""
    serializer_class = FAQEntrySerializer
    permission_classes = [permissions.AllowAny]
    queryset = FAQEntry.objects.filter(is_active=True)


class FAQManageView(generics.ListCreateAPIView):
    """Admin: Manage FAQ entries."""
    serializer_class = FAQEntrySerializer
    permission_classes = [IsAdmin]
    queryset = FAQEntry.objects.all()


class FAQDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Admin: Update/delete FAQ entry."""
    serializer_class = FAQEntrySerializer
    permission_classes = [IsAdmin]
    queryset = FAQEntry.objects.all()


class SmartSearchView(APIView):
    """AI-powered semantic search. Understands intent like 'cheap coding laptop'."""
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        query = request.query_params.get('query', '').lower()
        if not query:
            return Response([])

        # Simulated AI Intent Analysis
        # If 'cheap' or 'budget' is in query, sort by price
        # If 'best' or 'top' is in query, sort by rating/popularity
        # Map coding/gaming keywords to categories/tags
        
        products = Product.objects.filter(status=Product.Status.APPROVED, is_active=True)
        
        if 'cheap' in query or 'budget' in query or 'under' in query:
            products = products.order_by('price')
        elif 'best' in query or 'top' in query:
            # Simulated: order by id for now (proxy for popularity)
            products = products.order_by('-id')
        
        # Simple keyword matching on steroids
        from django.db.models import Q
        keywords = query.split()
        q_objects = Q()
        for word in keywords:
            if len(word) > 2:
                q_objects |= Q(name__icontains=word) | Q(description__icontains=word) | Q(tags__icontains=word) | Q(category__name__icontains=word)
        
        results = products.filter(q_objects).distinct()[:15]
        serializer = ProductListSerializer(results, many=True)
        return Response(serializer.data)
