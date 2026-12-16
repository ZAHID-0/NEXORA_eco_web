import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import { AuthProvider, useAuth } from './contexts/manal/AuthContext';
import { CartProvider } from './contexts/manal/CartContext';

// Layouts
import ClientLayout from './layouts/manal/ClientLayout';
import AccountLayout from './layouts/manal/AccountLayout';

// Manal's Pages
import Bag from './pages/client/manal/Bag';
import Orders from './pages/client/manal/Orders';
import Account from './pages/client/manal/Account';
import SignUp from './pages/auth/manal/SignUp';
import Login from './pages/auth/manal/Login';

// Zahid's Pages
import Home from './pages/client/zahid/Home';
import Stores from './pages/client/zahid/Stores';
import Store from './pages/client/zahid/Store';
import Shop from './pages/client/zahid/Shop';
import Product from './pages/client/zahid/Product';

// Oussama's Pages
import Dashboard from './pages/seller/oussama/Dashboard';
import SellerProducts from './pages/seller/oussama/Products';
import AddProduct from './pages/seller/oussama/AddProduct';
import StoreSettings from './pages/seller/oussama/StoreSetings';
import Statistics from './pages/seller/oussama/Statistics';
import Customers from './pages/seller/oussama/Custumers';

// Protected Route Guard for Sellers
const SellerRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role !== 'seller') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="bg-white rounded-3xl p-8 max-w-md w-full text-center shadow-xl border border-gray-100">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-3 font-bold text-lg">
            !
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-1">
            Seller access required
          </h2>
          <p className="text-xs text-gray-500 mb-6 leading-relaxed">
            You are currently signed in as a Shopper ({user?.name}). To access the seller dashboard, please sign in with a seller account.
          </p>
          <Navigate to="/login" replace />
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3500,
              style: {
                background: '#FFFFFF',
                color: '#111827',
                fontSize: '13px',
                fontWeight: 600,
                borderRadius: '16px',
                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.08), 0 8px 10px -6px rgba(0, 0, 0, 0.04)',
                border: '1px solid #E2E8F0',
                padding: '12px 18px',
              },
            }}
          />

          <Routes>
            {/* Home page has its own ClientHeader and Footer included */}
            <Route path="/" element={<Home />} />

            {/* Shopper Pages using ClientLayout */}
            <Route element={<ClientLayout />}>
              <Route path="/stores" element={<Stores />} />
              <Route path="/stores/:storeId" element={<Store />} />
              <Route path="/shop" element={<Shop />} />
              <Route path="/products/:productId" element={<Product />} />
              <Route path="/bag" element={<Bag />} />
            </Route>

            {/* Account Pages using AccountLayout (Protected for logged-in users) */}
            <Route element={<AccountLayout />}>
              <Route path="/account" element={<Account />} />
              <Route path="/account/orders" element={<Orders />} />
            </Route>

            {/* Auth Pages */}
            <Route path="/signup" element={<SignUp />} />
            <Route path="/login" element={<Login />} />

            {/* Seller Pages (Protected for sellers) */}
            <Route
              path="/seller"
              element={
                <SellerRoute>
                  <Dashboard />
                </SellerRoute>
              }
            />
            <Route
              path="/seller/products"
              element={
                <SellerRoute>
                  <SellerProducts />
                </SellerRoute>
              }
            />
            <Route
              path="/seller/products/new"
              element={
                <SellerRoute>
                  <AddProduct />
                </SellerRoute>
              }
            />
            <Route
              path="/seller/store"
              element={
                <SellerRoute>
                  <StoreSettings />
                </SellerRoute>
              }
            />
            <Route
              path="/seller/statistics"
              element={
                <SellerRoute>
                  <Statistics />
                </SellerRoute>
              }
            />
            <Route
              path="/seller/customers"
              element={
                <SellerRoute>
                  <Customers />
                </SellerRoute>
              }
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
