export type Match = {
  id: number;
  tournamentId: number;
  round: number;
  matchNumber: number;
  matchMap: number;
  team1Id?: number | null;
  team2Id?: number | null;
  team1Score?: number | null;
  team2Score?: number | null;
  winnerTeamId?: number | null;
  nextMatchId?: number | null;
  nextMatchSlot?: number | null;
  createdAt?: string;
};

export type ServerMatch = {
  id: number;
  tournament_id: number;
  round: number;
  match_number: number;
  match_map: number;
  team1_id?: number | null;
  team2_id?: number | null;
  team1_score?: number | null;
  team2_score?: number | null;
  winner_team_id?: number | null;
  next_match_id?: number | null;
  next_match_slot?: number | null;
  created_at?: string;
};

export type BracketMatch = Match & {
  team1Name?: string | null;
  team2Name?: string | null;
  mapName?: string | null;
  mapImg?: string | null;
};

export type ServerBracketMatch = ServerMatch & {
  team1_name?: string | null;
  team2_name?: string | null;
  map_name?: string | null;
  map_img?: string | null;
};

export function serverMatchToMatch(input: ServerMatch): Match {
  return {
    id: input.id,
    tournamentId: input.tournament_id,
    round: input.round,
    matchNumber: input.match_number,
    matchMap: input.match_map,
    team1Id: input.team1_id ?? null,
    team2Id: input.team2_id ?? null,
    team1Score: input.team1_score ?? null,
    team2Score: input.team2_score ?? null,
    winnerTeamId: input.winner_team_id ?? null,
    nextMatchId: input.next_match_id ?? null,
    nextMatchSlot: input.next_match_slot ?? null,
    createdAt: input.created_at,
  };
}

export function serverBracketMatchToBracketMatch(
  input: ServerBracketMatch,
): BracketMatch {
  const base = serverMatchToMatch(input);
  return {
    ...base,
    team1Name: input.team1_name ?? null,
    team2Name: input.team2_name ?? null,
    mapName: input.map_name ?? null,
    mapImg: input.map_img ?? null,
  };
}
