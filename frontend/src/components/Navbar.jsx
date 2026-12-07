import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

export default function Navbar({ logo = '🚗 Drive Nest' }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav className={`navbar${scrolled ? ' scrolled' : ''}`}>
      <div className="nav-container">
        <div className="logo">{logo}</div>
        <ul className="nav-links">
          <li><Link to="/">Home</Link></li>
          <li><Link to="/vehicles">Vehicles</Link></li>
          {user ? (
            <>
              <li><Link to="/dashboard">Dashboard</Link></li>
              {user.role === 'admin' && <li><Link to="/admin">Admin</Link></li>}
              <li><a href="#" onClick={(e) => { e.preventDefault(); logout(); navigate('/login'); }}>Logout</a></li>
              <li><span style={{ color: 'var(--accent-color)' }}>Hi, {user.full_name.split(' ')[0]}</span></li>
            </>
          ) : (
            <li><Link to="/login">Login</Link></li>
          )}
        </ul>
      </div>
    </nav>
  );
}
