import { api } from './api';
import type { Cryptocurrency, Page } from '../types';

export const cryptoService = {
  getAll: async (page = 0, size = 10) => {
    const response = await api.get<Page<Cryptocurrency>>('/cryptocurrencies', { params: { page, size } });
    return response.data;
  },
  getById: async (id: string) => {
    const response = await api.get<Cryptocurrency>(`/cryptocurrencies/${id}`);
    return response.data;
  },
  create: async (crypto: Omit<Cryptocurrency, 'id'>) => {
    const response = await api.post<Cryptocurrency>('/cryptocurrencies', crypto);
    return response.data;
  },
  update: async (id: string, crypto: Cryptocurrency) => {
    const response = await api.put<Cryptocurrency>(`/cryptocurrencies/${id}`, crypto);
    return response.data;
  },
  delete: async (id: string) => {
    await api.delete(`/cryptocurrencies/${id}`);
  },
  snapshot: async (id: string) => {
    await api.post(`/cryptocurrencies/${id}/snapshot`);
  },
  restore: async () => {
    await api.post(`/cryptocurrencies/restore`);
  },
  getSnapshots: async (id: string) => {
    const response = await api.get(`/cryptocurrencies/${id}/snapshots`);
    return response.data;
  }
};
