import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import PrivateRoute from './components/PrivateRoute.jsx';
import Sidebar from './components/Sidebar.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Users from './pages/Users.jsx';
import UserDetail from './pages/UserDetail.jsx';
import Warranties from './pages/Warranties.jsx';

function AdminLayout({ children }) {
  return (
    <div className="admin-layout">
      <Sidebar />
      <main className="admin-main">{children}</main>
    </div>
  );
}

function GuestRoute({ children }) {
  const token = localStorage.getItem('adminToken');
  const user = JSON.parse(localStorage.getItem('adminUser') || '{}');
  return token && user.isAdmin ? <Navigate to="/" replace /> : children;
}

export default function App() {
  const token = localStorage.getItem('adminToken');
  const user = JSON.parse(localStorage.getItem('adminUser') || '{}');
  const isAdmin = token && user.isAdmin;

  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
        <Route path="/" element={<PrivateRoute><AdminLayout><Dashboard /></AdminLayout></PrivateRoute>} />
        <Route path="/users" element={<PrivateRoute><AdminLayout><Users /></AdminLayout></PrivateRoute>} />
        <Route path="/users/:id" element={<PrivateRoute><AdminLayout><UserDetail /></AdminLayout></PrivateRoute>} />
        <Route path="/warranties" element={<PrivateRoute><AdminLayout><Warranties /></AdminLayout></PrivateRoute>} />
        <Route path="*" element={<Navigate to={isAdmin ? '/' : '/login'} replace />} />
      </Routes>
    </BrowserRouter>
  );
}
