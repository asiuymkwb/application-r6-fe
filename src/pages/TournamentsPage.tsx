import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useLocation, useNavigate } from "react-router";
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
import { Button, buttonVariants } from "@/components/ui/button";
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
import { ArrowLeft, ArrowUpRight, PenLine, Plus, Trash2 } from "lucide-react";
import { useApp } from "@/features/app/AppProvider";
import { getTournamentStatus } from "@/features/tournaments/tournament.type";
import { cn } from "@/lib/utils";
import CreateTournamentModal from "@/features/tournaments/CreateTournamentModal";

type TournamentFormValues = {
  name: string;
  date: string;
  status: "pending" | "ongoing" | "completed";
};

const TournamentsPage = () => {
  const { tournaments, getTeam, updateTournament, deleteTournament } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [createOpen, setCreateOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<TournamentFormValues>({
    defaultValues: {
      name: "",
      date: "",
      status: "pending",
    },
  });

  useEffect(() => {
    if (location.state?.openCreate) {
      setCreateOpen(true);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location, navigate]);

  const startEdit = (
    id: number,
    name: string,
    date: string,
    status: TournamentFormValues["status"],
  ) => {
    setEditingId(id);
    form.reset({ name, date, status });
    setFormOpen(true);
  };

  const cancelEdit = () => {
    setEditingId(null);
    form.reset({ name: "", date: "", status: "pending" });
    setFormOpen(false);
  };

  const onSubmit = async (values: TournamentFormValues) => {
    if (!editingId) {
      return;
    }
    const result = await updateTournament({
      id: editingId,
      name: values.name,
      date: values.date,
      status: values.status,
    });
    if (!result.ok) {
      setError(result.error ?? "Unexpected error.");
      return;
    }
    setError(null);
    cancelEdit();
  };

  const handleDelete = async (tournamentId: number) => {
    const result = await deleteTournament(tournamentId);
    if (!result.ok) {
      setError(result.error ?? "Unexpected error.");
    } else {
      setError(null);
    }
    setDeleteTarget(null);
  };

  useEffect(() => {
    if (!formOpen) {
      setEditingId(null);
      form.reset({ name: "", date: "", status: "pending" });
    }
  }, [formOpen, form]);

  return (
    <div className="space-y-6">
      <Button
        type="button"
        variant="ghost"
        className="w-fit px-0 text-sm text-muted-foreground hover:text-foreground"
        onClick={() => navigate("/")}
      >
        <ArrowLeft className="mr-2 size-4" />
        <span>Back to dashboard</span>
      </Button>

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Tournament List</h2>
        </div>
        <button
          type="button"
          className={cn(buttonVariants(), "w-full md:w-auto")}
          onClick={() => setCreateOpen(true)}
        >
          <Plus className="size-4 sm:mr-2" />
          <span className="ml-2">Create Tournament</span>
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {tournaments.length === 0 ? (
        <Card className="border-dashed border-border/70">
          <CardHeader>
            <CardTitle>No tournaments created</CardTitle>
            <CardDescription>
              Create your first tournament bracket.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <button
              type="button"
              className={cn(buttonVariants())}
              onClick={() => setCreateOpen(true)}
            >
              <Plus className="size-4 sm:mr-2" />
              <span className="ml-2">Create your first tournament</span>
            </button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {tournaments.map((tournament) => (
            <Card key={tournament.id} className="flex flex-col">
              <CardHeader className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <img
                      src="/six.png"
                      alt={tournament.name}
                      className="size-10 object-contain"
                    />
                    <div className="min-w-0">
                      <CardTitle className="text-lg">
                        {tournament.name}
                      </CardTitle>
                      <CardDescription>{tournament.date}</CardDescription>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(`/tournaments/${tournament.id}`)}
                    className={cn(
                      buttonVariants({ variant: "outline", size: "icon-sm" }),
                    )}
                  >
                    <ArrowUpRight className="size-4" />
                  </button>
                </div>
              </CardHeader>

              <CardContent className="mt-auto space-y-3">
                {tournament.winnerTeamId && (
                  <p className="text-sm text-muted-foreground">
                    Winner:{" "}
                    <span className="text-foreground">
                      {getTeam(tournament.winnerTeamId)?.name ?? "TBD"}
                    </span>
                  </p>
                )}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-nowrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        startEdit(
                          tournament.id,
                          tournament.name,
                          tournament.date,
                          tournament.status,
                        )
                      }
                      className={cn(
                        buttonVariants({ variant: "secondary", size: "sm" }),
                      )}
                    >
                      <PenLine className="size-4 sm:mr-2" />
                      <span className="hidden sm:inline">Edit</span>
                    </button>

                    <AlertDialog
                      open={deleteTarget === tournament.id}
                      onOpenChange={(open) => !open && setDeleteTarget(null)}
                    >
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(tournament.id)}
                        className={cn(
                          buttonVariants({ variant: "outline", size: "sm" }),
                        )}
                      >
                        <Trash2 className="size-4 sm:mr-2" />
                        <span className="hidden sm:inline">Delete</span>
                      </button>
                      <AlertDialogContent className="w-full max-w-[calc(100vw-1rem)] sm:max-w-lg max-h-[85vh] overflow-y-auto">
                        <AlertDialogHeader>
                          <AlertDialogTitle>
                            Delete {tournament.name}?
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            This action is permanent and also removes linked
                            matches.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDelete(tournament.id)}
                          >
                            Confirm
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                  <Badge
                    variant="outline"
                    className={getTournamentStatus(tournament.status)}
                  >
                    {tournament.status}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <CreateTournamentModal open={createOpen} onOpenChange={setCreateOpen} />

      <AlertDialog open={formOpen} onOpenChange={setFormOpen}>
        <AlertDialogContent className="w-full max-w-[calc(100vw-1rem)] sm:max-w-lg max-h-[85vh] overflow-y-auto">
          <AlertDialogHeader>
            <AlertDialogTitle>Edit tournament</AlertDialogTitle>
            <AlertDialogDescription>
              You can change name and date. Participants stay unchanged.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
            <div className="space-y-2">
              <Label>Name</Label>
              <Input
                placeholder="Tournament name"
                {...form.register("name", { required: true })}
              />
              {form.formState.errors.name && (
                <p className="text-xs text-destructive">Name is required.</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Date</Label>
              <Input
                type="date"
                {...form.register("date", { required: true })}
              />
              {form.formState.errors.date && (
                <p className="text-xs text-destructive">Date is required.</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={form.watch("status")}
                onValueChange={(value) =>
                  form.setValue(
                    "status",
                    value as TournamentFormValues["status"],
                  )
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

            <AlertDialogFooter>
              <AlertDialogCancel type="button" onClick={cancelEdit}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction onClick={form.handleSubmit(onSubmit)}>
                Save changes
              </AlertDialogAction>
            </AlertDialogFooter>
          </form>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default TournamentsPage;
