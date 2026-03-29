import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api.js';

const ICONS = { '30_days': '', '7_days': '', '1_day': '', expired: '' };

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/notifications').then(r => setNotifications(r.data))
      .catch(() => toast.error('Failed to load notifications'))
      .finally(() => setLoading(false));
  }, []);

  const markAllRead = async () => {
    try {
      await api.put('/api/notifications/read-all');
      setNotifications(n => n.map(x => ({ ...x, read: true })));
      toast.success('All marked as read');
    } catch {
      toast.error('Failed to update');
    }
  };

  const unread = notifications.filter(n => !n.read).length;

  if (loading) return <div className="page-loading"><span className="spinner-lg" /></div>;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Notifications</h1>
          {unread > 0 && <p className="page-sub">{unread} unread</p>}
        </div>
        {unread > 0 && (
          <button className="btn-secondary" onClick={markAllRead}>Mark All Read</button>
        )}
      </div>

      {notifications.length === 0
        ? <div className="empty-state">
            <p>No notifications yet</p>
          </div>
        : <div className="notif-list">
            {notifications.map(n => (
              <div key={n._id} className={`notif-item ${!n.read ? 'unread' : ''}`}>
                <span className="notif-icon notif-icon-type">{n.type?.replace('_', ' ')}</span>
                <div className="notif-body">
                  <p className="notif-message">{n.message}</p>
                  {n.productName && <p className="notif-product">{n.productName}</p>}
                  <p className="notif-date">{new Date(n.createdAt).toLocaleString()}</p>
                </div>
                {!n.read && <span className="unread-dot" />}
              </div>
            ))}
          </div>}
    </div>
  );
}
