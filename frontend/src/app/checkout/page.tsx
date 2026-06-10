'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { FiCheckCircle } from 'react-icons/fi';

export default function CheckoutPage() {
  const { cart, refreshCart } = useCart();
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderId, setOrderId] = useState('');

  const [form, setForm] = useState({
    shipping_address: '',
    city: '',
    state: '',
    zipcode: '',
    payment_method: 'cod',
    notes: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cart || cart.items.length === 0) {
      toast.error('Cart is empty');
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post('/orders/', form);
      setOrderId(data.order_id);
      setOrderPlaced(true);

      // Simulate payment if COD
      if (form.payment_method === 'cod') {
        await api.post('/payments/simulate/', { order_id: data.id });
      }

      await refreshCart();
      toast.success('Order placed successfully!');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  if (!user || !cart || cart.items.length === 0) {
    if (!orderPlaced) {
      router.push('/cart');
      return null;
    }
  }

  if (orderPlaced) {
    return (
      <div className="max-w-lg mx-auto px-4 py-24 text-center">
        <FiCheckCircle className="mx-auto text-green-500 mb-4" size={64} />
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Order Placed!</h1>
        <p className="text-gray-500 mb-2">Your order ID is:</p>
        <p className="font-mono text-lg text-primary-600 mb-4">{orderId}</p>
        
        {cart?.total && (
          <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100 rounded-2xl p-4 mb-8 max-w-sm mx-auto shadow-sm">
            <p className="text-sm text-indigo-800 font-bold flex items-center justify-center gap-2">
              <span className="text-xl">✨</span>
              You earned {Math.floor(Number(cart.total) / 10)} Hub Points!
            </p>
            <p className="text-xs text-indigo-600/70 mt-1">Check your Hub Rewards dashboard</p>
          </div>
        )}

        <div className="flex gap-4 justify-center">
          <button onClick={() => router.push('/account/orders')} className="btn-primary">
            View Orders
          </button>
          <button onClick={() => router.push('/products')} className="btn-secondary">
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Shipping Form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="card space-y-4">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Shipping Information</h2>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Shipping Address</label>
              <input
                type="text"
                name="shipping_address"
                value={form.shipping_address}
                onChange={handleChange}
                className="input-field"
                placeholder="Enter your full address"
                required
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                <input
                  type="text"
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                <input
                  type="text"
                  name="state"
                  value={form.state}
                  onChange={handleChange}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Zipcode</label>
                <input
                  type="text"
                  name="zipcode"
                  value={form.zipcode}
                  onChange={handleChange}
                  className="input-field"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
              <select
                name="payment_method"
                value={form.payment_method}
                onChange={handleChange}
                className="input-field"
              >
                <option value="cod">Cash on Delivery</option>
                <option value="razorpay">Online Payment (Simulated)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Order Notes (optional)</label>
              <textarea
                name="notes"
                value={form.notes}
                onChange={handleChange}
                className="input-field"
                rows={3}
                placeholder="Any special instructions..."
              />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full text-lg py-3">
              {loading ? 'Placing Order...' : `Place Order — ₹${Number(cart?.total || 0).toLocaleString()}`}
            </button>
          </form>
        </div>

        {/* Order Summary */}
        <div className="card h-fit">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Order Summary</h2>
          <div className="space-y-3">
            {cart?.items.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span className="text-gray-600 flex-1 mr-2">
                  {item.product.name} × {item.quantity}
                </span>
                <span className="font-medium">₹{Number(item.subtotal).toLocaleString()}</span>
              </div>
            ))}
            <hr />
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Subtotal</span>
              <span>₹{Number(cart?.total || 0).toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Shipping</span>
              <span className="text-green-600">Free</span>
            </div>
            <hr />
            <div className="flex justify-between text-lg font-bold">
              <span>Total</span>
              <span>₹{Number(cart?.total || 0).toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
