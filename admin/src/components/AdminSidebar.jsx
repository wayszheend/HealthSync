import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import { Activity, Users, FileText, ClipboardList, Settings, LogOut } from 'lucide-react';

export default function AdminSidebar({ isOpen, onClose }) {
  const { doctor, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await authAPI.logout();
    } catch (e) { /* ignore */ }
    logout();
    navigate('/login');
  };

  const menuItems = [
    { path: '/patients', label: 'Patient List', icon: <Users size={18} /> },
    { path: '/consultations', label: 'Medical Consultations', icon: <ClipboardList size={18} /> },
    { path: '/reports', label: 'Health Reports', icon: <FileText size={18} /> },
    { path: '/settings', label: 'Settings', icon: <Settings size={18} /> },
  ];

  return (
    <>
      <div className={`sidebar-overlay ${isOpen ? 'show' : ''}`} onClick={onClose} />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo-icon">
            <Activity size={24} color="white" />
          </div>
          <span className="sidebar-logo-text">HealthSync</span>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-title">Admin Controls</div>
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              <span className="link-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button 
            onClick={handleLogout}
            className="sidebar-link" 
            style={{ width: '100%', border: 'none', background: 'none', textAlign: 'left', cursor: 'pointer', color: 'var(--danger)' }}
          >
            <span className="link-icon"><LogOut size={18} /></span>
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
