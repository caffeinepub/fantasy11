import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetMatches } from '../hooks/useFantasyQueries';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Trophy } from 'lucide-react';

export default function MatchDetailPage() {
  const { matchId } = useParams({ from: '/match/$matchId' });
  const { data: matches } = useGetMatches();
  const navigate = useNavigate();

  const match = matches?.find((m) => m.id.toString() === matchId);

  if (!match) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p className="text-center text-muted-foreground">Match not found</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Button variant="ghost" onClick={() => navigate({ to: '/' })} className="mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Matches
      </Button>

      <Card>
        <CardHeader>
          <CardTitle className="text-3xl">{match.team1} vs {match.team2}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <span className="text-muted-foreground">Status:</span>
            <span className="font-semibold capitalize">{match.status}</span>
          </div>
          <Button
            onClick={() => navigate({ to: '/match/$matchId/contests', params: { matchId: match.id.toString() } })}
            size="lg"
          >
            <Trophy className="mr-2 h-5 w-5" />
            View Contests
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
