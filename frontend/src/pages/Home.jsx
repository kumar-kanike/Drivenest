import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import { Spinner, ErrorMsg, VehicleCard } from '../components/Common.jsx';
import api from '../api.js';

const TYPES = [
  ['🚗', 'Cars', 'car', 'Comfortable sedans for city drives', 'Explore Cars'],
  ['🏍️', 'Bikes', 'bike', 'Two-wheelers for quick trips', 'Explore Bikes'],
  ['🚙', 'SUVs', 'suv', 'Spacious SUVs for adventures', 'Explore SUVs'],
  ['✨', 'Luxury', 'luxury', 'Premium luxury vehicles', 'Explore Luxury'],
];
const STEPS = [
  ['🔍', '1. Browse & Select', 'Choose from our wide range of vehicles that suit your needs'],
  ['📅', '2. Book & Pay', 'Select your dates and complete secure payment'],
  ['🚗', '3. Drive Away', 'Pick up your vehicle and enjoy your journey'],
];

export default function Home() {
  const [vehicles, setVehicles] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    api.getVehicles()
      .then((r) => setVehicles(r.success ? r.data.slice(0, 6) : []))
      .catch(() => setError(true));
  }, []);

  return (
    <>
      <Navbar />
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <h1 className="animate-fadeInUp">Find Your Perfect Ride</h1>
            <p className="animate-fadeInUp" style={{ animationDelay: '0.2s' }}>Premium vehicle rentals at your fingertips. Book, drive, and explore with confidence.</p>
            <div className="animate-fadeInUp" style={{ animationDelay: '0.4s' }}>
              <Link to="/vehicles" className="btn btn-primary" style={{ marginRight: '1rem' }}>Browse Vehicles</Link>
              <a href="#how-it-works" className="btn btn-secondary" onClick={(e) => { e.preventDefault(); document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' }); }}>Learn More</a>
            </div>
          </div>
        </div>
      </section>

      <section className="py-4" style={{ background: 'var(--bg-secondary)' }}>
        <div className="container">
          <h2 className="text-center mb-3">Choose Your Vehicle Type</h2>
          <div className="grid grid-4">
            {TYPES.map(([icon, title, type, text, btn]) => (
              <div className="card" key={type}>
                <div style={{ fontSize: '3rem', textAlign: 'center', marginBottom: '1rem' }}>{icon}</div>
                <h3 className="text-center">{title}</h3>
                <p className="text-center">{text}</p>
                <Link to={`/vehicles?type=${type}`} className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>{btn}</Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="py-4">
        <div className="container">
          <h2 className="text-center mb-3">How It Works</h2>
          <div className="grid grid-3">
            {STEPS.map(([icon, title, text]) => (
              <div className="card glass text-center" key={title}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>{icon}</div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-4" style={{ background: 'var(--bg-secondary)' }}>
        <div className="container">
          <h2 className="text-center mb-3">Featured Vehicles</h2>
          {error ? <ErrorMsg>Failed to load vehicles</ErrorMsg>
            : vehicles === null ? <Spinner />
            : vehicles.length === 0 ? <p className="text-center">No vehicles available at the moment.</p>
            : <div className="grid grid-3">{vehicles.map((v) => <VehicleCard key={v.id} v={v} />)}</div>}
          <div className="text-center mt-3">
            <Link to="/vehicles" className="btn btn-primary">View All Vehicles</Link>
          </div>
        </div>
      </section>

      <section className="py-4" style={{ background: 'var(--gradient-primary)', textAlign: 'center' }}>
        <div className="container">
          <h2 style={{ color: 'white', marginBottom: '1rem' }}>Ready to Hit the Road?</h2>
          <p style={{ color: 'rgba(255,255,255,0.9)', marginBottom: '2rem', fontSize: '1.25rem' }}>Join thousands of satisfied customers who trust Drive Nest</p>
          <Link to="/vehicles" className="btn" style={{ background: 'white', color: 'var(--primary-dark)' }}>Get Started Now</Link>
        </div>
      </section>

      <footer style={{ background: 'var(--bg-secondary)', padding: '2rem 0', textAlign: 'center', color: 'var(--text-muted)' }}>
        <div className="container">
          <p>&copy; 2026 Drive Nest. All rights reserved.</p>
          <p style={{ marginTop: '0.5rem' }}>Premium Vehicle Rental Platform</p>
        </div>
      </footer>
    </>
  );
}
