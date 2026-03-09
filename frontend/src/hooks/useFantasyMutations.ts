import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { toast } from 'sonner';

export function useSubmitTeam() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ contestId, playerIds }: { contestId: bigint; playerIds: bigint[] }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.submitTeam(contestId, playerIds);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userEntries'] });
      toast.success('Team submitted successfully!');
    },
    onError: (error: Error) => {
      const message = error.message || 'Failed to submit team';
      toast.error(message);
    },
  });
}

export function useSubmitMatchResults() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ matchId, playerScores }: { matchId: bigint; playerScores: [bigint, bigint][] }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.submitMatchResults(matchId, playerScores);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaderboard'] });
      queryClient.invalidateQueries({ queryKey: ['userEntries'] });
      toast.success('Match results submitted successfully!');
    },
    onError: (error: Error) => {
      const message = error.message || 'Failed to submit match results';
      toast.error(message);
    },
  });
}

export function useCreateDemoData() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.createDemoData();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['matches'] });
      queryClient.invalidateQueries({ queryKey: ['players'] });
      queryClient.invalidateQueries({ queryKey: ['contests'] });
      toast.success('Demo data created successfully!');
    },
    onError: (error: Error) => {
      const message = error.message || 'Failed to create demo data';
      toast.error(message);
    },
  });
}

export function useSaveUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (name: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile({ name });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
    onError: (error: Error) => {
      const message = error.message || 'Failed to save profile';
      toast.error(message);
    },
  });
}
