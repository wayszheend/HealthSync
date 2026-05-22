/**
 * HealthSync - API Service Layer
 * All fetch calls to the PHP backend
 */

import { Capacitor } from '@capacitor/core';


// Otomatis mendeteksi apakah aplikasi berjalan di Android atau Website
const isNative = Capacitor.isNativePlatform();

const API_BASE = isNative
  ? `http://10.0.2.2/VSCODE/HealthSync/backend/api` // Digunakan saat di BlueStacks/Android
  : `http://localhost/VSCODE/HealthSync/backend/api`; // Digunakan saat buka di Browser Komputer

/**
 * Get auth token from localStorage
 */
const getToken = () => localStorage.getItem('healthsync_token');

/**
 * Create headers with optional auth token
 */
const createHeaders = (withAuth = true) => {
  const headers = {
    'Content-Type': 'application/json',
  };
  if (withAuth) {
    const token = getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }
  return headers;
};

/**
 * Handle API response
 */
const handleResponse = async (response) => {
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Terjadi kesalahan pada server');
  }
  return data;
};

// ========== AUTH API ==========

export const authAPI = {
  register: async (name, email, password, confirm_password) => {
    const response = await fetch(`${API_BASE}/auth/register.php`, {
      method: 'POST',
      headers: createHeaders(false),
      body: JSON.stringify({ name, email, password, confirm_password }),
    });
    return handleResponse(response);
  },

  login: async (email, password) => {
    const response = await fetch(`${API_BASE}/auth/login.php`, {
      method: 'POST',
      headers: createHeaders(false),
      body: JSON.stringify({ email, password }),
    });
    return handleResponse(response);
  },

  logout: async () => {
    const response = await fetch(`${API_BASE}/auth/logout.php`, {
      method: 'POST',
      headers: createHeaders(true),
    });
    return handleResponse(response);
  },
};

// ========== HEALTH DATA API ==========

export const healthAPI = {
  create: async (data) => {
    const response = await fetch(`${API_BASE}/health/create.php`, {
      method: 'POST',
      headers: createHeaders(true),
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  readAll: async (page = 1, limit = 20) => {
    const response = await fetch(
      `${API_BASE}/health/read.php?page=${page}&limit=${limit}`,
      {
        method: 'GET',
        headers: createHeaders(true),
      }
    );
    return handleResponse(response);
  },

  readLatest: async () => {
    const response = await fetch(
      `${API_BASE}/health/read.php?latest=true`,
      {
        method: 'GET',
        headers: createHeaders(true),
      }
    );
    return handleResponse(response);
  },

  update: async (data) => {
    const response = await fetch(`${API_BASE}/health/update.php`, {
      method: 'PUT',
      headers: createHeaders(true),
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  delete: async (id) => {
    const response = await fetch(`${API_BASE}/health/delete.php?id=${id}`, {
      method: 'DELETE',
      headers: createHeaders(true),
    });
    return handleResponse(response);
  },

  generateAdvice: async (healthId) => {
    const response = await fetch(`${API_BASE}/health/generate_advice.php`, {
      method: 'POST',
      headers: createHeaders(true),
      body: JSON.stringify({ health_id: healthId }),
    });
    return handleResponse(response);
  },

  getDoctorAdvice: async () => {
    const response = await fetch(`${API_BASE}/health/doctor_advice.php`, {
      method: 'GET',
      headers: createHeaders(true),
    });
    return handleResponse(response);
  },
};

// ========== USER API ==========

export const userAPI = {
  getProfile: async () => {
    const response = await fetch(`${API_BASE}/user/profile.php`, {
      method: 'GET',
      headers: createHeaders(true),
    });
    return handleResponse(response);
  },
};


