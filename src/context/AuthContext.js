// src/context/AuthContext.js
// ─────────────────────────────────────────────────────────────
//  AuthContext gives every component access to:
//    user       → the logged-in user object (or null)
//    login()    → call after successful login
//    logout()   → clears user and redirects to /login
//
//  useContext(AuthContext) inside any component to read these.
// ─────────────────────────────────────────────────────────────
import { createContext, useContext, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Try to load user from localStorage so they stay logged in on refresh
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('invoice_user')); }
    catch { return null; }
  });

  function login(userData) {
    setUser(userData);
    localStorage.setItem('invoice_user', JSON.stringify(userData));
  }

  async function logout() {
    try { await api.post('/auth/logout.php'); } catch {}
    setUser(null);
    localStorage.removeItem('invoice_user');
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook — cleaner than writing useContext(AuthContext) everywhere
export function useAuth() {
  return useContext(AuthContext);
}