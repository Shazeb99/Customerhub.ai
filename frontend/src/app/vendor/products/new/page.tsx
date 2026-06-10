'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';
import { Category } from '@/lib/types';
import toast from 'react-hot-toast';
import { FiUpload, FiX, FiPackage } from 'react-icons/fi';
import Link from 'next/link';

export default function NewProduct() {
  const { user } = useAuth();
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [images, setImages] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [form, setForm] = useState({
    name: '',
    description: '',
    category: '',
    price: '',
    compare_price: '',
    stock: '0',
    tags: '',
    available_sizes: '',
  });

  const categoryName = categories.find((c) => c.id.toString() === form.category)?.name.toLowerCase();
  const showSizes = categoryName === 'shoes' || categoryName === 'clothing';

  useEffect(() => {
    api.get('/products/categories/').then(({ data }) => setCategories(data.results || data));
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (images.length + files.length > 5) {
      toast.error('Maximum 5 images allowed');
      return;
    }
    setImages([...images, ...files]);
    setPreviews([...previews, ...files.map((f) => URL.createObjectURL(f))]);
  };

  const removeImage = (idx: number) => {
    setImages(images.filter((_, i) => i !== idx));
    URL.revokeObjectURL(previews[idx]);
    setPreviews(previews.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.category) {
      toast.error('Fill in name, price, and category');
      return;
    }
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('description', form.description);
      fd.append('category', form.category);
      fd.append('price', form.price);
      if (form.compare_price) fd.append('compare_price', form.compare_price);
      fd.append('stock', form.stock);
      if (form.tags) fd.append('tags', form.tags);
      if (form.available_sizes) {
        // split by comma, trim, and send as JSON string
        const sizesArray = form.available_sizes.split(',').map(s => s.trim()).filter(s => s);
        fd.append('available_sizes', JSON.stringify(sizesArray));
      }
      
      const slug = form.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
      fd.append('slug', slug);

      if (images.length > 0) fd.append('image', images[0]);
      if (images.length > 1) fd.append('image2', images[1]);
      if (images.length > 2) fd.append('image3', images[2]);

      await api.post('/products/vendor/my-products/', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Product created! Pending admin approval.');
      router.push('/vendor/products');
    } catch (err: unknown) {
      const error = err as { response?: { data?: Record<string, string[]> } };
      const msg = error?.response?.data
        ? Object.values(error.response.data).flat().join(', ')
        : 'Failed to create product';
      toast.error(msg);
    }
    setSubmitting(false);
  };

  if (!user || user.role !== 'vendor') {
    return <div className="text-center py-24 text-gray-500">Access denied</div>;
  }

  if (user.vendor_profile?.status !== 'approved') {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24">
        <div className="card text-center max-w-2xl mx-auto py-12">
          <div className="w-16 h-16 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <FiPackage size={32} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Account Pending Approval</h2>
          <p className="text-gray-500 mb-6">
            Your vendor account has been created successfully but is currently pending review by our administration team. You will be able to add new products once approved.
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

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Add New Product</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Product Name *</label>
          <input name="name" value={form.name} onChange={handleChange} required className="input-field" placeholder="e.g. Wireless Bluetooth Headphones" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea name="description" value={form.description} onChange={handleChange} rows={5} className="input-field" placeholder="Detailed product description..." />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
            <select name="category" value={form.category} onChange={handleChange} required className="input-field">
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Stock</label>
            <input name="stock" type="number" min="0" value={form.stock} onChange={handleChange} className="input-field" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹) *</label>
            <input name="price" type="number" step="0.01" min="0" value={form.price} onChange={handleChange} required className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Compare at Price (₹)</label>
            <input name="compare_price" type="number" step="0.01" min="0" value={form.compare_price} onChange={handleChange} className="input-field" placeholder="Original price" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tags</label>
            <input name="tags" value={form.tags} onChange={handleChange} className="input-field" placeholder="wireless, bluetooth, audio" />
          </div>
          {showSizes && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Available Sizes</label>
              <input name="available_sizes" value={form.available_sizes} onChange={handleChange} className="input-field" placeholder="e.g. 39, 40, 42 or S, M, L" />
            </div>
          )}
        </div>

        {/* Images */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Images (max 5)</label>
          <div className="flex flex-wrap gap-3 mb-3">
            {previews.map((src, idx) => (
              <div key={idx} className="relative w-24 h-24 rounded-lg overflow-hidden bg-gray-100">
                <img src={src} alt="" className="w-full h-full object-cover" />
                <button type="button" onClick={() => removeImage(idx)} className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5">
                  <FiX size={14} />
                </button>
              </div>
            ))}
            {images.length < 5 && (
              <label className="w-24 h-24 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-primary-500 transition-colors">
                <FiUpload className="text-gray-400" />
                <span className="text-xs text-gray-400 mt-1">Upload</span>
                <input type="file" accept="image/*" multiple onChange={handleImages} className="hidden" />
              </label>
            )}
          </div>
        </div>

        <div className="flex gap-4">
          <button type="submit" disabled={submitting} className="btn-primary flex-1 disabled:opacity-50">
            {submitting ? 'Creating...' : 'Create Product'}
          </button>
          <button type="button" onClick={() => router.back()} className="btn-secondary">Cancel</button>
        </div>
      </form>
    </div>
  );
}
