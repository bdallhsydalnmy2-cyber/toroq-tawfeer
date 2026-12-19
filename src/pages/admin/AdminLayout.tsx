import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Boxes,
  FolderTree,
  Users,
  TicketPercent,
  Image as ImageIcon,
  BarChart3,
  Settings,
  ExternalLink,
  Menu,
  X,
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import { Toast } from '../../components/common/Toast';

const NAV_ITEMS = [
  { to: '/admin', label: 'نظرة عامة', icon: LayoutDashboard, end: true },
  { to: '/admin/orders', label: 'إدارة الطلبات', icon: ShoppingBag },
  { to: '/admin/products', label: 'إدارة المنتجات', icon: Package },
  { to: '/admin/inventory', label: 'إدارة المخزون', icon: Boxes },
  { to: '/admin/categories', label: 'إدارة التصنيفات', icon: FolderTree },
  { to: '/admin/customers', label: 'إدارة العملاء', icon: Users },
  { to: '/admin/coupons', label: 'إدارة الكوبونات', icon: TicketPercent },
  { to: '/admin/banners', label: 'العروض والبانرات', icon: ImageIcon },
  { to: '/admin/reports', label: 'التقارير والإحصائيات', icon: BarChart3 },
  { to: '/admin/settings', label: 'إعدادات المتجر', icon: Settings },
];

export const AdminLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const newOrdersCount = useStore((s) => s.orders.filter((o) => o.status === 'طلب جديد').length);
  const lowStockCount = useStore((s) => s.products.filter((p) => p.stock <= 6).length);

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#18191C] text-gray-300">
      {/* Brand header */}
      <div className="px-4 py-4 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <img
            src="/images/logo.png"
            alt="طرق التوفير"
            className="w-10 h-10 rounded-full object-contain shrink-0"
          />
          <div className="leading-tight">
            <span className="block font-extrabold text-sm text-white">طرق التوفير</span>
            <span className="block text-[11px] text-[#FFD600] font-semibold">لوحة إدارة المتجر</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg hover:bg-white/10 text-gray-400"
          aria-label="إغلاق القائمة"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Nav links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const badge =
            item.to === '/admin/orders' && newOrdersCount > 0
              ? { value: newOrdersCount, color: 'bg-[#E60000] text-white' }
              : item.to === '/admin/inventory' && lowStockCount > 0
              ? { value: lowStockCount, color: 'bg-[#FFD600] text-[#202124]' }
              : null;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-xs sm:text-[13px] font-bold transition-colors ${
                  isActive
                    ? 'bg-[#E60000] text-white'
                    : 'text-gray-300 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <span className="flex items-center gap-2.5">
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </span>
              {badge && (
                <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${badge.color}`}>
                  {badge.value}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom Link back to storefront */}
      <div className="p-3 border-t border-white/10">
        <Link
          to="/"
          className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-bold transition-colors"
        >
          <ExternalLink className="w-4 h-4 text-[#FFD600]" />
          <span>عرض واجهة المتجر</span>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#202124] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-10 w-64 h-full">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white border-b border-gray-200 px-4 sm:px-6 h-14 flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="فتح القائمة"
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100 text-[#202124]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <span className="text-sm font-extrabold text-[#202124]">
                لوحة التحكم — طرق التوفير
              </span>
              <span className="hidden sm:inline-flex px-2 py-0.5 rounded bg-[#FFFDF0] border border-[#FFD600] text-[11px] font-bold text-[#202124]">
                بيئة عرض تجريبية
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-[#F7F7F8] text-xs font-bold text-[#202124]"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#E60000]" />
              <span>زيارة المتجر</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>

      <Toast />
    </div>
  );
};
