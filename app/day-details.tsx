import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import LoadingOverlay from '../components/ui/loading-overlay';
import TopMenu from '../components/ui/top-menu';
import { COLORS } from '../constants/colors';
import type { DaySchedule } from '../constants/schedule';
import { useNavigationBarStyle } from '../hooks/use-navigation-bar-style';
import { useUserProfile } from '../hooks/use-user-profile';
import { cancelBooking, getSchedule } from '../services/app-data';

const DayDetailsScreen: React.FC = () => {
  useNavigationBarStyle(COLORS.background, 'light');
  const router = useRouter();
  const { dayId } = useLocalSearchParams<{ dayId?: string }>();
  const [schedule, setSchedule] = useState<DaySchedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { profile } = useUserProfile();
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const data = await getSchedule();
        if (isMounted) {
          setSchedule(data);
        }
      } catch (err) {
        if (isMounted) {
          setError('Não foi possível carregar os detalhes do dia.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    })();
    return () => {
      isMounted = false;
    };
  }, []);

  const day = useMemo(() => schedule.find(item => item.id === dayId), [schedule, dayId]);
  const displayName = profile?.name ?? 'Colaborador';
  const displayRole = (profile?.role ?? 'Colaborador').toUpperCase();

  const performCancel = useCallback(
    async (eventId: string) => {
      setCancellingId(eventId);
      try {
        await cancelBooking(eventId);
        const updated = await getSchedule(true);
        setSchedule(updated);
      } catch (err) {
        Alert.alert(
          'Erro ao cancelar',
          err instanceof Error ? err.message : 'Nao foi possivel cancelar o agendamento.',
        );
      } finally {
        setCancellingId(null);
      }
    },
    [],
  );

  const handleCancelEvent = useCallback(
    (eventId: string) => {
      Alert.alert('Cancelar agendamento', 'Deseja cancelar este horario?', [
        { text: 'Nao', style: 'cancel' },
        { text: 'Sim', style: 'destructive', onPress: () => performCancel(eventId) },
      ]);
    },
    [performCancel],
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <LoadingOverlay label="Carregando cronograma..." />
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.errorWrapper}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => router.back()}>
            <Text style={styles.retryText}>Voltar</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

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
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="chevron-back" size={20} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerText}>
            {day ? `Cronograma de ${day.day}.` : 'Cronograma'}
          </Text>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {day?.events.length ? (
            day.events.map(event => (
              <View key={event.id} style={styles.eventCard}>
                <View style={styles.eventHeader}>
                  <Text style={styles.eventTitle}>{event.title}</Text>
                  <TouchableOpacity
                    accessible
                    accessibilityRole="button"
                    accessibilityLabel="Cancelar agendamento"
                    onPress={() => handleCancelEvent(event.id)}
                    style={styles.cancelButton}
                    disabled={cancellingId === event.id}
                  >
                    {cancellingId === event.id ? (
                      <ActivityIndicator size="small" color={COLORS.textSecondary} />
                    ) : (
                      <Text style={styles.cancelButtonText}>X</Text>
                    )}
                  </TouchableOpacity>
                </View>
                <Text style={styles.eventTime}>{event.time}</Text>
                {event.description ? (
                  <Text style={styles.eventDescription}>{event.description}</Text>
                ) : null}
                {event.participants ? (
                  <Text style={styles.eventParticipants}>Participantes: {event.participants}</Text>
                ) : null}
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>Nenhum evento cadastrado para este dia.</Text>
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

export default DayDetailsScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.card,
  },
  card: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 20,
    borderWidth: 0,
    borderColor: COLORS.border,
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
  backButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    color: COLORS.textPrimary,
    fontWeight: '600',
    marginRight: 32,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  eventCard: {
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
  },
  eventHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  eventTime: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textSecondary,
    marginBottom: 6,
  },
  cancelButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.card,
    marginLeft: 12,
  },
  cancelButtonText: {
    color: COLORS.textSecondary,
    fontWeight: '700',
  },
  eventDescription: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  eventParticipants: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 32,
    color: COLORS.textSecondary,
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
