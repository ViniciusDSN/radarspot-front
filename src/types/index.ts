export interface User {
  id?: string;
  name: string;
  email: string;
  password?: string;
}

export interface Wallet {
  id?: string;
  name: string;
  userId?: string; // Optional if embedded or separate
  balance?: number;
}

export interface Cryptocurrency {
  id?: string;
  symbol: string;
  name: string;
  currentPrice?: number;
  walletId?: string; // Link to wallet
  amount?: number; // Amount held
}

export interface Page<T> {
  content: T[];
  totalPages: number;
  totalElements: number;
  size: number;
  number: number;
}
