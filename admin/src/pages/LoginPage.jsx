import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await authAPI.login(email, password);
      login(res.data.doctor, res.data.token);
      navigate('/patients');
    } catch (err) {
      setError(err.message || 'Login gagal');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-layout">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-icon" style={{ background: 'none', boxShadow: 'none' }}>
            <img src="/images/logo.png" alt="HealthSync Logo" style={{ width: '48px', height: '48px' }} />
          </div>
          <span className="auth-logo-text">HealthSync</span>
        </div>
        <p className="auth-subtitle">Admin Portal</p>

        <h2>Masuk ke Akun</h2>
        <p className="auth-subtitle" style={{ marginBottom: '24px' }}>
          Masuk sebagai dokter untuk mengelola data pasien
        </p>

        {error && (
          <div className="error-message" id="login-error" style={{ color: '#ef4444', background: '#fef2f2', padding: '12px', borderRadius: '8px', marginBottom: '20px', fontSize: '14px', textAlign: 'center', border: '1px solid #fca5a5' }}>
            ❌ {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="login-email">Email</label>
            <div className="form-input-icon">
              <span className="icon">📧</span>
              <input
                type="email"
                id="login-email"
                className="form-input"
                placeholder="admin@healthsync.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <div className="form-input-icon">
              <span className="icon">🔒</span>
              <input
                type="password"
                id="login-password"
                className="form-input"
                placeholder="Masukkan password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full btn-lg"
            disabled={loading}
            id="login-submit"
          >
            {loading ? (
              <>
                <div className="spinner" style={{ display: 'inline-block', width: 18, height: 18, borderWidth: 2, borderStyle: 'solid', borderColor: 'currentColor', borderRightColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite', marginRight: '8px', verticalAlign: 'middle' }}></div>
                Memproses...
              </>
            ) : (
              'Masuk'
            )}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '12px', color: 'var(--slate-500)' }}>
          <p>HealthSync Admin Panel v2.0</p>
        </div>
      </div>
    </div>
  );
}
