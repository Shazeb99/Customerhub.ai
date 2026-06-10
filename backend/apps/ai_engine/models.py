from django.db import models
from django.conf import settings


class ChatMessage(models.Model):
    """Store chatbot conversation history."""

    class Sender(models.TextChoices):
        USER = 'user', 'User'
        BOT = 'bot', 'Bot'

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE,
        related_name='chat_messages', null=True, blank=True
    )
    session_id = models.CharField(max_length=100)
    sender = models.CharField(max_length=5, choices=Sender.choices)
    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'chat_messages'
        ordering = ['created_at']

    def __str__(self):
        return f"[{self.sender}] {self.message[:50]}"


class FAQEntry(models.Model):
    """FAQ entries for the chatbot."""
    question = models.TextField()
    answer = models.TextField()
    category = models.CharField(max_length=100, blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'faq_entries'
        ordering = ['category', '-created_at']

    def __str__(self):
        return self.question[:80]


class ProductPriceHistory(models.Model):
    """Stores historical prices of products for trend analysis and prediction."""
    product = models.ForeignKey('products.Product', on_delete=models.CASCADE, related_name='price_history')
    price = models.DecimalField(max_digits=10, decimal_places=2)
    recorded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'product_price_history'
        ordering = ['-recorded_at']

    def __str__(self):
        return f"{self.product.name} - {self.price} at {self.recorded_at}"
