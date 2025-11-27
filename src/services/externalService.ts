import { api } from './api';

export const externalService = {
  getPrices: async (ids: string = 'bitcoin,ethereum,cardano', vsCurrencies: string = 'usd') => {
    const response = await api.get('/api/external/prices', {
      params: { ids, vsCurrencies }
    });
    return response.data;
  }
};
