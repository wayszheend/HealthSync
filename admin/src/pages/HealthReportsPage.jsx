import { useState, useEffect } from 'react';
import { reportsAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';
import {
  Chart as ChartJS, ArcElement, CategoryScale, LinearScale, PointElement,
  LineElement, BarElement, Title, Tooltip, Legend, Filler,
} from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler);

export default function HealthReportsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => { loadReports(); }, []);

  const loadReports = async () => {
    try {
      const res = await reportsAPI.get();
      setData(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  if (loading) return <div className="loading-container"><div className="spinner"></div></div>;
  if (!data) return <div className="admin-card"><p>Gagal memuat laporan.</p></div>;

  const { overall_stats, bmi_distribution, sleep_distribution, critical_patients, all_patients } = data;

  const normalPct = bmi_distribution.total > 0
    ? Math.round((bmi_distribution.normal / bmi_distribution.total) * 100) : 0;

  const bmiDonutData = {
    labels: ['Normal', 'Kurus', 'Kelebihan Berat', 'Obesitas'],
    datasets: [{
      data: [bmi_distribution.normal, bmi_distribution.underweight, bmi_distribution.overweight, bmi_distribution.obese],
      backgroundColor: ['#3b82f6', '#fbbf24', '#f97316', '#ef4444'],
      borderWidth: 0,
      cutout: '72%',
    }],
  };

  const donutOpts = {
    responsive: true, maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { backgroundColor: '#1e293b', cornerRadius: 8 },
    },
  };

  const getStatusBadge = (patient) => {
    if (patient.detak_jantung > 100) return { label: 'TAKIKARDIA', class: 'badge-danger' };
    if (patient.bmi >= 30) return { label: 'OBESITAS', class: 'badge-danger' };
    if (patient.jam_tidur < 5) return { label: 'OBSERVASI', class: 'badge-warning' };
    if (patient.bmi >= 25) return { label: 'OVERWEIGHT', class: 'badge-warning' };
    return { label: 'STABIL', class: 'badge-success' };
  };

  const getSleepLabel = (hours) => {
    if (!hours) return '-';
    if (hours >= 7 && hours <= 9) return `${hours}h / Baik`;
    if (hours >= 5) return `${hours}h / Sedang`;
    return `${hours}h / Buruk`;
  };

  return (
    <>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">Laporan Rekapitulasi Pasien</h1>
          <p className="page-subtitle">Ringkasan status kesehatan seluruh pasien yang terdaftar.</p>
        </div>
      </div>

      {/* Top 3 Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginBottom: '24px' }}>
        {/* Critical Alert */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '4px', backgroundColor: 'var(--danger)' }}></div>
          <div style={{ backgroundColor: 'var(--danger-bg)', width: '48px', height: '48px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="#ef4444" stroke="none"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13" stroke="white" strokeWidth="2"/><line x1="12" y1="17" x2="12.01" y2="17" stroke="white" strokeWidth="2"/></svg>
          </div>
          <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--danger)', letterSpacing: '0.05em', marginBottom: '4px' }}>ALERT KRITIS</span>
          <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--slate-800)', marginBottom: '4px' }}>Takikardia Terdeteksi</h3>
          <p style={{ fontSize: '13px', color: 'var(--slate-500)', marginBottom: '16px' }}>Pasien dengan detak jantung &gt;100 BPM hari ini</p>
          <div style={{ fontSize: '32px', fontWeight: '800', color: 'var(--slate-900)', marginBottom: '16px', display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            {critical_patients.filter(p => p.detak_jantung > 100).length} <span style={{ fontSize: '14px', fontWeight: '500', color: 'var(--slate-500)' }}>Pasien Aktif</span>
          </div>
          <button className="btn btn-outline" style={{ marginTop: 'auto', width: '100%', borderColor: 'var(--danger)', color: 'var(--danger)' }} onClick={() => navigate('/patients')}>TINJAU DAFTAR PASIEN</button>
        </div>

        {/* BMI Donut */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: '600', color: 'var(--slate-700)', marginBottom: '24px' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--slate-400)" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="3" y1="9" x2="21" y2="9"/></svg>
            <span>Indeks Massa Tubuh (BMI)</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
            <div style={{ width: '160px', height: '160px', position: 'relative' }}>
              <Doughnut data={bmiDonutData} options={donutOpts} />
              <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center', display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '24px', fontWeight: '800', color: 'var(--slate-900)', lineHeight: '1' }}>{normalPct}%</span>
                <span style={{ fontSize: '10px', fontWeight: '600', color: 'var(--slate-500)', marginTop: '4px' }}>Rentang Normal</span>
              </div>
            </div>
          </div>
          <p style={{ textAlign: 'center', fontSize: '13px', fontWeight: '500', color: 'var(--slate-600)' }}>Total Terdata: {overall_stats.total_patients} Pasien</p>
        </div>

        {/* Sleep Quality */}
        <div className="card">
          <h4 style={{ fontSize: '14px', fontWeight: '600', color: 'var(--slate-700)', marginBottom: '16px' }}>Kualitas Tidur Rata-rata</h4>
          <div style={{ marginBottom: '12px', display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            <span style={{ fontSize: '36px', fontWeight: '800', color: 'var(--slate-900)', letterSpacing: '-0.02em' }}>{overall_stats.avg_sleep_all || '-'}</span>
            <span style={{ fontSize: '16px', fontWeight: '600', color: 'var(--slate-400)' }}>/ 10 jam</span>
          </div>
          <p style={{ fontSize: '13px', color: 'var(--slate-500)', lineHeight: '1.5', marginBottom: '24px' }}>Peningkatan konsisten selama 7 hari terakhir pada kelompok geriatri.</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: '700', marginBottom: '8px' }}>
                <span style={{ color: '#3b82f6' }}>DEEP SLEEP</span>
                <span style={{ color: 'var(--slate-700)' }}>42%</span>
              </div>
              <div style={{ height: '8px', backgroundColor: 'var(--slate-100)', borderRadius: '4px', overflow: 'hidden' }}><div style={{ width: '42%', height: '100%', backgroundColor: '#3b82f6' }}></div></div>
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: '700', marginBottom: '8px' }}>
                <span style={{ color: '#8b5cf6' }}>REM CYCLE</span>
                <span style={{ color: 'var(--slate-700)' }}>28%</span>
              </div>
              <div style={{ height: '8px', backgroundColor: 'var(--slate-100)', borderRadius: '4px', overflow: 'hidden' }}><div style={{ width: '28%', height: '100%', backgroundColor: '#8b5cf6' }}></div></div>
            </div>
          </div>
        </div>
      </div>

      {/* Patient Vitals Table */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <h3 className="card-title">Status Vitalitas Pasien (Real-time)</h3>
            <p style={{ fontSize: '13px', color: 'var(--slate-500)' }}>Daftar pantauan pasien dengan anomali kesehatan signifikan</p>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
              Filter
            </button>
            <button className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              Ekspor PDF
            </button>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID PASIEN</th>
                <th>NAMA PASIEN</th>
                <th>HEART RATE</th>
                <th>STATUS BMI</th>
                <th>SLEEP QUALITY</th>
                <th>STATUS KLINIS</th>
                <th>TINDAKAN</th>
              </tr>
            </thead>
            <tbody>
              {all_patients?.map((p) => {
                const stat = getStatusBadge(p);
                return (
                  <tr key={p.id}>
                    <td style={{ fontFamily: 'monospace', color: 'var(--slate-500)' }}>#MC-{String(p.id).padStart(4, '0')}</td>
                    <td style={{ fontWeight: '500', color: 'var(--slate-800)' }}>{p.name}</td>
                    <td>
                      <span style={{ color: p.detak_jantung > 100 ? 'var(--danger)' : 'inherit', fontWeight: p.detak_jantung > 100 ? '600' : '400' }}>
                        {p.detak_jantung} BPM
                        {p.detak_jantung > 100 && ' ↑'}
                      </span>
                    </td>
                    <td>{p.bmi} ({p.bmi_status})</td>
                    <td>{getSleepLabel(p.jam_tidur)}</td>
                    <td><span className={`badge ${stat.class}`}>{stat.label}</span></td>
                    <td>
                      <button className="btn btn-outline btn-sm" style={{ padding: '6px' }} onClick={() => navigate(`/patient/${p.id}`)}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
