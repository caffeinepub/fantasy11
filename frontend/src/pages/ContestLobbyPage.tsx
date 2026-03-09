import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetMatches, useGetContestsByMatch } from '../hooks/useFantasyQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Trophy, Users, DollarSign, Loader2 } from 'lucide-react';

export default function ContestLobbyPage() {
  const { matchId } = useParams({ from: '/match/$matchId/contests' });
  const { data: matches } = useGetMatches();
  const { data: contests, isLoading } = useGetContestsByMatch(BigInt(matchId));
  const navigate = useNavigate();

  const match = matches?.find((m) => m.id.toString() === matchId);

  return (
    <div className="container mx-auto px-4 py-8">
      <Button variant="ghost" onClick={() => navigate({ to: '/' })} className="mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Matches
      </Button>

      {match && (
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">{match.team1} vs {match.team2}</h1>
          <p className="text-muted-foreground">Choose a contest to join</p>
        </div>
      )}

      {isLoading ? (
        <div className="text-center py-12">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
        </div>
      ) : contests && contests.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {contests.map((contest) => (
            <Card key={contest.id.toString()} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-primary" />
                  Contest #{contest.id.toString()}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Entry Fee</span>
                    <span className="font-semibold">{contest.entryFee.toString()} credits</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Prize Pool</span>
                    <span className="font-semibold text-primary">{contest.prizePool.toString()} credits</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <Button
                    className="w-full"
                    onClick={() => navigate({ to: '/contest/$contestId', params: { contestId: contest.id.toString() } })}
                  >
                    View Details
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <Trophy className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No contests available for this match.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
