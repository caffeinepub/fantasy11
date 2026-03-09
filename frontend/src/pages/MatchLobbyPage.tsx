import { useGetMatches } from '../hooks/useFantasyQueries';
import { useCreateDemoData } from '../hooks/useFantasyMutations';
import { useNavigate } from '@tanstack/react-router';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, Trophy, Loader2 } from 'lucide-react';
import { useCurrentUser } from '../hooks/useCurrentUser';

export default function MatchLobbyPage() {
  const { data: matches, isLoading } = useGetMatches();
  const createDemo = useCreateDemoData();
  const navigate = useNavigate();
  const { isAdmin } = useCurrentUser();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming':
        return 'default';
      case 'live':
        return 'destructive';
      case 'completed':
        return 'secondary';
      default:
        return 'default';
    }
  };

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) * 1000);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="min-h-screen">
      <div className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-accent/10">
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <img
              src="/assets/generated/fantasy11-hero.dim_1600x600.png"
              alt="Fantasy11 Hero"
              className="w-full h-48 object-cover rounded-lg shadow-lg"
            />
            <h1 className="text-4xl md:text-5xl font-bold text-foreground">
              Build Your Dream Team
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Join contests, pick your players, and compete for glory in the ultimate fantasy sports experience.
            </p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-foreground">Upcoming Matches</h2>
          {isAdmin && (
            <Button onClick={() => createDemo.mutate()} disabled={createDemo.isPending} variant="outline">
              {createDemo.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                'Create Demo Data'
              )}
            </Button>
          )}
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
            <p className="text-muted-foreground mt-4">Loading matches...</p>
          </div>
        ) : matches && matches.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {matches.map((match) => (
              <Card key={match.id.toString()} className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardHeader>
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant={getStatusColor(match.status)}>{match.status}</Badge>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4 mr-1" />
                      {formatDate(match.startTime)}
                    </div>
                  </div>
                  <CardTitle className="text-xl">{match.team1} vs {match.team2}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button
                    className="w-full"
                    onClick={() => navigate({ to: '/match/$matchId/contests', params: { matchId: match.id.toString() } })}
                  >
                    <Trophy className="mr-2 h-4 w-4" />
                    View Contests
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <Trophy className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No matches available yet.</p>
              {isAdmin && (
                <Button onClick={() => createDemo.mutate()} className="mt-4">
                  Create Demo Data
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
