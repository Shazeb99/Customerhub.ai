'use client';

import { FiBell } from 'react-icons/fi';

export default function NotificationsPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <FiBell className="text-indigo-600" />
            Alerts & Notifications
          </h1>
          <p className="text-gray-500 mt-1">Manage your store alerts and important notifications.</p>
        </div>
      </div>
      <div className="bg-white border border-slate-100 rounded-2xl shadow-sm text-center py-32">
        <div className="w-16 h-16 bg-indigo-50 text-indigo-500 rounded-full flex items-center justify-center mx-auto mb-4">
          <FiBell size={32} />
        </div>
        <p className="text-gray-800 text-xl font-bold">Coming Soon</p>
        <p className="text-gray-500 text-sm mt-2 max-w-md mx-auto">The alert center is currently under construction.</p>
      </div>
    </div>
  );
}
