'use client';

import { FiGift } from 'react-icons/fi';

export default function RewardsPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <FiGift className="text-indigo-600" />
            Hub Rewards
          </h1>
          <p className="text-gray-500 mt-1">Manage loyalty programs and custom coupons.</p>
        </div>
      </div>
      <div className="bg-white border border-slate-100 rounded-2xl shadow-sm text-center py-32">
        <div className="w-16 h-16 bg-indigo-50 text-indigo-500 rounded-full flex items-center justify-center mx-auto mb-4">
          <FiGift size={32} />
        </div>
        <p className="text-gray-800 text-xl font-bold">Coming Soon</p>
        <p className="text-gray-500 text-sm mt-2 max-w-md mx-auto">The merchant loyalty and rewards management suite will be available shortly.</p>
      </div>
    </div>
  );
}
