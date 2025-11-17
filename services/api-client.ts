import AsyncStorage from '@react-native-async-storage/async-storage';
import axios, { AxiosError } from 'axios';

const TOKEN_STORAGE_KEY = '@global-solution/token';

export const apiClient = axios.create({
  baseURL:
    process.env.EXPO_PUBLIC_API_URL ??
    process.env.API_URL ??
    'http://localhost:4000',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use(async config => {
  const token = await AsyncStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const saveToken = async (token: string) => {
  await AsyncStorage.setItem(TOKEN_STORAGE_KEY, token);
};

export const clearToken = async () => {
  await AsyncStorage.removeItem(TOKEN_STORAGE_KEY);
};

export const getToken = async () => AsyncStorage.getItem(TOKEN_STORAGE_KEY);

export const getApiErrorMessage = (error: unknown, fallback: string) => {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<{ message?: string }>;
    return (
      axiosError.response?.data?.message ??
      axiosError.message ??
      fallback
    );
  }
  if (error instanceof Error) {
    return error.message;
  }
  return fallback;
};
