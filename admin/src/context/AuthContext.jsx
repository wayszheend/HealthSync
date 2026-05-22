import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [doctor, setDoctor] = useState(() => {
    const saved = localStorage.getItem('admin_doctor');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('admin_token'));
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('admin_token'));

  const login = (doctorData, tokenStr) => {
    localStorage.setItem('admin_doctor', JSON.stringify(doctorData));
    localStorage.setItem('admin_token', tokenStr);
    setDoctor(doctorData);
    setToken(tokenStr);
    setIsAuthenticated(true);
  };

  const logout = () => {
    localStorage.removeItem('admin_doctor');
    localStorage.removeItem('admin_token');
    setDoctor(null);
    setToken(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ doctor, token, isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
