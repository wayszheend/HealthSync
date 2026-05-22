import { useState, useEffect } from 'react';
import { healthAPI } from '../services/api';
import { useToast } from '../components/Notification';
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
import { Line, Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler);

export default function HistoryPage() {
  const { addToast } = useToast();
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [editModal, setEditModal] = useState(null);
  const [deleteModal, setDeleteModal] = useState(null);
  const [editLoading, setEditLoading] = useState(false);
  const [adviceModal, setAdviceModal] = useState(null);
  const [doctorAdvices, setDoctorAdvices] = useState([]);
  const [doctorAdviceModal, setDoctorAdviceModal] = useState(null);

  const limit = 10;

  useEffect(() => {
    loadData();
  }, [page]);

  useEffect(() => {
    loadDoctorAdvice();
  }, []);

  const loadDoctorAdvice = async () => {
    try {
      const res = await healthAPI.getDoctorAdvice();
      setDoctorAdvices(res.data || []);
    } catch (err) {
      console.error('Failed to load doctor advice:', err);
    }
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await healthAPI.readAll(page, limit);
      setData(res.data || []);
      setTotal(res.total || 0);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await healthAPI.delete(id);
      addToast('Data berhasil dihapus.', 'success');
      setDeleteModal(null);
      loadData();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    setEditLoading(true);
    try {
      await healthAPI.update(editModal);
      addToast('Data berhasil diupdate!', 'success');
      setEditModal(null);
      loadData();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setEditLoading(false);
    }
  };

  const totalPages = Math.ceil(total / limit);

  const getBmiStatusClass = (status) => {
    if (status === 'Normal') return 'status-normal';
    if (status === 'Kurus' || status === 'Kelebihan Berat') return 'status-warning';
    return 'status-danger';
  };

  // Chart data
  const reversedData = [...data].reverse();
  const chartLabels = reversedData.map((d) => {
    const date = new Date(d.created_at);
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
  });

  const bmiChartData = {
    labels: chartLabels,
    datasets: [{
      label: 'BMI',
      data: reversedData.map(d => d.bmi),
      borderColor: '#10b981',
      backgroundColor: 'rgba(16, 185, 129, 0.1)',
      fill: true,
      tension: 0.4,
      pointRadius: 5,
      pointBackgroundColor: '#10b981',
    }],
  };

  const sleepChartData = {
    labels: chartLabels,
    datasets: [
      {
        label: 'Jam Tidur',
        data: reversedData.map(d => d.jam_tidur),
        backgroundColor: 'rgba(99, 102, 241, 0.7)',
        borderRadius: 4,
      },
    ],
  };

  const heartChartData = {
    labels: chartLabels,
    datasets: [{
      label: 'Detak Jantung (bpm)',
      data: reversedData.map(d => d.detak_jantung),
      borderColor: '#ef4444',
      backgroundColor: 'rgba(239, 68, 68, 0.1)',
      fill: true,
      tension: 0.4,
      pointRadius: 5,
      pointBackgroundColor: '#ef4444',
    }],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top', labels: { font: { family: 'Inter', size: 12 }, usePointStyle: true } },
      tooltip: {
        backgroundColor: '#1e293b',
        titleFont: { family: 'Inter' },
        bodyFont: { family: 'Inter' },
        cornerRadius: 8,
        padding: 12,
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { font: { family: 'Inter', size: 11 } } },
      y: { grid: { color: '#f1f5f9' }, ticks: { font: { family: 'Inter', size: 11 } } },
    },
  };

  if (loading && data.length === 0) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Riwayat Kesehatan</h1>
        <p className="page-subtitle">Pantau perkembangan data kesehatan Anda melalui tabel dan grafik.</p>
      </div>

      {data.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">📭</div>
            <div className="empty-state-title">Belum Ada Data</div>
            <div className="empty-state-text">Silakan input data kesehatan terlebih dahulu.</div>
          </div>
        </div>
      ) : (
        <>
          {/* Charts */}
          <div className="charts-grid">
            <div className="chart-card">
              <div className="chart-card-title">Perkembangan BMI</div>
              <div style={{ height: '260px' }}>
                <Line data={bmiChartData} options={chartOptions} />
              </div>
            </div>
            <div className="chart-card">
              <div className="chart-card-title">Jam Tidur</div>
              <div style={{ height: '260px' }}>
                <Bar data={sleepChartData} options={chartOptions} />
              </div>
            </div>
          </div>

          <div className="charts-grid" style={{ marginBottom: '28px' }}>
            <div className="chart-card" style={{ gridColumn: '1 / -1' }}>
              <div className="chart-card-title">Tren Detak Jantung</div>
              <div style={{ height: '260px' }}>
                <Line data={heartChartData} options={chartOptions} />
              </div>
            </div>
          </div>

          {/* Data Table */}
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--slate-200)' }}>
              <h3 className="card-title">Data Kesehatan ({total} records)</h3>
            </div>
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Tanggal</th>
                    <th>Tinggi</th>
                    <th>Berat</th>
                    <th>BMI</th>
                    <th>Status</th>
                    <th>Tidur</th>
                    <th>Detak</th>
                    <th>AI</th>
                    <th>Dokter</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map((row) => (
                    <tr key={row.id}>
                      <td>
                        {new Date(row.created_at).toLocaleDateString('id-ID', {
                          day: 'numeric', month: 'short', year: 'numeric'
                        })}
                      </td>
                      <td>{row.tinggi_badan} cm</td>
                      <td>{row.berat_badan} kg</td>
                      <td><strong>{row.bmi}</strong></td>
                      <td>
                        <span className={`stat-card-status ${getBmiStatusClass(row.bmi_status)}`}>
                          {row.bmi_status}
                        </span>
                      </td>
                      <td>{row.jam_tidur} jam</td>
                      <td>{row.detak_jantung} bpm</td>
                      <td>
                        {row.ai_advice ? (
                          <button
                            className="btn-edit"
                            onClick={() => setAdviceModal(row)}
                            title="Lihat Saran AI"
                            style={{ background: 'linear-gradient(135deg, #818cf8, #6366f1)', color: '#fff', border: 'none', borderRadius: '6px', padding: '4px 8px', cursor: 'pointer', fontSize: '12px' }}
                          >🤖</button>
                        ) : (
                          <span style={{ color: 'var(--slate-400)', fontSize: '12px' }}>-</span>
                        )}
                      </td>
                      <td>
                        {(() => {
                          const docAdvice = doctorAdvices.find(da => String(da.health_data_id) === String(row.id));
                          return docAdvice ? (
                            <button
                              onClick={() => setDoctorAdviceModal(docAdvice)}
                              title="Lihat Saran Dokter"
                              style={{ background: 'linear-gradient(135deg, var(--primary-400), var(--primary-600))', color: '#fff', border: 'none', borderRadius: '6px', padding: '4px 8px', cursor: 'pointer', fontSize: '12px' }}
                            >👨‍⚕️</button>
                          ) : (
                            <span style={{ color: 'var(--slate-400)', fontSize: '12px' }}>-</span>
                          );
                        })()}
                      </td>
                      <td>
                        <div className="table-actions">
                          <button className="btn-edit" onClick={() => setEditModal({ ...row })}>✏️</button>
                          <button className="btn-delete" onClick={() => setDeleteModal(row)}>🗑️</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={{
                display: 'flex', justifyContent: 'center', gap: '8px',
                padding: '16px', borderTop: '1px solid var(--slate-100)'
              }}>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  ← Prev
                </button>
                <span style={{
                  display: 'flex', alignItems: 'center',
                  fontSize: '13px', color: 'var(--slate-500)', padding: '0 8px'
                }}>
                  Halaman {page} dari {totalPages}
                </span>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                >
                  Next →
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {/* Edit Modal */}
      {editModal && (
        <div className="modal-overlay" onClick={() => setEditModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title"> Edit Data</h3>
              <button className="modal-close" onClick={() => setEditModal(null)}>×</button>
            </div>
            <form onSubmit={handleEdit}>
              {[
                { key: 'tinggi_badan', label: 'Tinggi Badan (cm)', step: '0.1' },
                { key: 'berat_badan', label: 'Berat Badan (kg)', step: '0.1' },
                { key: 'jam_tidur', label: 'Jam Tidur (jam)', step: '0.1' },
                { key: 'detak_jantung', label: 'Detak Jantung (bpm)', step: '1' },
              ].map(({ key, label, step }) => (
                <div className="form-group" key={key}>
                  <label>{label}</label>
                  <input
                    type="number"
                    className="form-input"
                    step={step}
                    value={editModal[key]}
                    onChange={(e) => setEditModal(prev => ({ ...prev, [key]: e.target.value }))}
                    required
                  />
                </div>
              ))}
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setEditModal(null)}>Batal</button>
                <button type="submit" className="btn btn-primary" disabled={editLoading}>
                  {editLoading ? 'Menyimpan...' : ' Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModal && (
        <div className="modal-overlay" onClick={() => setDeleteModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title"> Konfirmasi Hapus</h3>
              <button className="modal-close" onClick={() => setDeleteModal(null)}>×</button>
            </div>
            <p style={{ color: 'var(--slate-600)', marginBottom: '8px' }}>
              Apakah Anda yakin ingin menghapus data ini?
            </p>
            <div className="alert alert-warning">
              📅 {new Date(deleteModal.created_at).toLocaleDateString('id-ID')} — BMI: {deleteModal.bmi} ({deleteModal.bmi_status})
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setDeleteModal(null)}>Batal</button>
              <button className="btn btn-danger" onClick={() => handleDelete(deleteModal.id)}> Hapus</button>
            </div>
          </div>
        </div>
      )}

      {/* AI Advice Modal */}
      {adviceModal && (
        <div className="modal-overlay" onClick={() => setAdviceModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '520px' }}>
            <div className="modal-header">
              <h3 className="modal-title"> Saran AI HealthSync</h3>
              <button className="modal-close" onClick={() => setAdviceModal(null)}>×</button>
            </div>
            <div style={{ marginBottom: '12px', fontSize: '13px', color: 'var(--slate-500)' }}>
              📅 {new Date(adviceModal.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
              {' — '}BMI: {adviceModal.bmi} ({adviceModal.bmi_status})
            </div>
            <div style={{
              background: 'linear-gradient(135deg, #f0fdf4, #ecfdf5)',
              border: '1px solid #bbf7d0',
              borderRadius: '12px',
              padding: '20px',
              lineHeight: 1.7,
              fontSize: '14px',
              color: '#166534',
            }}>
              <div style={{ fontSize: '20px', marginBottom: '12px' }}>💡</div>
              {adviceModal.ai_advice}
            </div>
            <div className="modal-actions" style={{ marginTop: '16px' }}>
              <button className="btn btn-primary" onClick={() => setAdviceModal(null)}>Tutup</button>
            </div>
          </div>
        </div>
      )}

      {/* Doctor Advice Modal */}
      {doctorAdviceModal && (
        <div className="modal-overlay" onClick={() => setDoctorAdviceModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '520px' }}>
            <div className="modal-header">
              <h3 className="modal-title">Saran Dokter</h3>
              <button className="modal-close" onClick={() => setDoctorAdviceModal(null)}>×</button>
            </div>
            <div style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary-400), var(--primary-600))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '700', fontSize: '16px' }}>
                  {doctorAdviceModal.doctor_name?.charAt(0) || 'D'}
                </div>
                <div>
                  <div style={{ fontWeight: '600', color: 'var(--slate-800)', fontSize: '15px' }}>{doctorAdviceModal.doctor_name}</div>
                  <div style={{ fontSize: '12px', color: 'var(--slate-500)' }}>{doctorAdviceModal.specialization || 'Dokter Umum'}</div>
                </div>
              </div>
              <div style={{ fontSize: '13px', color: 'var(--slate-500)' }}>
                📅 {new Date(doctorAdviceModal.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
              </div>
            </div>
            <div style={{
              background: 'linear-gradient(135deg, #ecfdf5, #d1fae5)',
              border: '1px solid #a7f3d0',
              borderRadius: '12px',
              padding: '20px',
              lineHeight: 1.7,
              fontSize: '14px',
              color: '#065f46',
              marginBottom: '16px',
            }}>
              <div style={{ fontSize: '20px', marginBottom: '12px' }}>👨‍⚕️</div>
              {doctorAdviceModal.advice}
            </div>
            {doctorAdviceModal.recommended_activities && (
              <div style={{ marginBottom: '16px' }}>
                <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--slate-700)', marginBottom: '8px' }}>Aktivitas yang Direkomendasikan:</div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {doctorAdviceModal.recommended_activities.split(',').map((act, i) => (
                    <span key={i} style={{ padding: '4px 12px', background: 'var(--primary-50)', color: 'var(--primary-700)', borderRadius: '20px', fontSize: '12px', fontWeight: '600' }}>{act.trim()}</span>
                  ))}
                </div>
              </div>
            )}
            <div className="modal-actions">
              <button className="btn btn-primary" onClick={() => setDoctorAdviceModal(null)}>Tutup</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
