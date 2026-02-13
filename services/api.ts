import apiClient from '../api/client';
import { AuthResponse, LoginRequest, RegisterRequest } from '../types';

export const authApi = {
  login: async (credentials: LoginRequest): Promise<AuthResponse> => {
    const response = await apiClient.post('/users/login', {
      username: credentials.username,
      password: credentials.password,
    })
    return response.data;
  },

  register: async (userData: RegisterRequest): Promise<AuthResponse> => {
    const payload: any = {
      username: userData.username,
      email: userData.email,
      password: userData.password,
    };
    const response = await apiClient.post('/users/register', payload);
    return response.data;
  },

};