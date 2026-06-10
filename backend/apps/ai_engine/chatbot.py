"""
AI Chatbot Engine — Hybrid approach:
1. Rule-based pattern matching for common queries
2. FAQ matching using keyword overlap / cosine similarity
3. Optional: Sentence-transformer embeddings for semantic matching
"""
import re
import logging
from difflib import SequenceMatcher

from .models import FAQEntry

logger = logging.getLogger(__name__)

# ── Rule-Based Responses ────────────────────────────────

RULES = [
    {
        'patterns': [r'\b(hello|hi|hey|greetings)\b'],
        'response': "Hello! Welcome to Customer Hub AI. How can I help you today? You can ask about products, orders, payments, or your account."
    },
    {
        'patterns': [r'\b(bye|goodbye|see you|thanks|thank)\b'],
        'response': "Thank you for visiting Customer Hub AI! If you need anything else, feel free to ask. Have a great day!"
    },
    {
        'patterns': [r'\bhow\s+(to|do\s+i)\s+order\b', r'\bplace\s+(an?\s+)?order\b'],
        'response': "To place an order:\n1. Browse products and add items to your cart\n2. Go to your cart and click 'Checkout'\n3. Enter your shipping address\n4. Choose payment method (Cash on Delivery or Online)\n5. Confirm your order!"
    },
    {
        'patterns': [r'\btrack\s+(my\s+)?order\b', r'\border\s+status\b', r'\bwhere\s+is\s+my\s+order\b'],
        'response': "You can track your order by going to 'My Orders' in your account dashboard. Each order shows its current status: Pending → Confirmed → Processing → Shipped → Delivered."
    },
    {
        'patterns': [r'\breturn\b', r'\brefund\b', r'\bcancel\s+(my\s+)?order\b'],
        'response': "For returns or cancellations, please contact the vendor through the order details page. Orders can only be cancelled before they are shipped. Refunds are processed within 5-7 business days."
    },
    {
        'patterns': [r'\bpayment\s+method\b', r'\bhow\s+(to|do\s+i)\s+pay\b', r'\bpayment\s+option\b'],
        'response': "We support the following payment methods:\n• Cash on Delivery (COD)\n• Online Payment (Razorpay test mode)\nAll transactions are secure and encrypted."
    },
    {
        'patterns': [r'\bbecome\s+(a\s+)?vendor\b', r'\bsell\s+(on|my)\b', r'\bvendor\s+registration\b'],
        'response': "To become a vendor:\n1. Register with the 'Vendor' role\n2. Fill in your store details\n3. Wait for admin approval\n4. Once approved, you can start listing products!"
    },
    {
        'patterns': [r'\bcontact\b', r'\bsupport\b', r'\bhelp\b', r'\bcustomer\s+service\b'],
        'response': "You can reach our support team through:\n• This chatbot for quick answers\n• Email: support@customerhub.ai\n• Check our FAQ section for common questions"
    },
    {
        'patterns': [r'\b(shipping|delivery|how long|arrive)\b'],
        'response': "Shipping typically takes 3-7 business days. You'll receive a tracking number once your order is shipped!"
    },
    {
        'patterns': [r'\b(payment|pay|card|cash|cod|upi)\b'],
        'response': "We accept Cash on Delivery, Credit/Debit Cards, and UPI payments. All transactions are 100% secure."
    },
    {
        'patterns': [r'\b(return|refund|cancel|exchange)\b'],
        'response': "You can request a return or cancellation from your 'My Orders' page within 7 days of delivery. Refunds are processed to your original payment method."
    },
    {
        'patterns': [r'\b(account|login|profile|password|reset)\b'],
        'response': "You can manage your profile, change your password, and view your order history in the 'Account' section."
    },
    {
        'patterns': [r'\b(warranty|guarantee|genuine|original)\b'],
        'response': "All products on Customer Hub are 100% genuine and come with a standard manufacturer warranty unless stated otherwise."
    },
    {
        'patterns': [r'\b(coupon|discount|offer|promo|code)\b'],
        'response': "Check our 'Offers' page for the latest discounts! You can also earn reward points on every purchase to save more."
    },
    {
        'patterns': [r'\b(contact|email|phone|call|support|help|assistance)\b'],
        'response': "Our support team is available at support@customerhub.ai. You can also chat with me here anytime!"
    },
]


def rule_based_response(message: str) -> str | None:
    """Check message against rule patterns."""
    message_lower = message.lower().strip()
    for rule in RULES:
        for pattern in rule['patterns']:
            if re.search(pattern, message_lower):
                return rule['response']
    return None


# ── Dynamic Action Matching ─────────────────────────────

def action_based_response(message: str, user=None) -> str | None:
    """Check message for dynamic entity extraction requiring DB lookups."""
    message_lower = message.lower().strip()
    
    # 0. Vendor specific queries (Analytics / Stock / Regional)
    if user and user.is_authenticated and user.role == 'vendor':
        # Regional Best Seller
        if re.search(r'\b(regional|region|city|state)\b.*\b(best seller|top|demanded)\b', message_lower):
            try:
                from apps.orders.models import OrderItem
                from django.db.models import Sum
                # Group by order__state and product_name
                regional_sales = OrderItem.objects.filter(vendor=user).values(
                    'order__state', 'product_name'
                ).annotate(
                    total_sold=Sum('quantity')
                ).order_by('-total_sold')[:5]
                
                if regional_sales:
                    res = "🗺️ **Your Regional Best Sellers**:\n"
                    for item in regional_sales:
                        state = item['order__state'] or 'Unknown Region'
                        res += f"• **{item['product_name']}** - {item['total_sold']} units in {state}\n"
                    return res
                return "You don't have enough regional sales data yet."
            except Exception as e:
                logger.error(f"Error in regional best seller action: {e}")
                return "I couldn't retrieve your regional sales data."

        # Analytics / Sales Report
        if re.search(r'\b(sale report|sales|analytics|dashboard|how much did i make)\b', message_lower):
            try:
                from apps.analytics.services import get_vendor_analytics
                analytics = get_vendor_analytics(user)
                if analytics:
                    return (
                        f"📊 **Your Sales Report**:\n"
                        f"• Total Revenue: ₹{analytics.get('total_revenue', 0):,}\n"
                        f"• This Month: ₹{analytics.get('monthly_revenue', 0):,} ({analytics.get('monthly_orders', 0)} orders)\n"
                        f"• Total Products: {analytics.get('total_products', 0)}\n"
                        f"Keep up the great work!"
                    )
            except Exception as e:
                logger.error(f"Error in vendor sales action: {e}")
                return "I couldn't retrieve your sales report at this time."
                
        # Top Products / Demanded
        if re.search(r'\b(most demanded|top products|best selling)\b', message_lower):
            try:
                from apps.analytics.services import get_vendor_analytics
                analytics = get_vendor_analytics(user)
                top_products = analytics.get('top_products', [])
                if top_products:
                    res = "🏆 **Your Most Demanded Products**:\n"
                    for p in top_products[:3]:
                        res += f"• **{p['name']}** ({p['sold']} units sold)\n"
                    return res
                return "You don't have enough sales data for top products yet."
            except Exception as e:
                logger.error(f"Error in top products action: {e}")
                
        # Stock Summary & Low Stock
        if re.search(r'\b(stock|inventory|low stock|out of stock)\b', message_lower):
            try:
                from apps.products.models import Product
                products = Product.objects.filter(vendor=user)
                total = products.count()
                low_stock_qs = products.filter(stock__lt=10, stock__gt=0)
                out_of_stock_qs = products.filter(stock=0)
                
                res = f"📦 **Inventory Summary**:\n"
                res += f"• Total Listings: {total}\n"
                res += f"• Low Stock (<10): {low_stock_qs.count()} items\n"
                res += f"• Out of Stock: {out_of_stock_qs.count()} items\n"
                
                if re.search(r'\b(low stock)\b', message_lower) and low_stock_qs.exists():
                    res += "\n⚠️ **Low Stock Items**:\n"
                    for p in low_stock_qs[:3]:
                        res += f"• {p.name} ({p.stock} left)\n"
                        
                res += "\nVisit your Products dashboard to update inventory levels."
                return res
            except Exception as e:
                logger.error(f"Error in stock summary action: {e}")

    # 1. Product Search: Advanced parsing for category, budget, sorting
    if re.search(r'\b(best|find|search|show me|any|popular|new|arrival|under)\b', message_lower):
        try:
            from apps.products.models import Product, Category
            from django.db.models import Sum
            
            keyword = None
            max_price = None
            matched_category = None
            search_desc = []
            
            # Extract price
            price_match = re.search(r'under\s+(\d+)', message_lower)
            if price_match:
                max_price = price_match.group(1)
                
            # Extract category
            categories = list(Category.objects.values_list('name', flat=True))
            for cat in categories:
                if cat.lower() in message_lower:
                    matched_category = cat
                    break
                    
            # Extract keyword if no category found
            if not matched_category:
                kw_match = re.search(r'(?:best|find|show me|popular|latest)\s+([a-zA-Z0-9_]+)', message_lower)
                if kw_match and kw_match.group(1) not in ['product', 'products', 'item', 'items', 'seller', 'arrival']:
                    keyword = kw_match.group(1)
            
            # Build query
            qs = Product.objects.filter(status='approved', is_active=True)
            
            if matched_category:
                qs = qs.filter(category__name__icontains=matched_category)
                search_desc.append(f"in '{matched_category}'")
            elif keyword:
                qs = qs.filter(name__icontains=keyword)
                search_desc.append(f"'{keyword}'")
                
            if max_price:
                qs = qs.filter(price__lte=max_price)
                search_desc.append(f"under ₹{max_price}")
                
            # Determine sorting
            sort_type = "created_at"
            if re.search(r'\b(new|arrival|latest)\b', message_lower):
                qs = qs.order_by('-created_at')
                search_desc.insert(0, "newest")
                sort_type = "new"
            elif re.search(r'\b(popular|best seller|demanded)\b', message_lower):
                qs = qs.annotate(num_sold=Sum('orderitem__quantity')).order_by('-num_sold', '-created_at')
                search_desc.insert(0, "most popular")
                sort_type = "popular"
            elif re.search(r'\b(review|rated|best)\b', message_lower):
                # We sort by average_rating in python later
                search_desc.insert(0, "top rated")
                sort_type = "rating"
            else:
                qs = qs.order_by('-created_at')

            # Fetch items
            products = list(qs[:15]) # Fetch more in case we need to sort in python
            
            if sort_type == "rating":
                products.sort(key=lambda p: p.average_rating, reverse=True)
                
            products = products[:3]
            
            if products:
                desc_str = " ".join(search_desc).strip()
                if not desc_str:
                    desc_str = "products"
                res = f"Here are some {desc_str}:"
                return res, ["Main Menu"], products
            elif search_desc:
                desc_str = " ".join(search_desc)
                return f"I couldn't find any {desc_str} currently in stock. Try adjusting your search!", ["Main Menu"]
                
        except Exception as e:
            logger.error(f"Error in advanced product search action: {e}")

    # 2. Order Tracking: "track order", "where is my order"
    if re.search(r'\b(track|where is).*order\b', message_lower):
        if not user or not user.is_authenticated:
            return "Please log in to track your orders."
        try:
            from apps.orders.models import Order
            latest_order = Order.objects.filter(customer=user).order_by('-created_at').first()
            if latest_order:
                status_text = latest_order.get_status_display()
                return f"Your most recent order (#{latest_order.order_id}) is currently: **{status_text}**.\nOrdered on: {latest_order.created_at.strftime('%b %d, %Y')}."
            return "You don't have any active orders to track right now."
        except Exception as e:
            logger.error(f"Error in order tracking action: {e}")
            return "I'm having trouble fetching your orders."
            
    # 3. Return / Refund context:
    if re.search(r'\b(return|refund)\s+(my)?\s*order\b', message_lower):
        if not user or not user.is_authenticated:
             return "Please log in to process a return or refund for your orders."
        return "To return an order, please go to your Profile -> My Orders, select the specific order, and click 'Request Return'. Refunds usually take 5-7 business days."

    return None


# ── FAQ Matching ────────────────────────────────────────

def faq_match(message: str, threshold: float = 0.4) -> str | None:
    """Match message against FAQ entries using keyword similarity."""
    faqs = FAQEntry.objects.filter(is_active=True)
    if not faqs.exists():
        return None

    message_lower = message.lower()
    best_score = 0
    best_answer = None

    for faq in faqs:
        # Simple keyword overlap ratio
        score = SequenceMatcher(None, message_lower, faq.question.lower()).ratio()
        if score > best_score:
            best_score = score
            best_answer = faq.answer

    if best_score >= threshold:
        return best_answer
    return None


# ── Embedding-Based Matching (Optional) ─────────────────

_embedder = None


def get_embedder():
    """Lazy-load the sentence transformer model."""
    global _embedder
    if _embedder is None:
        try:
            from sentence_transformers import SentenceTransformer
            _embedder = SentenceTransformer('all-MiniLM-L6-v2')
            logger.info("Sentence transformer model loaded successfully.")
        except ImportError:
            logger.warning("sentence-transformers not installed. Embedding matching disabled.")
            _embedder = False
        except Exception as e:
            logger.warning(f"Could not load sentence transformer: {e}")
            _embedder = False
    return _embedder if _embedder is not False else None


def embedding_faq_match(message: str, threshold: float = 0.6) -> str | None:
    """Match using sentence embeddings for semantic similarity."""
    embedder = get_embedder()
    if embedder is None:
        return None

    from sklearn.metrics.pairwise import cosine_similarity
    import numpy as np

    faqs = FAQEntry.objects.filter(is_active=True)
    if not faqs.exists():
        return None

    questions = [faq.question for faq in faqs]
    answers = [faq.answer for faq in faqs]

    try:
        msg_embedding = embedder.encode([message])
        faq_embeddings = embedder.encode(questions)
        similarities = cosine_similarity(msg_embedding, faq_embeddings)[0]
        best_idx = int(np.argmax(similarities))

        if similarities[best_idx] >= threshold:
            return answers[best_idx]
    except Exception as e:
        logger.error(f"Embedding matching error: {e}")

    return None


# ── Conversational Flow ───────────────────────────────────

def conversational_flow_response(message: str, session_id: str, user=None):
    """Returns (response_text, options_list) or None"""
    if not session_id:
        return None
    from apps.ai_engine.models import ChatMessage
    from apps.products.models import Category
    import re
    
    message_lower = message.lower().strip()
    
    # 0. Greeting / Main Menu / Go Back
    if re.search(r'^(hi|hey|hello|greetings|start|main menu|go back|restart)$', message_lower):
        menu = "Hi! How can I help you today? Please choose an option:"
        options = ["Ask a query", "Track Order", "Support Care"]
        if user and user.is_authenticated and user.role == 'vendor':
            options.extend(["Sales Report", "Regional Best Sellers", "Stock Summary"])
        return menu, options
        
    # 1. Start shopping flow
    if re.search(r'\b(ask a query|query|buy|shop|shopping|suggest|recommend|looking for)\b', message_lower) and len(message_lower) < 30:
        categories = list(Category.objects.values_list('name', flat=True))
        if categories:
            return "I can help you find the perfect product! Please select a category to start:", categories + ["Main Menu"]

    history = list(ChatMessage.objects.filter(session_id=session_id).order_by('-created_at')[:4])
    
    if len(history) >= 2:
        last_bot_msg = history[1].message
        
        # Check if bot asked for category
        if "Please select a category to start" in last_bot_msg or "I couldn't recognize that category" in last_bot_msg:
            categories = list(Category.objects.values_list('name', flat=True))
            matched_cat = None
            for cat in categories:
                if cat.lower() in message_lower:
                    matched_cat = cat
                    break
            
            if matched_cat:
                return f"Great! You selected '{matched_cat}'. What is your budget (e.g., 'under 500'), or do you want the 'best seller' or 'newest' items?", ["Under 500", "Best Seller", "Newest", "Main Menu"]
            else:
                return "I couldn't recognize that category. Please reply with one of the listed categories.", categories + ["Main Menu"]
                
        # Check if bot asked for budget/sort
        if "What is your budget" in last_bot_msg or "I didn't quite get that. Great! You selected" in last_bot_msg:
            cat_match = re.search(r"You selected '([^']+)'", last_bot_msg)
            if cat_match:
                matched_cat = cat_match.group(1)
                combined_message = f"{matched_cat} {message}"
                res = action_based_response(combined_message, user)
                if res:
                    if isinstance(res, tuple):
                        # res could be (text, options, products)
                        if len(res) == 3:
                            return res[0], ["Main Menu"], res[2]
                        return res[0], ["Main Menu"]
                    return res, ["Main Menu"]
                # If no res, return None to let fallback handle it and repeat
                
    return None

# ── Main Chatbot Function ───────────────────────────────

def get_chatbot_response(message: str, user=None, session_id=None) -> tuple:
    """
    Get a chatbot response using the hybrid approach.
    Returns: (response_string, options_list) or (response_string, options_list, product_qs)
    """
    options = ["Main Menu"]
    message_lower = message.lower().strip()

    # Short-circuit for very short or common greeting queries for maximum speed
    if len(message_lower) < 3:
        return "I'm here to help! Type 'hi' for the main menu or ask me anything about products and orders.", options

    # -1. Conversational Flow & State Machine
    if session_id:
        import re
        message_lower = message.lower().strip()
        # Global restart listener
        if re.search(r'^(main menu|go back|restart)$', message_lower):
            response = conversational_flow_response("start", session_id, user)
            if response: return response

        response = conversational_flow_response(message, session_id, user)
        if response:
            return response

    # 0. Action-based
    response = action_based_response(message, user)
    if response:
        if isinstance(response, tuple):
            return response
        return response, options

    # 1. Rule-based
    response = rule_based_response(message)
    if response:
        return response, options

    # 2. FAQ keyword matching
    response = faq_match(message)
    if response:
        return response, options

    # 3. Embedding-based matching (optional, heavier)
    response = embedding_faq_match(message)
    if response:
        return response, options

    # 4. Default fallback + Repeat logic
    if session_id:
        from apps.ai_engine.models import ChatMessage
        history = list(ChatMessage.objects.filter(session_id=session_id).order_by('-created_at')[:4])
        if len(history) >= 2:
            last_bot_msg = history[1].message
            # If we were asking for a budget, repeat the prompt
            if "What is your budget" in last_bot_msg or "I didn't quite get that. Great! You selected" in last_bot_msg:
                # Find original prompt
                import re
                clean_msg = re.sub(r"^I didn't quite get that\. ", "", last_bot_msg)
                return f"I didn't quite get that. {clean_msg}", ["Under 500", "Best Seller", "Newest", "Main Menu"]
                
    return (
        "I'm sorry, I couldn't find a specific answer to your question. "
        "Here are some things I can help with:\n"
        "• How to place an order\n"
        "• Order tracking & status\n"
        "• Payment methods\n"
        "• Becoming a vendor\n"
        "• Returns & refunds\n"
        "• Shipping information\n\n"
        "Please select 'Main Menu' to see options.",
        options
    )
