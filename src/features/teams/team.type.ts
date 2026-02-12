export type Team = {
  id: number;
  name: string;
  icon: string;
  createdAt?: string;
  updatedAt?: string;
};

export type ServerTeam = {
  id: number;
  name: string;
  icon: string;
  created_at?: string;
  updated_at?: string | null;
};

export function serverTeamToTeam(input: ServerTeam): Team {
  return {
    id: input.id,
    name: input.name,
    icon: input.icon ?? null,
    createdAt: input.created_at,
    updatedAt: input.updated_at ?? undefined,
  };
}

export function teamToServerTeam(input: Partial<Team>): Partial<ServerTeam> {
  return {
    name: input.name,
    icon: input.icon,
  };
}
