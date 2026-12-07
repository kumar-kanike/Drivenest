export const FALLBACK_IMG = 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=800';
export const onImgError = (e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK_IMG; };
export const formatDate = (d) =>
  new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
export const formatCurrency = (a) =>
  `₹${parseFloat(a).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const calculateDays = (s, e) =>
  Math.ceil(Math.abs(new Date(e) - new Date(s)) / (1000 * 60 * 60 * 24));
export const STATUS_COLOR = { pending: 'orange', confirmed: 'var(--accent-color)', cancelled: 'red', completed: 'gray' };
export const todayISO = () => new Date().toISOString().split('T')[0];
