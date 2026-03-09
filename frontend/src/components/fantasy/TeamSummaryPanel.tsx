import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Users, DollarSign, AlertCircle, CheckCircle2 } from 'lucide-react';
import type { Player } from '../../backend';
import type { ValidationResult } from '../../domain/teamConstraints';
import { getTeamStats } from '../../domain/teamConstraints';

interface TeamSummaryPanelProps {
  selectedPlayers: Player[];
  validation: ValidationResult;
  onSubmit: () => void;
  isSubmitting: boolean;
}

export default function TeamSummaryPanel({ selectedPlayers, validation, onSubmit, isSubmitting }: TeamSummaryPanelProps) {
  const stats = getTeamStats(
    selectedPlayers,
    selectedPlayers.map((p) => p.id)
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Team Summary
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Players</span>
            <Badge variant={stats.totalPlayers === 11 ? 'default' : 'secondary'}>
              {stats.totalPlayers} / 11
            </Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Credits Used</span>
            <Badge variant={stats.totalCredits <= 100 ? 'default' : 'destructive'}>
              {stats.totalCredits} / 100
            </Badge>
          </div>
        </div>

        <div className="border-t pt-3 space-y-2">
          <p className="text-sm font-medium">Role Distribution</p>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Batsmen</span>
              <span className="font-medium">{stats.batsmen}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Bowlers</span>
              <span className="font-medium">{stats.bowlers}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">All-rounders</span>
              <span className="font-medium">{stats.allrounders}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Wicketkeepers</span>
              <span className="font-medium">{stats.wicketkeepers}</span>
            </div>
          </div>
        </div>

        {validation.errors.length > 0 && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <ul className="list-disc list-inside space-y-1 text-xs">
                {validation.errors.map((error, i) => (
                  <li key={i}>{error}</li>
                ))}
              </ul>
            </AlertDescription>
          </Alert>
        )}

        {validation.isValid && stats.totalPlayers === 11 && (
          <Alert>
            <CheckCircle2 className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-600">Team is ready to submit!</AlertDescription>
          </Alert>
        )}

        <Button onClick={onSubmit} disabled={!validation.isValid || isSubmitting} className="w-full" size="lg">
          {isSubmitting ? 'Submitting...' : 'Submit Team'}
        </Button>
      </CardContent>
    </Card>
  );
}
