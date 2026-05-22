import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';

export default function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await authAPI.logout();
    } catch {
      // Continue logout even if API fails
    }
    logout();
    navigate('/login');
  };

  const menuItems = [
    { path: '/dashboard', icon: '', label: 'Dashboard' },
    { path: '/input', icon: '', label: 'Input Data' },
    { path: '/history', icon: '', label: 'Riwayat' },
    { path: '/info', icon: '', label: 'Info Kesehatan' },
  ];

  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <>
      <div className={`sidebar-overlay ${isOpen ? 'show' : ''}`} onClick={onClose}></div>
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo-icon" style={{ background: 'none', boxShadow: 'none' }}>
            <img src="/images/logo.png" alt="HealthSync Logo" style={{ width: '40px', height: '40px' }} />
          </div>
          <span className="sidebar-logo-text">HealthSync</span>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-title">Menu Utama</div>
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              <span className="link-icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}

          <div className="sidebar-section-title" style={{ marginTop: '24px' }}>Akun</div>
          <button className="sidebar-link" onClick={handleLogout} style={{ width: '100%', textAlign: 'left' }}>
            <span className="link-icon"></span>
            <span>Logout</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-user-avatar">
              {getInitials(user?.name)}
            </div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.name || 'User'}</div>
              <div className="sidebar-user-email">{user?.email || ''}</div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
