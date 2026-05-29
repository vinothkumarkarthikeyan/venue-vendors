import axiosInstance from './axiosInstance';
import { User } from '../types';

export const userApi = {
  getProfile: () =>
    axiosInstance.get<User>('/auth/me'),

  updateProfile: (data: { username?: string; avatarUrl?: string }) =>
    axiosInstance.patch<User>('/users/profile', data),
};
