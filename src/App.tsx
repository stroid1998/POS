import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { OwnerRoute } from './components/auth/OwnerRoute';
import { ManagerRoute } from './components/auth/ManagerRoute';
import { StaffRoute } from './components/auth/StaffRoute';
import { AppLayout } from './components/layout/AppLayout';
import { LoginPage } from './pages/LoginPage';
import { HomePage } from './pages/HomePage';
import { PosPage } from './pages/PosPage';
import { LedgerPage } from './pages/LedgerPage';
import { ProductsPage } from './pages/ProductsPage';
import { PurchasesPage } from './pages/PurchasesPage';
import { SuppliersPage } from './pages/SuppliersPage';
import { SettingsPage } from './pages/SettingsPage';
import { AuditPage } from './pages/AuditPage';
import { UnauthorizedPage } from './pages/UnauthorizedPage';
import { CrmPage } from './pages/CrmPage';
import { StorePage } from './pages/StorePage';
import { MarketingPage } from './pages/MarketingPage';
import { FinancePage } from './pages/FinancePage';
import { WarehousePage } from './pages/WarehousePage';
import { PurchasePlanningPage } from './pages/PurchasePlanningPage';
import { FieldSalesPage } from './pages/FieldSalesPage';
import { DeliveryPage } from './pages/DeliveryPage';
import { BiDashboardPage } from './pages/BiDashboardPage';
import { HelpDeskPage } from './pages/HelpDeskPage';
import { IntegrationsPage } from './pages/IntegrationsPage';

export const App: React.FC = () => {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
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
            <Route index element={<HomePage />} />
            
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
            <Route
              path="crm"
              element={
                <StaffRoute>
                  <CrmPage />
                </StaffRoute>
              }
            />
            <Route
              path="store"
              element={
                <StaffRoute>
                  <StorePage />
                </StaffRoute>
              }
            />
            <Route
              path="marketing"
              element={
                <StaffRoute>
                  <MarketingPage />
                </StaffRoute>
              }
            />
            <Route
              path="field-sales"
              element={
                <StaffRoute>
                  <FieldSalesPage />
                </StaffRoute>
              }
            />
            <Route
              path="delivery"
              element={
                <StaffRoute>
                  <DeliveryPage />
                </StaffRoute>
              }
            />
            <Route
              path="help-desk"
              element={
                <StaffRoute>
                  <HelpDeskPage />
                </StaffRoute>
              }
            />

            {/* Manager & Owner Routes */}
            <Route
              path="purchases"
              element={
                <ManagerRoute>
                  <PurchasesPage />
                </ManagerRoute>
              }
            />
            <Route
              path="suppliers"
              element={
                <ManagerRoute>
                  <SuppliersPage />
                </ManagerRoute>
              }
            />
            <Route
              path="finance"
              element={
                <ManagerRoute>
                  <FinancePage />
                </ManagerRoute>
              }
            />
            <Route
              path="warehouse"
              element={
                <ManagerRoute>
                  <WarehousePage />
                </ManagerRoute>
              }
            />
            <Route
              path="purchase-planning"
              element={
                <ManagerRoute>
                  <PurchasePlanningPage />
                </ManagerRoute>
              }
            />
            <Route
              path="bi-analytics"
              element={
                <ManagerRoute>
                  <BiDashboardPage />
                </ManagerRoute>
              }
            />
            <Route
              path="integrations"
              element={
                <ManagerRoute>
                  <IntegrationsPage />
                </ManagerRoute>
              }
            />

            {/* Strictly Gated Owner Routes */}
            <Route
              path="audit"
              element={
                <OwnerRoute>
                  <AuditPage />
                </OwnerRoute>
              }
            />
            <Route
              path="settings"
              element={
                <StaffRoute>
                  <SettingsPage />
                </StaffRoute>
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
