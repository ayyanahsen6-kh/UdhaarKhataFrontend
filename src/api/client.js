import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Android emulator mein laptop ka address 10.0.2.2 hota hai
export const BASE_URL = 'http://192.168.18.115:5000/api/v1';

const client = axios.create({ baseURL: BASE_URL, timeout: 10000 });

// Har request se pehle token khud laga do
client.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default client;