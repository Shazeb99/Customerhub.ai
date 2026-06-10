'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import api from '@/lib/api';
import { Product, Category } from '@/lib/types';
import ProductCard from '@/components/ProductCard';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { FiTrendingUp, FiChevronLeft, FiChevronRight } from 'react-icons/fi';

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [recommendations, setRecommendations] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();
  const { user } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productsRes, categoriesRes] = await Promise.all([
          api.get('/products/?ordering=-created_at'),
          api.get('/products/categories/'),
        ]);
        setProducts(productsRes.data.results || productsRes.data);
        setCategories(categoriesRes.data.results || categoriesRes.data);

        try {
          const recRes = await api.get('/ai/recommendations/personalized/');
          setRecommendations(recRes.data);
        } catch { /* ignore */ }
      } catch (err) {
        console.error('Failed to load data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  return (
    <div className="bg-[#f8fafc] min-h-screen pb-12">
      {/* Hero Header Banner */}
      <section className="relative h-[300px] md:h-[600px] overflow-hidden">
        <Image 
          src="/images/hero_banner.png"
          alt="Customer Hub Banner"
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#f8fafc]" />
        
        {/* Nav Arrows */}
        <button className="absolute left-4 top-1/2 -translate-y-1/2 p-2 hover:bg-white/20 rounded-full transition-colors">
          <FiChevronLeft size={48} className="text-[#0f172a]" />
        </button>
        <button className="absolute right-4 top-1/2 -translate-y-1/2 p-2 hover:bg-white/20 rounded-full transition-colors">
          <FiChevronRight size={48} className="text-[#0f172a]" />
        </button>

        <div className="absolute top-12 left-12 max-w-lg hidden md:block">
           <h1 className="text-4xl font-extrabold text-[#0f172a] leading-tight drop-shadow-sm">
             Smart Shopping.<br />AI Precision.
           </h1>
           <div className="mt-4 flex items-center gap-2">
              <span className="bg-[#0f172a] text-white px-3 py-1 text-xs font-bold rounded-full shadow-lg">Intelligence <span className="text-[#6366f1]">Hub</span></span>
           </div>
        </div>
      </section>

      {/* Feature Grid Section */}
      <div className="max-w-[1500px] mx-auto px-4 -mt-24 md:-mt-64 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          
          {/* Card 1: Appliances */}
          <div className="mh-card shadow-xl border border-slate-100 rounded-xl hover:shadow-2xl transition-shadow">
            <h2 className="text-xl font-bold mb-3 text-slate-800">Smart Living | 55% Off</h2>
            <div className="grid grid-cols-2 gap-4 flex-1">
               <div className="mh-grid-item">
                  <Image src="/images/appliances.png" alt="AC" width={120} height={100} className="object-cover h-[100px] rounded-lg" />
                  <span className="text-xs mt-1 text-slate-600 font-medium">Comfort AI</span>
               </div>
               <div className="mh-grid-item">
                  <Image src="/images/appliances.png" alt="Fridge" width={120} height={100} className="object-cover h-[100px] rounded-lg" />
                  <span className="text-xs mt-1 text-slate-600 font-medium">Smart Cooling</span>
               </div>
               <div className="mh-grid-item">
                  <Image src="/images/appliances.png" alt="Microwave" width={120} height={100} className="object-cover h-[100px] rounded-lg" />
                  <span className="text-xs mt-1 text-slate-600 font-medium">Precision Heat</span>
               </div>
               <div className="mh-grid-item">
                  <Image src="/images/appliances.png" alt="Washer" width={120} height={100} className="object-cover h-[100px] rounded-lg" />
                  <span className="text-xs mt-1 text-slate-600 font-medium">Eco Wash</span>
               </div>
            </div>
            <Link href="/products?category=electronics" className="text-[#6366f1] text-sm font-bold hover:underline mt-4">Discover Tech →</Link>
          </div>

          {/* Card 2: Furniture */}
          <div className="mh-card shadow-xl border border-slate-100 rounded-xl hover:shadow-2xl transition-shadow">
            <h2 className="text-xl font-bold mb-3 text-slate-800">Interior AI | Premium Selection</h2>
            <div className="grid grid-cols-2 gap-4 flex-1">
               <div className="mh-grid-item">
                  <Image src="/images/furniture.png" alt="Mattress" width={120} height={100} className="object-cover h-[100px] rounded-lg" />
                  <span className="text-xs mt-1 text-slate-600 font-medium">Rest AI</span>
               </div>
               <div className="mh-grid-item">
                  <Image src="/images/furniture.png" alt="Chair" width={120} height={100} className="object-cover h-[100px] rounded-lg" />
                  <span className="text-xs mt-1 text-slate-600 font-medium">Ergo Smart</span>
               </div>
               <div className="mh-grid-item">
                  <Image src="/images/furniture.png" alt="Sofa" width={120} height={100} className="object-cover h-[100px] rounded-lg" />
                  <span className="text-xs mt-1 text-slate-600 font-medium">Lounge Hub</span>
               </div>
               <div className="mh-grid-item">
                  <Image src="/images/furniture.png" alt="Beanbag" width={120} height={100} className="object-cover h-[100px] rounded-lg" />
                  <span className="text-xs mt-1 text-slate-600 font-medium">Cloud Seating</span>
               </div>
            </div>
            <Link href="/products?category=home" className="text-[#6366f1] text-sm font-bold hover:underline mt-4">View Gallery →</Link>
          </div>

          {/* Card 3: Bulk Orders */}
          <div className="mh-card shadow-xl border border-slate-100 rounded-xl hover:shadow-2xl transition-shadow">
            <h2 className="text-xl font-bold mb-3 text-slate-800">Enterprise Solutions</h2>
            <div className="grid grid-cols-2 gap-4 flex-1">
               <div className="mh-grid-item bg-slate-50 rounded-lg p-2">
                  <div className="h-[80px] w-full items-center justify-center flex">
                     <span className="text-slate-400 text-[10px] text-center font-bold">Laptops<br />Bulk Pricing</span>
                  </div>
                  <span className="text-xs mt-1 text-slate-600 font-medium">IT Fleet</span>
               </div>
               <div className="mh-grid-item bg-slate-50 rounded-lg p-2">
                  <div className="h-[80px] w-full items-center justify-center flex">
                     <span className="text-slate-400 text-[10px] text-center font-bold">Logistics<br />Global Scale</span>
                  </div>
                  <span className="text-xs mt-1 text-slate-600 font-medium">Supply Chain</span>
               </div>
               <div className="mh-grid-item bg-slate-50 rounded-lg p-2">
                  <div className="h-[80px] w-full items-center justify-center flex">
                     <span className="text-slate-400 text-[10px] text-center font-bold">Cloud<br />Services</span>
                  </div>
                  <span className="text-xs mt-1 text-slate-600 font-medium">AI Cloud</span>
               </div>
               <div className="mh-grid-item bg-slate-50 rounded-lg p-2">
                  <div className="h-[80px] w-full items-center justify-center flex">
                     <span className="text-slate-400 text-[10px] text-center font-bold">Support<br />24/7 AI</span>
                  </div>
                  <span className="text-xs mt-1 text-slate-600 font-medium">Help Desk</span>
               </div>
            </div>
            <Link href="/register" className="text-[#6366f1] text-sm font-bold hover:underline mt-4">Join Network →</Link>
          </div>

          {/* Card 4: Single Highlight */}
          <div className="mh-card shadow-xl border border-slate-100 rounded-xl hover:shadow-2xl transition-shadow">
            <h2 className="text-xl font-bold mb-3 text-slate-800">Audio Hub | 75% Off</h2>
            <div className="flex-1 overflow-hidden relative border rounded-lg group">
               <Image 
                  src="/images/headphones.png" 
                  alt="Headphones" 
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
               />
            </div>
            <Link href="/products?category=headphone" className="text-[#6366f1] text-sm font-bold hover:underline mt-4">Shop Audio Hub →</Link>
          </div>

        </div>
      </div>

      {/* Recommended for You */}
      <section className="mt-16 max-w-[1500px] mx-auto px-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl border border-slate-100">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2 bg-indigo-100 rounded-lg">
               <FiTrendingUp className="text-[#6366f1]" size={28} />
            </div>
            <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">AI Curated Picks</h2>
            <span className="bg-indigo-600 text-white text-[10px] px-2 py-0.5 font-bold rounded-full">Neural Engine</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8">
            {recommendations.slice(0, 6).map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={user ? addToCart : undefined}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Latest Products */}
      <section className="mt-8 max-w-[1500px] mx-auto px-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl border border-slate-100">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Latest Arrivals</h2>
            <Link href="/products" className="text-[#6366f1] hover:underline text-sm font-black">EXPLORE ALL →</Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8">
            {products.slice(0, 12).map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={user ? addToCart : undefined}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
