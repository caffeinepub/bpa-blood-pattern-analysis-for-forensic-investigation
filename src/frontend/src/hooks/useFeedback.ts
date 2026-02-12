import { useMutation } from '@tanstack/react-query';
import { useActor } from './useActor';

export function useRequestChange() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (feedback: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.requestChange(feedback);
    },
  });
}
