'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { FiCheck, FiX, FiSearch } from 'react-icons/fi';

interface Vendor {
  id: number;
  user: { id: number; first_name: string; last_name: string; email: string };
  store_name: string;
  store_description: string;
  status: string;
  created_at: string;
}

export default function AdminVendors() {
  const { user } = useAuth();
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('pending');
  const [search, setSearch] = useState('');

  const fetchVendors = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (statusFilter) params.status = statusFilter;
      if (search) params.search = search;
      const { data } = await api.get('/auth/vendors/', { params });
      setVendors(data.results || data);
    } catch {
      toast.error('Failed to load vendors');
    }
    setLoading(false);
  }, [statusFilter, search]);

  useEffect(() => {
    if (user?.role === 'admin') fetchVendors();
  }, [user, fetchVendors]);

  const handleApproval = async (vendorId: number, status: 'approved' | 'rejected') => {
    try {
      await api.patch(`/auth/vendors/${vendorId}/approval/`, { status });
      toast.success(`Vendor ${status}`);
      fetchVendors();
    } catch {
      toast.error('Action failed');
    }
  };

  if (!user || user.role !== 'admin') {
    return <div className="text-center py-24 text-gray-500">Access denied</div>;
  }

  const statusBadge = (status: string) => {
    const map: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-700',
      approved: 'bg-green-100 text-green-700',
      rejected: 'bg-red-100 text-red-700',
      suspended: 'bg-gray-200 text-gray-700',
    };
    return <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${map[status] || ''}`}>{status}</span>;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Vendor Management</h1>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Search vendors..." value={search} onChange={(e) => setSearch(e.target.value)} className="input-field pl-10" />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field w-auto">
          <option value="">All</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      {loading ? (
        <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-20 bg-gray-200 rounded-lg animate-pulse" />)}</div>
      ) : vendors.length === 0 ? (
        <p className="text-center py-16 text-gray-500">No vendors found</p>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Store</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Owner</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Joined</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {vendors.map((v) => (
                <tr key={v.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <p className="font-medium text-gray-900">{v.store_name}</p>
                    <p className="text-sm text-gray-500 line-clamp-1">{v.store_description}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-gray-900">{v.user.first_name} {v.user.last_name}</p>
                    <p className="text-sm text-gray-500">{v.user.email}</p>
                  </td>
                  <td className="px-6 py-4">{statusBadge(v.status)}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{new Date(v.created_at).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-right">
                    {v.status === 'pending' && (
                      <div className="flex justify-end gap-2">
                        <button onClick={() => handleApproval(v.id, 'approved')} className="p-2 text-green-600 hover:bg-green-50 rounded-lg" title="Approve">
                          <FiCheck size={18} />
                        </button>
                        <button onClick={() => handleApproval(v.id, 'rejected')} className="p-2 text-red-600 hover:bg-red-50 rounded-lg" title="Reject">
                          <FiX size={18} />
                        </button>
                      </div>
                    )}
                    {v.status === 'approved' && (
                      <button onClick={() => handleApproval(v.id, 'rejected')} className="text-sm text-red-600 hover:underline">Suspend</button>
                    )}
                    {v.status === 'rejected' && (
                      <button onClick={() => handleApproval(v.id, 'approved')} className="text-sm text-green-600 hover:underline">Re-approve</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
