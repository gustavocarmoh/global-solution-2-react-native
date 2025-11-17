import { apiClient, getApiErrorMessage } from './api-client';

const DEFAULT_AVATAR_URL = 'https://i.pravatar.cc/300?img=47';

type ApiAvailability = Record<string, string[] | undefined>;

type ApiProfile = {
  id: string;
  email: string;
  name: string;
  role: string;
  age: number;
  availability?: ApiAvailability;
  profilePhoto?: string;
  manager?: string;
};

const DAY_MAPPINGS = [
  { api: 'monday', label: 'Seg' },
  { api: 'tuesday', label: 'Ter' },
  { api: 'wednesday', label: 'Qua' },
  { api: 'thursday', label: 'Qui' },
  { api: 'friday', label: 'Sex' },
  { api: 'saturday', label: 'Sab' },
  { api: 'sunday', label: 'Dom' },
] as const;

export type AvailabilitySlot = {
  start: string;
  end: string;
  active: boolean;
};

export type AvailabilityMap = Record<string, AvailabilitySlot>;

export type UserProfile = {
  id: string;
  email: string;
  name: string;
  role: string;
  age: number;
  availability: AvailabilityMap;
  avatarUrl: string;
  manager?: string;
};

const normalizeAvailability = (availability?: ApiAvailability): AvailabilityMap => {
  const normalized: AvailabilityMap = {};
  DAY_MAPPINGS.forEach(({ api, label }) => {
    const slots = availability?.[api];
    if (!slots || slots.length === 0) {
      return;
    }
    const [start = '09:00', end = '18:00'] = slots[0]?.split('-') ?? [];
    normalized[label] = {
      start,
      end,
      active: true,
    };
  });
  return normalized;
};

const denormalizeAvailability = (availability: AvailabilityMap): ApiAvailability => {
  const result: ApiAvailability = {};
  DAY_MAPPINGS.forEach(({ api, label }) => {
    const slot = availability[label];
    if (slot?.active && slot.start && slot.end) {
      result[api] = [`${slot.start}-${slot.end}`];
    } else {
      result[api] = [];
    }
  });
  return result;
};

const normalizeProfile = (profile: ApiProfile): UserProfile => ({
  id: profile.id,
  email: profile.email,
  name: profile.name,
  role: profile.role ?? 'Colaborador',
  age: profile.age ?? 0,
  availability: normalizeAvailability(profile.availability),
  avatarUrl: profile.profilePhoto ?? DEFAULT_AVATAR_URL,
  manager: profile.manager,
});

export const getUserProfile = async (): Promise<UserProfile> => {
  try {
    const { data } = await apiClient.get<ApiProfile>('/profile/me');
    return normalizeProfile(data);
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'Nao foi possivel carregar o perfil.'));
  }
};

export type UpdateProfilePayload = {
  name: string;
  role: string;
  age: number;
  availability: AvailabilityMap;
  profilePhoto?: string;
};

export const updateUserProfile = async (payload: UpdateProfilePayload) => {
  try {
    const body = {
      name: payload.name,
      role: payload.role,
      age: payload.age,
      availability: denormalizeAvailability(payload.availability),
      profilePhoto: payload.profilePhoto,
    };
    const { data } = await apiClient.put<ApiProfile>('/profile/me', body);
    return normalizeProfile(data);
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'Nao foi possivel salvar o perfil.'));
  }
};
