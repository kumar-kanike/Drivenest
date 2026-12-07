import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import { Msg } from '../components/Common.jsx';
import { useAuth } from '../auth.jsx';

export default function Login() {
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [msg, setMsg] = useState(null);
  const [f, setF] = useState({ email: '', password: '', full_name: '', phone: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  useEffect(() => { if (localStorage.getItem('token')) navigate('/vehicles', { replace: true }); }, []);

  const toggle = (e) => { e.preventDefault(); setIsLogin(!isLogin); setMsg(null); };

  const submit = async (e) => {
    e.preventDefault();
    setMsg(null);
    try {
      const r = isLogin
        ? await login({ email: f.email, password: f.password })
        : await register({ full_name: f.full_name, email: f.email, phone: f.phone, password: f.password });
      if (r.success) {
        setMsg({ type: 'success', text: isLogin ? 'Login successful! Redirecting...' : 'Registration successful! Redirecting...' });
        setTimeout(() => navigate('/vehicles'), 1000);
      }
    } catch (err) {
      setMsg({ type: 'error', text: err.message || (isLogin ? 'Login failed' : 'Registration failed') });
    }
  };

  return (
    <>
      <Navbar />
      <section className="hero">
        <div className="container">
          <div style={{ maxWidth: 500, margin: '0 auto' }}>
            <div className="card glass">
              <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <h2>{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
                <p>{isLogin ? 'Login to access your account' : 'Register to start booking vehicles'}</p>
              </div>
              <Msg msg={msg} />
              <form onSubmit={submit}>
                {!isLogin && (
                  <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <input type="text" className="form-input" required value={f.full_name} onChange={set('full_name')} />
                  </div>
                )}
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input type="email" className="form-input" required value={f.email} onChange={set('email')} />
                </div>
                {!isLogin && (
                  <div className="form-group">
                    <label className="form-label">Phone</label>
                    <input type="tel" className="form-input" value={f.phone} onChange={set('phone')} />
                  </div>
                )}
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input type="password" className="form-input" required minLength={isLogin ? undefined : 6} value={f.password} onChange={set('password')} />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>{isLogin ? 'Login' : 'Register'}</button>
              </form>
              <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
                <p>
                  {isLogin ? "Don't have an account? " : 'Already have an account? '}
                  <a href="#" onClick={toggle} style={{ color: 'var(--primary-light)', fontWeight: 600 }}>{isLogin ? 'Register here' : 'Login here'}</a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
