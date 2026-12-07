import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import { Spinner, ErrorMsg, Msg, VehicleImg } from '../components/Common.jsx';
import { useAuth } from '../auth.jsx';
import api from '../api.js';
import { formatCurrency, calculateDays, todayISO } from '../utils.js';

const label = { color: 'var(--text-muted)', marginBottom: '0.25rem' };
const val = { fontWeight: 600 };

export default function VehicleDetails() {
  const [params] = useSearchParams();
  const id = params.get('id');
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [vehicle, setVehicle] = useState(null);
  const [error, setError] = useState('');
  const [dates, setDates] = useState({ start: '', end: '' });
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    if (!id) { navigate('/vehicles'); return; }
    api.getVehicle(id)
      .then((r) => (r.success && r.data ? setVehicle(r.data) : setError('Vehicle not found')))
      .catch(() => setError('Failed to load vehicle details'));
  }, [id]);

  const submit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) { alert('Please login to book a vehicle'); navigate('/login'); return; }
    if (!dates.start || !dates.end) return setMsg({ type: 'error', text: 'Please select both start and end dates' });
    if (calculateDays(dates.start, dates.end) <= 0) return setMsg({ type: 'error', text: 'End date must be after start date' });
    try {
      const r = await api.createBooking({ vehicle_id: vehicle.id, start_date: dates.start, end_date: dates.end });
      if (r.success) {
        localStorage.setItem('pending_booking', JSON.stringify({ booking_id: r.data.booking_id, total_price: r.data.total_price, vehicle_name: vehicle.name }));
        setMsg({ type: 'success', text: 'Booking created! Redirecting to payment...' });
        setTimeout(() => navigate(`/payment?booking_id=${r.data.booking_id}`), 1500);
      }
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'Failed to create booking' });
    }
  };

  let calc;
  if (dates.start && dates.end) {
    const days = calculateDays(dates.start, dates.end);
    calc = days > 0 ? (
      <>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Duration:</span><span style={val}>{days} day{days > 1 ? 's' : ''}</span></div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem' }}>
          <span>Total Price:</span>
          <span style={{ fontWeight: 700, color: 'var(--accent-color)', fontSize: '1.25rem' }}>{formatCurrency(days * vehicle.price_per_day)}</span>
        </div>
      </>
    ) : <p style={{ color: 'var(--text-muted)' }}>End date must be after start date</p>;
  } else calc = <p style={{ color: 'var(--text-muted)' }}>Select dates to see pricing</p>;

  const v = vehicle;
  const available = v && v.availability_status === 'available';

  return (
    <>
      <Navbar />
      <section style={{ paddingTop: 100, paddingBottom: '3rem' }}>
        <div className="container">
          {error ? <ErrorMsg>{error}</ErrorMsg> : !v ? <Spinner /> : (
            <div className="grid grid-2" style={{ gap: '3rem' }}>
              <div>
                <VehicleImg src={v.image_url} alt={v.name} style={{ width: '100%', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-lg)' }} />
              </div>
              <div>
                <h1>{v.name}</h1>
                <p style={{ fontSize: '1.25rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>{v.brand} {v.model} ({v.year})</p>
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
                  <span className="badge">{v.type.toUpperCase()}</span>
                  {v.transmission && <span className="badge">{v.transmission.toUpperCase()}</span>}
                  {v.fuel_type && <span className="badge">{v.fuel_type.toUpperCase()}</span>}
                </div>

                <div className="card glass" style={{ marginBottom: '1.5rem' }}>
                  <h2 className="vehicle-price" style={{ marginBottom: '0.5rem' }}>{formatCurrency(v.price_per_day)}/day</h2>
                  <p style={{ color: available ? 'var(--accent-color)' : 'var(--text-muted)', fontWeight: 600 }}>
                    {available ? '✓ Available for booking' : '✗ Currently unavailable'}
                  </p>
                </div>

                <div className="card" style={{ marginBottom: '1.5rem' }}>
                  <h3>Vehicle Details</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem', marginTop: '1rem' }}>
                    <div><p style={label}>Location</p><p style={val}>📍 {v.location}</p></div>
                    {v.seats ? <div><p style={label}>Seats</p><p style={val}>👥 {v.seats} Seats</p></div> : null}
                    <div><p style={label}>Transmission</p><p style={val}>⚙️ {v.transmission || 'N/A'}</p></div>
                    <div><p style={label}>Fuel Type</p><p style={val}>⛽ {v.fuel_type || 'N/A'}</p></div>
                  </div>
                </div>

                {v.features && (
                  <div className="card" style={{ marginBottom: '1.5rem' }}>
                    <h3>Features</h3>
                    <p style={{ marginTop: '1rem' }}>{v.features}</p>
                  </div>
                )}

                {available && (
                  <div className="card glass">
                    <h3>Book This Vehicle</h3>
                    <Msg msg={msg} />
                    <form onSubmit={submit} style={{ marginTop: '1rem' }}>
                      <div className="grid grid-2">
                        <div className="form-group">
                          <label className="form-label">Start Date</label>
                          <input type="date" className="form-input" required min={todayISO()} value={dates.start} onChange={(e) => setDates({ ...dates, start: e.target.value })} />
                        </div>
                        <div className="form-group">
                          <label className="form-label">End Date</label>
                          <input type="date" className="form-input" required min={todayISO()} value={dates.end} onChange={(e) => setDates({ ...dates, end: e.target.value })} />
                        </div>
                      </div>
                      <div style={{ margin: '1rem 0', padding: '1rem', background: 'rgba(99, 102, 241, 0.1)', borderRadius: 'var(--radius-sm)' }}>{calc}</div>
                      <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Proceed to Payment</button>
                    </form>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
