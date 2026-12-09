import { useQuery } from '@tanstack/react-query';
import api from '../lib/api';

const useRecommendations = (enabled = true) => {
  return useQuery({
    queryKey: ['recommendations'],
    queryFn: async () => {
      const { data } = await api.get('/api/recommendations', { enabled });
      return data;
    },
    enabled,
    staleTime: 60 * 1000,
  });
};

export default useRecommendations;