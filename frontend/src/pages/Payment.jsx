import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import { Spinner, ErrorMsg, Msg } from '../components/Common.jsx';
import api from '../api.js';
import { formatCurrency, formatDate } from '../utils.js';

const row = { display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' };

export default function Payment() {
  const [params] = useSearchParams();
  const bookingId = params.get('booking_id');
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState('');
  const [method, setMethod] = useState('');
  const [info, setInfo] = useState('');
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    if (!bookingId) { navigate('/dashboard'); return; }
    api.getBooking(bookingId)
      .then((r) => (r.success && r.data ? setBooking(r.data) : setError('Booking not found')))
      .catch(() => setError('Failed to load booking details'));
  }, [bookingId]);

  const submit = async (e) => {
    e.preventDefault();
    if (!method) return setMsg({ type: 'error', text: 'Please select a payment method' });
    try {
      const r = await api.processPayment({ booking_id: booking.id, payment_method: method });
      if (r.success) {
        setMsg({ type: 'success', text: 'Payment successful! Redirecting to dashboard...' });
        setTimeout(() => navigate('/dashboard'), 2000);
      }
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'Payment failed' });
    }
  };

  return (
    <>
      <Navbar />
      <section style={{ paddingTop: 120, paddingBottom: '3rem' }}>
        <div className="container">
          <div style={{ maxWidth: 600, margin: '0 auto' }}>
            <h1 className="text-center mb-3">Complete Payment</h1>
            {error ? <ErrorMsg>{error}</ErrorMsg> : !booking ? <Spinner /> : (
              <>
                <div className="card glass" style={{ marginBottom: '1.5rem' }}>
                  <h3>Booking Summary</h3>
                  <div style={{ marginTop: '1rem' }}>
                    <div style={row}><span>Vehicle:</span><span style={{ fontWeight: 600 }}>{booking.vehicle_name}</span></div>
                    <div style={row}><span>Start Date:</span><span style={{ fontWeight: 600 }}>{formatDate(booking.start_date)}</span></div>
                    <div style={row}><span>End Date:</span><span style={{ fontWeight: 600 }}>{formatDate(booking.end_date)}</span></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                      <span style={{ fontSize: '1.25rem' }}>Total Amount:</span>
                      <span style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--accent-color)' }}>{formatCurrency(booking.total_price)}</span>
                    </div>
                  </div>
                </div>

                <div className="card">
                  <h3>Payment Method</h3>
                  <Msg msg={msg} />
                  <form onSubmit={submit} style={{ marginTop: '1rem' }}>
                    <div className="form-group">
                      <label className="form-label">Select Payment Method</label>
                      <select className="form-input" required value={method} onChange={(e) => setMethod(e.target.value)}>
                        <option value="">Choose payment method</option>
                        <option value="credit_card">Credit Card</option>
                        <option value="debit_card">Debit Card</option>
                        <option value="upi">UPI</option>
                        <option value="wallet">Wallet</option>
                      </select>
                    </div>
                    {method && (
                      <div>
                        <div className="form-group">
                          <label className="form-label">Card Number / UPI ID</label>
                          <input type="text" className="form-input" placeholder="Enter payment details" value={info} onChange={(e) => setInfo(e.target.value)} />
                        </div>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1rem' }}>🔒 This is a demo. No actual payment will be processed.</p>
                      </div>
                    )}
                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Complete Payment</button>
                  </form>
                </div>
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
