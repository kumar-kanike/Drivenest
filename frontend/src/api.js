import { demoRequest } from './demo.js';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
// Demo mode (GitHub Pages): no backend, everything runs in the browser.
const DEMO = import.meta.env.VITE_DEMO === 'true' && !import.meta.env.VITE_API_URL;

async function request(endpoint, options = {}) {
  if (DEMO) return demoRequest(endpoint, options);
  const token = localStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${API_BASE_URL}${endpoint}`, { ...options, headers });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Request failed');
  return data;
}
const send = (method, body) => ({ method, body: body ? JSON.stringify(body) : undefined });

const api = {
  request,
  register: (d) => request('/auth/register', send('POST', d)),
  login: (d) => request('/auth/login', send('POST', d)),
  getProfile: () => request('/auth/profile'),
  updateProfile: (d) => request('/auth/profile', send('PUT', d)),
  getVehicles: (filters = {}) => {
    const q = new URLSearchParams(filters).toString();
    return request(q ? `/vehicles?${q}` : '/vehicles');
  },
  getVehicle: (id) => request(`/vehicles/${id}`),
  addVehicle: (d) => request('/vehicles', send('POST', d)),
  updateVehicle: (id, d) => request(`/vehicles/${id}`, send('PUT', d)),
  deleteVehicle: (id) => request(`/vehicles/${id}`, { method: 'DELETE' }),
  createBooking: (d) => request('/bookings', send('POST', d)),
  getUserBookings: (userId) => request(`/bookings/user/${userId}`),
  getBooking: (id) => request(`/bookings/${id}`),
  cancelBooking: (id) => request(`/bookings/${id}/cancel`, { method: 'PUT' }),
  getAllBookings: () => request('/bookings'),
  processPayment: (d) => request('/payments/process', send('POST', d)),
  getPaymentByBooking: (id) => request(`/payments/booking/${id}`),
};
export default api;
