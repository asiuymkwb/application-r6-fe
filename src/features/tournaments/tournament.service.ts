import myEnv from "@/lib/env";
import { myFetch } from "@/lib/backend";
import type { Tournament, ServerTournament } from "./tournament.type";
import type {
  BracketMatch,
  ServerBracketMatch,
} from "@/features/matches/match.type";
import {
  serverTournamentToTournament,
  tournamentToServerTournament,
} from "./tournament.type";
import { serverBracketMatchToBracketMatch } from "@/features/matches/match.type";

const BASE = `${myEnv.backendApiUrl}/tournaments`;

export type TournamentDetail = {
  tournament: Tournament;
  participants: Array<{ tournament_id: number; team_id: number }>;
  matches: BracketMatch[];
};

export const TournamentService = {
  // Lista tornei
  async list(): Promise<Tournament[]> {
    const tournaments = await myFetch<ServerTournament[]>(BASE);
    return tournaments.map(serverTournamentToTournament);
  },

  // Bracket raggruppato per round
  async bracket(id: number): Promise<Record<number, BracketMatch[]>> {
    const raw = await myFetch<Record<number, ServerBracketMatch[]>>(
      `${BASE}/${id}/bracket`,
    );
    const result: Record<number, BracketMatch[]> = {};
    Object.keys(raw).forEach((key) => {
      const round = Number(key);
      result[round] = raw[round].map(serverBracketMatchToBracketMatch);
    });
    return result;
  },

  // Crea torneo e genera bracket
  async create(data: {
    name: string;
    date: string;
    participants: number[];
  }): Promise<TournamentDetail> {
    const raw = await myFetch<{
      tournament: ServerTournament;
      participants: Array<{ tournament_id: number; team_id: number }>;
      matches: ServerBracketMatch[];
    }>(BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return {
      tournament: serverTournamentToTournament(raw.tournament),
      participants: raw.participants,
      matches: raw.matches.map(serverBracketMatchToBracketMatch),
    };
  },

  // Aggiorna un torneo
  async update(id: number, data: Partial<Tournament>): Promise<Tournament> {
    const updated = await myFetch<ServerTournament>(`${BASE}/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(tournamentToServerTournament(data)),
    });
    return serverTournamentToTournament(updated);
  },

  // Elimina un torneo
  async remove(id: number): Promise<void> {
    await myFetch<null>(`${BASE}/${id}`, { method: "DELETE" });
  },
};
