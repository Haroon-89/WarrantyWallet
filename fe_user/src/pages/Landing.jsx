import { useNavigate } from 'react-router-dom';

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="landing">
      <nav className="landing-nav">
        <span className="navbar-logo">WarrantyWallet</span>
        <div className="landing-nav-btns">
          <button className="btn-outline" onClick={() => navigate('/login')}>Login</button>
          <button className="btn-primary" onClick={() => navigate('/register')}>Get Started</button>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-content">
          <h1>Never Lose a<br /><span className="gold">Warranty Again</span></h1>
          <p>Store, track, and get reminded about all your product warranties in one place. Never miss an expiry date.</p>
          <div className="hero-btns">
            <button className="btn-primary btn-lg" onClick={() => navigate('/register')}>Get Started, It's Free</button>
            <button className="btn-outline btn-lg" onClick={() => navigate('/login')}>Login</button>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-card">
            <div className="hero-card-icon">TV</div>
            <div>
              <p className="hero-card-title">Samsung TV</p>
              <p className="hero-card-sub">Expires in 245 days</p>
            </div>
            <span className="badge badge-active">Active</span>
          </div>
          <div className="hero-card">
            <div className="hero-card-icon">PC</div>
            <div>
              <p className="hero-card-title">MacBook Pro</p>
              <p className="hero-card-sub">Expires in 18 days</p>
            </div>
            <span className="badge badge-expiring">Expiring Soon</span>
          </div>
          <div className="hero-card">
            <div className="hero-card-icon">Phone</div>
            <div>
              <p className="hero-card-title">iPhone 15</p>
              <p className="hero-card-sub">Expires in 312 days</p>
            </div>
            <span className="badge badge-active">Active</span>
          </div>
        </div>
      </section>

      <section className="features">
        <h2>Everything you need to manage warranties</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">01</div>
            <h3>Scan Receipt</h3>
            <p>Upload your receipt and let our system extract product details automatically.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">02</div>
            <h3>Track Warranty</h3>
            <p>See all your warranties at a glance with status indicators and expiry timelines.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">03</div>
            <h3>Get Reminders</h3>
            <p>Receive email notifications 30 days, 7 days, and 1 day before expiry.</p>
          </div>
        </div>
      </section>

      <footer className="footer">
        <p>© 2024 WarrantyWallet. Never lose a warranty again.</p>
      </footer>
    </div>
  );
}
