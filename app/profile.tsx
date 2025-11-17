import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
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
import { SafeAreaView } from 'react-native-safe-area-context';

import LoadingOverlay from '../components/ui/loading-overlay';
import { COLORS } from '../constants/colors';
import { useNavigationBarStyle } from '../hooks/use-navigation-bar-style';
import type { AvailabilityMap } from '../services/profile';
import { getUserProfile, updateUserProfile } from '../services/profile';

const WEEK_DAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab', 'Dom'];

const ProfileScreen: React.FC = () => {
  const router = useRouter();
  useNavigationBarStyle(COLORS.background, 'light');

  const [avatarUri, setAvatarUri] = useState('https://i.pravatar.cc/300?img=47');
  const [email, setEmail] = useState('');
  const [age, setAge] = useState('');
  const [manager, setManager] = useState('');
  const [availability, setAvailability] = useState<AvailabilityMap>({});
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const profile = await getUserProfile();
      setEmail(profile.email);
      setAge(profile.age ? String(profile.age) : '');
      setManager(profile.manager ?? '');
      setAvailability(profile.availability);
      setAvatarUri(profile.avatarUrl);
      setName(profile.name);
      setRole(profile.role);
    } catch (err) {
      setError('Nao foi possivel carregar o perfil.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const toggleDay = useCallback((day: string) => {
    setAvailability(prev => ({
      ...prev,
      [day]: {
        ...(prev[day] ?? { start: '08:00', end: '17:00', active: false }),
        active: !prev[day]?.active,
      },
    }));
  }, []);

  const updateTime = useCallback((day: string, field: 'start' | 'end', value: string) => {
    setAvailability(prev => ({
      ...prev,
      [day]: {
        ...(prev[day] ?? { start: '08:00', end: '17:00', active: true }),
        [field]: value,
      },
    }));
  }, []);

  const handlePickAvatar = useCallback(async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permissao necessaria', 'Precisamos de acesso as fotos para continuar.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      setAvatarUri(result.assets[0].uri);
    }
  }, []);

  const handleSave = useCallback(async () => {
    setSaving(true);
    try {
      await updateUserProfile({
        name,
        role,
        age: Number(age) || 0,
        availability,
        profilePhoto: avatarUri,
      });
      Alert.alert('Perfil atualizado', 'Suas informacoes foram salvas.');
      await loadProfile();
    } catch (err) {
      Alert.alert(
        'Erro ao salvar',
        err instanceof Error ? err.message : 'Nao foi possivel salvar as alteracoes.',
      );
    } finally {
      setSaving(false);
    }
  }, [age, availability, avatarUri, loadProfile, name, role]);

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <LoadingOverlay label='Carregando perfil...' />
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.errorWrapper}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={loadProfile}>
            <Text style={styles.retryText}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name='chevron-back' size={22} color={COLORS.card} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Perfil</Text>
        <View style={{ width: 32 }} />
      </View>

      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={80}
      >
        <ScrollView
          style={styles.content}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 64 }}
          keyboardShouldPersistTaps='handled'
        >
          <View style={styles.profileCard}>
            <TouchableOpacity
              style={styles.avatarWrapper}
              onPress={handlePickAvatar}
              activeOpacity={0.85}
            >
              <View style={styles.avatarInner}>
                <Image source={{ uri: avatarUri }} style={styles.avatar} />
              </View>
              <View style={styles.editBadge}>
                <Ionicons name='pencil' size={16} color={COLORS.textPrimary} />
              </View>
            </TouchableOpacity>

            <Text style={styles.name}>{name || 'Colaborador'}</Text>
            <View style={styles.roleTag}>
              <Text style={styles.roleText}>{role || 'Colaborador'}</Text>
            </View>
          </View>

          <View style={styles.formCard}>
            <Text style={styles.label}>Nome completo</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder='Maria Silva'
              placeholderTextColor={COLORS.textSecondary}
            />

            <Text style={styles.label}>Cargo</Text>
            <TextInput
              style={styles.input}
              value={role}
              onChangeText={setRole}
              placeholder='Product Manager'
              placeholderTextColor={COLORS.textSecondary}
            />

            <Text style={styles.label}>E-mail</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              keyboardType='email-address'
              autoCapitalize='none'
              placeholderTextColor={COLORS.textSecondary}
            />

            <Text style={styles.label}>Idade</Text>
            <TextInput
              style={styles.input}
              value={age}
              onChangeText={setAge}
              keyboardType='number-pad'
              inputMode='numeric'
              maxLength={3}
              placeholder='21'
              placeholderTextColor={COLORS.textSecondary}
            />

            <Text style={styles.label}>Responde a</Text>
            <TextInput
              style={styles.input}
              value={manager}
              onChangeText={setManager}
              placeholderTextColor={COLORS.textSecondary}
            />

            <Text style={styles.label}>Disponibilidade</Text>
            <View style={styles.daysRow}>
              {WEEK_DAYS.map(day => {
                const active = availability[day]?.active;
                return (
                  <TouchableOpacity
                    key={day}
                    style={[styles.dayChip, active && styles.dayChipActive]}
                    onPress={() => toggleDay(day)}
                  >
                    <Text style={[styles.dayChipText, active && styles.dayChipTextActive]}>
                      {day}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {WEEK_DAYS.filter(day => availability[day]?.active).map(day => (
              <View key={day} style={styles.dayTimeBlock}>
                <Text style={styles.dayBlockTitle}>{day}</Text>
                <View style={styles.timeRow}>
                  <View style={styles.timeInputWrapper}>
                    <Text style={styles.timeLabel}>Inicio</Text>
                    <TextInput
                      style={styles.timeInput}
                      value={availability[day].start}
                      onChangeText={value => updateTime(day, 'start', value)}
                      keyboardType='numbers-and-punctuation'
                      placeholder='08:00'
                      placeholderTextColor={COLORS.textSecondary}
                    />
                  </View>
                  <View style={styles.timeInputWrapper}>
                    <Text style={styles.timeLabel}>Fim</Text>
                    <TextInput
                      style={styles.timeInput}
                      value={availability[day].end}
                      onChangeText={value => updateTime(day, 'end', value)}
                      keyboardType='numbers-and-punctuation'
                      placeholder='17:00'
                      placeholderTextColor={COLORS.textSecondary}
                    />
                  </View>
                </View>
              </View>
            ))}

            <TouchableOpacity
              style={[styles.saveButton, saving && styles.saveButtonDisabled]}
              onPress={handleSave}
              disabled={saving}
            >
              <Text style={styles.saveButtonText}>
                {saving ? 'Salvando...' : 'Salvar alteracoes'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.card,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  backButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: COLORS.card,
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  keyboard: {
    flex: 1,
  },
  profileCard: {
    marginHorizontal: 20,
    marginBottom: 18,
    paddingVertical: 24,
    borderRadius: 20,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  avatarWrapper: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 12,
  },
  avatarInner: {
    flex: 1,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: COLORS.accent,
    overflow: 'hidden',
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  editBadge: {
    position: 'absolute',
    right: 6,
    bottom: 6,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  name: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  roleTag: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 18,
    paddingVertical: 6,
    borderRadius: 999,
  },
  roleText: {
    color: COLORS.card,
    fontWeight: '600',
    fontSize: 13,
  },
  formCard: {
    marginHorizontal: 20,
    padding: 20,
    borderRadius: 20,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  label: {
    fontSize: 13,
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  input: {
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    color: COLORS.textPrimary,
  },
  daysRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  dayChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  dayChipActive: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  dayChipText: {
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  dayChipTextActive: {
    color: COLORS.card,
  },
  dayTimeBlock: {
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  dayBlockTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  timeRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  timeInputWrapper: {
    flex: 1,
  },
  timeLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 6,
  },
  timeInput: {
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    color: COLORS.textPrimary,
  },
  saveButton: {
    backgroundColor: COLORS.accent,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: COLORS.card,
    fontWeight: '600',
    fontSize: 15,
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
