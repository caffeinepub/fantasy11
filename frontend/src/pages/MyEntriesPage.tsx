import { useGetUserEntries, useGetMatches, useGetContestsByMatch } from '../hooks/useFantasyQueries';
import { useNavigate } from '@tanstack/react-router';
import RequireAuthInline from '../components/auth/RequireAuthInline';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Trophy, Users, Loader2 } from 'lucide-react';

export default function MyEntriesPage() {
  const { data: entries, isLoading } = useGetUserEntries();
  const { data: matches } = useGetMatches();
  const navigate = useNavigate();

  const getMatchName = (matchId: bigint) => {
    const match = matches?.find((m) => m.id === matchId);
    return match ? `${match.team1} vs ${match.team2}` : 'Unknown Match';
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">My Entries</h1>
        <p className="text-muted-foreground">View all your contest entries and teams</p>
      </div>

      <RequireAuthInline message="Please sign in to view your entries">
        {isLoading ? (
          <div className="text-center py-12">
            <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
          </div>
        ) : entries && entries.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {entries.map((entry) => (
              <Card key={entry.id.toString()} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="text-lg">{getMatchName(entry.matchId)}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Contest</span>
                      <span className="font-semibold">#{entry.contestId.toString()}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Score</span>
                      <Badge variant={entry.score > 0n ? 'default' : 'secondary'}>
                        {entry.score.toString()} pts
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Players</span>
                      <span className="font-semibold">{entry.playerIds.length}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => navigate({ to: '/entry/$entryId', params: { entryId: entry.id.toString() } })}
                    >
                      View Team
                    </Button>
                    <Button
                      variant="ghost"
                      className="w-full"
                      onClick={() =>
                        navigate({
                          to: '/contest/$contestId/leaderboard',
                          params: { contestId: entry.contestId.toString() },
                        })
                      }
                    >
                      <Trophy className="mr-2 h-4 w-4" />
                      Leaderboard
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">You haven't joined any contests yet.</p>
              <Button onClick={() => navigate({ to: '/' })}>Browse Matches</Button>
            </CardContent>
          </Card>
        )}
      </RequireAuthInline>
    </div>
  );
}
