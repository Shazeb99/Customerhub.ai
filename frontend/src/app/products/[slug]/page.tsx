'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import api from '@/lib/api';
import { Product } from '@/lib/types';
import ProductCard from '@/components/ProductCard';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { FiStar, FiShoppingCart, FiHeart, FiMinus, FiPlus } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [product, setProduct] = useState<Product | null>(null);
  const [recommendations, setRecommendations] = useState<Product[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const { addToCart } = useCart();
  const { user } = useAuth();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await api.get(`/products/${slug}/`);
        setProduct(data);

        // Fetch AI recommendations
        try {
          const recRes = await api.get(`/ai/recommendations/product/${data.id}/`);
          setRecommendations(recRes.data);
        } catch { /* ignore */ }
      } catch {
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [slug]);

  const handleAddToCart = async () => {
    if (!user) {
      toast.error('Please login to add items to cart');
      return;
    }
    const categoryName = product?.category_name?.toLowerCase();
    const showSizes = categoryName === 'shoes' || categoryName === 'clothing';
    if (showSizes && product?.available_sizes && product.available_sizes.length > 0 && !selectedSize) {
      toast.error('Please select a size');
      return;
    }
    if (product) {
      await addToCart(product.id, quantity, selectedSize || undefined);
    }
  };

  const handleAddToWishlist = async () => {
    if (!user) {
      toast.error('Please login first');
      return;
    }
    try {
      await api.post('/products/wishlist/', { product_id: product?.id });
      toast.success('Added to wishlist!');
    } catch (err: any) {
      if (err.response?.status === 400) {
        toast.error('Already in wishlist');
      } else {
        toast.error('Failed to add to wishlist');
      }
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    try {
      await api.post(`/products/${product.id}/reviews/create/`, reviewForm);
      toast.success('Review submitted!');
      // Refresh product data
      const { data } = await api.get(`/products/${slug}/`);
      setProduct(data);
      setReviewForm({ rating: 5, comment: '' });
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Failed to submit review');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="animate-pulse grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="aspect-square bg-gray-200 rounded-xl" />
          <div className="space-y-4">
            <div className="h-8 bg-gray-200 rounded w-3/4" />
            <div className="h-4 bg-gray-200 rounded w-1/2" />
            <div className="h-10 bg-gray-200 rounded w-1/3" />
            <div className="h-32 bg-gray-200 rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Product not found</h1>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Product Detail */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16">
        {/* Images */}
        <div className="space-y-4">
          <div className="aspect-square bg-gray-100 rounded-xl overflow-hidden">
            {product.image ? (
              <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400 text-lg">
                No Image
              </div>
            )}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[product.image, product.image2, product.image3].filter(Boolean).map((img, i) => (
              <div key={i} className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                <img src={img!} alt="" className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </div>

        {/* Info */}
        <div>
          <p className="text-sm text-primary-600 font-medium mb-2">{product.category_name}</p>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
          <p className="text-sm text-gray-500 mb-4">by {product.vendor_name}</p>

          {/* Rating */}
          <div className="flex items-center gap-2 mb-6">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <FiStar
                  key={star}
                  size={18}
                  className={star <= product.average_rating
                    ? 'text-yellow-400 fill-yellow-400'
                    : 'text-gray-300'
                  }
                />
              ))}
            </div>
            <span className="text-sm text-gray-600">
              {product.average_rating} ({product.review_count} reviews)
            </span>
          </div>

          {/* Price */}
          <div className="flex items-center gap-3 mb-6">
            <span className="text-3xl font-bold text-gray-900">
              ₹{Number(product.price).toLocaleString()}
            </span>
            {product.compare_price && (
              <>
                <span className="text-xl text-gray-400 line-through">
                  ₹{Number(product.compare_price).toLocaleString()}
                </span>
                <span className="badge-success">
                  {Math.round(((product.compare_price - product.price) / product.compare_price) * 100)}% off
                </span>
              </>
            )}
          </div>

          {/* Stock */}
          <p className={`text-sm font-medium mb-6 ${product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
            {product.stock > 0 ? `${product.stock} in stock` : 'Out of Stock'}
          </p>

          {/* Description */}
          <div className="prose prose-sm text-gray-600 mb-6">
            <p>{product.description}</p>
          </div>

          {/* Tags */}
          {product.tags && (
            <div className="flex flex-wrap gap-2 mb-6">
              {product.tags.split(',').map((tag) => (
                <span key={tag} className="badge-info">{tag.trim()}</span>
              ))}
            </div>
          )}

          {/* Sizes */}
          {(product.category_name?.toLowerCase() === 'shoes' || product.category_name?.toLowerCase() === 'clothing') && product.available_sizes && product.available_sizes.length > 0 && (
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm font-medium text-gray-700">Size:</span>
                <span className="text-sm font-bold text-gray-900">{selectedSize || 'Select a size'}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.available_sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`px-4 py-2 border rounded-lg text-sm font-medium transition-colors ${
                      selectedSize === size
                        ? 'border-blue-600 bg-blue-50 text-blue-800 shadow-sm'
                        : 'border-gray-300 text-gray-700 hover:border-gray-400 bg-white'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity & Actions */}
          {product.stock > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-gray-700">Quantity:</span>
                <div className="flex items-center border rounded-lg">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-2 hover:bg-gray-50"
                  >
                    <FiMinus size={16} />
                  </button>
                  <span className="px-4 py-2 font-medium">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    className="p-2 hover:bg-gray-50"
                  >
                    <FiPlus size={16} />
                  </button>
                </div>
              </div>

              <div className="flex gap-3">
                <button onClick={handleAddToCart} className="btn-primary flex-1 flex items-center justify-center gap-2">
                  <FiShoppingCart size={18} />
                  Add to Cart
                </button>
                <button onClick={handleAddToWishlist} className="btn-secondary px-4">
                  <FiHeart size={18} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Reviews Section */}
      <div className="mb-16">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Reviews ({product.review_count})</h2>

        {/* Review Form */}
        {user && user.role === 'customer' && (
          <form onSubmit={handleReviewSubmit} className="card mb-8">
            <h3 className="font-semibold text-gray-900 mb-4">Write a Review</h3>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-sm text-gray-700">Rating:</span>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                >
                  <FiStar
                    size={24}
                    className={star <= reviewForm.rating
                      ? 'text-yellow-400 fill-yellow-400'
                      : 'text-gray-300'
                    }
                  />
                </button>
              ))}
            </div>
            <textarea
              value={reviewForm.comment}
              onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              placeholder="Share your experience..."
              className="input-field mb-4"
              rows={3}
            />
            <button type="submit" className="btn-primary">Submit Review</button>
          </form>
        )}

        {/* Review List */}
        <div className="space-y-4">
          {product.reviews?.length > 0 ? (
            product.reviews.map((review) => (
              <div key={review.id} className="card">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900">{review.user_name}</span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <FiStar
                          key={star}
                          size={14}
                          className={star <= review.rating
                            ? 'text-yellow-400 fill-yellow-400'
                            : 'text-gray-300'
                          }
                        />
                      ))}
                    </div>
                  </div>
                  <span className="text-xs text-gray-400">
                    {new Date(review.created_at).toLocaleDateString()}
                  </span>
                </div>
                {review.comment && <p className="text-sm text-gray-600">{review.comment}</p>}
              </div>
            ))
          ) : (
            <p className="text-gray-500 text-center py-8">No reviews yet. Be the first to review!</p>
          )}
        </div>
      </div>

      {/* AI Recommendations */}
      {recommendations.length > 0 && (
        <div>
          <div className="flex items-center gap-3 mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Similar Products</h2>
            <span className="badge-info">AI Recommended</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {recommendations.slice(0, 4).map((rec) => (
              <ProductCard
                key={rec.id}
                product={rec}
                onAddToCart={user ? addToCart : undefined}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
