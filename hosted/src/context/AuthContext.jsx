import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiRequest, socket } from '../api/apiClient';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  // Start with null by default unless a valid session token exists in session/local storage
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('kisan_user');
    const token = localStorage.getItem('kisan_token');
    // Only restore if valid token exists and not empty
    return (saved && token && token !== 'demo_jwt_token_farmer') ? JSON.parse(saved) : null;
  });

  const [token, setToken] = useState(() => {
    const stored = localStorage.getItem('kisan_token');
    return (stored && stored !== 'demo_jwt_token_farmer') ? stored : null;
  });
  const [loading, setLoading] = useState(true);

  // Verify JWT session with MySQL Database on load
  useEffect(() => {
    const verifySession = async () => {
      const storedToken = localStorage.getItem('kisan_token');
      if (storedToken && storedToken !== 'demo_jwt_token_farmer') {
        const res = await apiRequest('/auth/profile', 'GET', null, storedToken);
        if (res.success && res.user) {
          setUser(res.user);
          localStorage.setItem('kisan_user', JSON.stringify(res.user));
          if (res.user.role === 'farmer') {
            socket.emit('join_farmer', res.user.id);
          }
        } else {
          // Token invalid or user not in DB -> Clean logout
          logout();
        }
      } else {
        // Clean out any stale demo tokens
        logout();
      }
      setLoading(false);
    };

    verifySession();
  }, []);

  // 1. Database Login API (Query MySQL users table)
  const login = async (mobileNumber, role = null) => {
    const res = await apiRequest('/auth/login', 'POST', {
      mobile_number: mobileNumber,
      role
    });

    if (res.success && res.user && res.token) {
      setUser(res.user);
      setToken(res.token);
      localStorage.setItem('kisan_token', res.token);
      localStorage.setItem('kisan_user', JSON.stringify(res.user));
      
      if (res.user.role === 'farmer') {
        socket.emit('join_farmer', res.user.id);
      }
      return { success: true, user: res.user, message: res.message };
    }

    return { 
      success: false, 
      message: res.message || 'Login failed. Mobile number not found in database.' 
    };
  };

  // 2. Database Farmer Registration API (Insert into MySQL)
  const register = async (farmerData) => {
    const res = await apiRequest('/auth/register', 'POST', farmerData);

    if (res.success && res.user && res.token) {
      setUser(res.user);
      setToken(res.token);
      localStorage.setItem('kisan_token', res.token);
      localStorage.setItem('kisan_user', JSON.stringify(res.user));
      
      socket.emit('join_farmer', res.user.id);
      return { success: true, user: res.user, message: res.message };
    }

    return { 
      success: false, 
      message: res.message || 'Registration failed.' 
    };
  };

  // 3. Fetch all active users from MySQL database (for fast selection list)
  const fetchDatabaseUsers = async (roleFilter = null) => {
    const endpoint = roleFilter ? `/auth/users?role=${roleFilter}` : '/auth/users';
    const res = await apiRequest(endpoint);
    return res.success ? res.users : [];
  };

  // 4. Logout
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('kisan_token');
    localStorage.removeItem('kisan_user');
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      token, 
      role: user?.role || 'guest', 
      loading, 
      login, 
      register, 
      fetchDatabaseUsers, 
      logout 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
