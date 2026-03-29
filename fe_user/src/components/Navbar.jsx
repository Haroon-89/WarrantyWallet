import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from '../api.js';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [unread, setUnread] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!token) return;
    api.get('/api/notifications').then(r => {
      setUnread(r.data.filter(n => !n.read).length);
    }).catch(() => {});
  }, [location.pathname, token]);

  const logout = () => {
    localStorage.clear();
    navigate('/');
  };

  if (!token) return null;

  return (
    <nav className="navbar">
      <Link to="/dashboard" className="navbar-logo">WarrantyWallet</Link>
      <button className="navbar-toggle" onClick={() => setMenuOpen(o => !o)}>Menu</button>
      <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
        <Link to="/dashboard" onClick={() => setMenuOpen(false)}>Dashboard</Link>
        <Link to="/products" onClick={() => setMenuOpen(false)}>Products</Link>
        <Link to="/notifications" className="notif-link" onClick={() => setMenuOpen(false)}>
          Notifications {unread > 0 && <span className="notif-badge">{unread}</span>}
        </Link>
        <button className="btn-logout" onClick={logout}>Logout</button>
      </div>
    </nav>
  );
}
