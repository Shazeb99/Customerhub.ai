from django.db import models
from django.conf import settings


class SalesReport(models.Model):
    """Cached sales report for vendors."""
    vendor = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='sales_reports'
    )
    period = models.CharField(max_length=20)  # e.g., '2024-01', 'weekly'
    total_orders = models.IntegerField(default=0)
    total_revenue = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    total_items_sold = models.IntegerField(default=0)
    report_data = models.JSONField(default=dict)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'sales_reports'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.vendor.email} - {self.period}"
