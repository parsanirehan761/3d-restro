import { lazy, Suspense } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import LoadingScreen from '@/components/LoadingScreen';
import SmoothScroll from '@/components/SmoothScroll';
import Toast from '@/components/Toast';
import HomePage from '@/pages/HomePage';
import MenuPage from '@/pages/MenuPage';
import OffersPage from '@/pages/OffersPage';
import ProductDetailPage from '@/pages/ProductDetailPage';
import CheckoutPage from '@/pages/CheckoutPage';
import TrackOrderPage from '@/pages/TrackOrderPage';
import AccountPage from '@/pages/AccountPage';
import ContactPage from '@/pages/ContactPage';
import AdminPage from '@/pages/AdminPage';
import AboutPage from '@/pages/AboutPage';

const WaiterPage = lazy(() => import('@/pages/WaiterPage'));
import { StoreProvider } from '@/store/StoreContext';

function InfoPage({ title }: { title: string }) {
  return (
    <div className="container-x flex min-h-[70vh] flex-col items-center justify-center pt-24 text-center">
      <p className="eyebrow">PARSANI FAST FOOD</p>
      <h1 className="heading-xl mt-3 text-4xl sm:text-6xl">{title}</h1>
      <p className="mt-4 max-w-lg text-sm leading-relaxed text-mut">
        This section is ready for your next order. Explore the menu or return to the homepage.
      </p>
      <Link to="/menu" className="btn-neon mt-7">Explore Menu</Link>
    </div>
  );
}

function AppLayout() {
  const location = useLocation();
  const isStaff = location.pathname.startsWith('/admin') || location.pathname.startsWith('/waiter');

  return (
    <SmoothScroll>
      <LoadingScreen />
      {!isStaff && <Navbar />}
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/menu" element={<MenuPage />} />
          <Route path="/menu/:category" element={<MenuPage />} />
          <Route path="/product/:id" element={<ProductDetailPage />} />
          <Route path="/offers" element={<OffersPage />} />
          <Route path="/track" element={<TrackOrderPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/wishlist" element={<InfoPage title="MY WISHLIST" />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/cart" element={<Navigate to="/checkout" replace />} />
          <Route path="/waiter" element={<Suspense fallback={<div className="container-x py-24 text-sm text-mut">Loading scanner…</div>}><WaiterPage /></Suspense>} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<InfoPage title="PAGE NOT FOUND" />} />
        </Routes>
      </main>
      {!isStaff && <Footer />}
      <CartDrawer />
      <Toast />
    </SmoothScroll>
  );
}

function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </StoreProvider>
  );
}

export default App;
