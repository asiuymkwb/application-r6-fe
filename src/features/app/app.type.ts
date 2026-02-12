import type { Team } from "@/features/teams/team.type";
import type { Tournament } from "@/features/tournaments/tournament.type";

// Stato base condiviso in tutta l'app.
// Qui teniamo solo i dati che ci servono nelle pagine.
export type AppState = {
  teams: Team[];
  tournaments: Tournament[];
};

// Input dei form / azioni UI.
export type CreateTeamInput = { name: string; icon?: string };
export type UpdateTeamInput = { id: number; name: string; icon?: string };
export type CreateTournamentInput = {
  name: string;
  date: string;
  participantIds: number[];
};
export type UpdateTournamentInput = {
  id: number;
  name: string;
  date: string;
  status: Tournament["status"];
};
export type EnterResultInput = {
  matchId: number;
  score1: number;
  score2: number;
};

export type ActionResult = { ok: boolean; error?: string };
export type CreateTournamentResult = ActionResult & { tournament?: Tournament };

export type AppContextValue = {
  teams: Team[];
  tournaments: Tournament[];
  createTeam: (input: CreateTeamInput) => Promise<ActionResult>;
  updateTeam: (input: UpdateTeamInput) => Promise<ActionResult>;
  deleteTeam: (teamId: number) => Promise<ActionResult>;
  createTournament: (
    input: CreateTournamentInput,
  ) => Promise<CreateTournamentResult>;
  updateTournament: (input: UpdateTournamentInput) => Promise<ActionResult>;
  deleteTournament: (tournamentId: number) => Promise<ActionResult>;
  enterResult: (input: EnterResultInput) => Promise<ActionResult>;
  refreshAll: () => Promise<void>;
  getTeam: (teamId?: number) => Team | undefined;
  getTournament: (tournamentId?: number) => Tournament | undefined;
};
