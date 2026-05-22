import { useAuth } from '../context/AuthContext';
import { Menu, Search, Bell } from 'lucide-react';

export default function AdminNavbar({ title, onToggleSidebar }) {
  const { doctor } = useAuth();

  const getInitials = (name) => {
    if (!name) return 'DR';
    return name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
  };

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button className="navbar-burger" onClick={onToggleSidebar} aria-label="Toggle sidebar" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
          <Menu size={24} color="var(--slate-700)" />
        </button>
        <h1 className="navbar-title">{title}</h1>
      </div>
      <div className="navbar-right" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', background: 'var(--slate-50)', padding: '8px 16px', borderRadius: '20px', border: '1px solid var(--slate-200)' }}>
          <Search size={16} color="var(--slate-400)" />
          <input type="text" placeholder="Cari data medis..." style={{ border: 'none', background: 'transparent', outline: 'none', marginLeft: '8px', fontSize: '14px', color: 'var(--slate-800)' }} />
        </div>
        <button style={{ background: 'none', border: 'none', position: 'relative', cursor: 'pointer', color: 'var(--slate-500)' }}>
          <Bell size={20} />
          <span style={{ position: 'absolute', top: '-4px', right: '-4px', background: 'var(--danger)', color: 'white', fontSize: '10px', width: '16px', height: '16px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>3</span>
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary-400), var(--primary-600))', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '600', fontSize: '14px' }}>
            {getInitials(doctor?.name)}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontWeight: '600', fontSize: '14px', color: 'var(--slate-800)' }}>{doctor?.name || 'Doctor'}</span>
            <span style={{ fontSize: '11px', color: 'var(--slate-500)' }}>{doctor?.specialization || 'ADMINISTRATOR'}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
