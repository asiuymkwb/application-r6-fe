import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useApp } from "@/features/app/AppProvider";
import { getMapImage } from "@/features/maps/map.service";
import { getTeamIcon } from "@/features/teams/team.service";
import type { BracketMatch } from "@/features/matches/match.type";
import { TournamentService } from "@/features/tournaments/tournament.service";
import { getTournamentStatus } from "@/features/tournaments/tournament.type";

import { ArrowLeft, PenLine, PencilLine, Trash2, Medal } from "lucide-react";

type ResultForm = {
  score1: number;
  score2: number;
};

const roundLabel = (round: number, totalRounds: number) => {
  if (round === totalRounds) return "Final";
  if (round === totalRounds - 1) return "Semifinal";
  if (round === totalRounds - 2) return "Quarterfinal";
  return `Round ${round}`;
};

const TournamentDetailPage = () => {
  const { id } = useParams();
  const {
    getTournament,
    getTeam,
    enterResult,
    updateTournament,
    deleteTournament,
  } = useApp();
  const navigate = useNavigate();
  const tournament = useMemo(
    () => getTournament(id ? Number(id) : undefined),
    [getTournament, id],
  );
  const [activeMatch, setActiveMatch] = useState<BracketMatch | null>(null);
  const [infoMatch, setInfoMatch] = useState<BracketMatch | null>(null);
  const [scores, setScores] = useState<ResultForm>({ score1: 0, score2: 0 });
  const [error, setError] = useState<string | null>(null);
  const [bracket, setBracket] = useState<BracketMatch[][]>([]);
  const [editOpen, setEditOpen] = useState(false);
  const [editName, setEditName] = useState("");
  const [editDate, setEditDate] = useState("");
  const [editStatus, setEditStatus] = useState<
    "pending" | "ongoing" | "completed"
  >("pending");
  const [deleteOpen, setDeleteOpen] = useState(false);

  const infoTeam1 = infoMatch
    ? getTeam(infoMatch.team1Id ?? undefined)
    : undefined;
  const infoTeam2 = infoMatch
    ? getTeam(infoMatch.team2Id ?? undefined)
    : undefined;
  // Nella modal consideriamo "vincitore" solo se il match ha davvero un risultato valido
  // Se i punteggi sono null (mostrati come "-")
  const infoWinnerId =
    infoMatch?.team1Score != null &&
    infoMatch?.team2Score != null &&
    infoMatch.team1Score !== infoMatch.team2Score
      ? infoMatch.team1Score > infoMatch.team2Score
        ? infoMatch.team1Id
        : infoMatch.team2Id
      : null;

  const loadBracket = async () => {
    if (!id) {
      return;
    }
    try {
      // Prende i round già raggruppati dal backend
      // Il backend assegna già una mappa random a ogni match
      const data = await TournamentService.bracket(Number(id));
      const ordered = Object.keys(data)
        .map((key) => Number(key))
        .sort((a, b) => a - b)
        .map((round) => data[round]);
      setBracket(ordered);
    } catch {
      setBracket([]);
    }
  };

  useEffect(() => {
    if (!activeMatch) {
      return;
    }
    setScores({
      score1: Number(activeMatch.team1Score ?? 0),
      score2: Number(activeMatch.team2Score ?? 0),
    });
    setError(null);
  }, [activeMatch]);

  useEffect(() => {
    // Carica il bracket quando cambia l'id in URL
    loadBracket();
  }, [id]);

  useEffect(() => {
    // Tiene i campi del form di modifica sincronizzati con i dati correnti del torneo
    if (tournament) {
      setEditName(tournament.name);
      setEditDate(tournament.date);
      setEditStatus(tournament.status);
    }
  }, [tournament]);

  useEffect(() => {
    // - primo match completato -> ongoing
    // - finale completata -> completed
    if (!tournament) {
      return;
    }
    if (bracket.length === 0) {
      return;
    }

    // Almeno un match con entrambi i punteggi compilati
    const hasCompletedMatch = bracket.some((round) =>
      round.some(
        (match) => match.team1Score != null && match.team2Score != null,
      ),
    );

    if (tournament.status === "pending" && hasCompletedMatch) {
      // status da pending a ongoing
      updateTournament({
        id: tournament.id,
        name: tournament.name,
        date: tournament.date,
        status: "ongoing",
      });
      return;
    }

    if (tournament.status === "completed") {
      return;
    }

    const lastRound = bracket[bracket.length - 1];
    const finalMatch = lastRound?.[0];
    const finalCompleted =
      finalMatch &&
      finalMatch.team1Score != null &&
      finalMatch.team2Score != null;

    if (finalCompleted) {
      updateTournament({
        id: tournament.id,
        name: tournament.name,
        date: tournament.date,
        status: "completed",
      });
    }
  }, [bracket, tournament, updateTournament]);

  if (!tournament) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Tournament not found</CardTitle>
          <CardDescription>
            Check the ID or go back to the tournaments list.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const totalRounds = bracket.length;

  const handleSave = async () => {
    if (!activeMatch) {
      return;
    }
    const result = await enterResult({
      matchId: activeMatch.id,
      score1: Number(scores.score1),
      score2: Number(scores.score2),
    });
    if (!result.ok) {
      setError(result.error ?? "Error while saving.");
      return;
    }
    setActiveMatch(null);
    loadBracket();
  };

  return (
    <div className="space-y-6">
      <Button
        type="button"
        variant="ghost"
        className="w-fit px-0 text-sm text-muted-foreground hover:text-foreground"
        onClick={() => navigate("/tournaments")}
      >
        <ArrowLeft className="mr-2 size-4" />
        <span>Back to tournaments</span>
      </Button>
      <Card
        className="border-border/60 bg-cover bg-center relative overflow-hidden"
        style={{ backgroundImage: "url('/backdrop.webp')" }}
      >
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
        <CardHeader className="relative z-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <img
              src="/six.png"
              alt={tournament.name}
              className="size-14 object-contain"
            />
            <div>
              <CardTitle className="text-2xl">{tournament.name}</CardTitle>
              <CardDescription>{tournament.date}</CardDescription>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className={getTournamentStatus(tournament.status)}
            >
              {tournament.status}
            </Badge>
            {tournament.winnerTeamId && (
              <Badge variant="outline">
                Winner: {getTeam(tournament.winnerTeamId)?.name ?? "TBD"}
              </Badge>
            )}
            <Button
              size="icon-sm"
              variant="outline"
              onClick={() => setEditOpen(true)}
            >
              <PenLine className="size-4" />
            </Button>
            <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
              <Button
                size="icon-sm"
                variant="outline"
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2 className="size-4" />
              </Button>
              <AlertDialogContent className="w-full max-w-[calc(100vw-1rem)] sm:max-w-lg max-h-[85vh] overflow-y-auto">
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete {tournament.name}?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action is permanent and also removes linked matches.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={async () => {
                      const result = await deleteTournament(tournament.id);
                      if (result.ok) {
                        navigate("/tournaments");
                      }
                      setDeleteOpen(false);
                    }}
                  >
                    Confirm
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </CardHeader>
      </Card>

      <section className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-xl font-semibold">Playoffs</h3>
          <p className="text-sm text-muted-foreground">
            Single elimination - BO1
          </p>
        </div>
        <div className="overflow-x-auto">
          <div className="flex min-w-max gap-6 pb-2 sm:gap-8 lg:min-w-0 lg:w-full lg:justify-between">
            {bracket.map((roundMatches, roundIndex) => {
              const maxMatches = bracket[0]?.length ?? 1;
              const cardHeight = 220;
              const gap = 24;
              const columnMinHeight =
                maxMatches * cardHeight + (maxMatches - 1) * gap;

              return (
                <div
                  key={`round-${roundIndex}`}
                  className="min-w-65 sm:min-w-65 flex flex-col justify-center gap-6 lg:min-w-0 lg:flex-1"
                  style={{ minHeight: columnMinHeight }}
                >
                  <div className="text-sm font-medium text-muted-foreground">
                    {roundLabel(roundIndex + 1, totalRounds)}
                  </div>
                  {roundMatches.map((match) => {
                    const team1 = getTeam(match.team1Id ?? undefined);
                    const team2 = getTeam(match.team2Id ?? undefined);
                    const isCompleted =
                      match.team1Score != null && match.team2Score != null;
                    const winnerId =
                      match.team1Score != null && match.team2Score != null
                        ? match.team1Score > match.team2Score
                          ? match.team1Id
                          : match.team2Id
                        : null;
                    const team1Win = winnerId && team1?.id === winnerId;
                    const team2Win = winnerId && team2?.id === winnerId;
                    // Il match può sempre essere riaperto per modificare i punteggi.
                    const canEnter = !!team1 && !!team2;
                    return (
                      <div key={match.id} className="relative">
                        <Card
                          className="border-border/70 cursor-pointer"
                          onClick={() => setInfoMatch(match)}
                        >
                          <CardHeader className="space-y-3 pb-3">
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-muted-foreground">
                                Match {match.matchNumber}
                              </span>
                              <Badge
                                variant={isCompleted ? "secondary" : "outline"}
                              >
                                {isCompleted ? "completed" : "pending"}
                              </Badge>
                            </div>
                          </CardHeader>
                          <CardContent className="space-y-3 text-sm">
                            <div
                              className={`flex items-center justify-between rounded-md px-3 py-2 ${
                                team1Win
                                  ? "bg-primary/15 border border-primary/30"
                                  : ""
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <div className="flex size-7 items-center justify-center rounded-full bg-white p-1">
                                  <img
                                    src={
                                      team1
                                        ? getTeamIcon(team1.icon, team1.id)
                                        : getTeamIcon(undefined, undefined)
                                    }
                                    alt={team1?.name ?? "TBD"}
                                    className="size-full object-contain"
                                  />
                                </div>
                                <span>{team1?.name ?? "TBD"}</span>
                              </div>
                              <span className="font-semibold">
                                {match.team1Score ?? "-"}
                              </span>
                            </div>
                            <div
                              className={`flex items-center justify-between rounded-md px-3 py-2 ${
                                team2Win
                                  ? "bg-primary/15 border border-primary/30"
                                  : ""
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <div className="flex size-7 items-center justify-center rounded-full bg-white p-1">
                                  <img
                                    src={
                                      team2
                                        ? getTeamIcon(team2.icon, team2.id)
                                        : getTeamIcon(undefined, undefined)
                                    }
                                    alt={team2?.name ?? "TBD"}
                                    className="size-full object-contain"
                                  />
                                </div>
                                <span>{team2?.name ?? "TBD"}</span>
                              </div>
                              <span className="font-semibold">
                                {match.team2Score ?? "-"}
                              </span>
                            </div>
                            {canEnter && (
                              <Button
                                size="sm"
                                className="w-full"
                                onClick={() => setActiveMatch(match)}
                              >
                                {isCompleted ? (
                                  <>
                                    <PencilLine className="size-4 sm:mr-2" />
                                    <span className="ml-2">Update result</span>
                                  </>
                                ) : (
                                  <>
                                    <Medal className="size-4 sm:mr-2" />
                                    <span className="ml-2">Enter result</span>
                                  </>
                                )}
                              </Button>
                            )}
                          </CardContent>
                        </Card>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <AlertDialog
        open={!!infoMatch}
        onOpenChange={(open) => !open && setInfoMatch(null)}
      >
        <AlertDialogContent className="w-full max-w-[calc(100vw-1rem)] sm:max-w-lg max-h-[85vh] overflow-y-auto">
          <AlertDialogHeader>
            <AlertDialogTitle>Match details</AlertDialogTitle>
          </AlertDialogHeader>
          {infoMatch && (
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="relative">
                  <img
                    src={getMapImage(infoMatch.mapName, infoMatch.mapImg)}
                    alt={infoMatch.mapName || "Map"}
                    className="h-30 w-full rounded-lg object-cover"
                    onError={(event) => {
                      event.currentTarget.src = "/R6.png";
                    }}
                  />
                  <p className="absolute bottom-2 left-2 rounded-md bg-black/60 px-2 py-1 text-lg text-white">
                    {infoMatch.mapName || "Map not available"}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-lg text-center">Result</p>
                <div className="space-y-2 rounded-xl border border-border/60 bg-muted/30 p-3">
                  <div
                    className={`flex items-center justify-between gap-2 rounded-lg px-2 ${
                      infoWinnerId != null && infoWinnerId === infoMatch.team1Id
                        ? "bg-primary/15 border border-primary/30"
                        : ""
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3 py-2">
                      <div className="flex size-9 items-center justify-center rounded-full bg-white p-1">
                        <img
                          src={
                            infoTeam1
                              ? getTeamIcon(infoTeam1.icon, infoTeam1.id)
                              : getTeamIcon(undefined, undefined)
                          }
                          alt={infoTeam1?.name || "Team 1"}
                          className="size-full object-contain"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium  ">
                          {infoTeam1?.name ?? "TBD"}
                        </p>
                        {infoWinnerId != null &&
                          infoWinnerId === infoMatch.team1Id && (
                            <p className="text-xs text-muted-foreground">
                              Winner
                            </p>
                          )}
                      </div>
                    </div>
                    <p className="text-lg font-semibold pe-3">
                      {infoMatch.team1Score ?? "-"}
                    </p>
                  </div>

                  <div
                    className={`flex items-center justify-between gap-2 rounded-lg px-2 py-2 ${
                      infoWinnerId != null && infoWinnerId === infoMatch.team2Id
                        ? "bg-primary/15 border border-primary/30"
                        : ""
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex size-9 items-center justify-center rounded-full bg-white p-1">
                        <img
                          src={
                            infoTeam2
                              ? getTeamIcon(infoTeam2.icon, infoTeam2.id)
                              : getTeamIcon(undefined, undefined)
                          }
                          alt={infoTeam2?.name || "Team 2"}
                          className="size-full object-contain"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium  ">
                          {infoTeam2?.name ?? "TBD"}
                        </p>
                        {infoWinnerId != null &&
                          infoWinnerId === infoMatch.team2Id && (
                            <p className="text-xs text-muted-foreground">
                              Winner
                            </p>
                          )}
                      </div>
                    </div>
                    <p className="text-lg font-semibold pe-3">
                      {infoMatch.team2Score ?? "-"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel>Close</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={!!activeMatch}
        onOpenChange={(open) => !open && setActiveMatch(null)}
      >
        <AlertDialogContent className="w-full max-w-[calc(100vw-1rem)] sm:max-w-lg max-h-[85vh] overflow-y-auto">
          <AlertDialogHeader>
            <AlertDialogTitle>Enter result</AlertDialogTitle>
            <AlertDialogDescription>
              First to 7 advances to the next round.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {activeMatch && (
            <div className="space-y-3">
              <div className="space-y-2">
                <Label>
                  {getTeam(activeMatch.team1Id ?? undefined)?.name ?? "Team 1"}
                </Label>
                <Input
                  type="number"
                  min={0}
                  value={scores.score1}
                  onChange={(event) =>
                    setScores((prev) => ({
                      ...prev,
                      score1: Number(event.target.value),
                    }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>
                  {getTeam(activeMatch.team2Id ?? undefined)?.name ?? "Team 2"}
                </Label>
                <Input
                  type="number"
                  min={0}
                  value={scores.score2}
                  onChange={(event) =>
                    setScores((prev) => ({
                      ...prev,
                      score2: Number(event.target.value),
                    }))
                  }
                />
              </div>
              {error && (
                <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-2 text-xs text-destructive">
                  {error}
                </div>
              )}
            </div>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleSave}>Save</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={editOpen} onOpenChange={setEditOpen}>
        <AlertDialogContent className="w-full max-w-[calc(100vw-1rem)] sm:max-w-lg max-h-[85vh] overflow-y-auto">
          <AlertDialogHeader>
            <AlertDialogTitle>Edit tournament</AlertDialogTitle>
            <AlertDialogDescription>
              You can change name, date and status.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input
                value={editName}
                onChange={(event) => setEditName(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Date</Label>
              <Input
                type="date"
                value={editDate}
                onChange={(event) => setEditDate(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={editStatus}
                onValueChange={(value) =>
                  setEditStatus(value as typeof editStatus)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">pending</SelectItem>
                  <SelectItem value="ongoing">ongoing</SelectItem>
                  <SelectItem value="completed">completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {error && (
              <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-2 text-xs text-destructive">
                {error}
              </div>
            )}
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                updateTournament({
                  id: tournament.id,
                  name: editName,
                  date: editDate,
                  status: editStatus,
                })
              }
            >
              Save
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default TournamentDetailPage;
