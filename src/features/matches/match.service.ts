import myEnv from "@/lib/env";
import { myFetch } from "@/lib/backend";
import type { Match, ServerMatch } from "./match.type";
import { serverMatchToMatch } from "./match.type";

const BASE = `${myEnv.backendApiUrl}/matches`;

export const MatchService = {
  // Patcha il risultato
  async saveResult(
    id: number,
    data: { team1_score: number; team2_score: number },
  ): Promise<Match> {
    const match = await myFetch<ServerMatch>(`${BASE}/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return serverMatchToMatch(match);
  },
};
