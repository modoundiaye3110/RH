import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Pencil, Trash2, Eye } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { getUsers, createUser, updateUser, deleteUser, User } from "@/services/userService";

const roleColors: Record<string, string> = {
  ADMIN: "bg-primary/10 text-primary",
  RH: "bg-accent/10 text-accent",
  MANAGER: "bg-warning/10 text-warning",
  EMPLOYE: "bg-muted text-muted-foreground",
};

const AdminEmployesList = () => {
  const { toast } = useToast();
  const [employees, setEmployees] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<User | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [openDeleteConfirm, setOpenDeleteConfirm] = useState(false);

  const [form, setForm] = useState({
    nom: "",
    prenom: "",
    email: "",
    role: "EMPLOYE" as User["role"],
    dateEmbauche: new Date().toISOString().split("T")[0],
    telephone: "",
    poste: "",
    cni: "",
    service: "",
    adresse: "",
    managerId: "",
    password: "",
    confirmPassword: "",
    soldeCongeActuel: "20",
  });

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await getUsers();
      setEmployees(data);
    } catch (error) {
      toast({ title: "Erreur", description: "Impossible de charger la liste", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const filtered = filter === "ALL" ? employees : employees.filter((e) => e.role === filter);
  const getManager = (id: number | null | undefined) => {
    if (!id) return "—";
    const m = employees.find((e) => e.id === id);
    return m ? `${m.prenom} ${m.nom}` : "—";
  };

  const openNew = () => {
    setEditingId(null);
    setForm({
      nom: "",
      prenom: "",
      email: "",
      role: "EMPLOYE",
      dateEmbauche: new Date().toISOString().split("T")[0],
      telephone: "",
      poste: "",
      cni: "",
      service: "",
      adresse: "",
      managerId: "",
      password: "",
      confirmPassword: "",
      soldeCongeActuel: "20",
    });
    setDialogOpen(true);
  };

  const openEdit = (u: User) => {
    setEditingId(u.id);
    setForm({
      nom: u.nom,
      prenom: u.prenom,
      email: u.email,
      role: u.role,
      dateEmbauche: u.dateEmbauche || new Date().toISOString().split("T")[0],
      telephone: u.telephone || "",
      poste: u.poste || "",
      cni: u.cni || "",
      service: u.service || "",
      adresse: u.adresse || "",
      managerId: u.managerId ? String(u.managerId) : "",
      password: "",
      confirmPassword: "",
      soldeCongeActuel: u.soldeCongeActuel ? String(u.soldeCongeActuel) : "20",
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    const required = ["nom", "prenom", "email", "telephone", "poste", "cni"];
    const missing = required.filter((f) => !form[f as keyof typeof form]?.trim());
    if (missing.length) {
      toast({ title: "Champs manquants", description: `Veuillez remplir : ${missing.join(", ")}`, variant: "destructive" });
      return;
    }

    if (!editingId) {
      if (!form.password || !form.confirmPassword) {
        toast({ title: "Mot de passe requis", description: "Veuillez saisir un mot de passe", variant: "destructive" });
        return;
      }
      if (form.password !== form.confirmPassword) {
        toast({ title: "Erreur", description: "Les mots de passe ne correspondent pas", variant: "destructive" });
        return;
      }
      if (!form.dateEmbauche) {
        toast({ title: "Date d'embauche requise", variant: "destructive" });
        return;
      }
    }

    const userData: any = {
      nom: form.nom.trim(),
      prenom: form.prenom.trim(),
      email: form.email.trim(),
      telephone: form.telephone.trim(),
      poste: form.poste.trim(),
      cni: form.cni.trim(),
      service: form.service?.trim() || null,
      adresse: form.adresse?.trim() || null,
      role: form.role,
      managerId: form.managerId ? Number(form.managerId) : null,
    };

    if (!editingId) {
      userData.dateEmbauche = form.dateEmbauche;
      userData.soldeCongeActuel = parseFloat(form.soldeCongeActuel) || 20;
      userData.password = form.password;
    }

    try {
      if (!editingId) {
        await createUser(userData);
        toast({ title: "Employé ajouté", description: `Le compte de ${form.prenom} ${form.nom} a été créé.` });
      } else {
        await updateUser(editingId, userData);
        toast({ title: "Employé modifié" });
      }
      setDialogOpen(false);
      loadUsers();
    } catch (error: any) {
      console.error("Erreur sauvegarde", error);
      toast({ title: "Erreur", description: error.response?.data?.message || "Une erreur est survenue", variant: "destructive" });
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteUser(deleteId);
      toast({ title: "Employé supprimé" });
      setOpenDeleteConfirm(false);
      setDeleteId(null);
      loadUsers();
    } catch (error: any) {
      toast({ title: "Erreur", description: "Impossible de supprimer", variant: "destructive" });
    }
  };

  const openDetails = (emp: User) => {
    setSelectedEmployee(emp);
    setDetailOpen(true);
  };

  if (loading) return <div className="p-4 text-center">Chargement...</div>;

  return (
    <div className="page-container">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-2xl font-bold">Gestion des employés</h1>
        <div className="flex items-center gap-3">
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-40 h-9"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tous les rôles</SelectItem>
              <SelectItem value="ADMIN">Admin</SelectItem>
              <SelectItem value="RH">RH</SelectItem>
              <SelectItem value="MANAGER">Manager</SelectItem>
              <SelectItem value="EMPLOYE">Employé</SelectItem>
            </SelectContent>
          </Select>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" onClick={openNew}><Plus className="mr-1 h-4 w-4" />Ajouter</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader><DialogTitle>{editingId ? "Modifier" : "Ajouter"} un employé</DialogTitle></DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Prénom *</Label><Input value={form.prenom} onChange={(e) => setForm({ ...form, prenom: e.target.value })} /></div>
                  <div><Label>Nom *</Label><Input value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} /></div>
                </div>
                <div><Label>Email *</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Téléphone *</Label><Input value={form.telephone} onChange={(e) => setForm({ ...form, telephone: e.target.value })} /></div>
                  <div><Label>Poste *</Label><Input value={form.poste} onChange={(e) => setForm({ ...form, poste: e.target.value })} /></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>CNI *</Label><Input value={form.cni} onChange={(e) => setForm({ ...form, cni: e.target.value })} /></div>
                  <div><Label>Service</Label><Input value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value })} /></div>
                </div>
                <div><Label>Adresse</Label><Input value={form.adresse} onChange={(e) => setForm({ ...form, adresse: e.target.value })} /></div>
                {!editingId && (
                  <div>
                    <Label>Solde de congés initial (jours)</Label>
                    <Input type="number" step="0.5" value={form.soldeCongeActuel} onChange={(e) => setForm({ ...form, soldeCongeActuel: e.target.value })} />
                  </div>
                )}
                {!editingId && (
                  <div className="grid grid-cols-2 gap-3">
                    <div><Label>Mot de passe *</Label><Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
                    <div><Label>Confirmer *</Label><Input type="password" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} /></div>
                  </div>
                )}
                <div>
                  <Label>Rôle *</Label>
                  <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v as User["role"] })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ADMIN">Admin</SelectItem>
                      <SelectItem value="RH">RH</SelectItem>
                      <SelectItem value="MANAGER">Manager</SelectItem>
                      <SelectItem value="EMPLOYE">Employé</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {!editingId && (
                  <div>
                    <Label>Date d'embauche *</Label>
                    <Input type="date" value={form.dateEmbauche} onChange={(e) => setForm({ ...form, dateEmbauche: e.target.value })} />
                  </div>
                )}
                <div>
                  <Label>Manager (optionnel)</Label>
                  <Select value={form.managerId || "none"} onValueChange={(v) => setForm({ ...form, managerId: v === "none" ? "" : v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Aucun</SelectItem>
                      {employees.filter(e => e.id !== editingId).map((m) => (
                        <SelectItem key={m.id} value={String(m.id)}>{m.prenom} {m.nom}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={handleSave} className="w-full">{editingId ? "Modifier" : "Créer"}</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="table-container">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left">Nom</th>
              <th className="px-4 py-3 text-left">Email / Tél.</th>
              <th className="px-4 py-3 text-left">Poste</th>
              <th className="px-4 py-3 text-left">Service</th>
              <th className="px-4 py-3 text-left">CNI</th>
              <th className="px-4 py-3 text-left">Rôle</th>
              <th className="px-4 py-3 text-left">Embauche</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((e) => (
              <tr key={e.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3 font-medium text-foreground">{e.prenom} {e.nom}</td>
                <td className="px-4 py-3"><div>{e.email}</div>{e.telephone && <div className="text-xs">{e.telephone}</div>}</td>
                <td className="px-4 py-3">{e.poste || "—"}</td>
                <td className="px-4 py-3">{e.service || "—"}</td>
                <td className="px-4 py-3">{e.cni || "—"}</td>
                <td className="px-4 py-3"><span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${roleColors[e.role]}`}>{e.role}</span></td>
                <td className="px-4 py-3">{e.dateEmbauche}</td>
                <td className="px-4 py-3 text-right space-x-1">
                  <Button variant="ghost" size="icon" onClick={() => openEdit(e)}><Pencil className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" className="text-destructive" onClick={() => { setDeleteId(e.id); setOpenDeleteConfirm(true); }}><Trash2 className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => openDetails(e)}><Eye className="h-4 w-4" /></Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Détails de l'employé</DialogTitle></DialogHeader>
          {selectedEmployee && (
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div><span className="font-semibold">Prénom :</span> {selectedEmployee.prenom}</div>
              <div><span className="font-semibold">Nom :</span> {selectedEmployee.nom}</div>
              <div><span className="font-semibold">Email :</span> {selectedEmployee.email}</div>
              <div><span className="font-semibold">Téléphone :</span> {selectedEmployee.telephone || "—"}</div>
              <div><span className="font-semibold">Poste :</span> {selectedEmployee.poste || "—"}</div>
              <div><span className="font-semibold">Service :</span> {selectedEmployee.service || "—"}</div>
              <div><span className="font-semibold">CNI :</span> {selectedEmployee.cni || "—"}</div>
              <div><span className="font-semibold">Adresse :</span> {selectedEmployee.adresse || "—"}</div>
              <div><span className="font-semibold">Rôle :</span> {selectedEmployee.role}</div>
              <div><span className="font-semibold">Date embauche :</span> {selectedEmployee.dateEmbauche}</div>
              <div><span className="font-semibold">Manager :</span> {getManager(selectedEmployee.managerId)}</div>
              <div><span className="font-semibold">Solde congés :</span> {selectedEmployee.soldeCongeActuel || "—"}</div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={openDeleteConfirm} onOpenChange={setOpenDeleteConfirm}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>Confirmer la suppression</DialogTitle></DialogHeader>
          <p className="text-sm text-gray-600">Cette action est irréversible.</p>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" size="sm" onClick={() => setOpenDeleteConfirm(false)}>Annuler</Button>
            <Button variant="destructive" size="sm" onClick={handleDelete}>Supprimer</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminEmployesList;