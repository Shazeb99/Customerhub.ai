'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';
import { Category } from '@/lib/types';
import toast from 'react-hot-toast';
import { FiUpload, FiX, FiPackage } from 'react-icons/fi';
import Link from 'next/link';

export default function EditProduct() {
  const { user } = useAuth();
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  // Track new uploads
  const [images, setImages] = useState<File[]>([]);
  // Visual previews list
  const [previews, setPreviews] = useState<string[]>([]);
  
  const [form, setForm] = useState({
    name: '',
    description: '',
    category: '',
    price: '',
    compare_price: '',
    stock: '0',
    tags: '',
  });

  useEffect(() => {
    const fetchContext = async () => {
      try {
        const [catRes, prodRes] = await Promise.all([
          api.get('/products/categories/'),
          api.get(`/products/vendor/my-products/${id}/`)
        ]);
        
        setCategories(catRes.data.results || catRes.data);
        
        const prd = prodRes.data;
        setForm({
          name: prd.name || '',
          description: prd.description || '',
          category: prd.category || '',
          price: prd.price || '',
          compare_price: prd.compare_price || '',
          stock: prd.stock?.toString() || '0',
          tags: prd.tags || '',
        });

        const existing = [prd.image, prd.image2, prd.image3].filter(Boolean);
        setPreviews(existing);
      } catch (err) {
        toast.error('Failed to load product details');
        router.push('/vendor/products');
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchContext();
  }, [id, router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (images.length + files.length > 3) {
      toast.error('Maximum 3 new images allowed for edit');
      return;
    }
    setImages([...images, ...files]);
    setPreviews([...previews, ...files.map((f) => URL.createObjectURL(f))]);
  };

  const removeImage = (idx: number) => {
    // If it's a completely newly added image we can revoke it
    if (images[idx]) {
      URL.revokeObjectURL(previews[idx]);
      setImages(images.filter((_, i) => i !== idx)); // Roughly maps new files
    }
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

      const slug = form.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
      fd.append('slug', slug);

      // Only append new images (Django PATCH ignores omitted fields)
      if (images.length > 0) fd.append('image', images[0]);
      if (images.length > 1) fd.append('image2', images[1]);
      if (images.length > 2) fd.append('image3', images[2]);

      // Use PATCH to update existing data
      await api.patch(`/products/vendor/my-products/${id}/`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Product updated!');
      router.push('/vendor/products');
    } catch (err: unknown) {
      const error = err as { response?: { data?: Record<string, string[]> } };
      const msg = error?.response?.data
        ? Object.values(error.response.data).flat().join(', ')
        : 'Failed to update product';
      toast.error(msg);
    }
    setSubmitting(false);
  };

  if (!user || user.role !== 'vendor') {
    return <div className="text-center py-24 text-gray-500">Access denied</div>;
  }

  if (loading) {
    return <div className="text-center py-24 text-gray-500">Loading details...</div>;
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Edit Product</h1>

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

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tags</label>
          <input name="tags" value={form.tags} onChange={handleChange} className="input-field" placeholder="wireless, bluetooth, audio (comma-separated)" />
        </div>

        {/* Images */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Images</label>
          <div className="flex flex-wrap gap-3 mb-3">
            {previews.map((src, idx) => (
              <div key={idx} className="relative w-24 h-24 rounded-lg overflow-hidden bg-gray-100">
                <img src={src} alt="" className="w-full h-full object-cover" />
                <button type="button" onClick={() => removeImage(idx)} className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5">
                  <FiX size={14} />
                </button>
              </div>
            ))}
            {previews.length < 3 && (
              <label className="w-24 h-24 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-primary-500 transition-colors">
                <FiUpload className="text-gray-400" />
                <span className="text-xs text-gray-400 mt-1">Upload</span>
                <input type="file" accept="image/*" multiple onChange={handleImages} className="hidden" />
              </label>
            )}
          </div>
          <p className="text-xs text-gray-500 mt-1">Note: Uploading new images will replace existing ones based on upload order.</p>
        </div>

        <div className="flex gap-4">
          <button type="submit" disabled={submitting} className="btn-primary flex-1 disabled:opacity-50">
            {submitting ? 'Updating...' : 'Update Product'}
          </button>
          <button type="button" onClick={() => router.back()} className="btn-secondary">Cancel</button>
        </div>
      </form>
    </div>
  );
}
