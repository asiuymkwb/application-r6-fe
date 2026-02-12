import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useForm } from "react-hook-form";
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
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useApp } from "@/features/app/AppProvider";
import { getTeamIcon } from "@/features/teams/team.service";
import { AlertTriangle, ArrowLeft, PenLine, Plus, Trash2 } from "lucide-react";
import type { Team } from "@/features/teams/team.type";

type TeamFormValues = {
  name: string;
  icon: string;
};

const TeamsPage = () => {
  const { teams, createTeam, updateTeam, deleteTeam } = useApp();
  const navigate = useNavigate();
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Team | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [errorModalOpen, setErrorModalOpen] = useState(false);

  const form = useForm<TeamFormValues>({
    defaultValues: {
      name: "",
      icon: "",
    },
  });

  const onSubmit = async (values: TeamFormValues) => {
    if (editingTeam) {
      const result = await updateTeam({ id: editingTeam.id, ...values });
      if (!result.ok) {
        setError(result.error ?? "Unexpected error.");
        return;
      }
      setEditingTeam(null);
    } else {
      const result = await createTeam(values);
      if (!result.ok) {
        setError(result.error ?? "Unexpected error.");
        return;
      }
    }

    setError(null);
    form.reset({ name: "", icon: "" });
    setFormOpen(false);
  };

  const startEdit = (team: Team) => {
    setEditingTeam(team);
    form.reset({ name: team.name, icon: team.icon ?? "" });
    setFormOpen(true);
  };

  const cancelEdit = () => {
    setEditingTeam(null);
    form.reset({ name: "", icon: "" });
    setFormOpen(false);
  };

  const handleDelete = async (teamId: number) => {
    const result = await deleteTeam(teamId);
    if (!result.ok) {
      setError(result.error ?? "Unexpected error.");
      setErrorModalOpen(true);
    } else {
      setError(null);
    }
    setDeleteTarget(null);
  };

  useEffect(() => {
    if (!formOpen) {
      setEditingTeam(null);
      form.reset({ name: "", icon: "" });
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

      <Card>
        <CardHeader className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <CardTitle>Teams Management</CardTitle>
          <Button
            type="button"
            onClick={() => setFormOpen(true)}
            className="w-full md:w-auto"
          >
            <Plus className="size-4 sm:mr-2" />
            <span className="ml-2">Create Team</span>
          </Button>
        </CardHeader>

        <CardContent className="space-y-4">
          {error && (
            <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <div className="hidden overflow-x-auto rounded-xl border border-border/60 md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3 text-center">Logo</th>
                </tr>
              </thead>
              <tbody>
                {teams.length === 0 ? (
                  <tr>
                    <td
                      className="px-4 py-6 text-center text-muted-foreground"
                      colSpan={3}
                    >
                      No teams created.
                    </td>
                  </tr>
                ) : (
                  teams.map((team) => (
                    <tr key={team.id} className="border-t border-border/60">
                      <td className="px-4 py-3 font-medium">{team.name}</td>
                      <td className="px-4 py-3">
                        <div className="mx-auto flex size-10 items-center justify-center rounded-full bg-white p-1">
                          <img
                            src={getTeamIcon(team.icon, team.id)}
                            alt={team.name}
                            className="size-full object-contain"
                          />
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap justify-end gap-2">
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => startEdit(team)}
                          >
                            <PenLine className="size-4 sm:mr-2" />
                            <span className="hidden sm:inline">Edit</span>
                          </Button>

                          <AlertDialog
                            open={deleteTarget?.id === team.id}
                            onOpenChange={(open) =>
                              !open && setDeleteTarget(null)
                            }
                          >
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setDeleteTarget(team)}
                            >
                              <Trash2 className="size-4 sm:mr-2" />
                              <span className="hidden sm:inline">Delete</span>
                            </Button>

                            <AlertDialogContent className="w-full max-w-[calc(100vw-1rem)] sm:max-w-lg max-h-[85vh] overflow-y-auto">
                              <AlertDialogHeader>
                                <AlertDialogTitle>
                                  Delete {team.name}?
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                  This action is permanent. If the team has
                                  participated in a tournament, deletion is
                                  blocked.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDelete(team.id)}
                                >
                                  Confirm
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 md:hidden">
            {teams.length === 0 ? (
              <div className="rounded-xl border border-border/60 bg-muted/20 p-4 text-sm text-muted-foreground">
                No teams created.
              </div>
            ) : (
              teams.map((team) => (
                <div
                  key={team.id}
                  className="rounded-xl border border-border/60 bg-muted/20 p-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 items-center justify-center rounded-full bg-white p-1">
                      <img
                        src={getTeamIcon(team.icon, team.id)}
                        alt={team.name}
                        className="size-full object-contain"
                      />
                    </div>
                    <p className="text-sm font-medium">{team.name}</p>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => startEdit(team)}
                    >
                      <PenLine className="size-4 sm:mr-2" />
                      <span className="hidden sm:inline">Edit</span>
                    </Button>

                    <AlertDialog
                      open={deleteTarget?.id === team.id}
                      onOpenChange={(open) => !open && setDeleteTarget(null)}
                    >
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setDeleteTarget(team)}
                      >
                        <Trash2 className="size-4 sm:mr-2" />
                        <span className="hidden sm:inline">Delete</span>
                      </Button>

                      {/* Eliminazione teams modal */}
                      <AlertDialogContent className="w-full max-w-[calc(100vw-1rem)] sm:max-w-lg max-h-[85vh] overflow-y-auto">
                        <AlertDialogHeader>
                          <AlertDialogTitle>
                            Delete {team.name}?
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            This action is permanent. If the team has
                            participated in a tournament, deletion is blocked.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDelete(team.id)}
                          >
                            Confirm
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Creazione teams modal */}
      <AlertDialog open={formOpen} onOpenChange={setFormOpen}>
        <AlertDialogContent className="w-full max-w-[calc(100vw-1rem)] sm:max-w-lg max-h-[85vh] overflow-y-auto">
          <AlertDialogHeader>
            <AlertDialogTitle>
              {editingTeam ? "Edit Team" : "Create Team"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              Fill in the team details.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
            <div className="space-y-2">
              <Label htmlFor="team-name">Name</Label>
              <Input
                id="team-name"
                placeholder="Team name"
                {...form.register("name", { required: true })}
              />
              {form.formState.errors.name && (
                <p className="text-xs text-destructive">Name is required.</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="team-icon-url">Icon URL</Label>
              <Input
                id="team-icon-url"
                placeholder="https://..."
                {...form.register("icon", { required: true })}
              />
              {form.formState.errors.icon && (
                <p className="text-xs text-destructive">Icon is required.</p>
              )}
              <p className="text-xs text-muted-foreground">
                Enter a valid URL (or a path that starts with "/").
              </p>
            </div>

            <AlertDialogFooter>
              <AlertDialogCancel type="button" onClick={cancelEdit}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction onClick={form.handleSubmit(onSubmit)}>
                {editingTeam ? "Save changes" : "Create Team"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </form>
        </AlertDialogContent>
      </AlertDialog>

      {/* Errore eliminazione modal */}
      <AlertDialog open={errorModalOpen} onOpenChange={setErrorModalOpen}>
        <AlertDialogContent className="w-full max-w-[calc(100vw-1rem)] sm:max-w-md max-h-[85vh] overflow-y-auto">
          <AlertDialogHeader>
            <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-destructive/15 text-destructive">
              <AlertTriangle className="size-6" />
            </div>
            <AlertDialogTitle className="text-destructive">
              Cannot delete team
            </AlertDialogTitle>
            <AlertDialogDescription className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-destructive">
              This team has participated in a tournament, so it cannot be
              deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-destructive/40 text-destructive hover:bg-destructive/10">
              OK
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default TeamsPage;
