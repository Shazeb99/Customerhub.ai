'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { FiCheck, FiX, FiSearch } from 'react-icons/fi';
import Image from 'next/image';

interface AdminProduct {
  id: number;
  name: string;
  slug: string;
  price: string;
  stock: number;
  status: string;
  vendor_name: string;
  category_name: string;
  images: { id: number; image: string }[];
  created_at: string;
}

export default function AdminProducts() {
  const { user } = useAuth();
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('pending');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = { page };
      if (statusFilter) params.status = statusFilter;
      if (search) params.search = search;
      const { data } = await api.get('/products/admin/all/', { params });
      setProducts(data.results);
      setTotalCount(data.count);
    } catch {
      toast.error('Failed to load products');
    }
    setLoading(false);
  }, [page, statusFilter, search]);

  useEffect(() => {
    if (user?.role === 'admin') fetchProducts();
  }, [user, fetchProducts]);

  const handleApproval = async (productId: number, status: 'approved' | 'rejected') => {
    try {
      await api.patch(`/products/admin/${productId}/approval/`, { status });
      toast.success(`Product ${status}`);
      fetchProducts();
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
    };
    return <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${map[status] || 'bg-gray-100 text-gray-600'}`}>{status}</span>;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Product Approvals</h1>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Search products..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="input-field pl-10" />
        </div>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="input-field w-auto">
          <option value="">All</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {loading ? (
        <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-20 bg-gray-200 rounded-lg animate-pulse" />)}</div>
      ) : products.length === 0 ? (
        <p className="text-center py-16 text-gray-500">No products found</p>
      ) : (
        <>
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Vendor</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                          {p.images?.[0] ? (
                            <Image src={p.images[0].image} alt="" width={48} height={48} className="object-cover w-full h-full" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">No img</div>
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 line-clamp-1">{p.name}</p>
                          <p className="text-xs text-gray-500">{p.category_name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">{p.vendor_name}</td>
                    <td className="px-6 py-4 text-gray-900">₹{Number(p.price).toLocaleString()}</td>
                    <td className="px-6 py-4">{statusBadge(p.status)}</td>
                    <td className="px-6 py-4 text-right">
                      {p.status === 'pending' && (
                        <div className="flex justify-end gap-2">
                          <button onClick={() => handleApproval(p.id, 'approved')} className="p-2 text-green-600 hover:bg-green-50 rounded-lg" title="Approve">
                            <FiCheck size={18} />
                          </button>
                          <button onClick={() => handleApproval(p.id, 'rejected')} className="p-2 text-red-600 hover:bg-red-50 rounded-lg" title="Reject">
                            <FiX size={18} />
                          </button>
                        </div>
                      )}
                      {p.status === 'approved' && (
                        <button onClick={() => handleApproval(p.id, 'rejected')} className="text-sm text-red-600 hover:underline">Remove</button>
                      )}
                      {p.status === 'rejected' && (
                        <button onClick={() => handleApproval(p.id, 'approved')} className="text-sm text-green-600 hover:underline">Approve</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalCount > 12 && (
            <div className="flex justify-center gap-2 mt-6">
              <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1} className="px-4 py-2 border rounded-lg disabled:opacity-50">Previous</button>
              <span className="px-4 py-2 text-gray-600">Page {page}</span>
              <button onClick={() => setPage(page + 1)} disabled={page * 12 >= totalCount} className="px-4 py-2 border rounded-lg disabled:opacity-50">Next</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
