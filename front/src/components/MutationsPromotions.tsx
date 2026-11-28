import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Check, X, ArrowUpRight, Repeat, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getUsersForOrganigramme, User } from "@/services/userService";
import { getMutations, createMutation, validerParRH, validerParAdmin, refuserMutation, DemandeMutation } from "@/services/mutationService";

const getUserName = (users: User[], id?: number) => {
  if (!id) return "—";
  const u = users.find(u => u.id === id);
  return u ? `${u.prenom} ${u.nom}` : "—";
};

const MutationsPromotions = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [mutations, setMutations] = useState<DemandeMutation[]>([]);
  const [employes, setEmployes] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("TOUS");

  const [form, setForm] = useState({
    employeId: user?.id || 0,
    type: "PROMOTION" as "MUTATION" | "PROMOTION",
    nouveauPoste: "",
    nouveauService: "",
    motif: "",
    dateDemande: new Date().toISOString().split("T")[0],
    nouveauSalaire: 0,
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const usersData = await getUsersForOrganigramme();
      setEmployes(Array.isArray(usersData) ? usersData : []);
      const role = user?.role || '';
      const mutationsData = await getMutations(role);
      setMutations(Array.isArray(mutationsData) ? mutationsData : []);
    } catch (error) {
      console.error(error);
      toast({ title: "Erreur", description: "Impossible de charger les données", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) loadData();
  }, [user]);

  const targetableUsers = useMemo(() => {
    if (!user) return [];
    const all = employes;
    if (user.role === "EMPLOYE") {
      return all.filter(e => e.id === user.id);
    } else if (user.role === "MANAGER") {
      return all.filter(e => e.role !== "ADMIN" && e.role !== "RH");
    } else if (user.role === "ADMIN" || user.role === "RH") {
      return all.filter(e => e.id !== user.id);
    }
    return [];
  }, [employes, user]);

  useEffect(() => {
    if (targetableUsers.length > 0 && !targetableUsers.some(e => e.id === form.employeId)) {
      setForm(f => ({ ...f, employeId: targetableUsers[0].id }));
    }
  }, [targetableUsers]);

  // Filtrage, tri et regroupement
  const filteredAndSortedMutations = useMemo(() => {
    let filtered = mutations;
    if (filterStatus !== "TOUS") {
      filtered = filtered.filter(m => m.statut === filterStatus);
    }
    if (searchTerm.trim() !== "") {
      const term = searchTerm.toLowerCase().trim();
      filtered = filtered.filter(m => {
        const employe = employes.find(e => e.id === m.employeId);
        const nomComplet = employe ? `${employe.prenom} ${employe.nom}`.toLowerCase() : "";
        const poste = m.nouveauPoste.toLowerCase();
        return nomComplet.includes(term) || poste.includes(term);
      });
    }

    // Séparer les en attente des autres
    const enAttente = filtered.filter(m => m.statut === "EN_ATTENTE");
    const autres = filtered.filter(m => m.statut !== "EN_ATTENTE");

    // Tri décroissant par date (plus récent en premier)
    const sortByDateDesc = (a: DemandeMutation, b: DemandeMutation) => {
      const dateA = new Date(a.dateDemande).getTime();
      const dateB = new Date(b.dateDemande).getTime();
      return dateB - dateA;
    };

    enAttente.sort(sortByDateDesc);
    autres.sort(sortByDateDesc);

    return [...enAttente, ...autres];
  }, [mutations, filterStatus, searchTerm, employes]);

  const handleAdd = async () => {
    if (!form.employeId || !form.nouveauPoste || !form.motif) {
      toast({ title: "Champs manquants", variant: "destructive" });
      return;
    }
    const payload = {
      employeId: form.employeId,
      type: form.type,
      nouveauPoste: form.nouveauPoste,
      nouveauService: form.type === "MUTATION" ? form.nouveauService : undefined,
      nouveauSalaire: form.type === "PROMOTION" ? form.nouveauSalaire : undefined,
      motif: form.motif,
      dateDemande: form.dateDemande,
      initiateurId: user!.id,
    };
    try {
      await createMutation(payload);
      toast({ title: "Demande créée" });
      setOpen(false);
      setForm({
        employeId: targetableUsers[0]?.id || user?.id || 0,
        type: "PROMOTION",
        nouveauPoste: "",
        nouveauService: "",
        motif: "",
        dateDemande: new Date().toISOString().split("T")[0],
        nouveauSalaire: 0,
      });
      loadData();
    } catch (error: any) {
      toast({ title: "Erreur", description: error.response?.data?.message || "Création impossible", variant: "destructive" });
    }
  };

  const handleValidation = async (m: DemandeMutation, role: "rh" | "admin") => {
    try {
      if (role === "rh") await validerParRH(m.id);
      else if (role === "admin") await validerParAdmin(m.id);
      toast({ title: "Validation enregistrée" });
      loadData();
    } catch (error: any) {
      toast({ title: "Erreur", description: error.response?.data?.message || "Action impossible", variant: "destructive" });
    }
  };

  const handleRefuse = async (id: number) => {
    try {
      await refuserMutation(id);
      toast({ title: "Demande refusée" });
      loadData();
    } catch (error: any) {
      toast({ title: "Erreur", description: error.response?.data?.message || "Impossible de refuser", variant: "destructive" });
    }
  };

  const canValidate = user?.role === "RH" || user?.role === "ADMIN";
  const canRefuse = user?.role === "RH" || user?.role === "ADMIN";

  if (loading) return <div className="p-8 text-center">Chargement...</div>;

  return (
    <div className="p-4 sm:p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="font-heading text-2xl font-bold text-foreground">Mutations & Promotions</h2>
          <p className="text-sm text-muted-foreground">{filteredAndSortedMutations.length} demande(s)</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus className="h-4 w-4" />Nouvelle demande</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Nouvelle demande</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Type</Label>
                  <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v as any })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="MUTATION">Mutation</SelectItem><SelectItem value="PROMOTION">Promotion</SelectItem></SelectContent>
                  </Select>
                </div>
                <div><Label>Employé concerné</Label>
                  <Select
                    value={String(form.employeId)}
                    onValueChange={(v) => setForm({ ...form, employeId: Number(v) })}
                    disabled={targetableUsers.length === 1 && targetableUsers[0]?.id === user?.id && user?.role === "EMPLOYE"}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {targetableUsers.map(u => <SelectItem key={u.id} value={String(u.id)}>{u.prenom} {u.nom}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div><Label>Poste visé *</Label><Input value={form.nouveauPoste} onChange={e => setForm({...form, nouveauPoste: e.target.value})} /></div>
              {form.type === "MUTATION" && <div><Label>Nouveau service/département</Label><Input value={form.nouveauService} onChange={e => setForm({...form, nouveauService: e.target.value})} /></div>}
              {form.type === "PROMOTION" && <div><Label>Impact salarial mensuel (€)</Label><Input type="number" value={form.nouveauSalaire} onChange={e => setForm({...form, nouveauSalaire: Number(e.target.value)})} /></div>}
              <div><Label>Date souhaitée</Label><Input type="date" value={form.dateDemande} onChange={e => setForm({...form, dateDemande: e.target.value})} /></div>
              <div><Label>Motif *</Label><Textarea rows={3} value={form.motif} onChange={e => setForm({...form, motif: e.target.value})} /></div>
              <Button onClick={handleAdd} className="w-full">Soumettre</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Barre de recherche et filtres */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher (nom, poste...)"
            className="pl-8"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="w-[180px]">
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger><SelectValue placeholder="Statut" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="TOUS">Tous les statuts</SelectItem>
              <SelectItem value="EN_ATTENTE">En attente</SelectItem>
              <SelectItem value="VALIDE">Validé</SelectItem>
              <SelectItem value="REFUSE">Refusé</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button variant="outline" onClick={() => { setSearchTerm(""); setFilterStatus("TOUS"); }}>
          Réinitialiser
        </Button>
      </div>

      {/* Liste des demandes */}
      <div className="grid gap-3">
        {filteredAndSortedMutations.map(m => {
          const rhValidateur = getUserName(employes, m.rhValidateurId);
          const adminValidateur = getUserName(employes, m.adminValidateurId);
          const isRefuse = m.statut === "REFUSE";
          const isComplete = m.dateValidationRH && m.dateValidationAdmin && !isRefuse;
          const initiateur = m.initiateurId ? getUserName(employes, m.initiateurId) : null;

          let badgeLabel = "En attente";
          let badgeVariant: "default" | "secondary" | "destructive" | "outline" = "secondary";
          if (isRefuse) {
            badgeLabel = "Refusé";
            badgeVariant = "destructive";
          } else if (isComplete) {
            badgeLabel = "Validé";
            badgeVariant = "default";
          }

          return (
            <Card key={m.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${m.type === "PROMOTION" ? "bg-green-500/10 text-green-600" : "bg-blue-500/10 text-blue-600"}`}>
                      {m.type === "PROMOTION" ? <ArrowUpRight className="h-4 w-4" /> : <Repeat className="h-4 w-4" />}
                    </div>
                    <div>
                      <CardTitle className="text-base">{m.type === "PROMOTION" ? "Promotion" : "Mutation"} — {getUserName(employes, m.employeId)}</CardTitle>
                      <p className="text-xs text-muted-foreground">Poste visé : <span className="font-medium">{m.nouveauPoste}</span></p>
                      {initiateur && (
                        <p className="text-xs text-muted-foreground">Initiateur : <span className="font-medium">{initiateur}</span></p>
                      )}
                    </div>
                  </div>
                  <Badge variant={badgeVariant}>{badgeLabel}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 pt-0">
                <p className="text-sm text-muted-foreground">{m.motif}</p>
                <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                  <span>Date souhaitée : {new Date(m.dateDemande).toLocaleDateString("fr-FR")}</span>
                  {m.nouveauSalaire ? <span>+ {m.nouveauSalaire} €/mois</span> : null}
                  {isRefuse && m.commentaireValidation && (
                    <span className="text-red-500">Refus : {m.commentaireValidation}</span>
                  )}
                  {isComplete && (
                    <span className="text-green-600">✓ Demande validée</span>
                  )}
                </div>

                {/* Sections de validation RH et Admin */}
                {canValidate && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-border">
                    {/* Validation RH */}
                    <div className="space-y-1">
                      <div className="text-xs font-semibold">Validation RH</div>
                      {m.dateValidationRH ? (
                        <div className="text-xs text-green-600">
                          Validé par {rhValidateur} le {new Date(m.dateValidationRH).toLocaleDateString()}
                        </div>
                      ) : isRefuse ? (
                        <div className="text-xs text-red-500">Refusée</div>
                      ) : (
                        <div className="text-xs text-muted-foreground">En attente</div>
                      )}
                      {user?.role === "RH" && !isRefuse && !m.dateValidationRH && !isComplete && (
                        <Button size="sm" variant="outline" onClick={() => handleValidation(m, "rh")} className="mt-1">
                          <Check className="h-3 w-3 mr-1" />Valider (RH)
                        </Button>
                      )}
                    </div>

                    {/* Validation Admin */}
                    <div className="space-y-1">
                      <div className="text-xs font-semibold">Validation Admin</div>
                      {m.dateValidationAdmin ? (
                        <div className="text-xs text-green-600">
                          Validé par {adminValidateur} le {new Date(m.dateValidationAdmin).toLocaleDateString()}
                        </div>
                      ) : isRefuse ? (
                        <div className="text-xs text-red-500">Refusée</div>
                      ) : (
                        <div className="text-xs text-muted-foreground">En attente</div>
                      )}
                      {user?.role === "ADMIN" && !isRefuse && !m.dateValidationAdmin && !isComplete && (
                        <Button size="sm" variant="outline" onClick={() => handleValidation(m, "admin")} className="mt-1">
                          <Check className="h-3 w-3 mr-1" />Valider (Admin)
                        </Button>
                      )}
                    </div>
                  </div>
                )}

                {/* Bouton Refuser global */}
                {canRefuse && !isRefuse && !isComplete && (
                  <div className="pt-2">
                    <Button size="sm" variant="destructive" onClick={() => handleRefuse(m.id)}>
                      <X className="h-3 w-3 mr-1" />Refuser la demande
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
        {filteredAndSortedMutations.length === 0 && (
          <Card><CardContent className="py-12 text-center text-muted-foreground">Aucune demande correspondante.</CardContent></Card>
        )}
      </div>
    </div>
  );
};

export default MutationsPromotions;