import { useQuery } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Match, Contest, Player, UserEntry } from '../backend';

export function useGetMatches() {
  const { actor, isFetching } = useActor();

  return useQuery<Match[]>({
    queryKey: ['matches'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMatches();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetContestsByMatch(matchId: bigint | undefined) {
  const { actor, isFetching } = useActor();

  return useQuery<Contest[]>({
    queryKey: ['contests', matchId?.toString()],
    queryFn: async () => {
      if (!actor || !matchId) return [];
      return actor.getContestsByMatch(matchId);
    },
    enabled: !!actor && !isFetching && matchId !== undefined,
  });
}

export function useGetPlayers() {
  const { actor, isFetching } = useActor();

  return useQuery<Player[]>({
    queryKey: ['players'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getPlayers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetUserEntries() {
  const { actor, isFetching } = useActor();

  return useQuery<UserEntry[]>({
    queryKey: ['userEntries'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUserEntries();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetLeaderboard(contestId: bigint | undefined) {
  const { actor, isFetching } = useActor();

  return useQuery<UserEntry[]>({
    queryKey: ['leaderboard', contestId?.toString()],
    queryFn: async () => {
      if (!actor || !contestId) return [];
      return actor.getLeaderboard(contestId);
    },
    enabled: !!actor && !isFetching && contestId !== undefined,
  });
}
