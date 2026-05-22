import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { patientsAPI } from '../services/api';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, Title, Tooltip, Legend, Filler, ArcElement,
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler, ArcElement);

export default function PatientDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadDetail(); }, [id]);

  const loadDetail = async () => {
    try {
      const res = await patientsAPI.getDetail(id);
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading-container"><div className="spinner"></div></div>;
  if (!data) return <div className="admin-card"><p>Pasien tidak ditemukan.</p></div>;

  const { patient, latest_health, health_history, summary, doctor_advices } = data;
  const history = [...(health_history || [])].reverse();

  const getBmiColor = (status) => {
    if (status === 'Normal') return '#10b981';
    if (status === 'Kurus') return '#f59e0b';
    if (status === 'Kelebihan Berat') return '#f97316';
    return '#ef4444';
  };

  const getStatusBadge = (bpm) => {
    if (!bpm) return { label: 'N/A', class: 'badge-default' };
    if (bpm > 100) return { label: 'TAKIKARDIA', class: 'badge-danger' };
    if (bpm < 60) return { label: 'BRADIKARDIA', class: 'badge-warning' };
    return { label: 'STABIL', class: 'badge-success' };
  };

  const clinicalStatus = getStatusBadge(latest_health?.detak_jantung);

  // BMI Trend Chart
  const bmiChartData = {
    labels: history.map(d => {
      const date = new Date(d.created_at);
      return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
    }),
    datasets: [{
      label: 'BMI',
      data: history.map(d => d.bmi),
      borderColor: '#3b82f6',
      backgroundColor: 'rgba(59,130,246,0.08)',
      fill: true, tension: 0.4, pointRadius: 4,
      pointBackgroundColor: '#3b82f6',
    }],
  };

  // Heart rate mini chart
  const heartChartData = {
    labels: history.slice(-7).map(d => {
      const date = new Date(d.created_at);
      return date.toLocaleDateString('id-ID', { weekday: 'short' });
    }),
    datasets: [{
      label: 'BPM',
      data: history.slice(-7).map(d => d.detak_jantung),
      borderColor: '#ef4444',
      backgroundColor: 'rgba(239,68,68,0.1)',
      fill: true, tension: 0.4, pointRadius: 3,
    }],
  };

  // Sleep bar chart
  const sleepChartData = {
    labels: history.slice(-7).map(d => {
      const date = new Date(d.created_at);
      return date.toLocaleDateString('id-ID', { weekday: 'short' });
    }),
    datasets: [{
      label: 'Jam Tidur',
      data: history.slice(-7).map(d => d.jam_tidur),
      backgroundColor: history.slice(-7).map(d => d.jam_tidur >= 7 ? '#3b82f6' : d.jam_tidur >= 5 ? '#93c5fd' : '#fbbf24'),
      borderRadius: 4,
    }],
  };

  const miniChartOpts = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { backgroundColor: '#1e293b', cornerRadius: 8, padding: 10 } },
    scales: {
      x: { grid: { display: false }, ticks: { font: { size: 10 } } },
      y: { grid: { color: '#f1f5f9' }, ticks: { font: { size: 10 } } },
    },
  };

  const bmiChartOpts = {
    ...miniChartOpts,
    scales: {
      ...miniChartOpts.scales,
      y: { ...miniChartOpts.scales.y, min: Math.max(0, Math.min(...history.map(d => d.bmi)) - 3), max: Math.max(...history.map(d => d.bmi)) + 3 },
    },
  };

  const weightHistory = history.slice(-5).reverse();

  return (
    <>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button className="btn btn-outline" style={{ padding: '8px' }} onClick={() => navigate('/patients')}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <h1 className="page-title">Detail Pasien: {patient.name}</h1>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '24px' }}>
        {/* Left Sidebar - Patient Profile */}
        <div>
          <div className="card" style={{ textAlign: 'center', position: 'sticky', top: '100px' }}>
            <div style={{ width: '80px', height: '80px', borderRadius: '50%', margin: '0 auto 16px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', fontWeight: 'bold', color: 'white', backgroundColor: `hsl(${(patient.id * 67) % 360}, 55%, 50%)` }}>
              {patient.name?.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase()}
            </div>
            <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--slate-800)', marginBottom: '4px' }}>{patient.name}</h3>
            <p style={{ fontSize: '12px', color: 'var(--slate-500)', marginBottom: '16px' }}>ID: PAS-{String(patient.id).padStart(5, '0')}-JKT</p>
            <span className={`badge ${clinicalStatus.class}`} style={{ marginBottom: '24px', display: 'inline-block' }}>{clinicalStatus.label}</span>

            <div style={{ textAlign: 'left', borderTop: '1px solid var(--slate-100)', paddingTop: '16px', marginBottom: '16px' }}>
              <h4 style={{ fontSize: '12px', fontWeight: '700', color: 'var(--slate-400)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px' }}>Ringkasan Pasien</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}><span style={{ color: 'var(--slate-500)' }}>Email</span><span style={{ fontWeight: '500', color: 'var(--slate-800)' }}>{patient.email}</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}><span style={{ color: 'var(--slate-500)' }}>Total Records</span><span style={{ fontWeight: '500', color: 'var(--slate-800)' }}>{summary?.total_records || 0}</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}><span style={{ color: 'var(--slate-500)' }}>Avg BMI</span><span style={{ fontWeight: '500', color: 'var(--slate-800)' }}>{summary?.avg_bmi || '-'}</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}><span style={{ color: 'var(--slate-500)' }}>Avg Detak</span><span style={{ fontWeight: '500', color: 'var(--slate-800)' }}>{summary?.avg_detak || '-'} bpm</span></div>
              </div>
            </div>

            <div style={{ textAlign: 'left', borderTop: '1px solid var(--slate-100)', paddingTop: '16px', marginBottom: '24px' }}>
              <h4 style={{ fontSize: '12px', fontWeight: '700', color: 'var(--slate-400)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px' }}>Riwayat Berat Badan</h4>
              {weightHistory.map((h, i) => (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }} key={i}>
                  <span style={{ color: 'var(--slate-500)' }}>{new Date(h.created_at).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' })}</span>
                  <span style={{ fontWeight: '600', color: 'var(--slate-800)' }}>{h.berat_badan} kg</span>
                </div>
              ))}
            </div>

            <button className="btn btn-primary btn-full" onClick={() => navigate(`/consultations?patient=${patient.id}`)}>
              Beri Saran Medis
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* BMI Trend */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div>
                <h3 className="card-title">Tren BMI (Body Mass Index)</h3>
                <p style={{ fontSize: '13px', color: 'var(--slate-500)' }}>Pemantauan jangka panjang 6 bulan terakhir</p>
              </div>
              {latest_health && (
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '28px', fontWeight: '800', color: 'var(--slate-900)', display: 'block', lineHeight: '1.2' }}>{latest_health.bmi}</span>
                  <span style={{ fontSize: '12px', fontWeight: '700', color: getBmiColor(latest_health.bmi_status) }}>{latest_health.bmi_status?.toUpperCase()}</span>
                </div>
              )}
            </div>
            <div style={{ height: '250px' }}>
              <Line data={bmiChartData} options={bmiChartOpts} />
            </div>
          </div>

          {/* Heart Rate + Sleep */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px' }}>
            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#ef4444', fontWeight: '600', fontSize: '14px', marginBottom: '12px' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="#ef4444" stroke="none"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                <span>Detak Jantung</span>
              </div>
              <div style={{ marginBottom: '16px' }}>
                <span style={{ fontSize: '32px', fontWeight: '800', color: 'var(--slate-900)' }}>{latest_health?.detak_jantung || '-'}</span>
                <span style={{ fontSize: '14px', color: 'var(--slate-500)', marginLeft: '4px', fontWeight: '500' }}>BPM</span>
              </div>
              <div style={{ height: '120px', marginTop: '12px' }}>
                <Line data={heartChartData} options={miniChartOpts} />
              </div>
              <p style={{ fontSize: '12px', color: 'var(--slate-500)', marginTop: '12px', textAlign: 'center' }}>Rata-rata istirahat: {summary?.avg_detak || '-'} BPM</p>
            </div>

            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#3b82f6', fontWeight: '600', fontSize: '14px', marginBottom: '12px' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2"><path d="M17 18a5 5 0 0 0-10 0"/><line x1="12" y1="9" x2="12" y2="2"/><line x1="4.22" y1="10.22" x2="5.64" y2="11.64"/><line x1="1" y1="18" x2="3" y2="18"/><line x1="21" y1="18" x2="23" y2="18"/><line x1="18.36" y1="11.64" x2="19.78" y2="10.22"/><line x1="23" y1="22" x2="1" y2="22"/></svg>
                <span>Durasi Tidur</span>
              </div>
              <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                <div>
                  <span style={{ fontSize: '32px', fontWeight: '800', color: 'var(--slate-900)' }}>{latest_health?.jam_tidur || '-'}</span>
                  <span style={{ fontSize: '14px', color: 'var(--slate-500)', marginLeft: '4px', fontWeight: '500' }}>Jam</span>
                </div>
                {latest_health?.jam_tidur >= 7 && latest_health?.jam_tidur <= 9 && (
                  <span style={{ padding: '4px 8px', background: 'var(--success-bg)', color: 'var(--success)', borderRadius: '20px', fontSize: '10px', fontWeight: '700' }}>TARGET TERCAPAI</span>
                )}
              </div>
              <div style={{ height: '120px', marginTop: '12px' }}>
                <Bar data={sleepChartData} options={miniChartOpts} />
              </div>
            </div>
          </div>

          {/* Health Records Table */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 className="card-title">Riwayat Data Kesehatan</h3>
              <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--primary-600)', cursor: 'pointer' }} onClick={() => navigate(`/consultations?patient=${patient.id}`)}>LIHAT SEMUA</span>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Tanggal</th>
                    <th>Tinggi</th>
                    <th>Berat</th>
                    <th>BMI</th>
                    <th>Detak</th>
                    <th>Tidur</th>
                    <th>AI Advice</th>
                  </tr>
                </thead>
                <tbody>
                  {health_history?.slice(0, 5).map((h) => (
                    <tr key={h.id}>
                      <td>{new Date(h.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                      <td>{h.tinggi_badan} cm</td>
                      <td>{h.berat_badan} kg</td>
                      <td><span className={`badge ${h.bmi_status === 'Normal' ? 'badge-success' : 'badge-warning'}`}>{h.bmi} ({h.bmi_status})</span></td>
                      <td>{h.detak_jantung} bpm</td>
                      <td>{h.jam_tidur} jam</td>
                      <td style={{ color: 'var(--slate-500)', fontSize: '13px' }}>{h.ai_advice ? h.ai_advice.substring(0, 40) + '...' : '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Doctor Advices */}
          {doctor_advices?.length > 0 && (
            <div className="card">
              <h3 className="card-title" style={{ marginBottom: '16px' }}>Saran Dokter Sebelumnya</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {doctor_advices.map((da) => (
                  <div className="advice-item" key={da.id}>
                    <div className="advice-date">{new Date(da.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
                    <div className="advice-doctor">Dr. {da.doctor_name} ({da.specialization})</div>
                    <p className="advice-text">{da.advice}</p>
                    {da.recommended_activities && (
                      <div className="advice-activities">
                        {da.recommended_activities.split(',').map((a, i) => (
                          <span className="activity-tag" key={i}>{a.trim()}</span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
