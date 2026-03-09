import { useState } from 'react';
import { useGetMatches, useGetPlayers } from '../../hooks/useFantasyQueries';
import { useSubmitMatchResults } from '../../hooks/useFantasyMutations';
import AdminGuard from '../../components/auth/AdminGuard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Save } from 'lucide-react';

export default function AdminScoringPage() {
  const { data: matches } = useGetMatches();
  const { data: players } = useGetPlayers();
  const submitResults = useSubmitMatchResults();
  const [selectedMatchId, setSelectedMatchId] = useState<string>('');
  const [playerScores, setPlayerScores] = useState<Record<string, string>>({});

  const handleScoreChange = (playerId: string, score: string) => {
    setPlayerScores((prev) => ({ ...prev, [playerId]: score }));
  };

  const handleSubmit = async () => {
    if (!selectedMatchId) return;

    const scores: [bigint, bigint][] = Object.entries(playerScores)
      .filter(([_, score]) => score && !isNaN(Number(score)))
      .map(([playerId, score]) => [BigInt(playerId), BigInt(score)]);

    await submitResults.mutateAsync({
      matchId: BigInt(selectedMatchId),
      playerScores: scores,
    });

    setPlayerScores({});
  };

  return (
    <AdminGuard>
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">Admin Scoring</h1>
          <p className="text-muted-foreground">Submit player scores for completed matches</p>
        </div>

        <div className="max-w-3xl mx-auto space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Select Match</CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={selectedMatchId} onValueChange={setSelectedMatchId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a match" />
                </SelectTrigger>
                <SelectContent>
                  {matches?.map((match) => (
                    <SelectItem key={match.id.toString()} value={match.id.toString()}>
                      {match.team1} vs {match.team2}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {selectedMatchId && (
            <Card>
              <CardHeader>
                <CardTitle>Player Scores</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {players?.map((player) => (
                  <div key={player.id.toString()} className="flex items-center gap-4">
                    <Label className="flex-1">{player.name}</Label>
                    <Input
                      type="number"
                      placeholder="Score"
                      value={playerScores[player.id.toString()] || ''}
                      onChange={(e) => handleScoreChange(player.id.toString(), e.target.value)}
                      className="w-32"
                    />
                  </div>
                ))}
                <Button onClick={handleSubmit} disabled={submitResults.isPending} className="w-full mt-6">
                  {submitResults.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      Submit Scores
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </AdminGuard>
  );
}
