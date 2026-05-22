import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { patientsAPI } from '../services/api';
import { Users, AlertCircle, Clock, CheckCircle, Search, Activity } from 'lucide-react';

export default function PatientListPage() {
  const [patients, setPatients] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadPatients();
  }, [page, search]);

  const loadPatients = async () => {
    setLoading(true);
    try {
      const res = await patientsAPI.getAll(page, 10, search);
      setPatients(res.data || []);
      setStats(res.stats || {});
      setTotal(res.total || 0);
      setTotalPages(res.total_pages || 1);
    } catch (err) {
      console.error('Failed to load patients:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput);
  };

  const getBmiClass = (status) => {
    if (!status) return 'badge-default';
    if (status === 'Normal') return 'badge-success';
    if (status === 'Kurus') return 'badge-warning';
    if (status === 'Kelebihan Berat') return 'badge-warning';
    return 'badge-danger';
  };

  const getSleepQuality = (hours) => {
    if (!hours) return { label: '-', class: 'badge-default', pct: 0 };
    if (hours >= 7 && hours <= 9) return { label: 'Excellent', class: 'badge-success', pct: 85 };
    if (hours >= 6 && hours < 7) return { label: 'Good', class: 'badge-info', pct: 70 };
    if (hours >= 5 && hours < 6) return { label: 'Moderate', class: 'badge-warning', pct: 50 };
    return { label: 'Poor', class: 'badge-danger', pct: 30 };
  };

  const getTimeAgo = (dateStr) => {
    if (!dateStr) return '-';
    const diff = Date.now() - new Date(dateStr).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 60) return `${minutes} min ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hours ago`;
    const days = Math.floor(hours / 24);
    if (days === 1) return 'Yesterday';
    return `${days} days ago`;
  };

  const getInitials = (name) => {
    if (!name) return '??';
    return name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
  };

  const statCards = [
    { label: 'TOTAL PATIENTS', value: stats.total_patients || 0, icon: <Users size={24} color="#3b82f6" />, color: 'blue' },
    { label: 'CRITICAL CARE', value: stats.critical_care || 0, icon: <AlertCircle size={24} color="#ef4444" />, color: 'red' },
    { label: 'PENDING UPDATES', value: stats.updated_today || 0, icon: <Clock size={24} color="#f59e0b" />, color: 'yellow' },
    { label: 'NORMAL BMI', value: stats.normal_bmi_count || 0, icon: <CheckCircle size={24} color="#10b981" />, color: 'green' },
  ];

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Daftar Pasien</h1>
        <p className="page-subtitle">Manage and monitor real-time health metrics for all active patients.</p>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {statCards.map((s, i) => (
          <div className={`stat-card ${s.color}`} key={i}>
            <div className="stat-card-icon">{s.icon}</div>
            <div className="stat-card-label">{s.label}</div>
            <div className="stat-card-value">{s.value}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="card">
        <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'flex-start' }}>
          <form onSubmit={handleSearch} style={{ display: 'flex', alignItems: 'center', background: 'var(--slate-50)', padding: '8px 16px', borderRadius: '20px', border: '1px solid var(--slate-200)' }}>
            <Search size={16} color="var(--slate-400)" />
            <input
              type="text"
              placeholder="Search patients..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              style={{ border: 'none', background: 'transparent', outline: 'none', marginLeft: '8px', fontSize: '14px', color: 'var(--slate-800)' }}
            />
          </form>
        </div>

        {loading ? (
          <div className="loading-container"><div className="spinner"></div></div>
        ) : (
          <>
            <div style={{ overflowX: 'auto' }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>NAME</th>
                    <th>LAST UPDATE</th>
                    <th>BMI STATUS</th>
                    <th>HEART RATE AVG</th>
                    <th>SLEEP QUALITY</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {patients.length === 0 ? (
                    <tr><td colSpan="6" style={{ textAlign: 'center', padding: '32px', color: 'var(--slate-500)' }}>Tidak ada data pasien</td></tr>
                  ) : patients.map((p) => {
                    const sleep = getSleepQuality(p.jam_tidur);
                    return (
                      <tr key={p.id}>
                        <td>
                          <div className="patient-cell">
                            <div className="patient-avatar-sm">
                              {getInitials(p.name)}
                            </div>
                            <div>
                              <div className="patient-name">{p.name}</div>
                              <div className="patient-id">ID: #PX-{String(p.id).padStart(4, '0')}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ color: 'var(--slate-500)' }}>{getTimeAgo(p.last_health_update)}</td>
                        <td>
                          <span className={`badge ${getBmiClass(p.bmi_status)}`}>
                            {p.bmi_status || '-'}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <Activity size={14} color="#ef4444" />
                            <span style={{ fontWeight: '500' }}>{p.detak_jantung || '-'} BPM</span>
                          </div>
                        </td>
                        <td>
                          <div className="sleep-cell">
                            <div className="sleep-bar">
                              <div className="sleep-bar-fill" style={{ width: `${sleep.pct}%`, backgroundColor: sleep.pct > 70 ? 'var(--primary-500)' : sleep.pct > 50 ? 'var(--warning)' : 'var(--danger)' }}></div>
                            </div>
                            <span className="sleep-label">{sleep.pct}% - {sleep.label}</span>
                          </div>
                        </td>
                        <td>
                          <button className="btn btn-outline btn-sm" onClick={() => navigate(`/patient/${p.id}`)}>
                            View Details
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="table-footer">
              <span style={{ fontSize: '13px', color: 'var(--slate-500)' }}>Showing {((page - 1) * 10) + 1} to {Math.min(page * 10, total)} of {total} patients</span>
              <div style={{ display: 'flex', gap: '4px' }}>
                <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} style={{ padding: '6px 12px', border: '1px solid var(--slate-200)', background: 'white', borderRadius: 'var(--border-radius-sm)', cursor: page <= 1 ? 'not-allowed' : 'pointer' }}>&lt;</button>
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map(p => (
                  <button key={p} style={{ padding: '6px 12px', border: p === page ? '1px solid var(--primary-500)' : '1px solid var(--slate-200)', background: p === page ? 'var(--primary-50)' : 'white', color: p === page ? 'var(--primary-600)' : 'var(--slate-700)', borderRadius: 'var(--border-radius-sm)', cursor: 'pointer', fontWeight: p === page ? '600' : '400' }} onClick={() => setPage(p)}>{p}</button>
                ))}
                <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} style={{ padding: '6px 12px', border: '1px solid var(--slate-200)', background: 'white', borderRadius: 'var(--border-radius-sm)', cursor: page >= totalPages ? 'not-allowed' : 'pointer' }}>&gt;</button>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
