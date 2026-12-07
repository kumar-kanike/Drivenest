import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import { Spinner, ErrorMsg, VehicleImg } from '../components/Common.jsx';
import { useAuth } from '../auth.jsx';
import api from '../api.js';
import { formatCurrency, formatDate, STATUS_COLOR } from '../utils.js';

const label = { color: 'var(--text-muted)', marginBottom: '0.25rem' };

export default function Dashboard() {
  const { user: me } = useAuth();
  const [profile, setProfile] = useState(null);
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState(false);

  const loadBookings = () => {
    api.getUserBookings(me.id)
      .then((r) => setBookings(r.success ? r.data : []))
      .catch(() => setError(true));
  };
  useEffect(() => {
    api.getProfile().then((r) => r.success && r.data && setProfile(r.data)).catch((e) => console.error('Failed to load profile:', e));
    loadBookings();
  }, []);

  const cancel = async (id) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    try {
      const r = await api.cancelBooking(id);
      if (r.success) { alert('Booking cancelled successfully'); loadBookings(); }
    } catch (err) { alert(err.message || 'Failed to cancel booking'); }
  };

  return (
    <>
      <Navbar />
      <section style={{ paddingTop: 120, paddingBottom: '3rem' }}>
        <div className="container">
          <h1 className="mb-3">My Dashboard</h1>

          <div className="card glass mb-3">
            <h3>Profile Information</h3>
            <div style={{ marginTop: '1rem' }}>
              {profile && (
                <div className="grid grid-2">
                  <div><p style={label}>Name</p><p style={{ fontWeight: 600 }}>{profile.full_name}</p></div>
                  <div><p style={label}>Email</p><p style={{ fontWeight: 600 }}>{profile.email}</p></div>
                  <div><p style={label}>Phone</p><p style={{ fontWeight: 600 }}>{profile.phone || 'Not provided'}</p></div>
                  <div><p style={label}>Role</p><p style={{ fontWeight: 600 }}>{profile.role.toUpperCase()}</p></div>
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <h3>My Bookings</h3>
            <div style={{ marginTop: '1rem' }}>
              {error ? <ErrorMsg>Failed to load bookings</ErrorMsg>
                : bookings === null ? <Spinner />
                : bookings.length === 0 ? (
                  <div className="text-center" style={{ padding: '2rem' }}>
                    <p style={{ color: 'var(--text-muted)' }}>No bookings yet</p>
                    <Link to="/vehicles" className="btn btn-primary" style={{ marginTop: '1rem' }}>Browse Vehicles</Link>
                  </div>
                ) : bookings.map((b) => (
                  <div className="card" style={{ marginBottom: '1rem' }} key={b.id}>
                    <div className="grid grid-2">
                      <div>
                        <VehicleImg src={b.image_url} alt={b.vehicle_name} style={{ width: '100%', height: 150, objectFit: 'cover', borderRadius: 'var(--radius-md)' }} />
                      </div>
                      <div>
                        <h4>{b.vehicle_name}</h4>
                        <p style={{ color: 'var(--text-muted)' }}>{b.brand} {b.model}</p>
                        <p style={{ marginTop: '0.5rem' }}><strong>Dates:</strong> {formatDate(b.start_date)} - {formatDate(b.end_date)}</p>
                        <p><strong>Total:</strong> {formatCurrency(b.total_price)}</p>
                        <p style={{ marginTop: '0.5rem' }}>
                          <span style={{ color: STATUS_COLOR[b.status] || 'gray', fontWeight: 600 }}>{b.status.toUpperCase()}</span>
                        </p>
                        {(b.status === 'pending' || b.status === 'confirmed') && (
                          <button onClick={() => cancel(b.id)} className="btn btn-secondary" style={{ marginTop: '0.5rem', padding: '0.5rem 1rem' }}>Cancel Booking</button>
                        )}
                      </div>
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
