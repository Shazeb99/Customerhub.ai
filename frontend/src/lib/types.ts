// Common types used across the application

export interface User {
  id: number;
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  role: 'customer' | 'vendor' | 'admin';
  phone: string;
  avatar: string | null;
  created_at: string;
  vendor_profile?: VendorProfile;
  customer_profile?: CustomerProfile;
}

export interface VendorProfile {
  id: number;
  user: User;
  store_name: string;
  store_description: string;
  store_logo: string | null;
  address: string;
  status: 'pending' | 'approved' | 'rejected' | 'suspended';
  approved_at: string | null;
  created_at: string;
}

export interface CustomerProfile {
  id: number;
  user: User;
  shipping_address: string;
  city: string;
  state: string;
  zipcode: string;
  created_at: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  image: string | null;
  product_count: number;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  compare_price: number | null;
  image: string;
  image2: string | null;
  image3: string | null;
  category: number;
  category_name: string;
  vendor_id: number;
  vendor_name: string;
  stock: number;
  status: 'pending' | 'approved' | 'rejected';
  is_active: boolean;
  tags: string;
  available_sizes?: string[];
  average_rating: number;
  review_count: number;
  reviews: Review[];
  created_at: string;
  updated_at: string;
}

export interface Review {
  id: number;
  user_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

export interface CartItem {
  id: number;
  product: Product;
  quantity: number;
  size?: string;
  subtotal: number;
}

export interface Cart {
  id: number;
  items: CartItem[];
  total: number;
  item_count: number;
}

export interface OrderItem {
  id: number;
  product: Product;
  product_id: number;
  vendor: number;
  product_name: string;
  product_price: number;
  quantity: number;
  size?: string;
  subtotal: number;
}

export interface Order {
  id: number;
  order_id: string;
  customer: number;
  customer_email: string;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  payment_method: 'cod' | 'razorpay';
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  shipping_address: string;
  city: string;
  state: string;
  zipcode: string;
  subtotal: number;
  shipping_cost: number;
  total: number;
  notes: string;
  items: OrderItem[];
  created_at: string;
  updated_at: string;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface AnalyticsData {
  total_products: number;
  active_products: number;
  total_orders: number;
  total_revenue: number;
  monthly_revenue: number;
  monthly_orders: number;
  weekly_revenue: number;
  revenue_trend: { date: string; revenue: number; orders: number }[];
  top_products: { name: string; sold: number; revenue: number }[];
  order_statuses: Record<string, number>;
  average_rating: number;
}

export interface AdminAnalytics {
  total_users: number;
  total_customers: number;
  total_vendors: number;
  pending_vendors: number;
  total_products: number;
  pending_products: number;
  total_orders: number;
  total_revenue: number;
  monthly_orders: number;
  monthly_revenue: number;
  revenue_trend: { date: string; revenue: number; orders: number }[];
  user_trend: { date: string; count: number }[];
  order_statuses: Record<string, number>;
  top_vendors: { email: string; revenue: number; orders: number }[];
}
