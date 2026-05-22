import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { healthAPI } from '../services/api';
import { useToast } from '../components/Notification';

export default function InputPage() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiAdvice, setAiAdvice] = useState(null);
  const [formData, setFormData] = useState({
    tinggi_badan: '',
    berat_badan: '',
    jam_tidur: '',
    detak_jantung: '',
  });
  const [errors, setErrors] = useState({});

  const validationRules = {
    tinggi_badan: { min: 50, max: 250, label: 'Tinggi Badan', unit: 'cm' },
    berat_badan: { min: 10, max: 300, label: 'Berat Badan', unit: 'kg' },
    jam_tidur: { min: 0, max: 24, label: 'Jam Tidur', unit: 'jam' },
    detak_jantung: { min: 30, max: 220, label: 'Detak Jantung', unit: 'bpm' },
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error on change
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    for (const [field, rules] of Object.entries(validationRules)) {
      const val = parseFloat(formData[field]);
      if (!formData[field] || isNaN(val)) {
        newErrors[field] = `${rules.label} harus diisi`;
      } else if (val < rules.min || val > rules.max) {
        newErrors[field] = `${rules.label} harus antara ${rules.min} - ${rules.max} ${rules.unit}`;
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const result = await healthAPI.create({
        tinggi_badan: parseFloat(formData.tinggi_badan),
        berat_badan: parseFloat(formData.berat_badan),
        jam_tidur: parseFloat(formData.jam_tidur),
        detak_jantung: parseInt(formData.detak_jantung),
      });

      addToast('Data kesehatan berhasil disimpan!', 'success');

      // Show warnings
      if (result.warnings && result.warnings.length > 0) {
        result.warnings.forEach(w => addToast(w, 'warning'));
      }

      // Show BMI result
      if (result.data) {
        addToast(`BMI Anda: ${result.data.bmi} (${result.data.bmi_status})`, 'info');
      }

      // Now request AI advice
      if (result.data && result.data.id) {
        setAiLoading(true);
        setLoading(false);
        try {
          const aiResult = await healthAPI.generateAdvice(result.data.id);
          if (aiResult.advice) {
            setAiAdvice(aiResult.advice);
          }
        } catch (aiErr) {
          console.error('AI Advice error:', aiErr);
          setAiAdvice('Maaf, AI tidak dapat memberikan saran saat ini. Silakan coba lagi nanti.');
        } finally {
          setAiLoading(false);
        }
      }

      // Reset form
      setFormData({
        tinggi_badan: '',
        berat_badan: '',
        jam_tidur: '',
        detak_jantung: '',
      });

    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Calculate BMI preview
  const previewBmi = () => {
    const t = parseFloat(formData.tinggi_badan);
    const b = parseFloat(formData.berat_badan);
    if (t > 0 && b > 0) {
      const tm = t / 100;
      const bmi = (b / (tm * tm)).toFixed(1);
      let status = 'Normal';
      if (bmi < 18.5) status = 'Kurus';
      else if (bmi >= 25 && bmi < 30) status = 'Kelebihan Berat';
      else if (bmi >= 30) status = 'Obesitas';
      return { bmi, status };
    }
    return null;
  };

  const bmiPreview = previewBmi();

  const inputFields = [
    { key: 'tinggi_badan', icon: '', placeholder: 'Contoh: 170' },
    { key: 'berat_badan', icon: '', placeholder: 'Contoh: 65' },
    { key: 'jam_tidur', icon: '', placeholder: 'Contoh: 7.5' },
    { key: 'detak_jantung', icon: '', placeholder: 'Contoh: 72' },
  ];

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Input Data Kesehatan</h1>
        <p className="page-subtitle">Catat data kesehatan Anda secara rutin untuk monitoring yang lebih baik.</p>
      </div>

      {/* AI Advice Modal */}
      {(aiLoading || aiAdvice) && (
        <div className="modal-overlay" onClick={() => { if (!aiLoading) { setAiAdvice(null); navigate('/dashboard'); } }}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '520px' }}>
            <div className="modal-header">
              <h3 className="modal-title">🤖 Saran AI HealthSync</h3>
              {!aiLoading && (
                <button className="modal-close" onClick={() => { setAiAdvice(null); navigate('/dashboard'); }}>×</button>
              )}
            </div>
            {aiLoading ? (
              <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                <div className="spinner" style={{ width: 48, height: 48, borderWidth: 4, margin: '0 auto 20px' }}></div>
                <div style={{ fontSize: '16px', fontWeight: 600, color: 'var(--primary-700)', marginBottom: '8px' }}>
                  AI sedang menganalisis data Anda...
                </div>
                <div style={{ fontSize: '13px', color: 'var(--slate-500)' }}>
                  Mohon tunggu sebentar, AI sedang menyiapkan saran personal.
                </div>
              </div>
            ) : (
              <div>
                <div style={{
                  background: 'linear-gradient(135deg, #f0fdf4, #ecfdf5)',
                  border: '1px solid #bbf7d0',
                  borderRadius: '12px',
                  padding: '20px',
                  marginBottom: '20px',
                  lineHeight: 1.7,
                  fontSize: '14px',
                  color: '#166534',
                }}>
                  <div style={{ fontSize: '20px', marginBottom: '12px' }}>💡</div>
                  {aiAdvice}
                </div>
                <div className="modal-actions">
                  <button className="btn btn-secondary" onClick={() => { setAiAdvice(null); navigate('/history'); }}>
                    📋 Lihat Riwayat
                  </button>
                  <button className="btn btn-primary" onClick={() => { setAiAdvice(null); navigate('/dashboard'); }}>
                    ✅ Kembali ke Dashboard
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="input-grid">
        {/* Form */}
        <div className="card" style={{ borderTop: '4px solid var(--primary-600)', padding: '32px' }}>
          <div style={{ marginBottom: '24px' }}>
            <h2 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--slate-800)', marginBottom: '8px', marginTop: 0 }}>Perbarui Metrik Anda</h2>
            <p style={{ color: 'var(--slate-500)', fontSize: '14px', lineHeight: '1.5', margin: 0 }}>
              Masukkan data terbaru Anda untuk mendapatkan analisis kesehatan yang dipersonalisasi oleh AI.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--slate-600)', marginBottom: '8px' }}>Tinggi Badan (cm)</label>
                <input type="number" value={formData.tinggi_badan} onChange={(e) => handleChange('tinggi_badan', e.target.value)}
                  style={{ width: '100%', padding: '12px 16px', backgroundColor: '#f3f4f6', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', outline: 'none' }}
                  placeholder="Contoh: 170" min="50" max="300" step="0.1" />
                {errors.tinggi_badan && <div style={{ color: 'var(--danger)', fontSize: '12px', marginTop: '4px', fontWeight: 500 }}>❌ {errors.tinggi_badan}</div>}
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--slate-600)', marginBottom: '8px' }}>Berat Badan (kg)</label>
                <input type="number" value={formData.berat_badan} onChange={(e) => handleChange('berat_badan', e.target.value)}
                  style={{ width: '100%', padding: '12px 16px', backgroundColor: '#f3f4f6', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', outline: 'none' }}
                  placeholder="Contoh: 65" min="20" max="300" step="0.1" />
                {errors.berat_badan && <div style={{ color: 'var(--danger)', fontSize: '12px', marginTop: '4px', fontWeight: 500 }}>❌ {errors.berat_badan}</div>}
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--slate-600)', marginBottom: '8px' }}>Waktu Tidur (jam)</label>
                <input type="number" value={formData.jam_tidur} onChange={(e) => handleChange('jam_tidur', e.target.value)}
                  style={{ width: '100%', padding: '12px 16px', backgroundColor: '#f3f4f6', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', outline: 'none' }}
                  placeholder="Contoh: 7.5" min="0" max="24" step="0.1" />
                {errors.jam_tidur && <div style={{ color: 'var(--danger)', fontSize: '12px', marginTop: '4px', fontWeight: 500 }}>❌ {errors.jam_tidur}</div>}
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--slate-600)', marginBottom: '8px' }}>Detak Jantung (bpm)</label>
                <input type="number" value={formData.detak_jantung} onChange={(e) => handleChange('detak_jantung', e.target.value)}
                  style={{ width: '100%', padding: '12px 16px', backgroundColor: '#f3f4f6', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', outline: 'none' }}
                  placeholder="Contoh: 72" min="30" max="250" step="1" />
                {errors.detak_jantung && <div style={{ color: 'var(--danger)', fontSize: '12px', marginTop: '4px', fontWeight: 500 }}>❌ {errors.detak_jantung}</div>}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '16px', marginTop: '32px' }}>
              <button type="submit" disabled={loading || aiLoading}
                style={{ flex: 2, backgroundColor: 'var(--primary-700)', color: 'white', border: 'none', padding: '14px 24px', borderRadius: '8px', fontWeight: 600, fontSize: '14px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                {loading ? <div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }}></div> : ' Simpan & Dapatkan Saran AI'}
              </button>
              <button type="button" onClick={() => setFormData({ tinggi_badan: '', berat_badan: '', jam_tidur: '', detak_jantung: '' })}
                style={{ flex: 1, backgroundColor: 'white', color: 'var(--slate-700)', border: '1px solid var(--slate-300)', padding: '14px 24px', borderRadius: '8px', fontWeight: 600, fontSize: '14px', cursor: 'pointer' }}>
                Reset
              </button>
            </div>
          </form>
        </div>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

          {/* Reference Card */}
          <div className="card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--slate-100)', paddingBottom: '16px', marginBottom: '24px' }}>
              <span style={{ fontSize: '20px', color: '#4f46e5' }}>📖</span>
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--slate-800)', margin: 0 }}>Referensi</h3>
            </div>

            {/* BMI Section */}
            <div style={{ marginBottom: '32px' }}>
              <h4 style={{ fontSize: '11px', fontWeight: 700, color: '#4f46e5', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px', margin: 0 }}>KLASIFIKASI BMI (WHO)</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', backgroundColor: '#f5f3ff', borderRadius: '6px', fontSize: '13px', fontWeight: 600, color: 'var(--slate-700)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#8b5cf6' }}></div>Berat Kurang</div>
                  <span style={{ color: '#4f46e5' }}>&lt; 18.5</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', backgroundColor: '#ecfdf5', borderRadius: '6px', fontSize: '13px', fontWeight: 600, color: 'var(--slate-700)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10b981' }}></div>Normal</div>
                  <span style={{ color: '#059669' }}>18.5 - 24.9</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', backgroundColor: '#fffbeb', borderRadius: '6px', fontSize: '13px', fontWeight: 600, color: 'var(--slate-700)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#f59e0b' }}></div>Kelebihan Berat</div>
                  <span style={{ color: '#d97706' }}>25.0 - 29.9</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', backgroundColor: '#fef2f2', borderRadius: '6px', fontSize: '13px', fontWeight: 600, color: 'var(--slate-700)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#ef4444' }}></div>Obesitas</div>
                  <span style={{ color: '#b91c1c' }}>&gt; 30.0</span>
                </div>
              </div>
            </div>

            {/* Sleep Section */}
            <div style={{ marginBottom: '32px' }}>
              <h4 style={{ fontSize: '11px', fontWeight: 700, color: '#4f46e5', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px', margin: 0 }}>DURASI TIDUR (DEWASA)</h4>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px', backgroundColor: '#eef2ff', borderRadius: '8px', marginTop: '12px' }}>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 700, color: '#4f46e5' }}>7 - 9 Jam / Malam</div>
                  <div style={{ fontSize: '11px', color: '#6366f1', marginTop: '2px' }}>Standar kesehatan optimal</div>
                </div>
              </div>
            </div>

            {/* Heart Rate Section */}
            <div>
              <h4 style={{ fontSize: '11px', fontWeight: 700, color: '#4f46e5', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px', margin: 0 }}>KATEGORI DETAK JANTUNG</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', backgroundColor: '#f8fafc', border: '1px solid #f1f5f9', borderRadius: '6px', fontSize: '13px', fontWeight: 600, color: 'var(--slate-700)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#6366f1' }}></div>Bradikardia</div>
                  <span style={{ color: '#4f46e5' }}>&lt; 60 bpm</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', backgroundColor: '#f0fdf4', border: '1px solid #10b981', borderRadius: '6px', fontSize: '13px', fontWeight: 700, color: 'var(--slate-800)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10b981' }}></div>Normal</div>
                  <span style={{ color: '#059669' }}>60 - 100 bpm</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', backgroundColor: '#f8fafc', border: '1px solid #f1f5f9', borderRadius: '6px', fontSize: '13px', fontWeight: 600, color: 'var(--slate-700)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#ef4444' }}></div>Takikardia</div>
                  <span style={{ color: '#dc2626' }}>&gt; 100 bpm</span>
                </div>
              </div>
            </div>
          </div>

          {/* AI Banner Card */}
          <div style={{ backgroundColor: '#10b981', borderRadius: '12px', padding: '24px', color: 'white', position: 'relative', overflow: 'hidden', boxShadow: '0 10px 15px -3px rgba(16, 185, 129, 0.3)' }}>
            <div style={{ position: 'relative', zIndex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <span style={{ fontSize: '24px' }}></span>
                <h3 style={{ fontSize: '18px', fontWeight: 700, margin: 0, color: 'white' }}>Tentang AI Advisor</h3>
              </div>
              <p style={{ fontSize: '13px', lineHeight: 1.6, opacity: 0.95, margin: 0 }}>
                Fitur AI Advisor kami menggunakan algoritma pembelajaran mesin tingkat lanjut untuk menganalisis data harian Anda secara real-time. Kami membandingkan metrik Anda dengan standar medis global untuk memberikan saran nutrisi, pola tidur, dan aktivitas fisik yang dipersonalisasi.
              </p>
            </div>
            <div style={{ position: 'absolute', right: '-20px', bottom: '-30px', fontSize: '120px', opacity: 0.1, pointerEvents: 'none' }}>🧠</div>
          </div>

        </div>
      </div>
    </>
  );
}
