import axiosInstance from './axiosInstance';
import { User } from '../types';

export const authApi = {
  register: (data: { email: string; password: string; username: string; role: 'hirer' | 'vendor' }) =>
    axiosInstance.post<{ token: string; user: User }>('/auth/register', data),

  login: (data: { email: string; password: string }) =>
    axiosInstance.post<{ token: string; user: User }>('/auth/login', data),

  getMe: () =>
    axiosInstance.get<User>('/auth/me'),

  updateProfile: (data: { username?: string; avatarUrl?: string }) =>
    axiosInstance.patch<User>('/users/profile', data),
};
