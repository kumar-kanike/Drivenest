// DEMO MODE: a tiny in-browser replacement for the Express + MySQL backend.
// Used on GitHub Pages (which can only host static files). Data starts from the sample
// seed data and is saved in this browser's localStorage, so it is private to each visitor.
import seed from './demoData.json';

const KEY = 'drivenest_demo_db_v1';
const clone = (o) => JSON.parse(JSON.stringify(o));
const load = () => {
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (d) return d; } catch { /* ignore */ }
  return clone(seed);
};
const save = (db) => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* ignore */ } };
const fail = (message) => { throw new Error(message); };
const ok = (data, extra = {}) => ({ success: true, ...extra, data });
const nextId = (arr) => arr.reduce((m, x) => Math.max(m, x.id), 0) + 1;
const num = (v) => parseFloat(v) || 0;

const publicUser = (u) => ({ id: u.id, email: u.email, full_name: u.full_name, phone: u.phone, role: u.role });
const checkPassword = (u, pw) => (u.password ? u.password === pw : pw === (u.role === 'admin' ? 'admin123' : 'user123'));

function currentUser(db) {
  const t = localStorage.getItem('token') || '';
  const u = t.startsWith('demo-') ? db.users.find((x) => x.id === Number(t.slice(5))) : null;
  if (!u) fail('Access denied. No token provided.');
  return u;
}
const needAdmin = (u) => u.role !== 'admin' && fail('Access denied. Admin privileges required.');
const withVehicle = (b, db) => {
  const v = db.vehicles.find((x) => x.id === b.vehicle_id) || {};
  return { ...b, vehicle_name: v.name, type: v.type, brand: v.brand, model: v.model, image_url: v.image_url };
};
const withUser = (b, db) => {
  const u = db.users.find((x) => x.id === b.user_id) || {};
  return { ...b, full_name: u.full_name, email: u.email, phone: u.phone };
};
const days = (s, e) => Math.ceil((new Date(e) - new Date(s)) / 86400000);

export function demoRequest(endpoint, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const body = options.body ? JSON.parse(options.body) : {};
  const [path, qs = ''] = endpoint.split('?');
  const q = Object.fromEntries(new URLSearchParams(qs));
  const seg = path.split('/').filter(Boolean);
  const db = load();
  const route = `${method} /${seg[0]}${seg[1] && isNaN(seg[1]) && !['user', 'booking'].includes(seg[1]) ? '/' + seg[1] : ''}`;
  const id = Number(seg.find((s, i) => i > 0 && !isNaN(s)));

  // ---------- auth ----------
  if (seg[0] === 'auth') {
    if (seg[1] === 'register') {
      const { email, password, full_name, phone } = body;
      if (!email || !password || !full_name) fail('Email, password, and full name are required');
      if (password.length < 6) fail('Password must be at least 6 characters');
      if (db.users.some((u) => u.email === email)) fail('User with this email already exists');
      const u = { id: nextId(db.users), email, full_name, phone: phone || null, role: 'customer', password };
      db.users.push(u); save(db);
      return ok({ token: `demo-${u.id}`, user: publicUser(u) });
    }
    if (seg[1] === 'login') {
      const u = db.users.find((x) => x.email === body.email);
      if (!u || !checkPassword(u, body.password)) fail('Invalid email or password');
      return ok({ token: `demo-${u.id}`, user: publicUser(u) });
    }
    if (seg[1] === 'profile') {
      const u = currentUser(db);
      if (method === 'PUT') { u.full_name = body.full_name; u.phone = body.phone; save(db); return { success: true, message: 'Profile updated successfully' }; }
      return ok(publicUser(u));
    }
  }

  // ---------- vehicles ----------
  if (seg[0] === 'vehicles') {
    if (method === 'GET' && !id) {
      let list = db.vehicles.filter((v) => {
        if (q.type && v.type !== q.type) return false;
        if (q.location && !v.location.toLowerCase().includes(q.location.toLowerCase())) return false;
        if (q.minPrice && num(v.price_per_day) < num(q.minPrice)) return false;
        if (q.maxPrice && num(v.price_per_day) > num(q.maxPrice)) return false;
        if (q.availability === undefined) return v.availability_status === 'available';
        return !q.availability || q.availability === 'all' || v.availability_status === q.availability;
      });
      return ok([...list].reverse());
    }
    if (method === 'GET') return ok(db.vehicles.find((v) => v.id === id) || fail('Vehicle not found'));
    const u = currentUser(db); needAdmin(u);
    if (method === 'POST') {
      const b = body;
      if (!b.name || !b.type || !b.brand || !b.model || !b.year || !b.price_per_day || !b.location) fail('Missing required fields');
      const v = { id: nextId(db.vehicles), ...b, availability_status: 'available', rating: '0.00', total_reviews: 0 };
      db.vehicles.push(v); save(db); return ok({ id: v.id }, { message: 'Vehicle added successfully' });
    }
    if (method === 'PUT') {
      const v = db.vehicles.find((x) => x.id === id) || fail('Vehicle not found');
      Object.assign(v, body); save(db); return { success: true, message: 'Vehicle updated successfully' };
    }
    if (method === 'DELETE') {
      if (!db.vehicles.some((x) => x.id === id)) fail('Vehicle not found');
      const gone = new Set(db.bookings.filter((b) => b.vehicle_id === id).map((b) => b.id));
      db.vehicles = db.vehicles.filter((v) => v.id !== id);
      db.bookings = db.bookings.filter((b) => b.vehicle_id !== id);
      db.payments = db.payments.filter((p) => !gone.has(p.booking_id));
      save(db); return { success: true, message: 'Vehicle deleted successfully' };
    }
  }

  // ---------- bookings ----------
  if (seg[0] === 'bookings') {
    const u = currentUser(db);
    if (method === 'POST') {
      const { vehicle_id, start_date, end_date } = body;
      if (!vehicle_id || !start_date || !end_date) fail('Vehicle ID, start date, and end date are required');
      const today = new Date(); today.setHours(0, 0, 0, 0);
      if (new Date(end_date) <= new Date(start_date)) fail('End date must be after start date');
      if (new Date(start_date) < today) fail('Start date cannot be in the past');
      const v = db.vehicles.find((x) => x.id === Number(vehicle_id) && x.availability_status === 'available') || fail('Vehicle not available for booking');
      const clash = db.bookings.some((b) => b.vehicle_id === v.id && ['pending', 'confirmed'].includes(b.status) && b.start_date <= end_date && b.end_date >= start_date);
      if (clash) fail('Vehicle already booked for selected dates');
      const d = days(start_date, end_date);
      const bk = { id: nextId(db.bookings), user_id: u.id, vehicle_id: v.id, start_date, end_date, total_price: d * num(v.price_per_day), status: 'pending' };
      db.bookings.push(bk); save(db);
      return ok({ booking_id: bk.id, total_price: bk.total_price, days: d }, { message: 'Booking created successfully' });
    }
    if (seg[1] === 'user') {
      if (u.id !== id && u.role !== 'admin') fail('Access denied');
      return ok(db.bookings.filter((b) => b.user_id === id).map((b) => withVehicle(b, db)).reverse());
    }
    if (method === 'GET' && !id) { needAdmin(u); return ok(db.bookings.map((b) => withUser(withVehicle(b, db), db)).reverse()); }
    const b = db.bookings.find((x) => x.id === id) || fail('Booking not found');
    if (u.id !== b.user_id && u.role !== 'admin') fail('Access denied');
    if (seg[2] === 'cancel') {
      if (['cancelled', 'completed'].includes(b.status)) fail(`Cannot cancel ${b.status} booking`);
      b.status = 'cancelled'; save(db); return { success: true, message: 'Booking cancelled successfully' };
    }
    return ok(withUser(withVehicle(b, db), db));
  }

  // ---------- payments ----------
  if (seg[0] === 'payments') {
    const u = currentUser(db);
    if (seg[1] === 'process') {
      const { booking_id, payment_method } = body;
      if (!booking_id || !payment_method) fail('Booking ID and payment method are required');
      const b = db.bookings.find((x) => x.id === Number(booking_id)) || fail('Booking not found');
      if (u.id !== b.user_id) fail('Access denied');
      if (b.status !== 'pending') fail('Booking is not in pending status');
      if (!['credit_card', 'debit_card', 'upi', 'wallet'].includes(payment_method)) fail('Invalid payment method');
      const p = { id: nextId(db.payments), booking_id: b.id, amount: b.total_price, payment_method, payment_status: 'completed', transaction_id: `TXN${Date.now()}${Math.random().toString(36).slice(2, 11).toUpperCase()}` };
      db.payments.push(p); b.status = 'confirmed'; save(db);
      return ok({ payment_id: p.id, transaction_id: p.transaction_id, amount: p.amount }, { message: 'Payment processed successfully' });
    }
    const b = db.bookings.find((x) => x.id === id) || fail('Booking not found');
    if (u.id !== b.user_id && u.role !== 'admin') fail('Access denied');
    return ok(db.payments.find((p) => p.booking_id === id) || null);
  }

  // ---------- analytics (admin) ----------
  if (seg[0] === 'analytics') {
    needAdmin(currentUser(db));
    const done = db.payments.filter((p) => p.payment_status === 'completed');
    if (seg[1] === 'overview') {
      return ok({
        stats: {
          totalUsers: db.users.filter((u) => u.role === 'customer').length,
          totalVehicles: db.vehicles.length,
          totalBookings: db.bookings.length,
          activeBookings: db.bookings.filter((b) => ['pending', 'confirmed'].includes(b.status)).length,
          totalRevenue: done.reduce((s, p) => s + num(p.amount), 0),
        },
        recentBookings: db.bookings.map((b) => withUser(withVehicle(b, db), db)).reverse().slice(0, 10),
      });
    }
    if (seg[1] === 'vehicles-by-category') {
      const types = [...new Set(db.vehicles.map((v) => v.type))];
      return ok(types.map((type) => {
        const vs = db.vehicles.filter((v) => v.type === type);
        return { type, vehicle_count: vs.length, available_count: vs.filter((v) => v.availability_status === 'available').length,
          avg_price: vs.reduce((s, v) => s + num(v.price_per_day), 0) / vs.length };
      }));
    }
    if (seg[1] === 'popular-vehicles') {
      return ok(db.vehicles.map((v) => {
        const bs = db.bookings.filter((b) => b.vehicle_id === v.id);
        const rev = done.filter((p) => bs.some((b) => b.id === p.booking_id)).reduce((s, p) => s + num(p.amount), 0);
        return { id: v.id, name: v.name, type: v.type, brand: v.brand, model: v.model, image_url: v.image_url, price_per_day: v.price_per_day, booking_count: bs.length, total_revenue: rev };
      }).sort((a, b) => b.booking_count - a.booking_count || b.total_revenue - a.total_revenue).slice(0, 10));
    }
  }

  fail(`Endpoint not found (${route})`);
}
