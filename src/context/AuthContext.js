import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import client from '../api/client';

const AuthContext = createContext();

// Server ka error message nikalne ka chhota helper
const getMessage = (err) => err.response?.data?.message || 'Server se connect nahi ho saka';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // app khulte waqt token check ho raha hai

  // App start par: token save hai to user ko wapas login kar do
  useEffect(() => {
    const loadUser = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        if (token) {
          const res = await client.get('/auth/me');
          setUser(res.data.data);
        }
      } catch (err) {
        await AsyncStorage.removeItem('token'); // token kharab ho gaya
      } finally {
        setLoading(false);
      }
    };
    loadUser();
  }, []);

  const login = async (email, password) => {
    try {
      const res = await client.post('/auth/login', { email, password });
      await AsyncStorage.setItem('token', res.data.data.token);
      setUser(res.data.data.user);
    } catch (err) {
      throw new Error(getMessage(err));
    }
  };

  const register = async (name, email, password, shopName) => {
    try {
      await client.post('/auth/register', { name, email, password, shopName });
    } catch (err) {
      throw new Error(getMessage(err));
    }
    await login(email, password); // register ke baad seedha login
  };

  const logout = async () => {
    await AsyncStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);