import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './css/base.css';
import './css/components.css';
import './css/navbar.css';
import './css/landing.css';
import './css/auth.css';
import './css/pages.css';
import './css/responsive.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
