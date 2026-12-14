import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Lenis from 'lenis';
import { StoreProvider, useStore } from './context/StoreContext';
import Navbar from './components/Navbar';
import CartDrawer from './components/CartDrawer';
import Footer from './components/Footer';
import Toast from './components/Toast';
import WelcomeSplash from './components/WelcomeSplash';
import ScrollProgress from './components/ScrollProgress';
import HomePage from './pages/HomePage';
import ShopPage from './pages/ShopPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CheckoutPage from './pages/CheckoutPage';
import WishlistPage from './pages/WishlistPage';
import LoginPage from './pages/LoginPage';
import AccountPage from './pages/AccountPage';
import AdminPage from './pages/AdminPage';
import ReturnsPage from './pages/ReturnsPage';

function AppContent() {
  const { user } = useStore();

  useEffect(() => {
    if (user?.role === 'admin') return;
    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
    });
    let rafId;
    const raf = (time) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [user?.role]);

  // When Admin is logged in, show ONLY the Admin Studio workspace
  if (user?.role === 'admin') {
    return (
      <div className="min-h-screen bg-ivory-100 text-espresso-900">
        <Toast />
        <AdminPage />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-ivory-100 text-espresso-900">
      <ScrollProgress />
      <WelcomeSplash />
      <Navbar />
      <CartDrawer />
      <Toast />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/product/:slug" element={<ProductDetailPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/returns" element={<ReturnsPage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </StoreProvider>
  );
}
