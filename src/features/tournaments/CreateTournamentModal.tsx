import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useApp } from "@/features/app/AppProvider";
import { getTeamIcon } from "@/features/teams/team.service";
import { isPowerOfTwo } from "@/features/tournaments/tournament.type";
import { z } from "zod";

const createTournamentSchema = z.object({
  name: z.string().min(1, "Name is required."),
  date: z.string().min(1, "Date is required."),
});

type CreateTournamentFormValues = z.infer<typeof createTournamentSchema>;

type CreateTournamentModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const CreateTournamentModal = ({
  open,
  onOpenChange,
}: CreateTournamentModalProps) => {
  const { teams, createTournament } = useApp();
  const navigate = useNavigate();
  const [selected, setSelected] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<CreateTournamentFormValues>({
    resolver: zodResolver(createTournamentSchema),
    defaultValues: {
      name: "",
      date: "",
    },
  });

  useEffect(() => {
    if (!open) {
      setSelected([]);
      setError(null);
      form.reset({ name: "", date: "" });
    }
  }, [open, form]);

  useEffect(() => {
    if (error && isPowerOfTwo(selected.length) && selected.length >= 2) {
      setError(null);
    }
  }, [error, selected.length]);

  const toggleTeam = (teamId: number) => {
    setSelected((prev) =>
      prev.includes(teamId)
        ? prev.filter((id) => id !== teamId)
        : [...prev, teamId],
    );
  };

  const onSubmit = async (values: CreateTournamentFormValues) => {
    if (!isPowerOfTwo(selected.length)) {
      setError("Single elimination requires a power-of-two number of teams.");
      return;
    }
    if (selected.length < 2) {
      setError("Select at least 2 teams.");
      return;
    }

    const result = await createTournament({
      name: values.name,
      date: values.date,
      participantIds: selected,
    });
    if (result.ok && result.tournament) {
      onOpenChange(false);
      navigate(`/tournaments/${result.tournament.id}`);
    } else {
      setError(result.error ?? "Could not create tournament.");
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="w-full max-w-[calc(100vw-1rem)] sm:max-w-2xl max-h-[85vh] overflow-y-auto">
        <AlertDialogHeader>
          <AlertDialogTitle>Create Tournament</AlertDialogTitle>
          <AlertDialogDescription>
            Enter details and select participants (power of 2).
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-6">
          <div className="space-y-4">
            <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
              <div className="space-y-2">
                <Label htmlFor="modal-tournament-name">Tournament name</Label>
                <Input
                  id="modal-tournament-name"
                  placeholder="Ex. R6 Major Night"
                  {...form.register("name")}
                />
                {form.formState.errors.name && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.name.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="modal-tournament-date">Date</Label>
                <Input
                  id="modal-tournament-date"
                  type="date"
                  {...form.register("date")}
                />
                {form.formState.errors.date && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.date.message}
                  </p>
                )}
              </div>
              {error && (
                <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
                  {error}
                </div>
              )}
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary">Selected: {selected.length}</Badge>
                {!isPowerOfTwo(selected.length) && selected.length > 0 && (
                  <Badge variant="outline">Not a power of 2</Badge>
                )}
              </div>
            </form>
          </div>

          {/* Selezione*/}
          <div className="space-y-3">
            <div className="text-sm font-medium text-muted-foreground">
              Select teams
            </div>
            {teams.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No teams available. Create a team first.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {teams.map((team) => {
                  const isSelected = selected.includes(team.id);
                  return (
                    <button
                      key={team.id}
                      type="button"
                      onClick={() => toggleTeam(team.id)}
                      className={`flex items-center gap-3 rounded-xl border px-3 py-2 text-left transition ${
                        isSelected
                          ? "border-red-500/60 bg-red-500/10"
                          : "border-border/60 bg-muted/20 hover:border-red-500/40"
                      }`}
                    >
                      <div className="flex size-10 items-center justify-center rounded-full bg-white p-1">
                        <img
                          src={getTeamIcon(team.icon, team.id)}
                          alt={team.name}
                          className="size-full object-contain"
                        />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{team.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {isSelected ? "Selected" : "Click to select"}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <AlertDialogFooter className="mt-4 flex-col gap-2 sm:flex-row">
          <AlertDialogCancel className="w-full sm:w-auto">
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            className="w-full sm:w-auto"
            onClick={form.handleSubmit(onSubmit)}
          >
            Save
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default CreateTournamentModal;
