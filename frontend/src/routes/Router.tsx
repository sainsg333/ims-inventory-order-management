import { Navigate, createBrowserRouter } from 'react-router-dom';
import type { ReactElement } from 'react';
import { AppLayout } from '../layouts/AppLayout';
import { Analytics } from '../pages/Analytics';
import { Customers } from '../pages/Customers';
import { Dashboard } from '../pages/Dashboard';
import { Login } from '../pages/Login';
import { Orders } from '../pages/Orders';
import { Products } from '../pages/Products';
import { SettingsPage } from '../pages/Settings';
import { Setup } from '../pages/Setup';

function Protected({ children }: { children: ReactElement }) {
  return localStorage.getItem('access_token') ? children : <Navigate to="/login" replace />;
}

export const router = createBrowserRouter([
  { path: '/login', element: <Login /> },
  { path: '/setup', element: <Setup /> },
  {
    path: '/',
    element: <Protected><AppLayout /></Protected>,
    children: [
      { index: true, element: <Dashboard /> },
      { path: 'products', element: <Products /> },
      { path: 'customers', element: <Customers /> },
      { path: 'orders', element: <Orders /> },
      { path: 'analytics', element: <Analytics /> },
      { path: 'settings', element: <SettingsPage /> },
    ],
  },
]);
