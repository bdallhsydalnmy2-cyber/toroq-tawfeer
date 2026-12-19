import React from 'react';
import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { MobileBottomNav } from './MobileBottomNav';
import { CartDrawer } from './CartDrawer';
import { Toast } from '../common/Toast';

export const StoreLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#202124]">
      <Header />
      <main className="flex-1 bottom-nav-spacer">
        <Outlet />
      </main>
      <Footer />
      <MobileBottomNav />
      <CartDrawer />
      <Toast />
    </div>
  );
};
