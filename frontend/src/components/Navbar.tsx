'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { useLocation } from '@/contexts/LocationContext';
import { FiShoppingCart, FiUser, FiMenu, FiX, FiSearch, FiMapPin, FiGlobe } from 'react-icons/fi';
import api from '@/lib/api';
import { Category } from '@/lib/types';
import LocationModal from './LocationModal';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const { country, city, setOpen } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('');

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data } = await api.get('/products/categories/');
        setCategories(data.results || data);
      } catch { /* ignore */ }
    };
    fetchCategories();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      window.location.href = '/products';
      return;
    }

    // Use a special param to trigger AI search on the products page
    const params = new URLSearchParams();
    params.set('search', searchQuery.trim());
    if (selectedCategory) params.set('category', selectedCategory);
    params.set('ai', 'true'); // Flag for AI-enhanced search
    
    window.location.href = `/products?${params.toString()}`;
  };

  const getDashboardLink = () => {
    if (!user) return '/login';
    if (user.role === 'admin') return '/admin/dashboard';
    if (user.role === 'vendor') return '/vendor/dashboard';
    return '/account/orders';
  };

  return (
    <nav className="z-50 sticky top-0 font-sans">
      {/* Location Modal */}
      <LocationModal />

      {/* Top Tier: Midnight Slate Background */}
      <div className="bg-[#0f172a] h-[60px] flex items-center px-4 gap-4 text-white">
        {/* Logo */}
        <Link href="/" className="flex items-center hover:outline outline-1 outline-white p-2">
          <span className="font-bold text-2xl">
            Customer<span className="text-[#6366f1]">Hub</span>
            <span className="text-sm font-light ml-0.5">.ai</span>
          </span>
        </Link>

        {/* Deliver To */}
        <div 
          onClick={() => setOpen(true)}
          className="hidden lg:flex flex-col hover:outline outline-1 outline-white p-2 cursor-pointer leading-tight"
        >
          <span className="text-xs text-slate-400">Deliver to</span>
          <div className="flex items-center gap-1">
            <FiGlobe size={14} className="text-[#6366f1]" />
            <span className="text-sm font-bold whitespace-nowrap">{city}, {country}</span>
          </div>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="flex flex-1 items-center h-10 mx-2">
          <div className="flex w-full h-full rounded-md overflow-hidden group focus-within:ring-2 focus-within:ring-[#6366f1]">
            <select 
              value={selectedCategory} 
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-slate-100 text-slate-700 px-3 max-w-[120px] text-xs border-r border-slate-300 outline-none cursor-pointer hover:bg-slate-200"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>{cat.name}</option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Search Intelligence Hub..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 px-3 text-sm text-slate-900 outline-none"
            />
            <button type="submit" className="bg-[#6366f1] hover:bg-[#4f46e5] px-4 flex items-center justify-center text-white transition-colors">
              <FiSearch size={22} />
            </button>
          </div>
        </form>

        {/* Nav Items */}
        <div className="flex items-center gap-1">
          {/* Account */}
          <Link href={user ? getDashboardLink() : "/login"} className="hidden sm:flex flex-col hover:outline outline-1 outline-white p-2 leading-tight">
            <span className="text-xs">Hello, {user ? user.first_name || user.username : 'Log In'}</span>
            <span className="text-sm font-bold flex items-center">
              Account
              <svg className="w-3 h-3 ml-1" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd"></path></svg>
            </span>
          </Link>

          {/* Cart */}
          <Link href="/cart" className="flex items-end gap-1 hover:outline outline-1 outline-white p-2 relative">
            <div className="relative">
              <FiShoppingCart size={32} />
              <span className="absolute -top-1 left-1/2 -translate-x-1/2 text-[#6366f1] font-bold text-base bg-white rounded-full w-5 h-5 flex items-center justify-center border-2 border-[#0f172a]">
                {cart ? cart.item_count : 0}
              </span>
            </div>
            <span className="text-sm font-bold pb-1 hidden lg:block">Hub</span>
          </Link>
          
          {user && (
            <button onClick={logout} className="text-xs text-slate-300 hover:text-[#6366f1] ml-2 hidden lg:block underline">
              Secure Sign out
            </button>
          )}
        </div>
      </div>

      {/* Bottom Tier: Slate Blue Background */}
      <div className="bg-[#1e293b] h-[40px] flex items-center px-4 gap-4 text-white text-sm overflow-x-auto whitespace-nowrap scrollbar-hide border-t border-slate-700">
        <button onClick={() => setMenuOpen(!menuOpen)} className="flex items-center gap-1 hover:outline outline-1 outline-white p-1.5 font-bold">
          <FiMenu size={20} />
          Explore
        </button>
        
        {/* Mobile Location Trigger (visible in bottom tier on mobile) */}
        <button 
          onClick={() => setOpen(true)}
          className="lg:hidden flex items-center gap-1 hover:outline outline-1 outline-white p-1.5"
        >
          <FiMapPin size={16} />
          <span>{city}</span>
        </button>

        <Link href="/products?ordering=-created_at" className="hover:outline outline-1 outline-white p-1.5">New Arrivals</Link>
        <Link href="/products?ordering=price" className="hover:outline outline-1 outline-white p-1.5">Trending</Link>
        <Link href="/products?category=electronics" className="hover:outline outline-1 outline-white p-1.5">Tech Store</Link>
        <Link href="/register" className="hover:outline outline-1 outline-white p-1.5 font-semibold text-[#6366f1]">Become a Merchant</Link>
        {user && (
          <Link href="/hub-rewards" className="hover:outline outline-1 outline-white p-1.5">Hub Rewards</Link>
        )}
        <Link href="/ai-insights" className="hover:outline outline-1 outline-white p-1.5">AI Insights</Link>
      </div>

      {/* Mobile Menu Overlay */}
      {menuOpen && (
        <>
          <div className="fixed inset-0 bg-slate-900/60 z-40" onClick={() => setMenuOpen(false)} />
          <div className="fixed top-0 left-0 h-full w-[280px] bg-white z-50 text-slate-900 transition-transform shadow-2xl">
             <div className="bg-[#0f172a] text-white p-5 flex items-center gap-3">
                <FiUser size={28} />
                <span className="text-lg font-bold">Customer Hub, {user ? user.username : 'User'}</span>
                <button onClick={() => setMenuOpen(false)} className="ml-auto"><FiX size={24} /></button>
             </div>
             <div className="py-4 divide-y divide-slate-100">
                <div className="px-6 py-4">
                  <h3 className="font-bold text-slate-900 text-lg mb-2">Marketplace</h3>
                  <Link href="/products?ordering=-price" onClick={() => setMenuOpen(false)} className="block py-2 hover:text-[#6366f1]">Best Sellers</Link>
                  <Link href="/products?ordering=-created_at" onClick={() => setMenuOpen(false)} className="block py-2 hover:text-[#6366f1]">New Releases</Link>
                </div>
                {/* Mobile Location in Menu */}
                <div className="px-6 py-4">
                  <h3 className="font-bold text-slate-900 text-lg mb-2">Settings</h3>
                  <button 
                    onClick={() => { setOpen(true); setMenuOpen(false); }}
                    className="flex items-center gap-2 py-2 hover:text-[#6366f1] w-full text-left"
                  >
                    <FiGlobe size={18} />
                    Deliver to: {city}, {country}
                  </button>
                </div>
                <div className="px-6 py-4">
                  <h3 className="font-bold text-slate-900 text-lg mb-2">hub Services</h3>
                  <Link href="/merchant-console" onClick={() => setMenuOpen(false)} className="block py-2 hover:text-[#6366f1]">Merchant Console</Link>
                  <Link href="/account/orders" onClick={() => setMenuOpen(false)} className="block py-2 hover:text-[#6366f1]">Order Tracking</Link>
                  {user ? (
                    <button onClick={() => { logout(); setMenuOpen(false); }} className="block py-2 text-red-600 font-medium">Log out</button>
                  ) : (
                    <Link href="/login" onClick={() => setMenuOpen(false)} className="block py-2 text-[#6366f1] font-bold">Join Now</Link>
                  )}
                </div>
             </div>
          </div>
        </>
      )}
    </nav>
  );
}
