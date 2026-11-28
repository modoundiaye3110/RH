// src/pages/admin/Groupes.tsx
import { useEffect, useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Pencil, Trash2, Users2, Eye } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getGroupes, updateGroupe, deleteGroupe, Groupe } from "@/services/groupeService";
import { getUsers, User } from "@/services/userService";

type FormState = { id?: number; nom: string; managerId: string; employeIds: number[] };
const empty: FormState = { nom: "", managerId: "", employeIds: [] };

const AdminGroupes = () => {
  const { toast } = useToast();
  const [groupes, setGroupes] = useState<Groupe[]>([]);
  const [employees, setEmployees] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [selectedGroupe, setSelectedGroupe] = useState<Groupe | null>(null);
  const [form, setForm] = useState<FormState>(empty);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [openDeleteConfirm, setOpenDeleteConfirm] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [groupesData, usersData] = await Promise.all([getGroupes(), getUsers()]);
      setGroupes(groupesData);
      setEmployees(usersData);
    } catch (error) {
      console.error("Erreur chargement", error);
      toast({ title: "Erreur", description: "Impossible de charger les données", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Managers : tous sauf EMPLOYE (donc ADMIN, RH, MANAGER)
  const managers = useMemo(() => employees.filter((e) => e.role !== "EMPLOYE"), [employees]);

  // Employés sélectionnables : exclure ADMIN et le manager choisi
  const employesDisponibles = useMemo(() => {
    const selectedManagerId = form.managerId ? Number(form.managerId) : null;
    return employees.filter((e) => {
      if (e.role === "ADMIN") return false;
      if (selectedManagerId && e.id === selectedManagerId) return false;
      return true;
    });
  }, [employees, form.managerId]);

  const userName = (id: number) => {
    const u = employees.find((x) => x.id === id);
    return u ? `${u.prenom} ${u.nom}` : String(id);
  };

  const openEdit = (g: Groupe) => {
    setForm({
      id: g.id,
      nom: g.nom,
      managerId: String(g.managerId),
      employeIds: [...g.employeIds],
    });
    setEditDialogOpen(true);
  };

  const openDetails = (g: Groupe) => {
    setSelectedGroupe(g);
    setDetailDialogOpen(true);
  };

  const submitEdit = async () => {
    if (!form.nom.trim() || !form.managerId) {
      toast({ title: "Nom et manager requis", variant: "destructive" });
      return;
    }

    const payload = {
      nom: form.nom,
      managerId: Number(form.managerId),
      employeIds: form.employeIds,
    };

    try {
      if (form.id) {
        await updateGroupe(form.id, payload);
        toast({ title: "Groupe mis à jour" });
        setEditDialogOpen(false);
        loadData();
      }
    } catch (error: any) {
      console.error("Erreur mise à jour", error);
      toast({ title: "Erreur", description: error.response?.data?.message || "Une erreur est survenue", variant: "destructive" });
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteGroupe(deleteId);
      toast({ title: "Groupe supprimé" });
      setOpenDeleteConfirm(false);
      setDeleteId(null);
      loadData();
    } catch (error: any) {
      toast({ title: "Erreur", description: "Impossible de supprimer", variant: "destructive" });
    }
  };

  const toggleEmp = (id: number) => {
    setForm((f) => ({
      ...f,
      employeIds: f.employeIds.includes(id) ? f.employeIds.filter((x) => x !== id) : [...f.employeIds, id],
    }));
  };

  if (loading) return <p className="text-muted-foreground">Chargement…</p>;

  return (
    <div className="page-container">
      <div className="mb-6">
        <h1 className="font-heading text-2xl font-bold text-foreground">Groupes</h1>
        <p className="text-sm text-muted-foreground">Consultation et gestion des groupes (créés par le RH)</p>
      </div>

      {groupes.length === 0 ? (
        <div className="table-container p-8 text-center text-muted-foreground">
          <Users2 className="h-10 w-10 mx-auto mb-3 opacity-40" />
          Aucun groupe pour le moment.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {groupes.map((g) => (
            <div
              key={g.id}
              className="rounded-xl border border-border bg-card p-5 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => openDetails(g)}
            >
              <div className="mb-3 flex items-start justify-between">
                <div>
                  <h3 className="font-heading text-lg font-semibold text-foreground">{g.nom}</h3>
                  <p className="text-xs text-muted-foreground">ID: {g.id}</p>
                </div>
                <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(g)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => { setDeleteId(g.id); setOpenDeleteConfirm(true); }}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openDetails(g)}>
                    <Eye className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="mb-3">
                <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Manager</p>
                <Badge variant="secondary">{userName(g.managerId)}</Badge>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Employés ({g.employeIds.length})</p>
                <div className="flex flex-wrap gap-1">
                  {g.employeIds.length === 0 ? (
                    <span className="text-sm text-muted-foreground">Aucun</span>
                  ) : (
                    g.employeIds.map((id) => <Badge key={id} variant="outline">{userName(id)}</Badge>)
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal de modification */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Modifier le groupe</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Nom du groupe</Label>
              <Input value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Manager</Label>
              <Select value={form.managerId} onValueChange={(v) => setForm({ ...form, managerId: v })}>
                <SelectTrigger><SelectValue placeholder="Sélectionner un manager" /></SelectTrigger>
                <SelectContent>
                  {managers.map((m) => <SelectItem key={m.id} value={String(m.id)}>{m.prenom} {m.nom}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Employés ({form.employeIds.length} sélectionné(s))</Label>
              <div className="max-h-56 overflow-y-auto rounded-md border border-border p-2 space-y-1">
                {employesDisponibles.map((e) => (
                  <label key={e.id} className="flex items-center gap-2 rounded px-2 py-1.5 hover:bg-muted cursor-pointer">
                    <Checkbox checked={form.employeIds.includes(e.id)} onCheckedChange={() => toggleEmp(e.id)} />
                    <span className="text-sm text-foreground">{e.prenom} {e.nom}</span>
                  </label>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">Un employé sélectionné sera automatiquement retiré des autres groupes.</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setEditDialogOpen(false)}>Annuler</Button>
            <Button onClick={submitEdit}>Enregistrer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal de détails */}
      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Détails du groupe</DialogTitle></DialogHeader>
          {selectedGroupe && (
            <div className="space-y-4">
              <div><Label className="text-muted-foreground">Nom</Label><p className="text-foreground font-medium">{selectedGroupe.nom}</p></div>
              <div><Label className="text-muted-foreground">Manager</Label><p className="text-foreground">{userName(selectedGroupe.managerId)}</p></div>
              <div><Label className="text-muted-foreground">Employés ({selectedGroupe.employeIds.length})</Label>
                <div className="flex flex-wrap gap-1 mt-2">
                  {selectedGroupe.employeIds.length === 0 ? <span className="text-sm text-muted-foreground">Aucun</span> : selectedGroupe.employeIds.map((id) => <Badge key={id} variant="outline">{userName(id)}</Badge>)}
                </div>
              </div>
            </div>
          )}
          <DialogFooter><Button onClick={() => setDetailDialogOpen(false)}>Fermer</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog de confirmation de suppression */}
      <Dialog open={openDeleteConfirm} onOpenChange={setOpenDeleteConfirm}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>Confirmer la suppression</DialogTitle></DialogHeader>
          <p className="text-sm text-gray-600">Cette action est irréversible. Les employés perdront leur affectation manager.</p>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" size="sm" onClick={() => setOpenDeleteConfirm(false)}>Annuler</Button>
            <Button variant="destructive" size="sm" onClick={handleDelete}>Supprimer</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminGroupes;