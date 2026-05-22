import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!name || !email || !password || !confirmPassword) {
      setError('Semua field harus diisi.');
      return;
    }

    if (password.length < 6) {
      setError('Password minimal 6 karakter.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Password dan konfirmasi password tidak cocok.');
      return;
    }

    setLoading(true);
    try {
      const result = await authAPI.register(name, email, password, confirmPassword);
      setSuccess(result.message);
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.message);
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
        <p className="auth-subtitle">Monitoring Kesehatan Anda</p>

        <h2>Buat Akun Baru</h2>
        <p className="auth-subtitle" style={{ marginBottom: '24px' }}>
          Daftar untuk mulai monitoring kesehatan
        </p>

        {error && (
          <div className="error-message" id="register-error">
            ❌ {error}
          </div>
        )}

        {success && (
          <div className="alert alert-success" id="register-success">
            ✅ {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="register-name">Nama Lengkap</label>
            <div className="form-input-icon">
              <span className="icon">👤</span>
              <input
                type="text"
                id="register-name"
                className="form-input"
                placeholder="Masukkan nama lengkap"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="register-email">Email</label>
            <div className="form-input-icon">
              <span className="icon">📧</span>
              <input
                type="email"
                id="register-email"
                className="form-input"
                placeholder="contoh@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="register-password">Password</label>
            <div className="form-input-icon">
              <span className="icon">🔒</span>
              <input
                type="password"
                id="register-password"
                className="form-input"
                placeholder="Minimal 6 karakter"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="register-confirm">Konfirmasi Password</label>
            <div className="form-input-icon">
              <span className="icon">🔒</span>
              <input
                type="password"
                id="register-confirm"
                className="form-input"
                placeholder="Ulangi password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full btn-lg"
            disabled={loading}
            id="register-submit"
          >
            {loading ? (
              <>
                <div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }}></div>
                Memproses...
              </>
            ) : (
              'Daftar'
            )}
          </button>
        </form>

        <div className="auth-link">
          Sudah punya akun? <Link to="/login">Masuk di sini</Link>
        </div>
      </div>
    </div>
  );
}
