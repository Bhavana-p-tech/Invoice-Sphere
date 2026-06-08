// src/api/axios.js
// ─────────────────────────────────────────────────────────────
//  Pre-configured Axios instance
//  withCredentials: true  → sends the PHP session cookie
//  automatically on every request (needed for auth to work)
// ─────────────────────────────────────────────────────────────
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost/invoice-portal/api',
  withCredentials: true,              // send session cookie
  headers: { 'Content-Type': 'application/json' },
});

export default api;