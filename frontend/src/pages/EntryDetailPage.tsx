import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetUserEntries, useGetPlayers, useGetMatches } from '../hooks/useFantasyQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Trophy } from 'lucide-react';
import RoleIcon from '../components/fantasy/RoleIcon';

export default function EntryDetailPage() {
  const { entryId } = useParams({ from: '/entry/$entryId' });
  const { data: entries } = useGetUserEntries();
  const { data: players } = useGetPlayers();
  const { data: matches } = useGetMatches();
  const navigate = useNavigate();

  const entry = entries?.find((e) => e.id.toString() === entryId);
  const match = matches?.find((m) => m.id === entry?.matchId);
  const selectedPlayers = players?.filter((p) => entry?.playerIds.some((id) => id === p.id)) || [];

  if (!entry) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p className="text-center text-muted-foreground">Entry not found</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Button variant="ghost" onClick={() => navigate({ to: '/my-entries' })} className="mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to My Entries
      </Button>

      <div className="max-w-3xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">
              {match ? `${match.team1} vs ${match.team2}` : 'Match Details'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Contest</p>
                <p className="text-lg font-bold">#{entry.contestId.toString()}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Score</p>
                <p className="text-lg font-bold text-primary">{entry.score.toString()} pts</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Players</p>
                <p className="text-lg font-bold">{entry.playerIds.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Your Team</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {selectedPlayers.map((player) => (
                <div
                  key={player.id.toString()}
                  className="flex items-center justify-between p-3 rounded-lg border bg-muted/50"
                >
                  <div className="flex items-center gap-3">
                    <RoleIcon role={player.role} />
                    <div>
                      <p className="font-medium">{player.name}</p>
                      <p className="text-sm text-muted-foreground capitalize">{player.role}</p>
                    </div>
                  </div>
                  <Badge variant="outline">{player.credit.toString()} cr</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Button
          variant="outline"
          className="w-full"
          onClick={() =>
            navigate({ to: '/contest/$contestId/leaderboard', params: { contestId: entry.contestId.toString() } })
          }
        >
          <Trophy className="mr-2 h-4 w-4" />
          View Leaderboard
        </Button>
      </div>
    </div>
  );
}
