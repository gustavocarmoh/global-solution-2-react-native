import { useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import LoadingOverlay from '../components/ui/loading-overlay';
import { COLORS } from '../constants/colors';
import { getChatPreset, type ChatPreset } from '../services/app-data';
import { sendAIMessage } from '../services/chat';
import ChatTemplate from './chat-template';

const ChatAI = () => {
  const { initialMsg } = useLocalSearchParams<{ initialMsg?: string }>();
  const [preset, setPreset] = useState<ChatPreset | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPreset = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getChatPreset('ai', initialMsg);
      setPreset(data);
    } catch (err) {
      setError('Nao foi possivel carregar o chat.');
    } finally {
      setLoading(false);
    }
  }, [initialMsg]);

  useEffect(() => {
    loadPreset();
  }, [loadPreset]);

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <LoadingOverlay label='Carregando chat...' />
      </SafeAreaView>
    );
  }

  if (error || !preset) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.errorWrapper}>
          <Text style={styles.errorText}>{error ?? 'Falha ao carregar chat.'}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={loadPreset}>
            <Text style={styles.retryText}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const handleSendMessage = useCallback(async (message: string) => {
    const response = await sendAIMessage(message);
    return response.responseMessage;
  }, []);

  return (
    <ChatTemplate
      title='Assistente Virtual'
      userMessage={initialMsg ?? preset.userMessage}
      responseMessage={preset.responseMessage}
      activeTab='translate'
      onSendMessage={handleSendMessage}
    />
  );
};

export default ChatAI;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.card,
  },
  errorWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  errorText: {
    color: COLORS.card,
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: COLORS.accent,
  },
  retryText: {
    color: COLORS.card,
    fontWeight: '600',
  },
});
