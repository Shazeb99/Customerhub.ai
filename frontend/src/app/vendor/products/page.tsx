'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';
import { Product } from '@/lib/types';
import Link from 'next/link';
import Image from 'next/image';
import toast from 'react-hot-toast';
import { FiEdit2, FiTrash2, FiPlus, FiEye, FiSearch, FiPackage } from 'react-icons/fi';

export default function VendorProducts() {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [isApproved, setIsApproved] = useState(true);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = { page };
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      const { data } = await api.get('/products/vendor/my-products/', { params });
      setProducts(data.results);
      setTotalCount(data.count);
    } catch (err: any) {
      if (err.response?.status === 403) {
        setIsApproved(false);
      } else {
        toast.error('Failed to load products');
      }
    }
    setLoading(false);
  }, [page, search, statusFilter]);

  useEffect(() => {
    if (user?.role === 'vendor') fetchProducts();
  }, [user, fetchProducts]);

  const deleteProduct = async (id: number) => {
    if (!confirm('Delete this product permanently?')) return;
    try {
      await api.delete(`/products/vendor/my-products/${id}/`);
      toast.success('Product deleted');
      fetchProducts();
    } catch {
      toast.error('Failed to delete');
    }
  };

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

  const statusBadge = (status: string) => {
    const colors: Record<string, string> = {
      approved: 'bg-green-100 text-green-700',
      pending: 'bg-yellow-100 text-yellow-700',
      rejected: 'bg-red-100 text-red-700',
    };
    return (
      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${colors[status] || 'bg-gray-100 text-gray-600'}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Products</h1>
        <Link href="/vendor/products/new" className="btn-primary flex items-center gap-2">
          <FiPlus size={18} />
          Add Product
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="input-field pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="input-field w-auto"
        >
          <option value="">All Status</option>
          <option value="approved">Approved</option>
          <option value="pending">Pending</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 bg-gray-200 rounded-lg animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-16">
          <FiPackageIcon />
          <p className="text-gray-500 mt-2">No products found</p>
          <Link href="/vendor/products/new" className="btn-primary mt-4 inline-block">
            Add your first product
          </Link>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stock</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                          {product.image ? (
                            <Image src={product.image} alt={product.name} width={48} height={48} className="object-cover w-full h-full" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">No img</div>
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 line-clamp-1">{product.name}</p>
                          <p className="text-xs text-gray-500">{product.category_name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-gray-900">₹{Number(product.price).toLocaleString()}</p>
                      {product.compare_price && (
                        <p className="text-xs text-gray-400 line-through">₹{Number(product.compare_price).toLocaleString()}</p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={product.stock < 10 ? 'text-red-600 font-medium' : 'text-gray-900'}>
                        {product.stock}
                      </span>
                    </td>
                    <td className="px-6 py-4">{statusBadge(product.status)}</td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <Link href={`/products/${product.slug}`} className="inline-block p-2 text-gray-400 hover:text-blue-600">
                        <FiEye size={16} />
                      </Link>
                      <Link href={`/vendor/products/${product.id}/edit`} className="inline-block p-2 text-gray-400 hover:text-yellow-600">
                        <FiEdit2 size={16} />
                      </Link>
                      <button onClick={() => deleteProduct(product.id)} className="p-2 text-gray-400 hover:text-red-600">
                        <FiTrash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalCount > 12 && (
            <div className="flex justify-center gap-2 mt-6">
              <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1} className="px-4 py-2 border rounded-lg disabled:opacity-50">Previous</button>
              <span className="px-4 py-2 text-gray-600">Page {page} of {Math.ceil(totalCount / 12)}</span>
              <button onClick={() => setPage(page + 1)} disabled={page * 12 >= totalCount} className="px-4 py-2 border rounded-lg disabled:opacity-50">Next</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function FiPackageIcon() {
  return (
    <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
      <FiPlus size={24} className="text-gray-400" />
    </div>
  );
}
