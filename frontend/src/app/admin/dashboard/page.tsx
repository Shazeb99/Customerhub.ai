'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';
import { AdminAnalytics } from '@/lib/types';
import Link from 'next/link';
import {
  FiUsers, FiShoppingBag, FiDollarSign, FiPackage,
  FiCheckCircle, FiClock, FiTrendingUp,
} from 'react-icons/fi';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, BarElement, Title, Tooltip, Legend, ArcElement,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, Title, Tooltip, Legend, ArcElement
);

export default function AdminDashboard() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get('/analytics/admin/');
        setAnalytics(data);
      } catch { /* ignore */ }
      setLoading(false);
    };
    if (user?.role === 'admin') fetch();
  }, [user]);

  if (!user || user.role !== 'admin') {
    return <div className="text-center py-24 text-gray-500">Access denied</div>;
  }

  if (loading || !analytics) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/4" />
          <div className="grid grid-cols-4 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const userTrend = {
    labels: analytics.user_trend.map((d) => d.date),
    datasets: [{
      label: 'New Users',
      data: analytics.user_trend.map((d) => d.count),
      borderColor: '#8b5cf6',
      backgroundColor: 'rgba(139, 92, 246, 0.1)',
      fill: true,
      tension: 0.4,
    }],
  };

  const revenueTrend = {
    labels: analytics.revenue_trend.map((d) => d.date),
    datasets: [{
      label: 'Revenue (₹)',
      data: analytics.revenue_trend.map((d) => d.revenue),
      borderColor: '#10b981',
      backgroundColor: 'rgba(16, 185, 129, 0.1)',
      fill: true,
      tension: 0.4,
    }],
  };

  const topVendors = {
    labels: analytics.top_vendors.map((v) => v.email.slice(0, 18)),
    datasets: [{
      label: 'Revenue (₹)',
      data: analytics.top_vendors.map((v) => v.revenue),
      backgroundColor: ['#3b82f6', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b'],
    }],
  };

  const orderStatusChart = {
    labels: Object.keys(analytics.order_statuses),
    datasets: [{
      data: Object.values(analytics.order_statuses),
      backgroundColor: ['#fbbf24', '#3b82f6', '#8b5cf6', '#06b6d4', '#10b981', '#ef4444'],
    }],
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-500 mt-1">Platform Overview</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        {[
          { icon: FiUsers, label: 'Total Users', value: analytics.total_users, color: 'text-blue-600 bg-blue-50' },
          { icon: FiUsers, label: 'Vendors', value: analytics.total_vendors, color: 'text-purple-600 bg-purple-50' },
          { icon: FiPackage, label: 'Products', value: analytics.total_products, color: 'text-cyan-600 bg-cyan-50' },
          { icon: FiShoppingBag, label: 'Orders', value: analytics.total_orders, color: 'text-orange-600 bg-orange-50' },
          { icon: FiDollarSign, label: 'Revenue', value: `₹${analytics.total_revenue.toLocaleString()}`, color: 'text-green-600 bg-green-50' },
          { icon: FiClock, label: 'Pending Vendors', value: analytics.pending_vendors, color: 'text-yellow-600 bg-yellow-50' },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="card">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${color}`}>
              <Icon size={20} />
            </div>
            <p className="text-xs text-gray-500">{label}</p>
            <p className="text-xl font-bold text-gray-900">{value}</p>
          </div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">Revenue Trend (30 days)</h3>
          {analytics.revenue_trend.length > 0 ? (
            <Line data={revenueTrend} options={{ responsive: true, plugins: { legend: { display: false } } }} />
          ) : <p className="text-gray-400 text-center py-8">No data yet</p>}
        </div>
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">User Registrations (30 days)</h3>
          {analytics.user_trend.length > 0 ? (
            <Line data={userTrend} options={{ responsive: true, plugins: { legend: { display: false } } }} />
          ) : <p className="text-gray-400 text-center py-8">No data yet</p>}
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">Order Status</h3>
          {Object.keys(analytics.order_statuses).length > 0 ? (
            <Doughnut data={orderStatusChart} options={{ responsive: true }} />
          ) : <p className="text-gray-400 text-center py-8">No orders yet</p>}
        </div>
        <div className="lg:col-span-2 card">
          <h3 className="font-semibold text-gray-900 mb-4">Top Vendors by Revenue</h3>
          {analytics.top_vendors.length > 0 ? (
            <Bar data={topVendors} options={{ responsive: true, plugins: { legend: { display: false } } }} />
          ) : <p className="text-gray-400 text-center py-8">No vendor data yet</p>}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">Management</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { href: '/admin/vendors', icon: FiCheckCircle, label: 'Vendor Approvals', desc: `${analytics.pending_vendors} pending`, color: 'text-purple-600' },
            { href: '/admin/products', icon: FiPackage, label: 'Product Approvals', desc: 'Review submissions', color: 'text-blue-600' },
            { href: '/admin/users', icon: FiUsers, label: 'User Management', desc: `${analytics.total_users} total users`, color: 'text-green-600' },
            { href: '/admin/orders', icon: FiTrendingUp, label: 'All Orders', desc: `${analytics.total_orders} orders`, color: 'text-orange-600' },
          ].map(({ href, icon: Icon, label, desc, color }) => (
            <Link key={href} href={href} className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <Icon className={`${color} mb-2`} size={24} />
              <p className="font-medium text-gray-900">{label}</p>
              <p className="text-sm text-gray-500">{desc}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
