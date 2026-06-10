"""
Product Recommendation Engine — Content-based filtering using cosine similarity.
Uses product attributes (name, description, category, tags) to compute similarity.
"""
import logging
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from apps.products.models import Product

logger = logging.getLogger(__name__)


def _build_product_text(product) -> str:
    """Build a combined text representation of a product for TF-IDF."""
    parts = [
        product.name or '',
        product.description or '',
        product.category.name if product.category else '',
        product.tags or '',
    ]
    return ' '.join(parts).strip()


def get_similar_products(product_id: int, limit: int = 8) -> list:
    """
    Get similar products using content-based filtering with TF-IDF + cosine similarity.

    Args:
        product_id: ID of the reference product
        limit: Number of recommendations to return

    Returns:
        List of product IDs sorted by similarity (most similar first)
    """
    products = list(
        Product.objects.filter(
            status=Product.Status.APPROVED, is_active=True
        ).select_related('category')
    )

    if len(products) < 2:
        return []

    # Find the target product index
    target_idx = None
    product_texts = []
    product_ids = []

    for i, p in enumerate(products):
        product_ids.append(p.id)
        product_texts.append(_build_product_text(p))
        if p.id == product_id:
            target_idx = i

    if target_idx is None:
        return []

    try:
        # Build TF-IDF matrix
        vectorizer = TfidfVectorizer(stop_words='english', max_features=5000)
        tfidf_matrix = vectorizer.fit_transform(product_texts)

        # Compute cosine similarity with target product
        similarities = cosine_similarity(
            tfidf_matrix[target_idx:target_idx + 1], tfidf_matrix
        ).flatten()

        # Sort by similarity (exclude self)
        similar_indices = similarities.argsort()[::-1]
        recommendations = []
        for idx in similar_indices:
            if idx != target_idx and len(recommendations) < limit:
                recommendations.append(product_ids[idx])

        return recommendations
    except Exception as e:
        logger.error(f"Recommendation engine error: {e}")
        return []


def get_personalized_recommendations(user, limit: int = 12) -> list:
    """
    Get personalized recommendations based on user's order history and wishlist.
    Uses content similarity with products the user has interacted with.
    """
    from apps.orders.models import OrderItem
    from apps.products.models import Wishlist

    # Collect products the user has interacted with
    ordered_product_ids = list(
        OrderItem.objects.filter(
            order__customer=user
        ).values_list('product_id', flat=True).distinct()
    )
    wishlisted_product_ids = list(
        Wishlist.objects.filter(
            user=user
        ).values_list('product_id', flat=True)
    )

    interacted_ids = set(ordered_product_ids + wishlisted_product_ids)

    if not interacted_ids:
        # No history — return popular products
        return list(
            Product.objects.filter(
                status=Product.Status.APPROVED, is_active=True
            ).order_by('-created_at').values_list('id', flat=True)[:limit]
        )

    # Get similar products for each interacted product
    all_recommendations = []
    for pid in list(interacted_ids)[:5]:  # Limit to avoid heavy computation
        similar = get_similar_products(pid, limit=6)
        all_recommendations.extend(similar)

    # Remove duplicates and products already interacted with
    seen = set()
    unique_recs = []
    for pid in all_recommendations:
        if pid not in seen and pid not in interacted_ids:
            seen.add(pid)
            unique_recs.append(pid)

    return unique_recs[:limit]
