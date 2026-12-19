import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Plus, Minus, ShoppingCart, Trash2 } from 'lucide-react';
import { Product } from '../../types/store';
import { useStore } from '../../store/useStore';
import { PriceDisplay } from '../common/SaudiRiyalSymbol';
import { getDiscountPercent } from '../../utils/format';

interface ProductCardProps {
  product: Product;
  compact?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, compact = false }) => {
  const cartItem = useStore((s) => s.cart.find((i) => i.productId === product.id));
  const isWishlisted = useStore((s) => s.wishlist.includes(product.id));
  const addToCart = useStore((s) => s.addToCart);
  const updateCartQuantity = useStore((s) => s.updateCartQuantity);
  const toggleWishlist = useStore((s) => s.toggleWishlist);

  const discount = getDiscountPercent(product.price, product.originalPrice);
  const outOfStock = product.stock <= 0;

  return (
    <article className="group bg-white rounded-xl border border-gray-200/80 hover:border-gray-300 hover:shadow-[0_6px_20px_rgba(0,0,0,0.06)] transition-all duration-200 flex flex-col overflow-hidden h-full">
      {/* Image Container */}
      <div className="relative bg-[#F9F9FA] aspect-square overflow-hidden">
        <Link to={`/product/${product.id}`} className="block w-full h-full p-2.5 sm:p-3">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-contain mix-blend-multiply group-hover:scale-[1.04] transition-transform duration-300"
          />
        </Link>

        {/* Top-Right: Discount / Under 10 badge */}
        <div className="absolute top-2 right-2 flex flex-col gap-1 pointer-events-none">
          {discount > 0 && (
            <span className="px-2 py-0.5 rounded bg-[#E60000] text-white text-[11px] font-extrabold shadow-xs">
              خصم {discount}%
            </span>
          )}
          {product.price < 10 && discount === 0 && (
            <span className="px-2 py-0.5 rounded bg-[#FFD600] text-[#202124] text-[10px] font-extrabold">
              أقل من 10
            </span>
          )}
          {outOfStock && (
            <span className="px-2 py-0.5 rounded bg-gray-800 text-white text-[10px] font-bold">
              نفد المخزون
            </span>
          )}
        </div>

        {/* Top-Left: Wishlist Heart Button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product.id);
          }}
          aria-label={isWishlisted ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
          className={`absolute top-2 left-2 w-8 h-8 rounded-full flex items-center justify-center transition-all shadow-xs ${
            isWishlisted
              ? 'bg-[#E60000] text-white scale-105'
              : 'bg-white/90 text-gray-500 hover:text-[#E60000] hover:bg-white'
          }`}
        >
          <Heart className="w-4 h-4" fill={isWishlisted ? 'currentColor' : 'none'} />
        </button>
      </div>

      {/* Product Info */}
      <div className={`flex flex-col flex-1 ${compact ? 'p-2.5' : 'p-3 sm:p-3.5'}`}>
        <Link
          to={`/product/${product.id}`}
          className="text-xs sm:text-[13.5px] font-semibold text-[#202124] hover:text-[#E60000] line-clamp-2 leading-snug min-h-[2.4rem] transition-colors"
        >
          {product.name}
        </Link>

        {/* Pricing */}
        <div className="mt-2 mb-3">
          <PriceDisplay
            amount={product.price}
            originalAmount={product.originalPrice}
            size={compact ? 'sm' : 'md'}
          />
        </div>

        {/* Add to Cart / Interactive Quantity Selector */}
        <div className="mt-auto">
          {outOfStock ? (
            <button
              type="button"
              disabled
              className="w-full h-9 rounded-lg bg-gray-100 text-gray-400 text-xs font-bold cursor-not-allowed"
            >
              غير متوفر حالياً
            </button>
          ) : cartItem ? (
            <div className="flex items-center justify-between h-9 rounded-lg border-2 border-[#E60000] bg-white overflow-hidden">
              <button
                type="button"
                onClick={() => updateCartQuantity(product.id, cartItem.quantity + 1)}
                disabled={cartItem.quantity >= product.stock}
                aria-label="زيادة الكمية"
                className="w-9 h-full flex items-center justify-center text-[#E60000] hover:bg-[#E60000]/10 disabled:opacity-40 transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
              <span className="text-sm font-extrabold text-[#202124] tabular-nums">
                {cartItem.quantity}
              </span>
              <button
                type="button"
                onClick={() => updateCartQuantity(product.id, cartItem.quantity - 1)}
                aria-label="تقليل الكمية"
                className="w-9 h-full flex items-center justify-center text-[#E60000] hover:bg-[#E60000]/10 transition-colors"
              >
                {cartItem.quantity === 1 ? (
                  <Trash2 className="w-3.5 h-3.5" />
                ) : (
                  <Minus className="w-4 h-4" />
                )}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => addToCart(product.id, 1)}
              className="w-full h-9 rounded-lg bg-[#E60000] hover:bg-[#C20000] active:scale-[0.99] text-white text-xs sm:text-[13px] font-bold flex items-center justify-center gap-1.5 transition-all"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>أضف للسلة</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
};
