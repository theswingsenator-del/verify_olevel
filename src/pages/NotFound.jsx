import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '1rem', fontFamily: 'system-ui, sans-serif' }}>
      <h1 style={{ fontSize: '4rem', margin: 0, color: '#1a1a2e' }}>404</h1>
      <p style={{ fontSize: '1.1rem', color: '#555' }}>Page not found</p>
      <Link to="/" style={{ color: '#4361ee', textDecoration: 'none', fontWeight: 500 }}>
        Back to home
      </Link>
    </div>
  );
}
