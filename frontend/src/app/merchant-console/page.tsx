'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { FiCheckCircle } from 'react-icons/fi';

export default function MerchantConsoleRouter() {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user && user.role === 'vendor') {
      router.push('/vendor/dashboard');
    }
  }, [user, router]);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center p-8 bg-white rounded-xl shadow-lg">
          <p className="text-slate-600 mb-4">Please log in to access the Merchant Console.</p>
          <Link href="/login" className="btn-primary">Log in</Link>
        </div>
      </div>
    );
  }

  if (user.role === 'vendor') {
    return <div className="min-h-screen flex items-center justify-center"><div className="animate-pulse flex gap-2"><div className="w-2 h-2 bg-indigo-600 rounded-full"/><div className="w-2 h-2 bg-indigo-600 rounded-full delay-100"/><div className="w-2 h-2 bg-indigo-600 rounded-full delay-200"/></div></div>;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100">
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-8 text-center">
          <h1 className="text-3xl font-black text-white mb-2">Become a Merchant 🚀</h1>
          <p className="text-indigo-100 text-sm">Start selling your products on Hub Marketplace.</p>
        </div>
        <div className="p-8 space-y-4">
          {[
            'Create your own store',
            'Manage products & orders',
            'Earn from customers',
            'Access analytics dashboard'
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-3">
              <FiCheckCircle className="text-emerald-500 shrink-0" size={20} />
              <span className="text-slate-700 font-medium">{item}</span>
            </div>
          ))}
          <div className="mt-8 pt-4">
            <Link 
              href="/register" 
              className="w-full block text-center bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-indigo-200 transition-all"
            >
              Become a Merchant
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
