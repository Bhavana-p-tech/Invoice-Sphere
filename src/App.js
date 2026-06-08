// src/App.js
// ─────────────────────────────────────────────────────────────
//  Root component — sets up routing and auth context
//  ProtectedRoute wraps pages that require login.
//  If not logged in, React Router redirects to /login.
// ─────────────────────────────────────────────────────────────
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

import Layout       from './components/Layout';
import LoginPage    from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import Dashboard    from './pages/Dashboard';
import ClientsPage  from './pages/ClientsPage';
import InvoicesPage from './pages/InvoicesPage';
import NewInvoice   from './pages/NewInvoice';
import InvoiceDetail from './pages/InvoiceDetail';

// Wraps protected pages — redirects to login if not authenticated
function ProtectedRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/login"    element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected routes — wrapped in Layout (sidebar + header) */}
          <Route path="/" element={
            <ProtectedRoute><Layout /></ProtectedRoute>
          }>
            <Route index                    element={<Dashboard />} />
            <Route path="clients"           element={<ClientsPage />} />
            <Route path="invoices"          element={<InvoicesPage />} />
            <Route path="invoices/new"      element={<NewInvoice />} />
            <Route path="invoices/:id"      element={<InvoiceDetail />} />
          </Route>

          {/* Catch all → redirect home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}