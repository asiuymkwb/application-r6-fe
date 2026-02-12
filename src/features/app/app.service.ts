import { MatchService } from "@/features/matches/match.service";
import { TeamService } from "@/features/teams/team.service";
import { TournamentService } from "@/features/tournaments/tournament.service";
import type {
  CreateTeamInput,
  CreateTournamentInput,
  UpdateTeamInput,
  UpdateTournamentInput,
} from "./app.type";

// Servizio aggregatore dell'app:
// mette in un unico posto tutte le chiamate backend usate dal contesto.
export class AppService {
  // dati Dashboard/pagine
  static async loadAll() {
    const [teams, tournaments] = await Promise.all([
      TeamService.list(),
      TournamentService.list(),
    ]);
    return { teams, tournaments };
  }

  // Azioni team
  static async createTeam(input: CreateTeamInput) {
    return TeamService.create({
      name: input.name,
      icon: input.icon?.trim() || undefined,
    });
  }

  static async updateTeam(input: UpdateTeamInput) {
    return TeamService.update(input.id, {
      name: input.name,
      icon: input.icon?.trim(),
    });
  }

  static async deleteTeam(teamId: number) {
    return TeamService.remove(teamId);
  }

  // Azioni tornei
  static async createTournament(input: CreateTournamentInput) {
    return TournamentService.create({
      name: input.name,
      date: input.date,
      participants: input.participantIds,
    });
  }

  static async updateTournament(input: UpdateTournamentInput) {
    return TournamentService.update(input.id, {
      name: input.name,
      date: input.date,
      status: input.status,
    });
  }

  static async deleteTournament(tournamentId: number) {
    return TournamentService.remove(tournamentId);
  }

  // Azione risultato match
  static async saveResult(matchId: number, score1: number, score2: number) {
    return MatchService.saveResult(matchId, {
      team1_score: score1,
      team2_score: score2,
    });
  }
}
