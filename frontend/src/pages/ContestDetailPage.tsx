import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetMatches } from '../hooks/useFantasyQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Trophy } from 'lucide-react';
import { useActor } from '../hooks/useActor';
import { useQuery } from '@tanstack/react-query';
import type { Contest } from '../backend';

export default function ContestDetailPage() {
  const { contestId } = useParams({ from: '/contest/$contestId' });
  const { data: matches } = useGetMatches();
  const { actor, isFetching } = useActor();
  const navigate = useNavigate();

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

  if (!contest) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p className="text-center text-muted-foreground">Contest not found</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Button variant="ghost" onClick={() => navigate({ to: '/' })} className="mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back
      </Button>

      <div className="max-w-2xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2">
              <Trophy className="h-6 w-6 text-primary" />
              Contest #{contest.id.toString()}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Entry Fee</p>
                <p className="text-2xl font-bold">{contest.entryFee.toString()}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Prize Pool</p>
                <p className="text-2xl font-bold text-primary">{contest.prizePool.toString()}</p>
              </div>
            </div>

            <div className="space-y-3">
              <Button
                className="w-full"
                size="lg"
                onClick={() => navigate({ to: '/contest/$contestId/team', params: { contestId: contest.id.toString() } })}
              >
                Build Team & Join
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={() =>
                  navigate({ to: '/contest/$contestId/leaderboard', params: { contestId: contest.id.toString() } })
                }
              >
                View Leaderboard
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
