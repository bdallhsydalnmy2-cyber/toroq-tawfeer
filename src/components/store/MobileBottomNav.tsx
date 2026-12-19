import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, LayoutGrid, ShoppingBag, Heart, User } from 'lucide-react';
import { useStore } from '../../store/useStore';

export const MobileBottomNav: React.FC = () => {
  const location = useLocation();
  const cartCount = useStore((s) => s.cart.reduce((sum, i) => sum + i.quantity, 0));
  const wishlistCount = useStore((s) => s.wishlist.length);

  const navItems = [
    { to: '/', label: 'الرئيسية', icon: Home, match: (p: string) => p === '/' },
    {
      to: '/category/all',
      label: 'الأقسام',
      icon: LayoutGrid,
      match: (p: string) => p.startsWith('/category') || p === '/offers' || p === '/search',
    },
    {
      to: '/cart',
      label: 'السلة',
      icon: ShoppingBag,
      badge: cartCount,
      match: (p: string) => p === '/cart' || p === '/checkout',
    },
    {
      to: '/account?tab=wishlist',
      label: 'المفضلة',
      icon: Heart,
      badge: wishlistCount,
      match: (p: string) => p === '/account' && location.search.includes('wishlist'),
    },
    {
      to: '/account',
      label: 'حسابي',
      icon: User,
      match: (p: string) => p === '/account' && !location.search.includes('wishlist'),
    },
  ];

  return (
    <nav
      aria-label="التنقل السفلي"
      className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-white border-t border-gray-200 shadow-[0_-2px_10px_rgba(0,0,0,0.06)] pb-safe"
    >
      <div className="grid grid-cols-5 h-14">
        {navItems.map((item) => {
          const active = item.match(location.pathname);
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              to={item.to}
              className={`relative flex flex-col items-center justify-center gap-0.5 transition-colors ${
                active ? 'text-[#E60000]' : 'text-gray-500 hover:text-[#202124]'
              }`}
            >
              {active && (
                <span className="absolute top-0 inset-x-4 h-0.5 bg-[#E60000] rounded-b-full" />
              )}
              <div className="relative">
                <Icon className="w-5 h-5" strokeWidth={active ? 2.2 : 1.8} />
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute -top-1.5 -left-2 min-w-[17px] h-[17px] px-1 rounded-full bg-[#E60000] text-white text-[10px] font-bold flex items-center justify-center">
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </div>
              <span className={`text-[11px] ${active ? 'font-bold' : 'font-medium'}`}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
