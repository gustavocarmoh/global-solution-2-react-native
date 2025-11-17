import { apiClient, getApiErrorMessage } from './api-client';

export type AutomationResponse = {
  message: string;
  released: number;
};

export const releaseExpiredBookings = async () => {
  try {
    const { data } = await apiClient.post<AutomationResponse>(
      '/automation/release-expired',
    );
    return data;
  } catch (error) {
    throw new Error(
      getApiErrorMessage(error, 'Nao foi possivel disparar a automacao.'),
    );
  }
};
