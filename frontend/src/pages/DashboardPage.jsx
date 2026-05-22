import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { userAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { healthAPI } from '../services/api';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [historyData, setHistoryData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const [profileRes, historyRes] = await Promise.all([
        userAPI.getProfile(),
        healthAPI.readAll(1, 10),
      ]);
      setProfile(profileRes.data);
      setHistoryData(historyRes.data || []);
    } catch (err) {
      console.error('Dashboard load error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getBmiStatusClass = (status) => {
    if (!status) return '';
    if (status === 'Normal') return 'status-normal';
    if (status === 'Kurus' || status === 'Kelebihan Berat') return 'status-warning';
    return 'status-danger';
  };

  const getSleepStatus = (hours) => {
    if (!hours) return { label: '-', class: '' };
    if (hours < 7) return { label: 'Kurang', class: 'status-warning' };
    if (hours > 9) return { label: 'Berlebih', class: 'status-warning' };
    return { label: 'Normal', class: 'status-normal' };
  };

  const getHeartStatus = (bpm) => {
    if (!bpm) return { label: '-', class: '' };
    if (bpm < 60) return { label: 'Bradikardia', class: 'status-warning' };
    if (bpm > 100) return { label: 'Takikardia', class: 'status-danger' };
    return { label: 'Normal', class: 'status-normal' };
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
      </div>
    );
  }

  const latest = profile?.latest_health;
  const summary = profile?.summary;
  const sleepStatus = latest ? getSleepStatus(latest.jam_tidur) : { label: '-', class: '' };
  const heartStatus = latest ? getHeartStatus(latest.detak_jantung) : { label: '-', class: '' };

  // Chart data
  const chartLabels = [...historyData].reverse().map((d) => {
    const date = new Date(d.created_at);
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
  });

  const bmiChartData = {
    labels: chartLabels,
    datasets: [
      {
        label: 'BMI',
        data: [...historyData].reverse().map((d) => d.bmi),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: '#10b981',
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1e293b',
        titleFont: { family: 'Inter' },
        bodyFont: { family: 'Inter' },
        cornerRadius: 8,
        padding: 12,
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { family: 'Inter', size: 11 } },
      },
      y: {
        grid: { color: '#f1f5f9' },
        ticks: { font: { family: 'Inter', size: 11 } },
      },
    },
  };

  return (
    <>
      <div className="page-header" style={{ marginBottom: '32px' }}>
        <h1 className="page-title" style={{ fontSize: '28px', color: 'var(--slate-800)', fontWeight: 800, marginBottom: '8px' }}>
          Welcome back, {user?.name || 'User'}
        </h1>
        <p className="page-subtitle" style={{ color: 'var(--slate-500)', fontSize: '15px', margin: 0 }}>
          Here is your health summary for today. Everything looks great!
        </p>
      </div>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '24px' }}>

        {/* BMI Card */}
        <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', borderTop: '4px solid #10b981', position: 'relative' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--slate-500)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>BMI</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            <span style={{ fontSize: '28px', fontWeight: 800, color: 'var(--slate-800)' }}>{latest?.bmi || '-'}</span>
            {latest?.bmi_status && (
              <span style={{ padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 600, backgroundColor: '#d1fae5', color: '#059669' }}>
                {latest.bmi_status}
              </span>
            )}
          </div>
        </div>

        {/* Sleep Card */}
        <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', borderTop: '4px solid #3b82f6', position: 'relative' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--slate-500)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Sleep</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            <span style={{ fontSize: '28px', fontWeight: 800, color: 'var(--slate-800)' }}>{latest?.jam_tidur || '-'} <span style={{ fontSize: '16px', fontWeight: 600 }}>jam</span></span>
            {latest && (
              <span style={{ padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 600, backgroundColor: '#dbeafe', color: '#1d4ed8' }}>
                {sleepStatus.label}
              </span>
            )}
          </div>
        </div>

        {/* Heart Rate Card */}
        <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', borderTop: '4px solid #ef4444', position: 'relative' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--slate-500)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Heart Rate</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            <span style={{ fontSize: '28px', fontWeight: 800, color: 'var(--slate-800)' }}>{latest?.detak_jantung || '-'} <span style={{ fontSize: '16px', fontWeight: 600 }}>bpm</span></span>
            {latest && (
              <span style={{ padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 600, backgroundColor: '#fee2e2', color: '#b91c1c' }}>
                {heartStatus.label}
              </span>
            )}
          </div>
        </div>

        {/* Records Card */}
        <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', borderTop: '4px solid #f59e0b', position: 'relative' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--slate-500)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Records</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            <span style={{ fontSize: '28px', fontWeight: 800, color: 'var(--slate-800)' }}>{summary?.total_records || 0}</span>
            <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--slate-500)' }}>entries</span>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px', marginBottom: '32px' }}>
        <button
          onClick={() => navigate('/input')}
          style={{ backgroundColor: 'white', border: '2px dashed #a7f3d0', borderRadius: '12px', padding: '32px', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s', outline: 'none' }}
        >
          <div style={{ width: '56px', height: '56px', borderRadius: '50%', backgroundColor: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '24px', marginBottom: '16px', boxShadow: '0 4px 12px rgba(16,185,129,0.3)' }}>
            +
          </div>
          <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--slate-800)', marginBottom: '8px' }}>
            Input Data Baru
          </div>
          <div style={{ fontSize: '13px', color: 'var(--slate-500)', textAlign: 'center', maxWidth: '280px', lineHeight: 1.5 }}>
            Log your latest metrics including weight, activity, and vitals.
          </div>
        </button>

        <button
          onClick={() => navigate('/history')}
          style={{ backgroundColor: 'white', border: '2px dashed #bfdbfe', borderRadius: '12px', padding: '32px', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s', outline: 'none' }}
        >
          <div style={{ width: '56px', height: '56px', borderRadius: '50%', backgroundColor: '#dbeafe', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1e3a8a', fontSize: '24px', marginBottom: '16px' }}>
            📊
          </div>
          <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--slate-800)', marginBottom: '8px' }}>
            Lihat Riwayat
          </div>
          <div style={{ fontSize: '13px', color: 'var(--slate-500)', textAlign: 'center', maxWidth: '280px', lineHeight: 1.5 }}>
            Review your historical health data and observe longitudinal trends.
          </div>
        </button>
      </div>

      {/* BMI Trend Chart */}
      {historyData.length > 1 && (
        <div className="card" style={{ padding: '24px', borderRadius: '12px', border: '1px solid #f1f5f9', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--slate-800)', margin: '0 0 4px 0' }}>Tren BMI Terakhir</h3>
              <p style={{ fontSize: '13px', color: 'var(--slate-500)', margin: 0 }}>Your Body Mass Index progress over the last 6 months</p>
            </div>
            <div style={{ display: 'flex', backgroundColor: '#f1f5f9', padding: '4px', borderRadius: '8px', gap: '4px' }}>
              <button style={{ backgroundColor: '#e2e8f0', border: 'none', padding: '6px 16px', borderRadius: '6px', fontSize: '12px', fontWeight: 600, color: 'var(--slate-700)', cursor: 'pointer' }}>6 Months</button>
              <button style={{ backgroundColor: 'transparent', border: 'none', padding: '6px 16px', borderRadius: '6px', fontSize: '12px', fontWeight: 600, color: 'var(--slate-500)', cursor: 'pointer' }}>1 Year</button>
            </div>
          </div>
          <div style={{ height: '280px' }}>
            <Line data={bmiChartData} options={chartOptions} />
          </div>
        </div>
      )}

      {/* Empty state */}
      {!latest && (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <div className="empty-state-title">Belum Ada Data Kesehatan</div>
            <div className="empty-state-text">
              Mulai catat data kesehatan Anda untuk melihat ringkasan dan grafik di sini.
            </div>
            <button className="btn btn-primary" onClick={() => navigate('/input')} id="start-input">
              📝 Mulai Input Data
            </button>
          </div>
        </div>
      )}
    </>
  );
}
