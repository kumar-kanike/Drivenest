import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar.jsx';
import { Spinner, ErrorMsg, VehicleImg } from '../components/Common.jsx';
import VehicleForm from './VehicleForm.jsx';
import api from '../api.js';
import { formatCurrency, formatDate, STATUS_COLOR } from '../utils.js';

const ICONS = { car: '🚗', bike: '🏍️', suv: '🚙', luxury: '✨', van: '🚐' };
const NAMES = { car: 'Cars', bike: 'Bikes', suv: 'SUVs', luxury: 'Luxury Vehicles', van: 'Vans' };
const PH = { name: 'e.g., Honda City Premium', brand: 'e.g., Honda', model: 'e.g., City', year: '2024', price: '2500', location: 'Mumbai', seats: '5', image: 'https://...', features: 'AC, Music System, GPS, Airbags' };

export default function Owner() {
  const [stats, setStats] = useState({ totalRevenue: 0, activeBookings: 0, totalVehicles: 0, totalUsers: 0 });
  const [recent, setRecent] = useState([]);
  const [categories, setCategories] = useState([]);
  const [popular, setPopular] = useState(null);
  const [category, setCategory] = useState(null);
  const [vehicles, setVehicles] = useState(null);
  const [vErr, setVErr] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const loadDashboard = () => api.request('/analytics/overview')
    .then((r) => { if (r.success) { setStats((s) => r.data.stats || s); setRecent(r.data.recentBookings || []); } })
    .catch((e) => console.error('Failed to load dashboard:', e));
  const loadCategories = () => api.request('/analytics/vehicles-by-category')
    .then((r) => r.success && setCategories(r.data)).catch((e) => console.error('Failed to load categories:', e));
  const loadPopular = () => api.request('/analytics/popular-vehicles')
    .then((r) => setPopular(r.success ? r.data : [])).catch((e) => console.error('Failed to load popular vehicles:', e));
  const loadCategoryVehicles = (type) => { setVehicles(null); setVErr(false);
    api.getVehicles({ type, availability: '' }).then((r) => setVehicles(r.success ? r.data : [])).catch(() => setVErr(true)); };

  useEffect(() => { loadDashboard(); loadCategories(); loadPopular(); }, []);

  const select = (type) => { setCategory(type); loadCategoryVehicles(type); };
  const back = () => { setCategory(null); setShowForm(false); };
  const refresh = () => { loadCategoryVehicles(category); loadCategories(); loadDashboard(); };

  const del = async (id) => {
    if (!confirm('Are you sure you want to delete this vehicle?')) return;
    try {
      const r = await api.deleteVehicle(id);
      if (r.success) { alert('Vehicle deleted successfully'); refresh(); }
    } catch (err) { alert(err.message || 'Failed to delete vehicle'); }
  };

  const name = NAMES[category] || category;
  const statCards = [
    ['Total Revenue', formatCurrency(stats.totalRevenue), 'var(--gradient-primary)'],
    ['Active Bookings', stats.activeBookings, 'var(--gradient-secondary)'],
    ['Total Vehicles', stats.totalVehicles, 'var(--gradient-accent)'],
    ['Total Users', stats.totalUsers, 'var(--gradient-dark)'],
  ];

  return (
    <>
      <Navbar logo="🚗 Drive Nest Owner" />
      <section style={{ paddingTop: 120, paddingBottom: '3rem' }}>
        <div className="container">
          <h1 className="mb-3">Owner Dashboard</h1>

          <div className="grid grid-4 mb-4">
            {statCards.map(([l, v, bg]) => (
              <div className="stat-card" style={{ background: bg }} key={l}>
                <div className="stat-label">{l}</div>
                <div className="stat-value">{v}</div>
              </div>
            ))}
          </div>

          {!category ? (
            <div className="card mb-4">
              <h2>Manage Vehicles by Category</h2>
              <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Click on a category to view and manage vehicles</p>
              <div className="grid grid-3">
                {categories.map((c) => (
                  <div className="category-card" key={c.type} onClick={() => select(c.type)}>
                    <div className="category-icon">{ICONS[c.type] || '🚗'}</div>
                    <h3>{NAMES[c.type] || c.type}</h3>
                    <div className="category-stats">
                      <div className="category-stat"><div className="category-stat-value">{c.vehicle_count}</div><div className="category-stat-label">Total</div></div>
                      <div className="category-stat"><div className="category-stat-value">{c.available_count}</div><div className="category-stat-label">Available</div></div>
                      <div className="category-stat"><div className="category-stat-value">{formatCurrency(c.avg_price)}</div><div className="category-stat-label">Avg Price</div></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="card mb-4">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <div>
                  <h2>{name}</h2>
                  <p style={{ color: 'var(--text-muted)' }}>Manage your {name.toLowerCase()} inventory</p>
                </div>
                <button onClick={() => setShowForm(true)} className="btn btn-primary">+ Add New Vehicle</button>
              </div>

              {showForm && (
                <div style={{ marginBottom: '2rem' }}>
                  <div className="card glass">
                    <h3>Add New <span>{name}</span></h3>
                    <VehicleForm cols={2} fixedType={category} ph={PH} onCancel={() => setShowForm(false)}
                      onAdded={() => setTimeout(() => { setShowForm(false); refresh(); }, 1500)} />
                  </div>
                </div>
              )}

              <div>
                {vErr ? <ErrorMsg>Failed to load vehicles</ErrorMsg>
                  : vehicles === null ? <Spinner />
                  : vehicles.length === 0 ? <p className="text-center" style={{ color: 'var(--text-muted)' }}>No vehicles in this category yet. Add your first vehicle!</p>
                  : vehicles.map((v) => (
                    <div className="vehicle-item" key={v.id}>
                      <VehicleImg src={v.image_url} alt={v.name} />
                      <div className="vehicle-item-info">
                        <h4>{v.name}</h4>
                        <p style={{ color: 'var(--text-muted)' }}>{v.brand} {v.model} ({v.year})</p>
                        <p><strong>Price:</strong> {formatCurrency(v.price_per_day)}/day | <strong>Location:</strong> {v.location}</p>
                        <p><strong>Status:</strong> <span style={{ color: v.availability_status === 'available' ? 'var(--accent-color)' : 'orange' }}>{v.availability_status.toUpperCase()}</span></p>
                      </div>
                      <div className="vehicle-item-actions"><button onClick={() => del(v.id)} className="btn btn-secondary">Delete</button></div>
                    </div>
                  ))}
              </div>
              <button onClick={back} className="btn btn-secondary" style={{ marginTop: '1rem' }}>← Back to Categories</button>
            </div>
          )}

          <div className="card mb-4">
            <h2>Most Popular Vehicles</h2>
            <div>
              {popular === null ? null : popular.length === 0
                ? <p className="text-center" style={{ color: 'var(--text-muted)' }}>No booking data yet</p>
                : popular.map((v) => (
                  <div className="vehicle-item" key={v.id}>
                    <VehicleImg src={v.image_url} alt={v.name} />
                    <div className="vehicle-item-info">
                      <h4>{v.name}</h4>
                      <p style={{ color: 'var(--text-muted)' }}>{v.brand} {v.model}</p>
                      <p><strong>Bookings:</strong> {v.booking_count} | <strong>Revenue:</strong> {formatCurrency(v.total_revenue)}</p>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          <div className="card">
            <h2>Recent Bookings</h2>
            <div>
              {recent.length === 0
                ? <p className="text-center" style={{ color: 'var(--text-muted)' }}>No recent bookings</p>
                : recent.map((b, i) => (
                  <div className="vehicle-item" key={b.id ?? i}>
                    <div className="vehicle-item-info">
                      <h4>{b.vehicle_name}</h4>
                      <p><strong>Customer:</strong> {b.full_name} ({b.email})</p>
                      <p><strong>Dates:</strong> {formatDate(b.start_date)} - {formatDate(b.end_date)}</p>
                      <p><strong>Amount:</strong> {formatCurrency(b.total_price)} | <strong>Status:</strong> <span style={{ color: STATUS_COLOR[b.status] || 'gray' }}>{b.status.toUpperCase()}</span></p>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
