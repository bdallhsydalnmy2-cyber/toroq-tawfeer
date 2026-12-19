export type CategoryId =
  | 'homeware'
  | 'kitchen'
  | 'cleaning'
  | 'storage'
  | 'decor'
  | 'appliances'
  | 'toys'
  | 'hospitality';

export interface Category {
  id: CategoryId | string;
  name: string;
  slug: string;
  description: string;
  image: string;
  featured: boolean;
  sortOrder: number;
}

export interface ProductVariant {
  label: string;
  options: string[];
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  categoryId: string;
  price: number;
  originalPrice?: number;
  image: string;
  gallery?: string[];
  description: string;
  specifications: Record<string, string>;
  stock: number;
  variants?: ProductVariant[];
  relatedIds?: string[];
  isFeatured?: boolean;
  isFlashDeal?: boolean;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  enabled: boolean;
  salesCount: number;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
  selectedVariants?: Record<string, string>;
}

export type OrderStatus =
  | 'طلب جديد'
  | 'قيد التجهيز'
  | 'تم الشحن'
  | 'تم التسليم'
  | 'ملغي'
  | 'مرتجع';

export type DeliveryMethod = 'home_delivery' | 'branch_pickup';

export type PaymentMethod = 'cod' | 'mada' | 'apple_pay' | 'card';

export interface OrderCustomer {
  fullName: string;
  phone: string;
  city: string;
  district: string;
  street: string;
  buildingNumber: string;
  notes?: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  selectedVariants?: Record<string, string>;
}

export interface Order {
  id: string;
  orderNumber: string;
  createdAt: string;
  status: OrderStatus;
  customer: OrderCustomer;
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethod;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  shippingFee: number;
  total: number;
  isDemo?: boolean;
}

export interface Coupon {
  id: string;
  code: string;
  discountPercent: number;
  minOrderAmount: number;
  active: boolean;
  usageCount: number;
  description: string;
}

export interface HeroBanner {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  buttonText: string;
  buttonLink: string;
  image: string;
  accentColor: 'red' | 'yellow' | 'dark';
  active: boolean;
}

export interface CustomerAddress {
  id: string;
  label: string;
  city: string;
  district: string;
  street: string;
  buildingNumber: string;
  phone: string;
  isDefault: boolean;
}

export interface CustomerProfile {
  fullName: string;
  phone: string;
  email: string;
  city: string;
}

export interface StoreSettings {
  storeNameAr: string;
  storeNameEn: string;
  phone: string;
  whatsapp: string;
  branchAddress: string;
  mapsUrl: string;
  shippingFee: number;
  freeShippingThreshold: number;
  workingHours: string;
  announcementMessages: string[];
  taxIncludedNote: string;
}
