'use client';

import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';
import { FiTrash2, FiMinus, FiPlus, FiShoppingBag } from 'react-icons/fi';
import { useRouter } from 'next/navigation';

export default function CartPage() {
  const { cart, updateQuantity, removeItem, clearCart } = useCart();
  const { user } = useAuth();
  const router = useRouter();

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center">
        <FiShoppingBag className="mx-auto text-gray-300 mb-4" size={48} />
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Please login to view your cart</h1>
        <Link href="/login" className="btn-primary">Sign In</Link>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center">
        <FiShoppingBag className="mx-auto text-gray-300 mb-4" size={48} />
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Your cart is empty</h1>
        <Link href="/products" className="btn-primary">Continue Shopping</Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Shopping Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {cart.items.map((item) => (
            <div key={item.id} className="card flex gap-4">
              <div className="w-24 h-24 bg-gray-100 rounded-lg overflow-hidden shrink-0">
                {item.product.image ? (
                  <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">No img</div>
                )}
              </div>

              <div className="flex-1">
                <Link href={`/products/${item.product.slug}`} className="font-semibold text-gray-900 hover:text-primary-600">
                  {item.product.name}
                </Link>
                <p className="text-sm text-gray-500">{item.product.vendor_name}</p>
                {item.size && (
                  <p className="text-sm text-gray-700 mt-1">Size: <span className="font-medium">{item.size}</span></p>
                )}
                <p className="font-bold text-gray-900 mt-1">₹{Number(item.product.price).toLocaleString()}</p>
              </div>

              <div className="flex flex-col items-end justify-between">
                <button onClick={() => removeItem(item.id)} className="text-gray-400 hover:text-red-500">
                  <FiTrash2 size={18} />
                </button>

                <div className="flex items-center border rounded-lg">
                  <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-1.5 hover:bg-gray-50">
                    <FiMinus size={14} />
                  </button>
                  <span className="px-3 text-sm font-medium">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-1.5 hover:bg-gray-50">
                    <FiPlus size={14} />
                  </button>
                </div>

                <p className="text-sm font-medium text-gray-700">₹{Number(item.subtotal).toLocaleString()}</p>
              </div>
            </div>
          ))}

          <button onClick={clearCart} className="text-sm text-red-500 hover:text-red-600">
            Clear Cart
          </button>
        </div>

        {/* Order Summary */}
        <div className="card h-fit">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Order Summary</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Items ({cart.item_count})</span>
              <span className="font-medium">₹{Number(cart.total).toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Shipping</span>
              <span className="text-green-600 font-medium">Free</span>
            </div>
            <hr />
            <div className="flex justify-between text-lg font-bold">
              <span>Total</span>
              <span>₹{Number(cart.total).toLocaleString()}</span>
            </div>
          </div>
          <button
            onClick={() => router.push('/checkout')}
            className="btn-primary w-full mt-6"
          >
            Proceed to Checkout
          </button>
          <Link href="/products" className="block text-center text-sm text-primary-600 mt-3 hover:text-primary-700">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
