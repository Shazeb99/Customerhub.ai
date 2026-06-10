from django.contrib import admin
from .models import ChatMessage, FAQEntry


@admin.register(ChatMessage)
class ChatMessageAdmin(admin.ModelAdmin):
    list_display = ('session_id', 'sender', 'message', 'created_at')
    list_filter = ('sender',)
    search_fields = ('message',)


@admin.register(FAQEntry)
class FAQEntryAdmin(admin.ModelAdmin):
    list_display = ('question', 'category', 'is_active', 'created_at')
    list_filter = ('category', 'is_active')
