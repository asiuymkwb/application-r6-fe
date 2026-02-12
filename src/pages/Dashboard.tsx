import { useNavigate } from "react-router";
import {
  Activity,
  ArrowUpRight,
  CheckLine,
  UsersRound,
  Trophy,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useApp } from "@/features/app/AppProvider";
import { getTeamIcon } from "@/features/teams/team.service";
import { getTournamentStatus } from "@/features/tournaments/tournament.type";
import { cn } from "@/lib/utils";

const Dashboard = () => {
  const { teams, tournaments, getTeam } = useApp();
  const navigate = useNavigate();

  const teamList = teams;
  const recentTournaments = tournaments;

  const activeTournaments = recentTournaments.filter(
    (tournament) =>
      tournament.status === "pending" || tournament.status === "ongoing",
  );
  const history = recentTournaments.filter(
    (tournament) => tournament.status === "completed",
  );

  return (
    <div className="flex flex-col gap-8">
      {/* Overview 4 card */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="border-border/60 bg-muted/30">
          <CardHeader className="space-y-2">
            <div className="flex items-center justify-between">
              <CardDescription>Active Teams</CardDescription>
              <UsersRound className="size-4 text-muted-foreground" />
            </div>
            <CardTitle className="text-3xl">{teams.length}</CardTitle>
          </CardHeader>
        </Card>

        <Card className="border-border/60 bg-muted/30">
          <CardHeader className="space-y-2">
            <div className="flex items-center justify-between">
              <CardDescription>Active Tournaments</CardDescription>
              <Activity className="size-4 text-muted-foreground" />
            </div>
            <CardTitle className="text-3xl">
              {
                tournaments.filter(
                  (tournament) => tournament.status === "ongoing",
                ).length
              }
            </CardTitle>
          </CardHeader>
        </Card>

        <Card className="border-border/60 bg-muted/30">
          <CardHeader className="space-y-2">
            <div className="flex items-center justify-between">
              <CardDescription>Completed Tournaments</CardDescription>
              <CheckLine className="size-4 text-muted-foreground" />
            </div>
            <CardTitle className="text-3xl">
              {
                tournaments.filter(
                  (tournament) => tournament.status === "completed",
                ).length
              }
            </CardTitle>
          </CardHeader>
        </Card>

        <Card className="border-border/60 bg-muted/30">
          <CardHeader className="space-y-2">
            <div className="flex items-center justify-between">
              <CardDescription>Total Tournaments</CardDescription>
              <Trophy className="size-4 text-muted-foreground" />
            </div>
            <CardTitle className="text-3xl">{tournaments.length}</CardTitle>
          </CardHeader>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          {/* Tornei attivi */}
          <Card>
            <CardHeader>
              <CardTitle>Active Tournaments</CardTitle>
              <CardDescription>
                Quick overview of ongoing events
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {activeTournaments.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border/70 p-6 text-center text-sm text-muted-foreground">
                  No tournaments created yet. Start your first bracket.
                </div>
              ) : (
                <div className="space-y-3">
                  {activeTournaments.slice(0, 4).map((tournament) => (
                    <div
                      key={tournament.id}
                      className="flex flex-col gap-3 rounded-xl border border-border/60 bg-muted/30 p-4 md:flex-row md:items-center md:justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src="/six.png"
                          alt={tournament.name}
                          className="size-10 object-contain"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold">
                            {tournament.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {tournament.date}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant="outline"
                          className={getTournamentStatus(tournament.status)}
                        >
                          {tournament.status}
                        </Badge>
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/tournaments/${tournament.id}`)
                          }
                          className={cn(
                            buttonVariants({
                              variant: "outline",
                              size: "icon-sm",
                            }),
                          )}
                        >
                          <ArrowUpRight className="size-4" />
                        </button>
                        {tournament.winnerTeamId != null && (
                          <span className="text-xs text-muted-foreground">
                            Winner:{" "}
                            {getTeam(tournament.winnerTeamId ?? undefined)
                              ?.name ?? "TBD"}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Tornei storico */}
          <Card>
            <CardHeader>
              <CardTitle>Tournament History</CardTitle>
              <CardDescription>Latest completed events</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {history.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No completed tournaments yet.
                </p>
              ) : (
                history.slice(0, 4).map((tournament) => (
                  <div
                    key={tournament.id}
                    className="flex flex-col gap-3 rounded-lg border border-border/60 bg-muted/30 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{tournament.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {tournament.date} - Winner:{" "}
                        {getTeam(tournament.winnerTeamId ?? undefined)?.name ??
                          "TBD"}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant="outline"
                        className={getTournamentStatus("completed")}
                      >
                        completed
                      </Badge>
                      <button
                        type="button"
                        onClick={() =>
                          navigate(`/tournaments/${tournament.id}`)
                        }
                        className={cn(
                          buttonVariants({
                            variant: "outline",
                            size: "icon-sm",
                          }),
                        )}
                      >
                        <ArrowUpRight className="size-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Teams */}
        <Card>
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <CardTitle>Teams</CardTitle>
              <CardDescription>Full list of registered teams</CardDescription>
            </div>
            <button
              type="button"
              onClick={() => navigate("/teams")}
              className={cn(
                buttonVariants({ variant: "outline", size: "icon-sm" }),
              )}
            >
              <ArrowUpRight className="size-4" />
            </button>
          </CardHeader>
          <CardContent className="space-y-4">
            {teamList.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No teams available.
              </p>
            ) : (
              <div className="space-y-3">
                {teamList.map((team) => (
                  <div
                    key={team.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-muted/30 px-3 py-2"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex size-10 items-center justify-center rounded-full bg-white p-1">
                        <img
                          src={getTeamIcon(team.icon, team.id)}
                          alt={team.name}
                          className="size-full object-contain"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium">{team.name}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
};

export default Dashboard;
