import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { OwnerRoute } from './components/auth/OwnerRoute';
import { ManagerRoute } from './components/auth/ManagerRoute';
import { StaffRoute } from './components/auth/StaffRoute';
import { AppLayout } from './components/layout/AppLayout';
import { LoginPage } from './pages/LoginPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { SuperAdminAuthPage } from './pages/SuperAdminAuthPage';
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
import { CropCalendarPage } from './pages/CropCalendarPage';
import { AdminLayout } from './components/admin/AdminLayout';
import { AdminTenantsPage } from './pages/admin/AdminTenantsPage';
import { AdminBroadcastsPage } from './pages/admin/AdminBroadcastsPage';
import { AdminCatalogPage } from './pages/admin/AdminCatalogPage';
import { AdminIntegrationsPage } from './pages/admin/AdminIntegrationsPage';
import { AdminAnalyticsPage } from './pages/admin/AdminAnalyticsPage';
import { AdminPlansPage } from './pages/admin/AdminPlansPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';
import { SuperAdminRoute } from './components/auth/SuperAdminRoute';

export const App: React.FC = () => {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <Routes>
          {/* Public Auth Screen */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />

          {/* Isolated Super Admin 2FA Authentication Gate */}
          <Route path="/admin/auth" element={<SuperAdminAuthPage />} />
          <Route path="/super-admin" element={<Navigate to="/admin/auth" replace />} />

          {/* Dedicated Super Admin HQ Portal (Decoupled Layout) */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <SuperAdminRoute>
                  <AdminLayout />
                </SuperAdminRoute>
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="analytics" replace />} />
            <Route path="tenants" element={<AdminTenantsPage />} />
            <Route path="broadcasts" element={<AdminBroadcastsPage />} />
            <Route path="catalog" element={<AdminCatalogPage />} />
            <Route path="integrations" element={<AdminIntegrationsPage />} />
            <Route path="analytics" element={<AdminAnalyticsPage />} />
            <Route path="plans" element={<AdminPlansPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>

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
              path="crop-calendar"
              element={
                <StaffRoute>
                  <CropCalendarPage />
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
              element={<Navigate to="/admin/integrations" replace />}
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
