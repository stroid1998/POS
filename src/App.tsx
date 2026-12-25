import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { OwnerRoute } from './components/auth/OwnerRoute';
import { ManagerRoute } from './components/auth/ManagerRoute';
import { StaffRoute } from './components/auth/StaffRoute';
import { AppLayout } from './components/layout/AppLayout';

// Critical Direct Imports (Cashier POS & Core Shell for Instant Offline Boot)
import { LoginPage } from './pages/LoginPage';
import { PosPage } from './pages/PosPage';
import { ProductsPage } from './pages/ProductsPage';
import { LedgerPage } from './pages/LedgerPage';

// Lazy Loaded Non-Critical & Administrative Routes (Code Splitting)
const ResetPasswordPage = React.lazy(() => import('./pages/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage })));
const SuperAdminAuthPage = React.lazy(() => import('./pages/SuperAdminAuthPage').then((m) => ({ default: m.SuperAdminAuthPage })));
const HomePage = React.lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const PurchasesPage = React.lazy(() => import('./pages/PurchasesPage').then((m) => ({ default: m.PurchasesPage })));
const SuppliersPage = React.lazy(() => import('./pages/SuppliersPage').then((m) => ({ default: m.SuppliersPage })));
const SettingsPage = React.lazy(() => import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage })));
const AuditPage = React.lazy(() => import('./pages/AuditPage').then((m) => ({ default: m.AuditPage })));
const UnauthorizedPage = React.lazy(() => import('./pages/UnauthorizedPage').then((m) => ({ default: m.UnauthorizedPage })));
const CrmPage = React.lazy(() => import('./pages/CrmPage').then((m) => ({ default: m.CrmPage })));
const StorePage = React.lazy(() => import('./pages/StorePage').then((m) => ({ default: m.StorePage })));
const StoreAdminPage = React.lazy(() => import('./pages/StoreAdminPage').then((m) => ({ default: m.StoreAdminPage })));
const MarketingPage = React.lazy(() => import('./pages/MarketingPage').then((m) => ({ default: m.MarketingPage })));
const FinancePage = React.lazy(() => import('./pages/FinancePage').then((m) => ({ default: m.FinancePage })));
const WarehousePage = React.lazy(() => import('./pages/WarehousePage').then((m) => ({ default: m.WarehousePage })));
const PurchasePlanningPage = React.lazy(() => import('./pages/PurchasePlanningPage').then((m) => ({ default: m.PurchasePlanningPage })));
const FieldSalesPage = React.lazy(() => import('./pages/FieldSalesPage').then((m) => ({ default: m.FieldSalesPage })));
const DeliveryPage = React.lazy(() => import('./pages/DeliveryPage').then((m) => ({ default: m.DeliveryPage })));
const BiDashboardPage = React.lazy(() => import('./pages/BiDashboardPage').then((m) => ({ default: m.BiDashboardPage })));
const HelpDeskPage = React.lazy(() => import('./pages/HelpDeskPage').then((m) => ({ default: m.HelpDeskPage })));
const CropCalendarPage = React.lazy(() => import('./pages/CropCalendarPage').then((m) => ({ default: m.CropCalendarPage })));

// Super Admin Suite (Lazy Loaded)
const AdminLayout = React.lazy(() => import('./components/admin/AdminLayout').then((m) => ({ default: m.AdminLayout })));
const AdminTenantsPage = React.lazy(() => import('./pages/admin/AdminTenantsPage').then((m) => ({ default: m.AdminTenantsPage })));
const AdminBroadcastsPage = React.lazy(() => import('./pages/admin/AdminBroadcastsPage').then((m) => ({ default: m.AdminBroadcastsPage })));
const AdminCatalogPage = React.lazy(() => import('./pages/admin/AdminCatalogPage').then((m) => ({ default: m.AdminCatalogPage })));
const AdminIntegrationsPage = React.lazy(() => import('./pages/admin/AdminIntegrationsPage').then((m) => ({ default: m.AdminIntegrationsPage })));
const AdminAnalyticsPage = React.lazy(() => import('./pages/admin/AdminAnalyticsPage').then((m) => ({ default: m.AdminAnalyticsPage })));
const AdminPlansPage = React.lazy(() => import('./pages/admin/AdminPlansPage').then((m) => ({ default: m.AdminPlansPage })));
const AdminSettingsPage = React.lazy(() => import('./pages/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage })));
const SuperAdminRoute = React.lazy(() => import('./components/auth/SuperAdminRoute').then((m) => ({ default: m.SuperAdminRoute })));

export const App: React.FC = () => {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <Suspense
          fallback={
            <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
              <div className="flex flex-col items-center gap-3">
                <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-white text-xs font-bold tracking-wider font-mono">LOADING STRATA POS...</span>
              </div>
            </div>
          }
        >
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

          {/* Public Customer Storefront Routes */}
          <Route path="/shop" element={<StorePage />} />
          <Route path="/shop/:tenantSlug" element={<StorePage />} />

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
                <ManagerRoute>
                  <StoreAdminPage />
                </ManagerRoute>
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
            {/* Alias /spray-schedule redirecting seamlessly to the unified Agronomy Hub */}
            <Route
              path="spray-schedule"
              element={<Navigate to="/crop-calendar" replace />}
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
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
