'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import api from '@/lib/api';
import ProductCard from '@/components/ProductCard';
import { FiHeart } from 'react-icons/fi';
import toast from 'react-hot-toast';

interface WishlistItem {
  id: number;
  product: any;
  created_at: string;
}

export default function WishlistPage() {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        const { data } = await api.get('/products/wishlist/');
        setItems(data.results || data);
      } catch { /* ignore */ }
      setLoading(false);
    };
    if (user) fetchWishlist();
  }, [user]);

  const removeFromWishlist = async (id: number) => {
    try {
      await api.delete(`/products/wishlist/${id}/`);
      setItems(items.filter((item) => item.id !== id));
      toast.success('Removed from wishlist');
    } catch {
      toast.error('Failed to remove');
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">My Wishlist</h1>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-xl shadow-sm border animate-pulse">
              <div className="aspect-square bg-gray-200 rounded-t-xl" />
              <div className="p-4 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-6 bg-gray-200 rounded w-1/3" />
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-16">
          <FiHeart className="mx-auto text-gray-300 mb-4" size={48} />
          <h2 className="text-xl font-bold text-gray-900">Your wishlist is empty</h2>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {items.map((item) => (
            <div key={item.id} className="relative">
              <button
                onClick={() => removeFromWishlist(item.id)}
                className="absolute top-2 right-2 z-10 bg-white rounded-full p-1.5 shadow-md text-red-500 hover:text-red-600"
              >
                <FiHeart size={16} className="fill-current" />
              </button>
              <ProductCard product={item.product} onAddToCart={addToCart} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
