import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [permissions, setPermissions] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('agri_trek_token') || null);
  const [loading, setLoading] = useState(true);

  // Initialize Auth state
  useEffect(() => {
    const initializeAuth = async () => {
      if (token) {
        localStorage.setItem('agri_trek_token', token);
        try {
          // Verify token and get profile
          const { data } = await api.get('/api/user/profile'); // Adjust endpoint if needed for Admin/SuperAdmin
          setUser(data.user);
          setPermissions(data.permissions || null);
        } catch (error) {
          console.error("Token verification failed", error);
          logout();
        }
      } else {
        localStorage.removeItem('agri_trek_token');
        setUser(null);
        setPermissions(null);
      }
      setLoading(false);
    };

    initializeAuth();
  }, [token]);

  const login = async (credentials) => {
    setLoading(true);
    try {
      const { data } = await api.post('/api/login', credentials);
      
      setToken(data.token);
      setUser(data.user);
      setPermissions(data.permissions || null);
      return { success: true, role: data.role };
    } catch (error) {
      if (error.response?.data?.require_verification) {
        return { 
          success: false, 
          require_verification: true,
          email: error.response.data.email,
          message: error.response.data.message 
        };
      }
      return { 
        success: false, 
        message: error.response?.data?.message || error.response?.data?.errors?.identifier?.[0] || 'Login failed.' 
      };
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    setLoading(true);
    try {
      const { data } = await api.post('/api/register', userData);
      
      if (data.require_verification) {
         return { success: true, require_verification: true, email: data.email, message: data.message };
      }

      setToken(data.token);
      setUser(data.user);
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Registration failed.' 
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      if (user?.role === 'farmer' || user?.role === 'super_admin') {
         await api.post('/api/logout');
      } else {
         await api.post('/api/admin/logout');
      }
    } catch (e) {
      console.error(e);
    }
    setToken(null);
    setUser(null);
    setPermissions(null);
    localStorage.removeItem('agri_trek_token');
  };

  return (
    <AuthContext.Provider value={{ user, permissions, token, setToken, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
