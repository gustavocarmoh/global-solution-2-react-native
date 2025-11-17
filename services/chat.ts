import { apiClient, getApiErrorMessage } from './api-client';

type SupportMessage = {
  id: string;
  channel: 'SUPPORT';
  message: string;
  aiResponse: string | null;
  createdAt: string;
};

type AIResponse = {
  id: string;
  message: string;
  aiResponse: string | null;
  createdAt: string;
};

export type ChatPreset = {
  id?: string;
  userMessage: string;
  responseMessage: string;
};

const DEFAULT_AI_MESSAGE = 'Pode atualizar minha agenda desta semana?';
const DEFAULT_SUPPORT_MESSAGE = 'Preciso de ajuda com minhas reservas.';

const normalizeAIResponse = (payload: AIResponse): ChatPreset => ({
  id: payload.id,
  userMessage: payload.message,
  responseMessage:
    payload.aiResponse ?? 'Recebemos sua mensagem e vamos responder em instantes.',
});

const normalizeSupportMessage = (message: SupportMessage): ChatPreset => ({
  id: message.id,
  userMessage: message.message,
  responseMessage:
    message.aiResponse ?? 'Nossa equipe recebeu seu chamado e respondera em breve.',
});

export const sendAIMessage = async (message: string) => {
  try {
    const { data } = await apiClient.post<AIResponse>('/chat/ai', { message });
    return normalizeAIResponse(data);
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'Nao foi possivel enviar a mensagem.'));
  }
};

export const sendSupportMessage = async (message: string) => {
  try {
    const { data } = await apiClient.post<SupportMessage>('/chat/support', { message });
    return normalizeSupportMessage(data);
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'Nao foi possivel contatar o suporte.'));
  }
};

export const getChatPreset = async (type: 'ai' | 'support', message?: string) => {
  try {
    if (type === 'ai') {
      return sendAIMessage(message ?? DEFAULT_AI_MESSAGE);
    }

    if (message) {
      return sendSupportMessage(message);
    }

    const { data } = await apiClient.get<SupportMessage[]>('/chat/support');
    if (!data.length) {
      return {
        id: undefined,
        userMessage: DEFAULT_SUPPORT_MESSAGE,
        responseMessage: 'Como podemos ajudar hoje?',
      };
    }
    return normalizeSupportMessage(data[data.length - 1]);
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'Nao foi possivel carregar o chat.'));
  }
};
