'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';
import { AnalyticsData } from '@/lib/types';
import Link from 'next/link';
import { FiPackage, FiDollarSign, FiShoppingBag, FiStar, FiPlus, FiUsers, FiGift, FiTrendingUp, FiBell, FiSettings } from 'react-icons/fi';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, BarElement, Title, Tooltip, Legend, ArcElement,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, Title, Tooltip, Legend, ArcElement
);

export default function VendorDashboard() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isApproved, setIsApproved] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const { data } = await api.get('/analytics/vendor/');
        setAnalytics(data);
      } catch (err: any) {
        if (err.response?.status === 403) {
          setAnalytics(null); // Keep it null
          // we'll handle this with a specific state if needed, but checking the status is easier.
          setIsApproved(false);
        }
      }
      setLoading(false);
    };
    if (user?.role === 'vendor') fetchAnalytics();
  }, [user]);

  if (!user || user.role !== 'vendor') {
    return <div className="text-center py-24 text-gray-500">Access denied</div>;
  }

  if (!isApproved) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24">
        <div className="card text-center max-w-2xl mx-auto py-12">
          <div className="w-16 h-16 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <FiPackage size={32} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Account Pending Approval</h2>
          <p className="text-gray-500 mb-6">
            Your vendor account has been created successfully but is currently pending review by our administration team. You will be able to manage products and view analytics once approved.
          </p>
          <div className="p-4 bg-blue-50 text-blue-700 rounded-lg text-sm text-left">
            <p className="font-semibold mb-1">To fast-track your approval in this demo:</p>
            <ol className="list-decimal pl-5 space-y-1">
              <li>Log out and log in with the admin account (<span className="font-mono">admin@merchanthub.ai / admin123</span>)</li>
              <li>Go to the <Link href="/admin/dashboard" className="underline font-bold">Admin Dashboard</Link></li>
              <li>Find your account under the "Vendors" tab and click "Approve"</li>
            </ol>
          </div>
        </div>
      </div>
    );
  }

  if (loading || !analytics) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/4" />
          <div className="grid grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const revenueTrend = {
    labels: analytics.revenue_trend.map((d) => d.date),
    datasets: [
      {
        label: 'Revenue (₹)',
        data: analytics.revenue_trend.map((d) => d.revenue),
        borderColor: '#2563eb',
        backgroundColor: 'rgba(37, 99, 235, 0.1)',
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const topProductsChart = {
    labels: analytics.top_products.map((p) => p.name.slice(0, 20)),
    datasets: [
      {
        label: 'Units Sold',
        data: analytics.top_products.map((p) => p.sold),
        backgroundColor: ['#3b82f6', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b'],
      },
    ],
  };

  const orderStatusChart = {
    labels: Object.keys(analytics.order_statuses),
    datasets: [
      {
        data: Object.values(analytics.order_statuses),
        backgroundColor: ['#fbbf24', '#3b82f6', '#8b5cf6', '#06b6d4', '#10b981', '#ef4444'],
      },
    ],
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Vendor Dashboard</h1>
          <p className="text-gray-500 mt-1">
            {user.vendor_profile?.store_name || 'Your Store'}
          </p>
        </div>
        <Link href="/vendor/products/new" className="btn-primary flex items-center gap-2">
          <FiPlus size={18} />
          Add Product
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { icon: FiPackage, label: 'Total Products', value: analytics.total_products, sub: `${analytics.active_products} active`, color: 'text-blue-600 bg-blue-50' },
          { icon: FiShoppingBag, label: 'Total Orders', value: analytics.total_orders, sub: `${analytics.monthly_orders} this month`, color: 'text-purple-600 bg-purple-50' },
          { icon: FiDollarSign, label: 'Total Revenue', value: `₹${analytics.total_revenue.toLocaleString()}`, sub: `₹${analytics.monthly_revenue.toLocaleString()} this month`, color: 'text-green-600 bg-green-50' },
          { icon: FiStar, label: 'Avg Rating', value: analytics.average_rating || 'N/A', sub: 'from all reviews', color: 'text-yellow-600 bg-yellow-50' },
        ].map(({ icon: Icon, label, value, sub, color }) => (
          <div key={label} className="card">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${color}`}>
              <Icon size={20} />
            </div>
            <p className="text-sm text-gray-500">{label}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            <p className="text-xs text-gray-400 mt-1">{sub}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">Revenue Trend (30 days)</h3>
          {analytics.revenue_trend.length > 0 ? (
            <Line data={revenueTrend} options={{ responsive: true, plugins: { legend: { display: false } } }} />
          ) : (
            <p className="text-gray-400 text-center py-8">No data yet</p>
          )}
        </div>
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">Top Products</h3>
          {analytics.top_products.length > 0 ? (
            <Bar data={topProductsChart} options={{ responsive: true, plugins: { legend: { display: false } } }} />
          ) : (
            <p className="text-gray-400 text-center py-8">No data yet</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">Order Status</h3>
          {Object.keys(analytics.order_statuses).length > 0 ? (
            <Doughnut data={orderStatusChart} options={{ responsive: true }} />
          ) : (
            <p className="text-gray-400 text-center py-8">No orders yet</p>
          )}
        </div>

        {/* Quick Links */}
        <div className="lg:col-span-2 card">
          <h3 className="font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            <Link href="/vendor/products" className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <FiPackage className="text-primary-600 mb-2" size={24} />
              <p className="font-medium text-gray-900">Products</p>
              <p className="text-xs text-gray-500">Manage listings</p>
            </Link>
            <Link href="/vendor/orders" className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <FiShoppingBag className="text-primary-600 mb-2" size={24} />
              <p className="font-medium text-gray-900">Orders</p>
              <p className="text-xs text-gray-500">Track shipments</p>
            </Link>
            <Link href="/vendor/analytics" className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <FiTrendingUp className="text-primary-600 mb-2" size={24} />
              <p className="font-medium text-gray-900">Sales Overview</p>
              <p className="text-xs text-gray-500">Revenue stats</p>
            </Link>
            <Link href="/vendor/customers" className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <FiUsers className="text-primary-600 mb-2" size={24} />
              <p className="font-medium text-gray-900">Customers</p>
              <p className="text-xs text-gray-500">View analytics</p>
            </Link>
            <Link href="/vendor/rewards" className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <FiGift className="text-primary-600 mb-2" size={24} />
              <p className="font-medium text-gray-900">Hub Rewards</p>
              <p className="text-xs text-gray-500">Manage loyalty</p>
            </Link>
            <Link href="/vendor/notifications" className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <FiBell className="text-primary-600 mb-2" size={24} />
              <p className="font-medium text-gray-900">Alerts</p>
              <p className="text-xs text-gray-500">Notifications</p>
            </Link>
            <Link href="/vendor/settings" className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <FiSettings className="text-primary-600 mb-2" size={24} />
              <p className="font-medium text-gray-900">Store Settings</p>
              <p className="text-xs text-gray-500">Preferences</p>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
