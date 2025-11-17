import { useQuery } from '@tanstack/react-query';

import { getUserProfile, type UserProfile } from '../services/profile';

export const useUserProfile = () => {
  const {
    data,
    error,
    isPending,
    isFetching,
    refetch,
  } = useQuery<UserProfile>({
    queryKey: ['profile'],
    queryFn: getUserProfile,
    staleTime: 5 * 60 * 1000,
  });

  const errorMessage = error
    ? error instanceof Error
      ? error.message
      : 'Nao foi possivel carregar o perfil do usuario.'
    : null;

  return {
    profile: data ?? null,
    loading: isPending || isFetching,
    error: errorMessage,
    refreshProfile: () => refetch({ throwOnError: false }),
  };
};
