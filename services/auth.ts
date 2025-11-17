import { apiClient, clearToken, getApiErrorMessage, saveToken } from './api-client';

export type AuthClient = {
  id: string;
  email: string;
  name: string;
  role?: string;
};

export type AuthResponse = {
  token: string;
  client: AuthClient;
};

export type RegisterPayload = {
  email: string;
  password: string;
  name: string;
};

export type LoginPayload = {
  email: string;
  password: string;
};

const handleAuthResponse = async (response: AuthResponse) => {
  await saveToken(response.token);
  return response;
};

export const registerUser = async (payload: RegisterPayload) => {
  try {
    const { data } = await apiClient.post<AuthResponse>('/auth/register', payload);
    return await handleAuthResponse(data);
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'Nao foi possivel concluir o cadastro.'));
  }
};

export const loginUser = async (payload: LoginPayload) => {
  try {
    const { data } = await apiClient.post<AuthResponse>('/auth/login', payload);
    return await handleAuthResponse(data);
  } catch (error) {
    throw new Error(
      getApiErrorMessage(error, 'Nao foi possivel validar suas credenciais.'),
    );
  }
};

export const logoutUser = async () => {
  await clearToken();
};
