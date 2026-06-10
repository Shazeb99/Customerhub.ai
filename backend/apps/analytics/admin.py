from django.contrib import admin
from .models import SalesReport


@admin.register(SalesReport)
class SalesReportAdmin(admin.ModelAdmin):
    list_display = ('vendor', 'period', 'total_orders', 'total_revenue', 'created_at')
    list_filter = ('period',)
