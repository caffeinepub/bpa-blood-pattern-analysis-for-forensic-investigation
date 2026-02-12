import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { AnalysisResult } from '../backend';

export function useGetUserAnalyses() {
  const { actor, isFetching } = useActor();

  return useQuery<AnalysisResult[]>({
    queryKey: ['userAnalyses'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUserAnalyses();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSaveAnalysis() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (result: AnalysisResult) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveAnalysis(result);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userAnalyses'] });
    },
  });
}
