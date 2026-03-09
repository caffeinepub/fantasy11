import { useState } from 'react';
import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetPlayers, useGetMatches } from '../hooks/useFantasyQueries';
import { useSubmitTeam } from '../hooks/useFantasyMutations';
import { useCurrentUser } from '../hooks/useCurrentUser';
import RequireAuthInline from '../components/auth/RequireAuthInline';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { validateTeam } from '../domain/teamConstraints';
import TeamSummaryPanel from '../components/fantasy/TeamSummaryPanel';
import RoleIcon from '../components/fantasy/RoleIcon';
import { useActor } from '../hooks/useActor';
import { useQuery } from '@tanstack/react-query';
import type { Contest } from '../backend';

export default function TeamBuilderPage() {
  const { contestId } = useParams({ from: '/contest/$contestId/team' });
  const { data: players, isLoading } = useGetPlayers();
  const { data: matches } = useGetMatches();
  const { actor, isFetching } = useActor();
  const submitTeam = useSubmitTeam();
  const navigate = useNavigate();
  const { isAuthenticated } = useCurrentUser();
  const [selectedPlayerIds, setSelectedPlayerIds] = useState<bigint[]>([]);

  // Fetch all contests at once to avoid hooks in loops
  const { data: allContests } = useQuery<Contest[]>({
    queryKey: ['allContests'],
    queryFn: async () => {
      if (!actor || !matches) return [];
      const contestPromises = matches.map((match) => actor.getContestsByMatch(match.id));
      const contestArrays = await Promise.all(contestPromises);
      return contestArrays.flat();
    },
    enabled: !!actor && !isFetching && !!matches && matches.length > 0,
  });

  const contest = allContests?.find((c) => c.id.toString() === contestId);

  const togglePlayer = (playerId: bigint) => {
    setSelectedPlayerIds((prev) =>
      prev.some((id) => id === playerId) ? prev.filter((id) => id !== playerId) : [...prev, playerId]
    );
  };

  const selectedPlayers = players?.filter((p) => selectedPlayerIds.some((id) => id === p.id)) || [];
  const validation = validateTeam(players || [], selectedPlayerIds);

  const handleSubmit = async () => {
    if (!validation.isValid || !isAuthenticated) return;

    try {
      await submitTeam.mutateAsync({
        contestId: BigInt(contestId),
        playerIds: selectedPlayerIds,
      });
      navigate({ to: '/my-entries' });
    } catch (error) {
      // Error handled by mutation
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <Button variant="ghost" onClick={() => navigate({ to: '/contest/$contestId', params: { contestId } })} className="mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Contest
      </Button>

      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Build Your Team</h1>
        <p className="text-muted-foreground">Select 11 players within the budget and role constraints</p>
      </div>

      <RequireAuthInline message="Please sign in to build and submit your team">
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            {isLoading ? (
              <div className="text-center py-12">
                <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
              </div>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle>Available Players</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {players?.map((player) => {
                      const isSelected = selectedPlayerIds.some((id) => id === player.id);
                      return (
                        <div
                          key={player.id.toString()}
                          className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
                            isSelected ? 'bg-primary/10 border-primary' : 'hover:bg-muted'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <Checkbox checked={isSelected} onCheckedChange={() => togglePlayer(player.id)} />
                            <RoleIcon role={player.role} />
                            <div>
                              <p className="font-medium">{player.name}</p>
                              <p className="text-sm text-muted-foreground capitalize">{player.role}</p>
                            </div>
                          </div>
                          <Badge variant="outline">{player.credit.toString()} cr</Badge>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-20">
              <TeamSummaryPanel
                selectedPlayers={selectedPlayers}
                validation={validation}
                onSubmit={handleSubmit}
                isSubmitting={submitTeam.isPending}
              />
            </div>
          </div>
        </div>
      </RequireAuthInline>
    </div>
  );
}
