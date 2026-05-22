import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { patientsAPI, adviceAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ConsultationsPage() {
  const [searchParams] = useSearchParams();
  const patientId = searchParams.get('patient');
  const navigate = useNavigate();
  const { doctor } = useAuth();

  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patientData, setPatientData] = useState(null);
  const [advice, setAdvice] = useState('');
  const [activities, setActivities] = useState({ pola_makan: false, olahraga: false, tidur: false });
  const [adviceHistory, setAdviceHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadPatientList();
  }, []);

  useEffect(() => {
    if (patientId) {
      setSelectedPatient(patientId);
      loadPatientData(patientId);
    }
  }, [patientId]);

  const loadPatientList = async () => {
    try {
      const res = await patientsAPI.getAll(1, 100);
      setPatients(res.data || []);
    } catch (err) { console.error(err); }
  };

  const loadPatientData = async (pid) => {
    setLoading(true);
    try {
      const res = await patientsAPI.getDetail(pid);
      setPatientData(res.data);
      // Load advice history
      const advRes = await adviceAPI.getByPatientId(pid);
      setAdviceHistory(advRes.data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handlePatientChange = (e) => {
    const pid = e.target.value;
    setSelectedPatient(pid);
    if (pid) loadPatientData(pid);
    else { setPatientData(null); setAdviceHistory([]); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!patientData?.latest_health?.id || !advice.trim()) return;

    setSending(true);
    setSuccess('');
    try {
      const actList = Object.entries(activities).filter(([, v]) => v).map(([k]) => {
        if (k === 'pola_makan') return 'Pola Makan';
        if (k === 'olahraga') return 'Olahraga';
        return 'Tidur';
      }).join(', ');

      await adviceAPI.create(patientData.latest_health.id, advice, actList);
      setSuccess('Saran medis berhasil dikirim!');
      setAdvice('');
      setActivities({ pola_makan: false, olahraga: false, tidur: false });
      // Reload advice history
      const advRes = await adviceAPI.getByPatientId(selectedPatient);
      setAdviceHistory(advRes.data || []);
    } catch (err) {
      alert('Gagal mengirim saran: ' + err.message);
    } finally {
      setSending(false);
    }
  };

  const getStatusBadge = (bpm) => {
    if (!bpm) return { label: 'N/A', class: 'badge-default' };
    if (bpm > 100) return { label: 'TAKIKARDIA', class: 'badge-danger' };
    if (bpm < 60) return { label: 'BRADIKARDIA', class: 'badge-warning' };
    return { label: 'STABIL', class: 'badge-success' };
  };

  const latest = patientData?.latest_health;
  const status = getStatusBadge(latest?.detak_jantung);

  return (
    <>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="page-title">Medical Advice Interface</h1>
          <p className="page-subtitle">
            <span style={{ color: 'var(--primary-600)', cursor: 'pointer', fontWeight: '500' }} onClick={() => navigate('/consultations')}>Consultations</span>
            {' / '}
            <span style={{ color: 'var(--slate-500)' }}>Advice Entry</span>
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn btn-outline" onClick={() => { setAdvice(''); setActivities({ pola_makan: false, olahraga: false, tidur: false }); }}>Discard Draft</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={sending || !advice.trim() || !selectedPatient}>
            {sending ? 'Mengirim...' : 'Kirim Saran'}
          </button>
        </div>
      </div>

      {/* Patient selector if not from URL */}
      {!patientId && (
        <div className="card" style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: 'var(--slate-800)' }}>Pilih Pasien</label>
          <select style={{ width: '100%', padding: '12px 16px', border: '1px solid var(--slate-200)', borderRadius: 'var(--border-radius-sm)', outline: 'none' }} value={selectedPatient || ''} onChange={handlePatientChange}>
            <option value="">-- Pilih Pasien --</option>
            {patients.map(p => (
              <option key={p.id} value={p.id}>{p.name} ({p.email})</option>
            ))}
          </select>
        </div>
      )}

      {loading ? (
        <div className="loading-container"><div className="spinner"></div></div>
      ) : selectedPatient && patientData ? (
        <div className="consult-layout">
          {/* Main - Advice Form */}
          <div className="consult-main">
            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '16px', fontWeight: '600', color: 'var(--slate-800)', marginBottom: '20px' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--primary-500)" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                Input Saran Medis
              </div>

              {success && <div style={{ backgroundColor: 'var(--success-bg)', color: 'var(--success)', padding: '12px', borderRadius: 'var(--border-radius-sm)', marginBottom: '20px', fontSize: '14px' }}>{success}</div>}

              <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: 'var(--slate-800)' }}>Saran Medis</label>
                  <textarea
                    className="form-textarea"
                    rows="6"
                    placeholder="Tuliskan rekomendasi medis secara detail untuk pasien di sini..."
                    value={advice}
                    onChange={(e) => setAdvice(e.target.value)}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: 'var(--slate-800)' }}>Recommended Activities</label>
                  <div className="activities-grid">
                    <label className={`activity-card ${activities.pola_makan ? 'selected' : ''}`}>
                      <input type="checkbox" checked={activities.pola_makan} onChange={(e) => setActivities(a => ({ ...a, pola_makan: e.target.checked }))} />
                      <div className="activity-content">
                        <span className="activity-title">Pola Makan</span>
                        <span className="activity-desc">Diet khusus & Nutrisi</span>
                      </div>
                    </label>
                    <label className={`activity-card ${activities.olahraga ? 'selected' : ''}`}>
                      <input type="checkbox" checked={activities.olahraga} onChange={(e) => setActivities(a => ({ ...a, olahraga: e.target.checked }))} />
                      <div className="activity-content">
                        <span className="activity-title">Olahraga</span>
                        <span className="activity-desc">Aktivitas fisik rutin</span>
                      </div>
                    </label>
                    <label className={`activity-card ${activities.tidur ? 'selected' : ''}`}>
                      <input type="checkbox" checked={activities.tidur} onChange={(e) => setActivities(a => ({ ...a, tidur: e.target.checked }))} />
                      <div className="activity-content">
                        <span className="activity-title">Tidur</span>
                        <span className="activity-desc">Kualitas & Durasi istirahat</span>
                      </div>
                    </label>
                  </div>
                </div>
              </form>
            </div>

            {/* AI Advice */}
            {latest?.ai_advice && (
              <div className="card ai-advice-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '16px', fontWeight: '600', color: 'var(--slate-800)', marginBottom: '12px' }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                  Saran AI (Otomatis)
                </div>
                <p style={{ fontSize: '14px', lineHeight: '1.6', color: 'var(--slate-700)' }}>{latest.ai_advice}</p>
              </div>
            )}

            {/* Advice History */}
            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '16px', fontWeight: '600', color: 'var(--slate-800)', marginBottom: '20px' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--primary-500)" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                Riwayat Saran Terakhir
              </div>
              {adviceHistory.length === 0 ? (
                <p style={{ color: 'var(--slate-500)' }}>Belum ada saran dokter untuk pasien ini.</p>
              ) : (
                <div className="history-cards">
                  {adviceHistory.slice(0, 4).map((h) => (
                    <div className="history-card" key={h.id}>
                      <div className="history-date">{new Date(h.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                      <p className="history-text">"{h.advice.substring(0, 120)}..."</p>
                      <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--slate-500)' }}>— Dr. {h.doctor_name}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Sidebar - Patient Info */}
          <div className="consult-sidebar">
            <div className="card">
              <div style={{ textAlign: 'center', paddingBottom: '24px', borderBottom: '1px solid var(--slate-100)', marginBottom: '24px' }}>
                <div style={{ backgroundColor: `hsl(${(patientData.patient.id * 67) % 360}, 55%, 50%)`, width: '56px', height: '56px', fontSize: '18px', borderRadius: '50%', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '600', margin: '0 auto 12px' }}>
                  {patientData.patient.name?.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase()}
                </div>
                <h4 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '4px' }}>{patientData.patient.name}</h4>
                <p style={{ fontSize: '12px', color: 'var(--slate-500)', marginBottom: '12px' }}>Patient ID: MC-{String(patientData.patient.id).padStart(4, '0')}</p>
                <span className={`badge ${status.class}`}>{status.label}</span>
              </div>

              <div className="vitals-grid">
                <div className="vital-item">
                  <div className="vital-icon" style={{ color: '#ef4444' }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                    HR
                  </div>
                  <span className="vital-value">{latest?.detak_jantung || '-'} <small style={{ fontSize: '12px', fontWeight: '500', color: 'var(--slate-500)' }}>bpm</small></span>
                </div>
                <div className="vital-item">
                  <div className="vital-icon" style={{ color: '#f59e0b' }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/></svg>
                    BMI
                  </div>
                  <span className="vital-value">{latest?.bmi || '-'}</span>
                </div>
                <div className="vital-item">
                  <div className="vital-icon" style={{ color: '#3b82f6' }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="3" y1="9" x2="21" y2="9"/></svg>
                    WEIGHT
                  </div>
                  <span className="vital-value">{latest?.berat_badan || '-'} <small style={{ fontSize: '12px', fontWeight: '500', color: 'var(--slate-500)' }}>kg</small></span>
                </div>
                <div className="vital-item">
                  <div className="vital-icon" style={{ color: '#10b981' }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 18a5 5 0 0 0-10 0"/><line x1="12" y1="9" x2="12" y2="2"/></svg>
                    SLEEP
                  </div>
                  <span className="vital-value">{latest?.jam_tidur || '-'} <small style={{ fontSize: '12px', fontWeight: '500', color: 'var(--slate-500)' }}>jam</small></span>
                </div>
              </div>

              {/* Diagnostic Insight */}
              <div style={{ marginTop: '24px', backgroundColor: 'var(--danger-bg)', padding: '16px', borderRadius: 'var(--border-radius-sm)', borderLeft: '4px solid var(--danger)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--danger)', fontSize: '12px', fontWeight: '700', letterSpacing: '0.05em', marginBottom: '8px' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--danger)" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                  <span>DIAGNOSTIC INSIGHT</span>
                </div>
                <p style={{ fontSize: '13px', lineHeight: '1.5', color: 'var(--slate-700)' }}>
                  {latest?.detak_jantung > 100
                    ? 'Pasien menunjukkan tanda takikardia. Korelasikan dengan tingkat stres dan kualitas tidur.'
                    : latest?.bmi >= 25
                    ? 'BMI pasien di atas normal. Pertimbangkan saran diet dan olahraga.'
                    : latest?.jam_tidur < 6
                    ? 'Durasi tidur pasien kurang dari rekomendasi. Perhatikan kualitas istirahat.'
                    : 'Parameter vital pasien dalam batas normal. Lanjutkan monitoring rutin.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="card">
          <div style={{ textAlign: 'center', padding: '64px 24px', color: 'var(--slate-500)' }}>
            <svg style={{ margin: '0 auto 16px' }} width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--slate-300)" strokeWidth="1.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            <h3 style={{ fontSize: '18px', fontWeight: '600', color: 'var(--slate-800)', marginBottom: '8px' }}>Pilih Pasien</h3>
            <p>Pilih pasien dari dropdown di atas untuk mulai memberikan saran medis.</p>
          </div>
        </div>
      )}
    </>
  );
}
