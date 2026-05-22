/**
 * HealthSync Admin - API Service Layer
 * All fetch calls to the PHP backend (admin endpoints)
 */

const API_BASE = `http://localhost/VSCODE/HealthSync/backend/api`;

const getToken = () => localStorage.getItem('admin_token');

const createHeaders = (withAuth = true) => {
  const headers = { 'Content-Type': 'application/json' };
  if (withAuth) {
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

const handleResponse = async (response) => {
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Terjadi kesalahan pada server');
  }
  return data;
};

// ========== AUTH API ==========
export const authAPI = {
  login: async (email, password) => {
    const response = await fetch(`${API_BASE}/admin/auth/login.php`, {
      method: 'POST',
      headers: createHeaders(false),
      body: JSON.stringify({ email, password }),
    });
    return handleResponse(response);
  },

  logout: async () => {
    const response = await fetch(`${API_BASE}/admin/auth/logout.php`, {
      method: 'POST',
      headers: createHeaders(true),
    });
    return handleResponse(response);
  },
};

// ========== PATIENTS API ==========
export const patientsAPI = {
  getAll: async (page = 1, limit = 10, search = '') => {
    const params = new URLSearchParams({ page, limit });
    if (search) params.append('search', search);
    const response = await fetch(`${API_BASE}/admin/patients.php?${params}`, {
      method: 'GET',
      headers: createHeaders(true),
    });
    return handleResponse(response);
  },

  getDetail: async (id) => {
    const response = await fetch(`${API_BASE}/admin/patient_detail.php?id=${id}`, {
      method: 'GET',
      headers: createHeaders(true),
    });
    return handleResponse(response);
  },
};

// ========== DOCTOR ADVICE API ==========
export const adviceAPI = {
  create: async (health_data_id, advice, recommended_activities) => {
    const response = await fetch(`${API_BASE}/admin/doctor_advice.php`, {
      method: 'POST',
      headers: createHeaders(true),
      body: JSON.stringify({ health_data_id, advice, recommended_activities }),
    });
    return handleResponse(response);
  },

  getByHealthId: async (health_id) => {
    const response = await fetch(`${API_BASE}/admin/doctor_advice.php?health_id=${health_id}`, {
      method: 'GET',
      headers: createHeaders(true),
    });
    return handleResponse(response);
  },

  getByPatientId: async (patient_id) => {
    const response = await fetch(`${API_BASE}/admin/doctor_advice.php?patient_id=${patient_id}`, {
      method: 'GET',
      headers: createHeaders(true),
    });
    return handleResponse(response);
  },

  getAll: async () => {
    const response = await fetch(`${API_BASE}/admin/doctor_advice.php`, {
      method: 'GET',
      headers: createHeaders(true),
    });
    return handleResponse(response);
  },
};

// ========== REPORTS API ==========
export const reportsAPI = {
  get: async () => {
    const response = await fetch(`${API_BASE}/admin/reports.php`, {
      method: 'GET',
      headers: createHeaders(true),
    });
    return handleResponse(response);
  },
};
