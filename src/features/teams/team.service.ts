import myEnv from "@/lib/env";
import { myFetch } from "@/lib/backend";
import type { Team, ServerTeam } from "./team.type";
import { serverTeamToTeam, teamToServerTeam } from "./team.type";

const BASE = `${myEnv.backendApiUrl}/teams`;

export const TeamService = {
  //  Ottiene la lista di tutti i team
  async list(): Promise<Team[]> {
    const teams = await myFetch<ServerTeam[]>(BASE);
    return teams.map(serverTeamToTeam);
  },

  // Crea un team
  async create(data: { name: string; icon?: string }): Promise<Team> {
    const created = await myFetch<ServerTeam>(BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(teamToServerTeam(data)),
    });
    return serverTeamToTeam(created);
  },

  // Aggiorna un team esistente
  async update(
    id: number,
    data: { name?: string; icon?: string },
  ): Promise<Team> {
    const updated = await myFetch<ServerTeam>(`${BASE}/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(teamToServerTeam(data)),
    });
    return serverTeamToTeam(updated);
  },

  // Elimina un team
  async remove(id: number): Promise<void> {
    await myFetch<null>(`${BASE}/${id}`, { method: "DELETE" });
  },
};

export const getTeamIcon = (icon?: string | null, id?: number) => {
  if (icon && icon.trim().length > 0) {
    if (icon.startsWith("/")) {
      return `${myEnv.backendUrl}${icon}`;
    }
    return icon;
  }
  // Se il team non c'è (TBD), usa 0.png
  const safeId = id ?? 0;
  return `${myEnv.backendUrl}/teams/${safeId}.png`;
};
