import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import BottomMenu from '../components/ui/bottom-menu';
import LoadingOverlay from '../components/ui/loading-overlay';
import TopMenu from '../components/ui/top-menu';
import { COLORS } from '../constants/colors';
import type { DaySchedule } from '../constants/schedule';
import { useNavigationBarStyle } from '../hooks/use-navigation-bar-style';
import { useUserProfile } from '../hooks/use-user-profile';
import { createBooking, getSchedule } from '../services/app-data';

const HomeScheduleScreen: React.FC = () => {
  useNavigationBarStyle(COLORS.background, 'light');
  const [activeTab, setActiveTab] = React.useState('home');
  const [schedule, setSchedule] = React.useState<DaySchedule[]>([]);
  const [loadingSchedule, setLoadingSchedule] = React.useState(true);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const insets = useSafeAreaInsets();
  const { profile } = useUserProfile();
  const [showScheduler, setShowScheduler] = React.useState(false);
  const [selectedRoom, setSelectedRoom] = React.useState('');
  const [selectedDayId, setSelectedDayId] = React.useState<string | null>(null);
  const [selectedTimeSlot, setSelectedTimeSlot] = React.useState<string | null>(null);
  const [bookingDescription, setBookingDescription] = React.useState('');
  const [bookingLoading, setBookingLoading] = React.useState(false);
  const router = useRouter();

  const fetchSchedule = React.useCallback(async () => {
    setLoadingSchedule(true);
    setLoadError(null);
    try {
      const data = await getSchedule(true);
      setSchedule(data);
    } catch (error) {
      setLoadError('NÃ£o foi possÃ­vel carregar o cronograma.');
    } finally {
      setLoadingSchedule(false);
    }
  }, []);

  React.useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const data = await getSchedule();
        if (isMounted) {
          setSchedule(data);
        }
      } catch (error) {
        if (isMounted) {
          setLoadError('NÃ£o foi possÃ­vel carregar o cronograma.');
        }
      } finally {
        if (isMounted) {
          setLoadingSchedule(false);
        }
      }
    })();
    return () => {
      isMounted = false;
    };
  }, []);

  const roomOptions = React.useMemo(() => ['Alpha-1', 'Beta-2', 'Gamma-3', 'Delta-4'], []);
  const timeOptions = React.useMemo(
    () => ['08:00 - 09:00', '10:00 - 11:00', '13:00 - 14:00', '15:00 - 16:00'],
    [],
  );
  const bottomMenuItems = React.useMemo(
    () => [
      { key: 'home', icon: 'home', family: 'Ionicons' as const },
      { key: 'translate', icon: 'chatbubbles-outline', family: 'Ionicons' as const },
      { key: 'hand', icon: 'hand-left-outline', family: 'Ionicons' as const },
    ],
    [],
  );
  const resetScheduler = React.useCallback(() => {
    setSelectedRoom('');
    setSelectedDayId(null);
    setSelectedTimeSlot(null);
    setBookingDescription('');
  }, []);

  const handleConfirmBooking = React.useCallback(async () => {
    if (!selectedRoom || !selectedDayId || !selectedTimeSlot) {
      return;
    }
    const [startRaw, endRaw] = selectedTimeSlot.split('-');
    const sanitize = (value?: string) => value?.replace(/[^\d:]/g, '') ?? '';
    const startTime = sanitize(startRaw);
    const endTime = sanitize(endRaw);
    if (!startTime || !endTime) {
      Alert.alert('Horario invalido', 'Selecione um intervalo valido.');
      return;
    }

    setBookingLoading(true);
    try {
      await createBooking({
        room: selectedRoom,
        meetingDate: selectedDayId,
        startTime,
        endTime,
        description: bookingDescription.trim() || undefined,
      });
      await fetchSchedule();
      Alert.alert('Reserva confirmada', 'Seu agendamento foi registrado.');
      setShowScheduler(false);
      resetScheduler();
    } catch (error) {
      Alert.alert(
        'Erro ao agendar',
        error instanceof Error ? error.message : 'Nao foi possivel criar o agendamento.',
      );
    } finally {
      setBookingLoading(false);
    }
  }, [
    bookingDescription,
    fetchSchedule,
    resetScheduler,
    selectedDayId,
    selectedRoom,
    selectedTimeSlot,
  ]);

  const displayName = profile?.name ?? 'Colaborador';
  const displayRole = (profile?.role ?? 'Colaborador').toUpperCase();
  const greetingName = profile?.name?.split(' ')?.[0];

  if (loadingSchedule) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <LoadingOverlay label="Carregando cronograma..." />
      </SafeAreaView>
    );
  }

  if (loadError) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.errorWrapper}>
          <Text style={styles.errorText}>{loadError}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchSchedule}>
            <Text style={styles.retryText}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom', 'left', 'right']}>
      <View style={styles.pageWrapper}>
        <View style={styles.card}>
          <TopMenu
            name={displayName}
            role={displayRole}
            avatarUrl={profile?.avatarUrl}
            onPress={() => router.push('/profile')}
          />

          <ScrollView
            style={styles.content}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.greeting}>
              {greetingName ? `OlÃ¡, ${greetingName}!` : 'OlÃ¡!'}
            </Text>
            <Text style={styles.subtitle}>
              Aqui estÃ¡ o seu cronograma semanal.
            </Text>

            {schedule.map(item => (
              <TouchableOpacity
                key={item.id}
                style={styles.dayCard}
                onPress={() =>
                  router.push({ pathname: '/day-details', params: { dayId: item.id } })
                }
              >
                <View style={styles.dayRow}>
                  <View style={styles.dayInitialCircle}>
                    <Text style={styles.dayInitial}>{item.initial}</Text>
                  </View>
                  <View style={styles.dayInfo}>
                    <Text style={styles.dayTitle}>{item.day}</Text>
                    <Text style={styles.dayDescription}>{item.description}</Text>
                  </View>
                  <View style={styles.playCircle}>
                    <Ionicons name="play" size={16} color="#fff" />
                  </View>
                </View>
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={styles.scheduleButton}
              onPress={() => {
                resetScheduler();
                setShowScheduler(true);
              }}
            >
              <Ionicons name="add-circle-outline" size={18} />
              <Text style={styles.scheduleButtonText}>Agendar sala de reuniÃ£o</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
        {!showScheduler && (
          <BottomMenu
            items={bottomMenuItems}
            activeKey={activeTab}
            onTabPress={tabKey => {
              setActiveTab(tabKey);
              if (tabKey === 'home') return;
              if (tabKey === 'translate') {
              router.push('/chat-ai');
            } else if (tabKey === 'hand') {
              router.push('/chat-support');
            }
          }}
            style={[styles.bottomMenu, { bottom: Math.max(insets.bottom, 32) }]}
          />
        )}
      </View>
      {showScheduler && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <ScrollView
              style={styles.modalScroll}
              contentContainerStyle={{ paddingBottom: 16 }}
              showsVerticalScrollIndicator={false}
            >
              <Text style={styles.modalTitle}>Agendar sala</Text>
              <Text style={styles.modalLabel}>Sala disponÃ­vel</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.roomScrollContent}
              >
                {roomOptions.map(room => (
                  <TouchableOpacity
                    key={room}
                    style={[
                      styles.modalOption,
                      styles.roomOption,
                      selectedRoom === room && styles.modalOptionActive,
                    ]}
                    onPress={() => setSelectedRoom(room)}
                  >
                    <Text style={styles.modalOptionText}>{room}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.modalLabel}>Dia</Text>
              {schedule.map(day => {
                const isSelected = selectedDayId === day.id;
                return (
                  <TouchableOpacity
                    key={day.id}
                    style={[styles.modalOption, isSelected && styles.modalOptionActive]}
                    onPress={() => setSelectedDayId(isSelected ? null : day.id)}
                  >
                    <Text style={styles.modalOptionText}>{day.day}</Text>
                  </TouchableOpacity>
                );
              })}
              <Text style={styles.modalLabel}>Horário</Text>
              {timeOptions.map(slot => {
                const isSelected = selectedTimeSlot === slot;
                return (
                  <TouchableOpacity
                    key={slot}
                    style={[styles.modalOption, isSelected && styles.modalOptionActive]}
                    onPress={() => setSelectedTimeSlot(isSelected ? null : slot)}
                  >
                    <Text style={styles.modalOptionText}>{slot}</Text>
                  </TouchableOpacity>
                );
              })}
              <Text style={styles.modalLabel}>Descricao (opcional)</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Ex.: reuniao do squad"
                placeholderTextColor={COLORS.textSecondary}
                value={bookingDescription}
                onChangeText={setBookingDescription}
              />
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancel}
                onPress={() => {
                  setShowScheduler(false);
                }}
              >
                <Text style={styles.modalCancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.modalConfirm,
                  !(selectedRoom && selectedDayId && selectedTimeSlot) &&
                    styles.modalConfirmDisabled,
                  bookingLoading && styles.modalConfirmDisabled,
                ]}
                disabled={bookingLoading || !(selectedRoom && selectedDayId && selectedTimeSlot)}
                onPress={handleConfirmBooking}
              >
                <Text style={styles.modalConfirmText}>
                  {bookingLoading ? 'Agendando...' : 'Confirmar'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
};

export default HomeScheduleScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.card,
  },
  pageWrapper: {
    flex: 1,
    position: 'relative',
  },
  card: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    overflow: 'hidden',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 180,
  },
  greeting: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 16,
  },
  dayCard: {
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dayInitialCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.muted,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  dayInitial: {
    fontWeight: '700',
    color: COLORS.accentDark,
  },
  dayInfo: {
    flex: 1,
  },
  dayTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  dayDescription: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  playCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
    backgroundColor: COLORS.accentDark,
  },
  scheduleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    paddingVertical: 8,
  },
  scheduleButtonText: {
    marginLeft: 6,
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  errorWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    backgroundColor: COLORS.background,
  },
  errorText: {
    color: COLORS.card,
    fontSize: 15,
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
  bottomMenu: {
    // position: 'absolute',
    marginHorizontal: 16,
    marginBottom: 12,
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  modalCard: {
    width: '100%',
    maxHeight: '85%',
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 20,
  },
  modalScroll: {
    maxHeight: '80%',
  },
  roomScrollContent: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 8,
  },
  roomOption: {
    marginRight: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 12,
  },
  modalLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginTop: 12,
    marginBottom: 6,
  },
  modalOption: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 6,
  },
  modalOptionActive: {
    backgroundColor: COLORS.surfaceAlt,
    borderColor: COLORS.accent,
  },
  modalOptionText: {
    color: COLORS.textPrimary,
    fontSize: 13,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    gap: 12,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 10,
    backgroundColor: COLORS.surfaceAlt,
    color: COLORS.textPrimary,
  },
  modalCancel: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  modalCancelText: {
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  modalConfirm: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
  },
  modalConfirmDisabled: {
    opacity: 0.5,
  },
  modalConfirmText: {
    color: COLORS.card,
    fontWeight: '600',
  },
});

