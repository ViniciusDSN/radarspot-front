import { api } from './api';
import type { User, Page } from '../types';

export const userService = {
  getAll: async (page = 0, size = 10) => {
    const response = await api.get<Page<User>>('/users', { params: { page, size } });
    return response.data;
  },
  getById: async (id: string) => {
    const response = await api.get<User>(`/users/${id}`);
    return response.data;
  },
  create: async (user: Omit<User, 'id'>) => {
    const response = await api.post<User>('/users', user);
    return response.data;
  },
  update: async (id: string, user: User) => {
    const response = await api.put<User>(`/users/${id}`, user);
    return response.data;
  },
  delete: async (id: string) => {
    await api.delete(`/users/${id}`);
  }
};
