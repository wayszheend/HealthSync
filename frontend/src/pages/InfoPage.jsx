import { useState, useEffect } from 'react';
import { healthAPI } from '../services/api';
import healthArticles from '../data/articles';

const categories = [
  { key: 'bmi', title: 'BMI' },
  { key: 'jam_tidur', title: 'Jam Tidur' },
  { key: 'detak_jantung', title: 'Detak Jantung' },
  { key: 'tips_sehat', title: 'Tips Hidup Sehat' },
];

export default function InfoPage() {
  const [activeCategory, setActiveCategory] = useState('bmi');
  const [latestHealth, setLatestHealth] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const healthRes = await healthAPI.readLatest().catch(() => ({ data: [] }));
      if (healthRes.data && healthRes.data.length > 0) {
        setLatestHealth(healthRes.data[0]);
      }
    } catch (err) {
      console.error('Error loading info:', err);
    } finally {
      setLoading(false);
    }
  };

  const getPersonalRecommendation = () => {
    if (!latestHealth) return null;

    const recommendations = [];

    // BMI recommendation
    const bmi = parseFloat(latestHealth.bmi);
    if (latestHealth.bmi_status === 'Normal') {
      recommendations.push({
        icon: '🟢',
        text: `BMI Anda ${bmi} (Normal). Pertahankan pola hidup sehat Anda!`,
      });
    } else if (latestHealth.bmi_status === 'Kurus') {
      recommendations.push({
        icon: '🟡',
        text: `BMI Anda ${bmi} (Kurus). Tingkatkan asupan nutrisi dan kalori harian Anda.`,
      });
    } else if (latestHealth.bmi_status === 'Kelebihan Berat') {
      recommendations.push({
        icon: '🟠',
        text: `BMI Anda ${bmi} (Kelebihan Berat). Kurangi kalori dan tingkatkan aktivitas fisik.`,
      });
    } else {
      recommendations.push({
        icon: '🔴',
        text: `BMI Anda ${bmi} (Obesitas). Konsultasikan dengan dokter untuk program penurunan berat badan.`,
      });
    }

    // Sleep duration
    const sleep = parseFloat(latestHealth.jam_tidur);
    if (sleep >= 7 && sleep <= 9) {
      recommendations.push({
        icon: '🟢',
        text: `Jam tidur ${sleep} jam (Normal). Pola tidur Anda sudah baik! Pertahankan!`,
      });
    } else if (sleep < 7) {
      recommendations.push({
        icon: '🟡',
        text: `Jam tidur ${sleep} jam (Kurang). Usahakan tidur 7-9 jam per malam untuk pemulihan tubuh optimal.`,
      });
    } else {
      recommendations.push({
        icon: '🟠',
        text: `Jam tidur ${sleep} jam (Berlebih). Tidur berlebihan bisa menandakan masalah kesehatan. Konsultasikan ke dokter jika terus-menerus.`,
      });
    }

    // Heart rate
    const hr = parseInt(latestHealth.detak_jantung);
    if (hr >= 60 && hr <= 100) {
      recommendations.push({
        icon: '🟢',
        text: `Detak jantung ${hr} bpm (Normal). Jantung Anda dalam kondisi baik.`,
      });
    } else if (hr < 60) {
      recommendations.push({
        icon: '🟡',
        text: `Detak jantung ${hr} bpm (Bradikardia). Perhatikan jika disertai pusing atau lemas.`,
      });
    } else {
      recommendations.push({
        icon: '🔴',
        text: `Detak jantung ${hr} bpm (Takikardia). Istirahat yang cukup dan hindari kafein berlebih.`,
      });
    }

    return recommendations;
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
      </div>
    );
  }

  const currentArticles = healthArticles[activeCategory] || [];
  const recommendations = getPersonalRecommendation();

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Informasi Kesehatan</h1>
        <p className="page-subtitle">Pelajari tentang kesehatan Anda melalui artikel edukasi.</p>
      </div>

      {/* Personal Recommendation */}
      {recommendations && (
        <div className="recommendation-box" style={{ marginBottom: '24px' }}>
          <div className="recommendation-title">
            💡 Rekomendasi Personal
          </div>
          <div className="recommendation-text">
            Berdasarkan data kesehatan terakhir Anda:
            <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {recommendations.map((rec, i) => (
                <div key={i} style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                  <span>{rec.icon}</span>
                  <span>{rec.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Category Cards */}
      <div className="info-categories">
        {categories.map((cat) => (
          <div
            key={cat.key}
            className={`info-category-card ${activeCategory === cat.key ? 'active' : ''}`}
            onClick={() => setActiveCategory(cat.key)}
            id={`category-${cat.key}`}
          >
            <div className="info-category-title">{cat.title}</div>
          </div>
        ))}
      </div>

      {/* Articles */}
      {currentArticles.length > 0 ? (
        currentArticles.map((article) => (
          <div className="article-card" key={article.id}>
            <div className="article-card-title">
              {article.icon} {article.title}
            </div>
            <div className="article-card-content">{article.content}</div>
          </div>
        ))
      ) : (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-title">Tidak Ada Artikel</div>
            <div className="empty-state-text">Artikel untuk kategori ini belum tersedia.</div>
          </div>
        </div>
      )}

      {/* Classification Tables */}
      {activeCategory === 'bmi' && (
        <div className="card" style={{ marginTop: '20px' }}>
          <div className="card-header">
            <h3 className="card-title">📊 Tabel Klasifikasi BMI (WHO)</h3>
          </div>
          <div className="table-container" style={{ border: 'none' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>BMI Range</th>
                  <th>Status</th>
                  <th>Indikator</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>&lt; 18.5</td>
                  <td>Kurus (Underweight)</td>
                  <td><span className="stat-card-status status-warning">🟡 Kuning</span></td>
                </tr>
                <tr>
                  <td>18.5 - 24.9</td>
                  <td>Normal</td>
                  <td><span className="stat-card-status status-normal">🟢 Hijau</span></td>
                </tr>
                <tr>
                  <td>25.0 - 29.9</td>
                  <td>Kelebihan Berat</td>
                  <td><span className="stat-card-status status-warning">🟠 Oranye</span></td>
                </tr>
                <tr>
                  <td>≥ 30.0</td>
                  <td>Obesitas</td>
                  <td><span className="stat-card-status status-danger">🔴 Merah</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeCategory === 'jam_tidur' && (
        <div className="card" style={{ marginTop: '20px' }}>
          <div className="card-header">
            <h3 className="card-title">📊 Tabel Klasifikasi Durasi Tidur</h3>
          </div>
          <div className="table-container" style={{ border: 'none' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Durasi (jam)</th>
                  <th>Status</th>
                  <th>Indikator</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>&lt; 6</td>
                  <td>Sangat Kurang</td>
                  <td><span className="stat-card-status status-danger">🔴</span></td>
                </tr>
                <tr>
                  <td>6 - 6.9</td>
                  <td>Kurang</td>
                  <td><span className="stat-card-status status-warning">🟡</span></td>
                </tr>
                <tr>
                  <td>7 - 9</td>
                  <td>Normal (Ideal)</td>
                  <td><span className="stat-card-status status-normal">🟢</span></td>
                </tr>
                <tr>
                  <td>&gt; 9</td>
                  <td>Berlebih</td>
                  <td><span className="stat-card-status status-warning">🟠</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeCategory === 'detak_jantung' && (
        <div className="card" style={{ marginTop: '20px' }}>
          <div className="card-header">
            <h3 className="card-title">📊 Tabel Klasifikasi Detak Jantung</h3>
          </div>
          <div className="table-container" style={{ border: 'none' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Range (bpm)</th>
                  <th>Status</th>
                  <th>Indikator</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>&lt; 60</td>
                  <td>Bradikardia</td>
                  <td><span className="stat-card-status status-warning">🟡</span></td>
                </tr>
                <tr>
                  <td>60 - 100</td>
                  <td>Normal</td>
                  <td><span className="stat-card-status status-normal">🟢</span></td>
                </tr>
                <tr>
                  <td>&gt; 100</td>
                  <td>Takikardia</td>
                  <td><span className="stat-card-status status-danger">🔴</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}
