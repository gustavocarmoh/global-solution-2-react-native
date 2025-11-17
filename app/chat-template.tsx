import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import BottomMenu, { BottomMenuItem } from '../components/ui/bottom-menu';
import TopMenu from '../components/ui/top-menu';
import { COLORS } from '../constants/colors';
import { useNavigationBarStyle } from '../hooks/use-navigation-bar-style';
import { useUserProfile } from '../hooks/use-user-profile';

export type ChatTemplateProps = {
  title: string;
  userMessage: string;
  responseMessage: string;
  assistantIcon?: React.ReactNode;
  activeTab: BottomMenuItem['key'];
  onSendMessage?: (message: string) => Promise<string>;
};

type ChatMessage = {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
};

const ChatTemplate: React.FC<ChatTemplateProps> = ({
  title,
  userMessage,
  responseMessage,
  assistantIcon,
  activeTab,
  onSendMessage,
}) => {
  const router = useRouter();
  useNavigationBarStyle(COLORS.background, 'light');
  const insets = useSafeAreaInsets();
  const { profile } = useUserProfile();
  const avatarUri = profile?.avatarUrl ?? 'https://i.pravatar.cc/150?img=47';
  const displayName = profile?.name ?? 'Colaborador';
  const displayRole = (profile?.role ?? 'Colaborador').toUpperCase();
  const [inputValue, setInputValue] = React.useState('');
  const [messages, setMessages] = React.useState<ChatMessage[]>([
    { id: 'initial-user', sender: 'user', text: userMessage },
    { id: 'initial-assistant', sender: 'assistant', text: responseMessage },
  ]);
  const [sending, setSending] = React.useState(false);
  const scrollRef = React.useRef<ScrollView>(null);

  React.useEffect(() => {
    scrollRef.current?.scrollToEnd({ animated: true });
  }, [messages]);
  React.useEffect(() => {
    setMessages([
      { id: 'initial-user', sender: 'user', text: userMessage },
      { id: 'initial-assistant', sender: 'assistant', text: responseMessage },
    ]);
  }, [responseMessage, userMessage]);

  const handleSend = React.useCallback(async () => {
    const trimmed = inputValue.trim();
    if (!trimmed || sending) return;
    const userEntry: ChatMessage = { id: String(Date.now()), sender: 'user', text: trimmed };
    setMessages(prev => [...prev, userEntry]);
    setInputValue('');

    if (!onSendMessage) return;

    setSending(true);
    try {
      const response = await onSendMessage(trimmed);
      setMessages(prev => [
        ...prev,
        { id: `assistant-${Date.now()}`, sender: 'assistant', text: response },
      ]);
    } catch (error) {
      Alert.alert(
        'Erro no envio',
        error instanceof Error ? error.message : 'Nao foi possivel enviar sua mensagem.',
      );
    } finally {
      setSending(false);
    }
  }, [inputValue, onSendMessage, sending]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom', 'left', 'right']}>
      <View style={styles.card}>
        <TopMenu
          name={displayName}
          role={displayRole}
          avatarUrl={profile?.avatarUrl}
          style={styles.topSpacing}
          onPress={() => router.push('/profile')}
        />
        <View style={styles.header}>
          <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} onPress={() => router.back()} />
          <Text style={styles.headerText}>{title}</Text>
          <View style={{ width: 22 }} />
        </View>

        <KeyboardAvoidingView
          style={styles.chatArea}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? insets.bottom + 12 : 5}
        >
          <ScrollView
            ref={scrollRef}
            style={styles.messagesWrapper}
            contentContainerStyle={styles.messagesContent}
            showsVerticalScrollIndicator={false}
          >
          {messages.map(message => {
            if (message.sender === 'user') {
              return (
                <View style={styles.userBubbleRow} key={message.id}>
                  <Image source={{ uri: avatarUri }} style={styles.avatarMini} />
                  <View style={styles.userBubble}>
                    <Text style={styles.bubbleText}>{message.text}</Text>
                  </View>
                </View>
              );
            }

            return (
              <View style={[styles.assistantRow]} key={message.id}>
                <View style={styles.assistantBubble}>
                  <Text style={styles.bubbleText}>{message.text}</Text>
                </View>
                <View style={styles.assistantAvatar}>
                  {assistantIcon ?? (
                    <Ionicons name="sparkles" size={18} color={COLORS.accent} />
                  )}
                </View>
              </View>
            );
          })}
          </ScrollView>

          <View
            style={[
              styles.inputBar,
              { paddingBottom: Platform.OS === 'ios' ? Math.max(insets.bottom, 8) : 18 },
            ]}
          >
            <TextInput
              style={styles.textInput}
              placeholder="Digite aqui..."
              placeholderTextColor={COLORS.textSecondary}
              value={inputValue}
              onChangeText={setInputValue}
              onSubmitEditing={handleSend}
              multiline
              maxLength={300}
              numberOfLines={3}
            />
            <TouchableOpacity
              style={[styles.sendButton, sending && styles.sendButtonDisabled]}
              onPress={handleSend}
              disabled={sending}
            >
              {sending ? (
                <ActivityIndicator size="small" color={COLORS.accent} />
              ) : (
                <Ionicons name="send" size={18} color={COLORS.accent} />
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
        <BottomMenu
          items={[
            { key: 'home', icon: 'home', family: 'Ionicons' },
            { key: 'translate', icon: 'chatbubbles-outline', family: 'Ionicons' },
            { key: 'hand', icon: 'hand-left-outline', family: 'Ionicons' },
          ]}
          activeKey={activeTab}
          onTabPress={tabKey => {
            if (tabKey === 'home') {
              router.replace('/');
              return;
            }
            if (tabKey === 'translate') {
              router.replace('/chat-ai');
            } else if (tabKey === 'hand') {
              router.replace('/chat-support');
            }
          }}
          style={styles.bottomMenu}
        />
      </View>
    </SafeAreaView>
  );
};

export default ChatTemplate;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.card,
  },
  card: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 20,
    overflow: 'hidden',
  },
  topSpacing: {
    borderBottomWidth: 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  headerText: {
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  messagesWrapper: {
    flex: 1,
  },
  chatArea: {
    flex: 1,
  },
  messagesContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
  },
  avatarMini: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.muted,
    marginRight: 8,
  },
  userBubbleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  userBubble: {
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: 20,
    padding: 12,
    flexShrink: 1,
    maxWidth: '75%',
  },
  assistantRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'flex-end',
    marginBottom: 16,
  },
  assistantAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  assistantBubble: {
    backgroundColor: '#f1e8ff',
    borderRadius: 20,
    padding: 14,
    marginTop: 6,
    flexShrink: 1,
    maxWidth: '75%',
  },
  bubbleText: {
    color: COLORS.textPrimary,
    fontSize: 13,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  textInput: {
    flex: 1,
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    minHeight: 40,
    maxHeight: 90,
    textAlignVertical: 'top',
    color: COLORS.textPrimary,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.6,
  },
  bottomMenu: {
    marginHorizontal: 16,
    marginBottom: 12,
  },
});
