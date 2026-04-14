import React from 'react';
import ReactDOM from 'react-dom/client';
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import App from './App';
import { AppLayout } from './components/layout/AppLayout';
import { LoginPage } from './pages/Login';
import { DashboardPage } from './pages/Dashboard';
import { ProductsPage } from './pages/Products';
import { CustomersPage } from './pages/Customers';
import { OrdersPage } from './pages/Orders';
import { PaymentsPage } from './pages/Payments';
import { ExpensesPage } from './pages/Expenses';
import { ReportsPage } from './pages/Reports';
import { SettingsPage } from './pages/Settings';
import { SuppliersPage } from './pages/Suppliers';
import { ReturnsPage } from './pages/Returns';
import { ShippingPage } from './pages/Shipping';
import { NotificationsPage } from './pages/Notifications';
import { UsersPage } from './pages/Users';
import { PublicLayout } from './components/layout/PublicLayout';
import { LandingPage } from './pages/Landing';
import { PricingPage } from './pages/Pricing';
import { RegisterPage } from './pages/Register';
import { SuperAdminDashboard } from './pages/SuperAdminDashboard';
import './index.css';

const router = createBrowserRouter([
    {
        path: '/',
        element: <App />,
        children: [
            // Public SaaS Pages
            {
                element: <PublicLayout />,
                children: [
                    { index: true, element: <LandingPage /> },
                    { path: 'pricing', element: <PricingPage /> },
                    { path: 'register', element: <RegisterPage /> },
                ],
            },

            // Auth
            { path: 'login', element: <LoginPage /> },

            // Protected Tenant App
            {
                path: '/app',
                element: <AppLayout />,
                children: [
                    { index: true, element: <DashboardPage /> },
                    { path: 'products', element: <ProductsPage /> },
                    { path: 'customers', element: <CustomersPage /> },
                    { path: 'orders', element: <OrdersPage /> },
                    { path: 'payments', element: <PaymentsPage /> },

                    // Placeholders for remaining modules
                    { path: 'suppliers', element: <SuppliersPage /> },
                    { path: 'invoices', element: <Navigate to="/app/orders" replace /> },
                    { path: 'returns', element: <ReturnsPage /> },
                    { path: 'expenses', element: <ExpensesPage /> },
                    { path: 'shipping', element: <ShippingPage /> },
                    { path: 'analytics', element: <Navigate to="/app" replace /> },
                    { path: 'reports', element: <ReportsPage /> },
                    { path: 'notifications', element: <NotificationsPage /> },
                    { path: 'users', element: <UsersPage /> },
                    { path: 'settings', element: <SettingsPage /> },
                ],
            },

            // Super Admin Portal
            {
                path: '/super-admin',
                element: <AppLayout />,
                children: [
                    { index: true, element: <SuperAdminDashboard /> }
                ]
            },
        ],
    },
]);

ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
        <RouterProvider router={router} />
    </React.StrictMode>
);
