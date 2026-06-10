'use client';

import Link from 'next/link';
import { FiTrendingUp } from 'react-icons/fi';

export default function AnalyticsPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <FiTrendingUp className="text-indigo-600" />
            Sales Overview
          </h1>
          <p className="text-gray-500 mt-1">Detailed revenue statistics and trends.</p>
        </div>
      </div>
      <div className="bg-white border border-slate-100 rounded-2xl shadow-sm text-center py-32">
        <div className="w-16 h-16 bg-indigo-50 text-indigo-500 rounded-full flex items-center justify-center mx-auto mb-4">
          <FiTrendingUp size={32} />
        </div>
        <p className="text-gray-800 text-xl font-bold">Coming Soon</p>
        <p className="text-gray-500 text-sm mt-2 max-w-md mx-auto">We are working hard to bring advanced revenue analytics and sales overviews to your Merchant Console.</p>
      </div>
    </div>
  );
}
