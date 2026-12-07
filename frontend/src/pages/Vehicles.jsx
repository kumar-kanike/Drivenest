import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import { Spinner, ErrorMsg, VehicleCard } from '../components/Common.jsx';
import api from '../api.js';

export default function Vehicles() {
  const [params] = useSearchParams();
  const [form, setForm] = useState({ type: params.get('type') || '', location: '', minPrice: '', maxPrice: '' });
  const [filters, setFilters] = useState(() => (params.get('type') ? { type: params.get('type') } : {}));
  const [vehicles, setVehicles] = useState(null);
  const [error, setError] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  useEffect(() => {
    setVehicles(null); setError(false);
    api.getVehicles(filters).then((r) => setVehicles(r.success ? r.data : [])).catch(() => setError(true));
  }, [filters]);

  const apply = () => {
    const f = {};
    Object.entries(form).forEach(([k, v]) => { if (v) f[k] = v; });
    setFilters(f);
  };

  return (
    <>
      <Navbar />
      <section style={{ paddingTop: 120, paddingBottom: '2rem', background: 'var(--gradient-dark)' }}>
        <div className="container">
          <h1 className="text-center">Browse Our Fleet</h1>
          <p className="text-center" style={{ fontSize: '1.25rem' }}>Find the perfect vehicle for your journey</p>
        </div>
      </section>

      <section className="py-3" style={{ background: 'var(--bg-secondary)' }}>
        <div className="container">
          <div className="card glass">
            <h3 style={{ marginBottom: '1rem' }}>Filter Vehicles</h3>
            <div className="grid grid-4">
              <div className="form-group">
                <label className="form-label">Type</label>
                <select className="form-input" value={form.type} onChange={set('type')}>
                  <option value="">All Types</option>
                  <option value="car">Car</option><option value="bike">Bike</option>
                  <option value="suv">SUV</option><option value="luxury">Luxury</option><option value="van">Van</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Location</label>
                <input type="text" className="form-input" placeholder="Enter location" value={form.location} onChange={set('location')} />
              </div>
              <div className="form-group">
                <label className="form-label">Min Price/Day</label>
                <input type="number" className="form-input" placeholder="₹0" value={form.minPrice} onChange={set('minPrice')} />
              </div>
              <div className="form-group">
                <label className="form-label">Max Price/Day</label>
                <input type="number" className="form-input" placeholder="₹50000" value={form.maxPrice} onChange={set('maxPrice')} />
              </div>
            </div>
            <button onClick={apply} className="btn btn-primary" style={{ marginTop: '1rem' }}>Apply Filters</button>
          </div>
        </div>
      </section>

      <section className="py-4">
        <div className="container">
          {error ? <ErrorMsg>Failed to load vehicles</ErrorMsg>
            : vehicles === null ? <Spinner />
            : vehicles.length === 0 ? (
              <div className="card" style={{ textAlign: 'center' }}><h3>No vehicles found</h3><p>Try adjusting your filters</p></div>
            ) : <div className="grid grid-3">{vehicles.map((v) => <VehicleCard key={v.id} v={v} detailed />)}</div>}
        </div>
      </section>
    </>
  );
}
