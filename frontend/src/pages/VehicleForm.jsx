import { useState } from 'react';
import { Msg } from '../components/Common.jsx';
import api from '../api.js';

const EMPTY = { name: '', brand: '', model: '', type: 'car', year: '', price: '', location: '', seats: '', transmission: 'manual', fuel: 'petrol', image: '', features: '' };

// Shared "add vehicle" form used by the Admin and Owner pages.
export default function VehicleForm({ fixedType, onAdded, onCancel, cols = 3, ph = {} }) {
  const [f, setF] = useState(EMPTY);
  const [msg, setMsg] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const input = (k, text, props = {}) => (
    <div className="form-group">
      <label className="form-label">{text}</label>
      <input className="form-input" value={f[k]} onChange={set(k)} placeholder={ph[k]} {...props} />
    </div>
  );

  const submit = async (e) => {
    e.preventDefault();
    const data = {
      name: f.name, brand: f.brand, model: f.model, type: fixedType || f.type,
      year: parseInt(f.year), price_per_day: parseFloat(f.price), location: f.location,
      seats: parseInt(f.seats) || null, transmission: f.transmission, fuel_type: f.fuel,
      image_url: f.image || null, features: f.features || null,
    };
    try {
      const r = await api.addVehicle(data);
      if (r.success) {
        setMsg({ type: 'success', text: 'Vehicle added successfully!' });
        setF(EMPTY);
        onAdded();
      }
    } catch (err) { setMsg({ type: 'error', text: err.message || 'Failed to add vehicle' }); }
  };

  return (
    <>
      <Msg msg={msg} />
      <form onSubmit={submit} style={{ marginTop: '1rem' }}>
        <div className={`grid grid-${cols}`}>
          {input('name', cols === 3 ? 'Name' : 'Vehicle Name', { type: 'text', required: true })}
          {input('brand', 'Brand', { type: 'text', required: true })}
          {input('model', 'Model', { type: 'text', required: true })}
          {!fixedType && (
            <div className="form-group">
              <label className="form-label">Type</label>
              <select className="form-input" required value={f.type} onChange={set('type')}>
                <option value="car">Car</option><option value="bike">Bike</option><option value="suv">SUV</option>
                <option value="luxury">Luxury</option><option value="van">Van</option>
              </select>
            </div>
          )}
          {input('year', 'Year', { type: 'number', required: true, min: 2000, max: 2030 })}
          {input('price', cols === 3 ? 'Price/Day (₹)' : 'Price per Day (₹)', { type: 'number', required: true, min: 0 })}
          {input('location', 'Location', { type: 'text', required: true })}
          {input('seats', 'Seats', { type: 'number', min: 1 })}
          <div className="form-group">
            <label className="form-label">Transmission</label>
            <select className="form-input" value={f.transmission} onChange={set('transmission')}>
              <option value="manual">Manual</option><option value="automatic">Automatic</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Fuel Type</label>
            <select className="form-input" value={f.fuel} onChange={set('fuel')}>
              <option value="petrol">Petrol</option><option value="diesel">Diesel</option>
              <option value="electric">Electric</option><option value="hybrid">Hybrid</option>
            </select>
          </div>
          <div className="form-group" style={cols === 3 ? { gridColumn: '1 / -1' } : undefined}>
            <label className="form-label">Image URL</label>
            <input type="url" className="form-input" value={f.image} onChange={set('image')} placeholder={ph.image} />
          </div>
          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label">Features</label>
            <textarea className="form-input" rows={2} value={f.features} onChange={set('features')} placeholder={ph.features} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
          <button type="submit" className="btn btn-primary">Add Vehicle</button>
          {onCancel && <button type="button" onClick={onCancel} className="btn btn-secondary">Cancel</button>}
        </div>
      </form>
    </>
  );
}
