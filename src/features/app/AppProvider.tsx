import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type {
  AppContextValue,
  AppState,
  CreateTeamInput,
  CreateTournamentInput,
  EnterResultInput,
  UpdateTeamInput,
  UpdateTournamentInput,
} from "./app.type";
import { AppService } from "./app.service";

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  // Stato generale dell'app
  const [state, setState] = useState<AppState>({
    teams: [],
    tournaments: [],
  });

  const refreshAll = async () => {
    const data = await AppService.loadAll();
    setState(data);
  };

  // Caricamento iniziale all'avvio dell'app.
  useEffect(() => {
    refreshAll().catch(() => {
      // Se fallisce, evitiamo crash: la UI resta vuota finché non arriva un nuovo refresh.
    });
  }, []);

  const createTeam = async (input: CreateTeamInput) => {
    try {
      const created = await AppService.createTeam(input);
      setState((prev) => ({
        ...prev,
        teams: [...prev.teams, created],
      }));
      return { ok: true };
    } catch (error) {
      return {
        ok: false,
        error: error instanceof Error ? error.message : "Error while creating",
      };
    }
  };

  const updateTeam = async (input: UpdateTeamInput) => {
    try {
      const updated = await AppService.updateTeam(input);
      setState((prev) => ({
        ...prev,
        teams: prev.teams.map((team) =>
          team.id === updated.id ? updated : team,
        ),
      }));
      return { ok: true };
    } catch (error) {
      return {
        ok: false,
        error: error instanceof Error ? error.message : "Error while updating",
      };
    }
  };

  const deleteTeam = async (teamId: number) => {
    try {
      await AppService.deleteTeam(teamId);
      setState((prev) => ({
        ...prev,
        teams: prev.teams.filter((team) => team.id !== teamId),
      }));
      return { ok: true };
    } catch (error) {
      return {
        ok: false,
        error: error instanceof Error ? error.message : "Error while deleting",
      };
    }
  };

  const createTournament = async (input: CreateTournamentInput) => {
    try {
      const res = await AppService.createTournament(input);
      setState((prev) => ({
        ...prev,
        tournaments: [...prev.tournaments, res.tournament],
      }));
      return { ok: true, tournament: res.tournament };
    } catch (error) {
      return {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Error while creating tournament",
      };
    }
  };

  const updateTournament = async (input: UpdateTournamentInput) => {
    try {
      const updated = await AppService.updateTournament(input);
      setState((prev) => ({
        ...prev,
        tournaments: prev.tournaments.map((tournament) =>
          tournament.id === updated.id ? updated : tournament,
        ),
      }));
      return { ok: true };
    } catch (error) {
      return {
        ok: false,
        error: error instanceof Error ? error.message : "Error while updating",
      };
    }
  };

  const deleteTournament = async (tournamentId: number) => {
    try {
      await AppService.deleteTournament(tournamentId);
      setState((prev) => ({
        ...prev,
        tournaments: prev.tournaments.filter((t) => t.id !== tournamentId),
      }));
      return { ok: true };
    } catch (error) {
      return {
        ok: false,
        error: error instanceof Error ? error.message : "Error while deleting",
      };
    }
  };

  const enterResult = async ({ matchId, score1, score2 }: EnterResultInput) => {
    // Errori gen
    if (score1 === score2) {
      return { ok: false, error: "A BO1 match cannot end in a draw." };
    }
    if (score1 < 0 || score2 < 0) {
      return { ok: false, error: "Scores must be positive." };
    }
    if (score1 > 7 || score2 > 7) {
      return { ok: false, error: "Maximum score is 7." };
    }
    if (!((score1 === 7 && score2 < 7) || (score2 === 7 && score1 < 7))) {
      return {
        ok: false,
        error: "A match ends when one team reaches 7.",
      };
    }

    try {
      await AppService.saveResult(matchId, score1, score2);
      await refreshAll();
      return { ok: true };
    } catch (error) {
      return {
        ok: false,
        error:
          error instanceof Error ? error.message : "Error while saving result",
      };
    }
  };

  // Oggetto esposto al resto dell'app
  const value = useMemo<AppContextValue>(
    () => ({
      teams: state.teams,
      tournaments: state.tournaments,
      createTeam,
      updateTeam,
      deleteTeam,
      createTournament,
      updateTournament,
      deleteTournament,
      enterResult,
      refreshAll,
      getTeam: (teamId) => state.teams.find((team) => team.id === teamId),
      getTournament: (tournamentId) =>
        state.tournaments.find((tournament) => tournament.id === tournamentId),
    }),
    [state],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return context;
};
