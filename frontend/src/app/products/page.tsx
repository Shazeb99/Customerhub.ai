'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import api from '@/lib/api';
import { Product, Category, PaginatedResponse } from '@/lib/types';
import ProductCard from '@/components/ProductCard';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const { addToCart } = useCart();
  const { user } = useAuth();

  // Filters
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const [ordering, setOrdering] = useState(searchParams.get('ordering') || '-created_at');
  const [inStock, setInStock] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data } = await api.get('/products/categories/');
        setCategories(data.results || data);
      } catch { /* ignore */ }
    };
    fetchCategories();
  }, []);

  // Sync state with URL params for reactivity (Navbar links)
  useEffect(() => {
    setSelectedCategory(searchParams.get('category') || '');
    setSearchQuery(searchParams.get('search') || '');
    setOrdering(searchParams.get('ordering') || '-created_at');
    
    // Reset local filters and pagination when navigating via Navbar links
    setPriceRange({ min: '', max: '' });
    setInStock(false);
    setPage(1);
  }, [searchParams]);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const isAI = searchParams.get('ai') === 'true';
        
        // Use URL params directly to avoid race conditions with state updates
        const currentSearch = searchParams.get('search') || searchQuery;
        const currentCategory = searchParams.get('category') || selectedCategory;
        const currentOrdering = searchParams.get('ordering') || ordering;

        if (isAI && currentSearch) {
          const { data } = await api.get<Product[]>(`/ai/smart-search/?query=${currentSearch}`);
          setProducts(data);
          setTotalCount(data.length);
        } else {
          const params = new URLSearchParams();
          if (currentSearch) params.set('search', currentSearch);
          if (currentCategory) params.set('category__slug', currentCategory);
          if (priceRange.min) params.set('min_price', priceRange.min);
          if (priceRange.max) params.set('max_price', priceRange.max);
          if (currentOrdering) params.set('ordering', currentOrdering);
          if (inStock) params.set('in_stock', 'true');
          params.set('page', String(page));

          const { data } = await api.get<PaginatedResponse<Product>>(`/products/?${params.toString()}`);
          setProducts(data.results);
          setTotalCount(data.count);
        }
      } catch {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [searchQuery, selectedCategory, priceRange, ordering, inStock, page, searchParams]);

  const totalPages = Math.ceil(totalCount / 20);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">All Products</h1>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Filters */}
        <aside className="w-full lg:w-64 shrink-0">
          <div className="card space-y-6">
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Search</h3>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
                placeholder="Search products..."
                className="input-field text-sm"
              />
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Category</h3>
              <select
                value={selectedCategory}
                onChange={(e) => { setSelectedCategory(e.target.value); setPage(1); }}
                className="input-field text-sm"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.slug}>{cat.name}</option>
                ))}
              </select>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Price Range</h3>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={priceRange.min}
                  onChange={(e) => { setPriceRange({ ...priceRange, min: e.target.value }); setPage(1); }}
                  className="input-field text-sm"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={priceRange.max}
                  onChange={(e) => { setPriceRange({ ...priceRange, max: e.target.value }); setPage(1); }}
                  className="input-field text-sm"
                />
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Sort By</h3>
              <select
                value={ordering}
                onChange={(e) => setOrdering(e.target.value)}
                className="input-field text-sm"
              >
                <option value="-created_at">Newest First</option>
                <option value="price">Price: Low to High</option>
                <option value="-price">Price: High to Low</option>
                <option value="name">Name: A-Z</option>
              </select>
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={inStock}
                onChange={(e) => { setInStock(e.target.checked); setPage(1); }}
                className="rounded border-gray-300"
              />
              In stock only
            </label>
          </div>
        </aside>

        {/* Products Grid */}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-500">{totalCount} products found</p>
            {searchParams.get('ai') === 'true' && (
              <div className="flex items-center gap-2 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100 animate-pulse">
                <span className="w-2 h-2 bg-indigo-500 rounded-full" />
                <span className="text-xs font-bold text-indigo-600">AI Intelligence Optimized</span>
              </div>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-white rounded-xl shadow-sm border animate-pulse">
                  <div className="aspect-square bg-gray-200 rounded-t-xl" />
                  <div className="p-4 space-y-3">
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-6 bg-gray-200 rounded w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-gray-500 text-lg">No products found</p>
              <p className="text-gray-400 text-sm mt-2">Try adjusting your filters</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={user ? addToCart : undefined}
                />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    p === page
                      ? 'bg-primary-600 text-white'
                      : 'bg-white text-gray-700 border hover:bg-gray-50'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
