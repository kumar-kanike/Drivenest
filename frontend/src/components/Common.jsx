import { Link } from 'react-router-dom';
import { formatCurrency, onImgError } from '../utils.js';

export const Spinner = () => <div className="spinner" style={{ margin: '2rem auto' }} />;

export const ErrorMsg = ({ children }) => (
  <div className="error-message" style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', padding: '1rem', borderRadius: 'var(--radius-md)', color: '#fca5a5', margin: '1rem 0' }}>{children}</div>
);
export const SuccessMsg = ({ children }) => (
  <div className="success-message" style={{ background: 'rgba(34, 197, 94, 0.1)', border: '1px solid #22c55e', padding: '1rem', borderRadius: 'var(--radius-md)', color: '#86efac', margin: '1rem 0' }}>{children}</div>
);
export const Msg = ({ msg }) => !msg ? null : msg.type === 'error' ? <ErrorMsg>{msg.text}</ErrorMsg> : <SuccessMsg>{msg.text}</SuccessMsg>;

export const VehicleImg = ({ src, alt, ...rest }) => <img src={src} alt={alt} onError={onImgError} {...rest} />;

export function VehicleCard({ v, detailed }) {
  const available = v.availability_status === 'available';
  return (
    <div className="card vehicle-card animate-fadeInUp">
      <VehicleImg src={v.image_url} alt={v.name} className="vehicle-image" />
      <div className="vehicle-info">
        <h3>{v.name}</h3>
        <p style={detailed ? { color: 'var(--text-muted)' } : undefined}>{v.brand} {v.model} ({v.year})</p>
        {detailed && (
          <>
            <p style={{ marginTop: '0.5rem' }}>
              <span className="badge">{v.type.toUpperCase()}</span>
              {v.transmission && <span className="badge" style={{ marginLeft: '0.5rem' }}>{v.transmission.toUpperCase()}</span>}
            </p>
            <p style={{ marginTop: '0.5rem', color: 'var(--text-muted)' }}>📍 {v.location}</p>
          </>
        )}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
          <span className="vehicle-price">{formatCurrency(v.price_per_day)}/day</span>
          {detailed
            ? <span style={{ color: available ? 'var(--accent-color)' : 'var(--text-muted)' }}>{available ? '✓ Available' : '✗ Unavailable'}</span>
            : <span className="badge">{v.type.toUpperCase()}</span>}
        </div>
        <Link to={`/vehicle-details?id=${v.id}`} className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>View Details</Link>
      </div>
    </div>
  );
}
