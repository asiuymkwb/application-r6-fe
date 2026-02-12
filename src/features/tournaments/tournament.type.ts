export type TournamentStatus = "pending" | "ongoing" | "completed";

export type Tournament = {
  id: number;
  name: string;
  date: string;
  status: TournamentStatus;
  winnerTeamId?: number | null;
  createdAt?: string;
};

export type ServerTournament = {
  id: number;
  name: string;
  date: string;
  status: TournamentStatus;
  winner_team_id?: number | null;
  created_at?: string;
};

export function serverTournamentToTournament(
  input: ServerTournament,
): Tournament {
  const tourneyWinner = input.winner_team_id ?? null;
  return {
    id: input.id,
    name: input.name,
    date: input.date,
    status: input.status,
    winnerTeamId: tourneyWinner !== null ? Number(tourneyWinner) : null,
    createdAt: input.created_at,
  };
}

export function tournamentToServerTournament(
  input: Partial<Tournament>,
): Partial<ServerTournament> {
  return {
    name: input.name,
    date: input.date,
    status: input.status,
    winner_team_id: input.winnerTeamId ?? undefined,
  };
}

export const isPowerOfTwo = (value: number) =>
  value > 0 && (value & (value - 1)) === 0;

// Badge status
export const getTournamentStatus = (status: TournamentStatus) => {
  if (status === "pending") {
    return "border-muted-foreground/30 bg-muted/50 text-muted-foreground";
  }
  if (status === "ongoing") {
    return "border-primary bg-primary text-primary-foreground";
  }
  return "border-red-800 bg-red-900 text-red-100";
};
