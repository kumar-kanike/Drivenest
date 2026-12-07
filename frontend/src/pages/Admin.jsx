import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar.jsx';
import { Spinner, ErrorMsg } from '../components/Common.jsx';
import VehicleForm from './VehicleForm.jsx';
import api from '../api.js';
import { formatCurrency, formatDate, STATUS_COLOR } from '../utils.js';

export default function Admin() {
  const [tab, setTab] = useState('vehicles');
  const [vehicles, setVehicles] = useState(null);
  const [bookings, setBookings] = useState(null);
  const [vErr, setVErr] = useState(false);
  const [bErr, setBErr] = useState(false);

  const loadVehicles = () => api.getVehicles({ availability: '' })
    .then((r) => setVehicles(r.success ? r.data : [])).catch(() => setVErr(true));
  const loadBookings = () => { setBookings(null); api.getAllBookings()
    .then((r) => setBookings(r.success ? r.data : [])).catch(() => setBErr(true)); };

  useEffect(() => { loadVehicles(); }, []);
  const show = (t) => { setTab(t); if (t === 'bookings') loadBookings(); };

  const del = async (id) => {
    if (!confirm('Are you sure you want to delete this vehicle?')) return;
    try {
      const r = await api.deleteVehicle(id);
      if (r.success) { alert('Vehicle deleted successfully'); loadVehicles(); }
    } catch (err) { alert(err.message || 'Failed to delete vehicle'); }
  };

  return (
    <>
      <Navbar logo="🚗 Drive Nest Admin" />
      <section style={{ paddingTop: 120, paddingBottom: '3rem' }}>
        <div className="container">
          <h1 className="mb-3">Admin Panel</h1>
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
            <button onClick={() => show('vehicles')} className={tab === 'vehicles' ? 'btn btn-primary' : 'btn btn-secondary'}>Manage Vehicles</button>
            <button onClick={() => show('bookings')} className={tab === 'bookings' ? 'btn btn-primary' : 'btn btn-secondary'}>View Bookings</button>
          </div>

          {tab === 'vehicles' ? (
            <div>
              <div className="card glass mb-3">
                <h3>Add New Vehicle</h3>
                <VehicleForm cols={3} onAdded={loadVehicles} />
              </div>
              <div className="card">
                <h3>All Vehicles</h3>
                <div style={{ marginTop: '1rem' }}>
                  {vErr ? <ErrorMsg>Failed to load vehicles</ErrorMsg>
                    : vehicles === null ? <Spinner />
                    : vehicles.length === 0 ? <p className="text-center">No vehicles found</p>
                    : vehicles.map((v) => (
                      <div className="card" style={{ marginBottom: '1rem' }} key={v.id}>
                        <div className="grid grid-2">
                          <div>
                            <h4>{v.name}</h4>
                            <p>{v.brand} {v.model} ({v.year})</p>
                            <p><strong>Type:</strong> {v.type} | <strong>Price:</strong> {formatCurrency(v.price_per_day)}/day</p>
                            <p><strong>Location:</strong> {v.location}</p>
                            <p><strong>Status:</strong> <span style={{ color: v.availability_status === 'available' ? 'var(--accent-color)' : 'orange' }}>{v.availability_status}</span></p>
                          </div>
                          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', justifyContent: 'flex-end' }}>
                            <button onClick={() => del(v.id)} className="btn btn-secondary">Delete</button>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="card">
              <h3>All Bookings</h3>
              <div style={{ marginTop: '1rem' }}>
                {bErr ? <ErrorMsg>Failed to load bookings</ErrorMsg>
                  : bookings === null ? <Spinner />
                  : bookings.length === 0 ? <p className="text-center">No bookings found</p>
                  : bookings.map((b) => (
                    <div className="card" style={{ marginBottom: '1rem' }} key={b.id}>
                      <h4>{b.vehicle_name}</h4>
                      <p><strong>Customer:</strong> {b.full_name} ({b.email})</p>
                      <p><strong>Dates:</strong> {formatDate(b.start_date)} - {formatDate(b.end_date)}</p>
                      <p><strong>Total:</strong> {formatCurrency(b.total_price)}</p>
                      <p><strong>Status:</strong> <span style={{ color: STATUS_COLOR[b.status] || 'gray' }}>{b.status.toUpperCase()}</span></p>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
