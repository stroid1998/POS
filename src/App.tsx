import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { OwnerRoute } from './components/auth/OwnerRoute';
import { StaffRoute } from './components/auth/StaffRoute';
import { AppLayout } from './components/layout/AppLayout';
import { LoginPage } from './pages/LoginPage';
import { PosPage } from './pages/PosPage';
import { LedgerPage } from './pages/LedgerPage';
import { ProductsPage } from './pages/ProductsPage';
import { AuditPage } from './pages/AuditPage';
import { UnauthorizedPage } from './pages/UnauthorizedPage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public Auth Screen */}
          <Route path="/login" element={<LoginPage />} />

          {/* Protected Application Routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/pos" replace />} />
            
            {/* Staff & Cashier Routes */}
            <Route
              path="pos"
              element={
                <StaffRoute>
                  <PosPage />
                </StaffRoute>
              }
            />
            <Route
              path="ledger"
              element={
                <StaffRoute>
                  <LedgerPage />
                </StaffRoute>
              }
            />
            <Route
              path="products"
              element={
                <StaffRoute>
                  <ProductsPage />
                </StaffRoute>
              }
            />

            {/* Strictly Gated Owner Route */}
            <Route
              path="audit"
              element={
                <OwnerRoute>
                  <AuditPage />
                </OwnerRoute>
              }
            />

            {/* Access Restriction Screen */}
            <Route path="unauthorized" element={<UnauthorizedPage />} />
          </Route>

          {/* Catch-all redirect */}
          <Route path="*" element={<Navigate to="/pos" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
