import Link from 'next/link';
import { Product } from '@/lib/types';
import { FiStar, FiShoppingCart } from 'react-icons/fi';

interface ProductCardProps {
  product: Product;
  onAddToCart?: (productId: number) => void;
}

export default function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const discount = product.compare_price
    ? Math.round(((product.compare_price - product.price) / product.compare_price) * 100)
    : 0;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow duration-200 group">
      {/* Image */}
      <Link href={`/products/${product.slug}`}>
        <div className="relative aspect-square bg-gray-100 overflow-hidden">
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400">
              No Image
            </div>
          )}
          {discount > 0 && (
            <span className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
              -{discount}%
            </span>
          )}
        </div>
      </Link>

      {/* Details */}
      <div className="p-4">
        <p className="text-xs text-gray-500 mb-1">{product.category_name}</p>
        <Link href={`/products/${product.slug}`}>
          <h3 className="font-semibold text-gray-900 text-sm line-clamp-2 hover:text-primary-600 transition-colors">
            {product.name}
          </h3>
        </Link>

        <p className="text-xs text-gray-400 mt-1">{product.vendor_name}</p>

        {/* Rating */}
        <div className="flex items-center gap-1 mt-2">
          <FiStar className="text-yellow-400 fill-yellow-400" size={14} />
          <span className="text-sm text-gray-600">
            {product.average_rating > 0 ? product.average_rating : 'No ratings'}
          </span>
          {product.review_count > 0 && (
            <span className="text-xs text-gray-400">({product.review_count})</span>
          )}
        </div>

        {/* Price */}
        <div className="flex items-center gap-2 mt-2">
          <span className="text-lg font-bold text-gray-900">
            ₹{Number(product.price).toLocaleString()}
          </span>
          {product.compare_price && (
            <span className="text-sm text-gray-400 line-through">
              ₹{Number(product.compare_price).toLocaleString()}
            </span>
          )}
        </div>

        {/* Add to Cart */}
        {onAddToCart && product.stock > 0 && (
          <button
            onClick={() => onAddToCart(product.id)}
            className="mt-3 w-full btn-primary text-sm py-2 flex items-center justify-center gap-2"
          >
            <FiShoppingCart size={16} />
            Add to Cart
          </button>
        )}
        {product.stock === 0 && (
          <p className="mt-3 text-center text-sm text-red-500 font-medium">Out of Stock</p>
        )}
      </div>
    </div>
  );
}
