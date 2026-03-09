import type { Player } from '../backend';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export interface TeamStats {
  totalPlayers: number;
  totalCredits: number;
  batsmen: number;
  bowlers: number;
  allrounders: number;
  wicketkeepers: number;
}

const CONSTRAINTS = {
  TOTAL_PLAYERS: 11,
  MAX_CREDITS: 100,
  BATSMEN: { min: 3, max: 6 },
  BOWLERS: { min: 3, max: 6 },
  ALLROUNDERS: { min: 1, max: 4 },
  WICKETKEEPERS: { min: 1, max: 2 },
};

export function getTeamStats(players: Player[], selectedIds: bigint[]): TeamStats {
  const selectedPlayers = players.filter((p) => selectedIds.some((id) => id === p.id));

  const stats: TeamStats = {
    totalPlayers: selectedPlayers.length,
    totalCredits: 0,
    batsmen: 0,
    bowlers: 0,
    allrounders: 0,
    wicketkeepers: 0,
  };

  for (const player of selectedPlayers) {
    stats.totalCredits += Number(player.credit);
    switch (player.role) {
      case 'batsman':
        stats.batsmen++;
        break;
      case 'bowler':
        stats.bowlers++;
        break;
      case 'allrounder':
        stats.allrounders++;
        break;
      case 'wicketkeeper':
        stats.wicketkeepers++;
        break;
    }
  }

  return stats;
}

export function validateTeam(players: Player[], selectedIds: bigint[]): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const stats = getTeamStats(players, selectedIds);

  // Total players check
  if (stats.totalPlayers !== CONSTRAINTS.TOTAL_PLAYERS) {
    errors.push(`Team must have exactly ${CONSTRAINTS.TOTAL_PLAYERS} players (currently ${stats.totalPlayers})`);
  }

  // Credits check
  if (stats.totalCredits > CONSTRAINTS.MAX_CREDITS) {
    errors.push(`Total credits cannot exceed ${CONSTRAINTS.MAX_CREDITS} (currently ${stats.totalCredits})`);
  }

  // Role constraints
  if (stats.batsmen < CONSTRAINTS.BATSMEN.min || stats.batsmen > CONSTRAINTS.BATSMEN.max) {
    errors.push(`Must have ${CONSTRAINTS.BATSMEN.min}-${CONSTRAINTS.BATSMEN.max} batsmen (currently ${stats.batsmen})`);
  }

  if (stats.bowlers < CONSTRAINTS.BOWLERS.min || stats.bowlers > CONSTRAINTS.BOWLERS.max) {
    errors.push(`Must have ${CONSTRAINTS.BOWLERS.min}-${CONSTRAINTS.BOWLERS.max} bowlers (currently ${stats.bowlers})`);
  }

  if (stats.allrounders < CONSTRAINTS.ALLROUNDERS.min || stats.allrounders > CONSTRAINTS.ALLROUNDERS.max) {
    errors.push(
      `Must have ${CONSTRAINTS.ALLROUNDERS.min}-${CONSTRAINTS.ALLROUNDERS.max} allrounders (currently ${stats.allrounders})`
    );
  }

  if (stats.wicketkeepers < CONSTRAINTS.WICKETKEEPERS.min || stats.wicketkeepers > CONSTRAINTS.WICKETKEEPERS.max) {
    errors.push(
      `Must have ${CONSTRAINTS.WICKETKEEPERS.min}-${CONSTRAINTS.WICKETKEEPERS.max} wicketkeepers (currently ${stats.wicketkeepers})`
    );
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}
