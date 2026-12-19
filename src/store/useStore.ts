import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  CartItem,
  Category,
  Coupon,
  CustomerAddress,
  CustomerProfile,
  DeliveryMethod,
  HeroBanner,
  Order,
  OrderCustomer,
  OrderStatus,
  PaymentMethod,
  Product,
  StoreSettings,
} from '../types/store';
import { INITIAL_CATEGORIES } from '../data/categories';
import { INITIAL_PRODUCTS } from '../data/products';
import {
  INITIAL_COUPONS,
  INITIAL_CUSTOMER_ADDRESSES,
  INITIAL_CUSTOMER_PROFILE,
  INITIAL_DEMO_ORDERS,
  INITIAL_HERO_BANNERS,
  INITIAL_STORE_SETTINGS,
} from '../data/initialStoreData';

export interface ToastMessage {
  id: number;
  message: string;
  type: 'success' | 'info' | 'error';
}

interface PlaceOrderPayload {
  customer: OrderCustomer;
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethod;
}

interface StoreState {
  // Persisted commerce data
  products: Product[];
  categories: Category[];
  coupons: Coupon[];
  banners: HeroBanner[];
  orders: Order[];
  settings: StoreSettings;

  // Persisted shopper data
  cart: CartItem[];
  appliedCouponCode: string | null;
  wishlist: string[];
  recentlyViewed: string[];
  deliveryCity: string;
  customerProfile: CustomerProfile;
  customerAddresses: CustomerAddress[];

  // Transient UI state
  cartDrawerOpen: boolean;
  toast: ToastMessage | null;

  // UI actions
  setCartDrawerOpen: (open: boolean) => void;
  showToast: (message: string, type?: 'success' | 'info' | 'error') => void;
  clearToast: () => void;

  // Shopper actions
  setDeliveryCity: (city: string) => void;
  addToCart: (productId: string, quantity?: number, selectedVariants?: Record<string, string>) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  moveCartItemToWishlist: (productId: string) => void;
  toggleWishlist: (productId: string) => void;
  addRecentlyViewed: (productId: string) => void;
  applyCoupon: (rawCode: string) => { ok: boolean; message: string };
  removeCoupon: () => void;
  placeOrder: (payload: PlaceOrderPayload) => Order | null;

  // Customer account actions
  updateCustomerProfile: (patch: Partial<CustomerProfile>) => void;
  addCustomerAddress: (address: Omit<CustomerAddress, 'id'>) => void;
  removeCustomerAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;

  // Admin actions - Products
  addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'salesCount'>) => Product;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  toggleProductEnabled: (id: string) => void;

  // Admin actions - Orders
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;

  // Admin actions - Categories
  addCategory: (category: Omit<Category, 'id' | 'sortOrder'>) => void;
  updateCategory: (id: string, patch: Partial<Category>) => void;
  deleteCategory: (id: string) => void;

  // Admin actions - Coupons
  addCoupon: (coupon: Omit<Coupon, 'id' | 'usageCount'>) => void;
  updateCoupon: (id: string, patch: Partial<Coupon>) => void;
  deleteCoupon: (id: string) => void;

  // Admin actions - Banners
  addBanner: (banner: Omit<HeroBanner, 'id'>) => void;
  updateBanner: (id: string, patch: Partial<HeroBanner>) => void;
  deleteBanner: (id: string) => void;

  // Admin actions - Settings
  updateSettings: (patch: Partial<StoreSettings>) => void;
  resetDemoData: () => void;
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      products: INITIAL_PRODUCTS,
      categories: INITIAL_CATEGORIES,
      coupons: INITIAL_COUPONS,
      banners: INITIAL_HERO_BANNERS,
      orders: INITIAL_DEMO_ORDERS,
      settings: INITIAL_STORE_SETTINGS,

      cart: [],
      appliedCouponCode: null,
      wishlist: ['p01', 'p33', 'p57'],
      recentlyViewed: [],
      deliveryCity: 'الرياض',
      customerProfile: INITIAL_CUSTOMER_PROFILE,
      customerAddresses: INITIAL_CUSTOMER_ADDRESSES,

      cartDrawerOpen: false,
      toast: null,

      setCartDrawerOpen: (open) => set({ cartDrawerOpen: open }),

      showToast: (message, type = 'success') => {
        const id = Date.now();
        set({ toast: { id, message, type } });
        setTimeout(() => {
          if (get().toast?.id === id) {
            set({ toast: null });
          }
        }, 3000);
      },

      clearToast: () => set({ toast: null }),

      setDeliveryCity: (city) => {
        set({ deliveryCity: city });
        get().showToast(`تم تحديث مدينة التوصيل إلى ${city}`, 'info');
      },

      addToCart: (productId, quantity = 1, selectedVariants) => {
        const product = get().products.find((p) => p.id === productId);
        if (!product || !product.enabled) return;
        if (product.stock <= 0) {
          get().showToast('عذراً، هذا المنتج غير متوفر حالياً', 'error');
          return;
        }
        const existing = get().cart.find((item) => item.productId === productId);
        if (existing) {
          const nextQty = Math.min(product.stock, existing.quantity + quantity);
          set({
            cart: get().cart.map((item) =>
              item.productId === productId
                ? { ...item, quantity: nextQty, selectedVariants: selectedVariants ?? item.selectedVariants }
                : item
            ),
          });
        } else {
          set({
            cart: [
              ...get().cart,
              {
                productId,
                quantity: Math.min(product.stock, quantity),
                selectedVariants,
              },
            ],
          });
        }
        get().showToast(`تمت إضافة "${product.name}" إلى السلة`);
      },

      updateCartQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeFromCart(productId);
          return;
        }
        const product = get().products.find((p) => p.id === productId);
        const maxQty = product ? Math.max(1, product.stock) : 99;
        set({
          cart: get().cart.map((item) =>
            item.productId === productId ? { ...item, quantity: Math.min(maxQty, quantity) } : item
          ),
        });
      },

      removeFromCart: (productId) => {
        set({
          cart: get().cart.filter((item) => item.productId !== productId),
        });
      },

      clearCart: () => set({ cart: [], appliedCouponCode: null }),

      moveCartItemToWishlist: (productId) => {
        const { wishlist } = get();
        if (!wishlist.includes(productId)) {
          set({ wishlist: [productId, ...wishlist] });
        }
        get().removeFromCart(productId);
        get().showToast('تم نقل المنتج إلى المفضلة', 'info');
      },

      toggleWishlist: (productId) => {
        const { wishlist } = get();
        if (wishlist.includes(productId)) {
          set({ wishlist: wishlist.filter((id) => id !== productId) });
          get().showToast('تمت إزالة المنتج من المفضلة', 'info');
        } else {
          set({ wishlist: [productId, ...wishlist] });
          get().showToast('تمت إضافة المنتج إلى المفضلة');
        }
      },

      addRecentlyViewed: (productId) => {
        const { recentlyViewed } = get();
        const filtered = recentlyViewed.filter((id) => id !== productId);
        set({ recentlyViewed: [productId, ...filtered].slice(0, 10) });
      },

      applyCoupon: (rawCode) => {
        const code = rawCode.trim().toUpperCase();
        if (!code) {
          return { ok: false, message: 'يرجى إدخال كود الخصم' };
        }
        const coupon = get().coupons.find((c) => c.code.toUpperCase() === code && c.active);
        if (!coupon) {
          return { ok: false, message: 'كود الخصم غير صحيح أو منتهي الصلاحية' };
        }
        const subtotal = get().cart.reduce((sum, item) => {
          const p = get().products.find((x) => x.id === item.productId);
          return sum + (p ? p.price * item.quantity : 0);
        }, 0);
        if (subtotal < coupon.minOrderAmount) {
          return {
            ok: false,
            message: `الحد الأدنى لاستخدام هذا الكود هو ${coupon.minOrderAmount} ريال`,
          };
        }
        set({ appliedCouponCode: coupon.code });
        get().showToast(`تم تطبيق كود الخصم ${coupon.code} (${coupon.discountPercent}%)`);
        return { ok: true, message: `تم تطبيق خصم ${coupon.discountPercent}% بنجاح` };
      },

      removeCoupon: () => {
        set({ appliedCouponCode: null });
        get().showToast('تم إلغاء كود الخصم', 'info');
      },

      placeOrder: ({ customer, deliveryMethod, paymentMethod }) => {
        const { cart, products, coupons, appliedCouponCode, settings, orders } = get();
        if (cart.length === 0) return null;

        const items = cart
          .map((ci) => {
            const p = products.find((x) => x.id === ci.productId);
            if (!p) return null;
            return {
              productId: p.id,
              name: p.name,
              image: p.image,
              price: p.price,
              quantity: ci.quantity,
              selectedVariants: ci.selectedVariants,
            };
          })
          .filter((x): x is NonNullable<typeof x> => x !== null);

        if (items.length === 0) return null;

        const subtotal = Number(
          items.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)
        );

        let discount = 0;
        let usedCoupon: string | undefined;
        if (appliedCouponCode) {
          const coupon = coupons.find(
            (c) => c.code.toUpperCase() === appliedCouponCode.toUpperCase() && c.active
          );
          if (coupon && subtotal >= coupon.minOrderAmount) {
            discount = Number(((subtotal * coupon.discountPercent) / 100).toFixed(2));
            usedCoupon = coupon.code;
          }
        }

        const afterDiscount = Math.max(0, subtotal - discount);
        const shippingFee =
          deliveryMethod === 'branch_pickup'
            ? 0
            : afterDiscount >= settings.freeShippingThreshold
            ? 0
            : settings.shippingFee;

        const total = Number((afterDiscount + shippingFee).toFixed(2));
        const nextNum = 1049 + orders.length;
        const newOrder: Order = {
          id: `ord-${Date.now()}`,
          orderNumber: `TT-2026-${nextNum}`,
          createdAt: new Date().toISOString(),
          status: 'طلب جديد',
          customer,
          deliveryMethod,
          paymentMethod,
          items,
          subtotal,
          discount,
          couponCode: usedCoupon,
          shippingFee,
          total,
          isDemo: true,
        };

        // Update stock & sales count immediately
        const updatedProducts = products.map((p) => {
          const bought = items.find((i) => i.productId === p.id);
          if (!bought) return p;
          return {
            ...p,
            stock: Math.max(0, p.stock - bought.quantity),
            salesCount: p.salesCount + bought.quantity,
          };
        });

        const updatedCoupons = usedCoupon
          ? coupons.map((c) =>
              c.code === usedCoupon ? { ...c, usageCount: c.usageCount + 1 } : c
            )
          : coupons;

        set({
          orders: [newOrder, ...orders],
          products: updatedProducts,
          coupons: updatedCoupons,
          cart: [],
          appliedCouponCode: null,
        });

        return newOrder;
      },

      updateCustomerProfile: (patch) => {
        set({ customerProfile: { ...get().customerProfile, ...patch } });
        get().showToast('تم حفظ بيانات الملف الشخصي بنجاح');
      },

      addCustomerAddress: (address) => {
        const id = `addr-${Date.now()}`;
        const existing = address.isDefault
          ? get().customerAddresses.map((a) => ({ ...a, isDefault: false }))
          : get().customerAddresses;
        set({ customerAddresses: [...existing, { ...address, id }] });
        get().showToast('تمت إضافة العنوان الجديد');
      },

      removeCustomerAddress: (id) => {
        set({ customerAddresses: get().customerAddresses.filter((a) => a.id !== id) });
        get().showToast('تم حذف العنوان', 'info');
      },

      setDefaultAddress: (id) => {
        set({
          customerAddresses: get().customerAddresses.map((a) => ({
            ...a,
            isDefault: a.id === id,
          })),
        });
        get().showToast('تم تعيين العنوان الافتراضي');
      },

      // ==================== ADMIN ACTIONS ====================
      addProduct: (productData) => {
        const newProduct: Product = {
          ...productData,
          id: `p-${Date.now()}`,
          salesCount: 0,
          createdAt: new Date().toISOString(),
        };
        set({ products: [newProduct, ...get().products] });
        get().showToast(`تمت إضافة المنتج "${newProduct.name}" للمتجر`);
        return newProduct;
      },

      updateProduct: (id, patch) => {
        set({
          products: get().products.map((p) => (p.id === id ? { ...p, ...patch } : p)),
        });
        get().showToast('تم تحديث بيانات المنتج بنجاح');
      },

      deleteProduct: (id) => {
        set({
          products: get().products.filter((p) => p.id !== id),
          cart: get().cart.filter((c) => c.productId !== id),
          wishlist: get().wishlist.filter((w) => w !== id),
        });
        get().showToast('تم حذف المنتج من المتجر', 'info');
      },

      toggleProductEnabled: (id) => {
        set({
          products: get().products.map((p) =>
            p.id === id ? { ...p, enabled: !p.enabled } : p
          ),
        });
      },

      updateOrderStatus: (orderId, status) => {
        set({
          orders: get().orders.map((o) => (o.id === orderId ? { ...o, status } : o)),
        });
        get().showToast(`تم تحديث حالة الطلب إلى "${status}"`);
      },

      addCategory: (catData) => {
        const id = catData.slug || `cat-${Date.now()}`;
        const nextOrder = get().categories.length + 1;
        set({
          categories: [...get().categories, { ...catData, id, sortOrder: nextOrder }],
        });
        get().showToast(`تمت إضافة التصنيف "${catData.name}"`);
      },

      updateCategory: (id, patch) => {
        set({
          categories: get().categories.map((c) => (c.id === id ? { ...c, ...patch } : c)),
        });
        get().showToast('تم تحديث التصنيف بنجاح');
      },

      deleteCategory: (id) => {
        set({ categories: get().categories.filter((c) => c.id !== id) });
        get().showToast('تم حذف التصنيف', 'info');
      },

      addCoupon: (couponData) => {
        const newCoupon: Coupon = {
          ...couponData,
          code: couponData.code.trim().toUpperCase(),
          id: `cpn-${Date.now()}`,
          usageCount: 0,
        };
        set({ coupons: [newCoupon, ...get().coupons] });
        get().showToast(`تم إنشاء كود الخصم ${newCoupon.code}`);
      },

      updateCoupon: (id, patch) => {
        set({
          coupons: get().coupons.map((c) => (c.id === id ? { ...c, ...patch } : c)),
        });
        get().showToast('تم تحديث الكوبون');
      },

      deleteCoupon: (id) => {
        set({ coupons: get().coupons.filter((c) => c.id !== id) });
        get().showToast('تم حذف الكوبون', 'info');
      },

      addBanner: (bannerData) => {
        const newBanner: HeroBanner = {
          ...bannerData,
          id: `hero-${Date.now()}`,
        };
        set({ banners: [...get().banners, newBanner] });
        get().showToast('تمت إضافة البانر الترويجي');
      },

      updateBanner: (id, patch) => {
        set({
          banners: get().banners.map((b) => (b.id === id ? { ...b, ...patch } : b)),
        });
        get().showToast('تم تحديث البانر الترويجي');
      },

      deleteBanner: (id) => {
        set({ banners: get().banners.filter((b) => b.id !== id) });
        get().showToast('تم حذف البانر', 'info');
      },

      updateSettings: (patch) => {
        set({ settings: { ...get().settings, ...patch } });
        get().showToast('تم حفظ إعدادات المتجر بنجاح');
      },

      resetDemoData: () => {
        set({
          products: INITIAL_PRODUCTS,
          categories: INITIAL_CATEGORIES,
          coupons: INITIAL_COUPONS,
          banners: INITIAL_HERO_BANNERS,
          orders: INITIAL_DEMO_ORDERS,
          settings: INITIAL_STORE_SETTINGS,
          cart: [],
          appliedCouponCode: null,
          wishlist: ['p01', 'p33', 'p57'],
          recentlyViewed: [],
          customerProfile: INITIAL_CUSTOMER_PROFILE,
          customerAddresses: INITIAL_CUSTOMER_ADDRESSES,
        });
        get().showToast('تمت إعادة تعيين البيانات التجريبية بنجاح', 'info');
      },
    }),
    {
      name: 'toroq-tawfeer-store-v1',
      partialize: (state) => ({
        products: state.products,
        categories: state.categories,
        coupons: state.coupons,
        banners: state.banners,
        orders: state.orders,
        settings: state.settings,
        cart: state.cart,
        appliedCouponCode: state.appliedCouponCode,
        wishlist: state.wishlist,
        recentlyViewed: state.recentlyViewed,
        deliveryCity: state.deliveryCity,
        customerProfile: state.customerProfile,
        customerAddresses: state.customerAddresses,
      }),
    }
  )
);
