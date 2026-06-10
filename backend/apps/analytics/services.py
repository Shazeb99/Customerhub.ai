"""
Analytics computation logic for vendor and admin dashboards.
"""
from django.db.models import Sum, Count, Avg, F, Q
from django.db.models.functions import TruncMonth, TruncWeek, TruncDate
from django.utils import timezone
from datetime import timedelta

from apps.orders.models import Order, OrderItem
from apps.products.models import Product, ProductReview
from apps.accounts.models import User, VendorProfile


def get_vendor_analytics(vendor_user):
    """Generate analytics data for a vendor's dashboard."""
    now = timezone.now()
    thirty_days_ago = now - timedelta(days=30)
    seven_days_ago = now - timedelta(days=7)

    # Filter vendor's order items
    vendor_items = OrderItem.objects.filter(vendor=vendor_user)
    vendor_orders = Order.objects.filter(items__vendor=vendor_user).distinct()

    # Overall stats
    total_products = Product.objects.filter(vendor=vendor_user).count()
    active_products = Product.objects.filter(
        vendor=vendor_user, status='approved', is_active=True
    ).count()
    total_orders = vendor_orders.count()
    total_revenue = vendor_items.aggregate(
        total=Sum('subtotal')
    )['total'] or 0

    # Last 30 days
    recent_items = vendor_items.filter(order__created_at__gte=thirty_days_ago)
    monthly_revenue = recent_items.aggregate(total=Sum('subtotal'))['total'] or 0
    monthly_orders = vendor_orders.filter(created_at__gte=thirty_days_ago).count()

    # Last 7 days
    weekly_items = vendor_items.filter(order__created_at__gte=seven_days_ago)
    weekly_revenue = weekly_items.aggregate(total=Sum('subtotal'))['total'] or 0

    # Revenue trend (last 30 days, grouped by date)
    revenue_trend = list(
        vendor_items.filter(
            order__created_at__gte=thirty_days_ago
        ).annotate(
            date=TruncDate('order__created_at')
        ).values('date').annotate(
            revenue=Sum('subtotal'),
            orders=Count('order', distinct=True)
        ).order_by('date')
    )

    # Top selling products
    top_products = list(
        vendor_items.values(
            'product_name'
        ).annotate(
            total_sold=Sum('quantity'),
            total_revenue=Sum('subtotal')
        ).order_by('-total_sold')[:5]
    )

    # Order status breakdown
    order_statuses = dict(
        vendor_orders.values_list('status').annotate(count=Count('id')).order_by('status')
    )

    # Average rating
    avg_rating = ProductReview.objects.filter(
        product__vendor=vendor_user
    ).aggregate(avg=Avg('rating'))['avg'] or 0

    return {
        'total_products': total_products,
        'active_products': active_products,
        'total_orders': total_orders,
        'total_revenue': float(total_revenue),
        'monthly_revenue': float(monthly_revenue),
        'monthly_orders': monthly_orders,
        'weekly_revenue': float(weekly_revenue),
        'revenue_trend': [
            {'date': str(item['date']), 'revenue': float(item['revenue']), 'orders': item['orders']}
            for item in revenue_trend
        ],
        'top_products': [
            {'name': item['product_name'], 'sold': item['total_sold'],
             'revenue': float(item['total_revenue'])}
            for item in top_products
        ],
        'order_statuses': order_statuses,
        'average_rating': round(float(avg_rating), 1),
    }


def get_admin_analytics():
    """Generate analytics data for the admin dashboard."""
    now = timezone.now()
    thirty_days_ago = now - timedelta(days=30)

    # Platform stats
    total_users = User.objects.count()
    total_customers = User.objects.filter(role='customer').count()
    total_vendors = User.objects.filter(role='vendor').count()
    pending_vendors = VendorProfile.objects.filter(status='pending').count()
    total_products = Product.objects.count()
    pending_products = Product.objects.filter(status='pending').count()
    total_orders = Order.objects.count()
    total_revenue = Order.objects.filter(
        payment_status='paid'
    ).aggregate(total=Sum('total'))['total'] or 0

    # Monthly stats
    monthly_orders = Order.objects.filter(created_at__gte=thirty_days_ago).count()
    monthly_revenue = Order.objects.filter(
        created_at__gte=thirty_days_ago, payment_status='paid'
    ).aggregate(total=Sum('total'))['total'] or 0

    # Revenue trend (last 30 days)
    revenue_trend = list(
        Order.objects.filter(
            created_at__gte=thirty_days_ago, payment_status='paid'
        ).annotate(
            date=TruncDate('created_at')
        ).values('date').annotate(
            revenue=Sum('total'),
            orders=Count('id')
        ).order_by('date')
    )

    # User registration trend
    user_trend = list(
        User.objects.filter(
            created_at__gte=thirty_days_ago
        ).annotate(
            date=TruncDate('created_at')
        ).values('date').annotate(
            count=Count('id')
        ).order_by('date')
    )

    # Order status breakdown
    order_statuses = dict(
        Order.objects.values_list('status').annotate(count=Count('id')).order_by('status')
    )

    # Top vendors by revenue
    top_vendors = list(
        OrderItem.objects.values(
            vendor_email=F('vendor__email'),
        ).annotate(
            total_revenue=Sum('subtotal'),
            total_orders=Count('order', distinct=True)
        ).order_by('-total_revenue')[:5]
    )

    return {
        'total_users': total_users,
        'total_customers': total_customers,
        'total_vendors': total_vendors,
        'pending_vendors': pending_vendors,
        'total_products': total_products,
        'pending_products': pending_products,
        'total_orders': total_orders,
        'total_revenue': float(total_revenue),
        'monthly_orders': monthly_orders,
        'monthly_revenue': float(monthly_revenue),
        'revenue_trend': [
            {'date': str(item['date']), 'revenue': float(item['revenue']), 'orders': item['orders']}
            for item in revenue_trend
        ],
        'user_trend': [
            {'date': str(item['date']), 'count': item['count']}
            for item in user_trend
        ],
        'order_statuses': order_statuses,
        'top_vendors': [
            {'email': item['vendor_email'], 'revenue': float(item['total_revenue']),
             'orders': item['total_orders']}
            for item in top_vendors
        ],
    }
