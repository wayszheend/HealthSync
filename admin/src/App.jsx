import { useState } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import AdminSidebar from './components/AdminSidebar';
import AdminNavbar from './components/AdminNavbar';
import LoginPage from './pages/LoginPage';
import PatientListPage from './pages/PatientListPage';
import PatientDetailPage from './pages/PatientDetailPage';
import ConsultationsPage from './pages/ConsultationsPage';
import HealthReportsPage from './pages/HealthReportsPage';

const pageTitles = {
  '/patients': 'Daftar Pasien',
  '/consultations': 'Medical Consultations',
  '/reports': 'Health Reports',
  '/settings': 'Settings',
};

function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  const isAuthPage = location.pathname === '/login';

  // Fix: Redirect logged-in users away from the login page
  if (isAuthenticated && isAuthPage) {
    return <Navigate to="/patients" replace />;
  }

  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  // Determine current title
  let currentTitle = 'HealthSync Admin';
  for (const [path, title] of Object.entries(pageTitles)) {
    if (location.pathname.startsWith(path)) {
      currentTitle = title;
      break;
    }
  }
  if (location.pathname.startsWith('/patient/')) {
    currentTitle = 'Detail Pasien';
  }

  return (
    <div className="app-layout">
      <AdminSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <AdminNavbar title={currentTitle} onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
      <main className="main-content">
        <Routes>
          <Route path="/patients" element={<ProtectedRoute><PatientListPage /></ProtectedRoute>} />
          <Route path="/patient/:id" element={<ProtectedRoute><PatientDetailPage /></ProtectedRoute>} />
          <Route path="/consultations" element={<ProtectedRoute><ConsultationsPage /></ProtectedRoute>} />
          <Route path="/reports" element={<ProtectedRoute><HealthReportsPage /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><div className="card"><h2>Settings</h2><p>Settings page coming soon.</p></div></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/patients" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <AuthProvider>
        <AppLayout />
      </AuthProvider>
    </HashRouter>
  );
}
