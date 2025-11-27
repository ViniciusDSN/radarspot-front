import { api } from './api';
import type { Wallet, Page } from '../types';

export const walletService = {
  getAll: async (page = 0, size = 10) => {
    const response = await api.get<Page<Wallet>>('/wallets', { params: { page, size } });
    return response.data;
  },
  getById: async (id: string) => {
    const response = await api.get<Wallet>(`/wallets/${id}`);
    return response.data;
  },
  create: async (wallet: Omit<Wallet, 'id'>) => {
    const response = await api.post<Wallet>('/wallets', wallet);
    return response.data;
  },
  update: async (id: string, wallet: Wallet) => {
    const response = await api.put<Wallet>(`/wallets/${id}`, wallet);
    return response.data;
  },
  delete: async (id: string) => {
    await api.delete(`/wallets/${id}`);
  }
};
