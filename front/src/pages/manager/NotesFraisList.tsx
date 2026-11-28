import { useEffect, useState, useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  getNotesPourManager,
  validerManagerNote,
  refuserNote,
  getMesNotes,
  createNoteFrais,
  NoteFrais,
} from "@/services/noteFraisService";
import { getMyTeamFromGroups, EmployeDTO } from "@/services/equipeService";
import { getCategoriesFrais, CategorieFrais } from "@/services/categorieFraisService";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Check, X, Plus, Search, XCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const ManagerNotesFraisList = () => {
  const { user } = useAuth();
  const { toast } = useToast();

  // États pour les notes de l'équipe
  const [notesEquipe, setNotesEquipe] = useState<NoteFrais[]>([]);
  const [employees, setEmployees] = useState<EmployeDTO[]>([]);
  const [categories, setCategories] = useState<CategorieFrais[]>([]);

  // États pour mes notes
  const [mesNotes, setMesNotes] = useState<NoteFrais[]>([]);

  // États pour les filtres (équipe)
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterCategory, setFilterCategory] = useState<string>("all");

  // États pour le dialogue de création
  const [openDialog, setOpenDialog] = useState(false);
  const [catId, setCatId] = useState("");
  const [montant, setMontant] = useState("");
  const [motif, setMotif] = useState("");

  // Chargement des données
  const loadData = async () => {
    if (!user) return;
    try {
      const [equipeData, employesData, catsData, mesNotesData] = await Promise.all([
        getNotesPourManager(),
        getMyTeamFromGroups(),
        getCategoriesFrais(),
        getMesNotes(),
      ]);
      setNotesEquipe(Array.isArray(equipeData) ? equipeData : []);
      setEmployees(Array.isArray(employesData) ? employesData : []);
      setCategories(Array.isArray(catsData) ? catsData : []);
      setMesNotes(Array.isArray(mesNotesData) ? mesNotesData : []);
    } catch (error) {
      toast({ title: "Erreur", description: "Impossible de charger les données", variant: "destructive" });
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  // Helpers
  const getUserName = (id: number) => {
    const emp = employees.find((e) => Number(e.id) === Number(id));
    return emp ? `${emp.prenom} ${emp.nom}` : `#${id}`;
  };

  const getCatName = (id: number) => {
    const cat = categories.find((c) => Number(c.id) === Number(id));
    return cat?.nom || String(id);
  };

  const statusVariant = (statut: string) => {
    if (statut === "REMBOURSE") return "default";
    if (statut === "REFUSE") return "destructive";
    return "secondary";
  };

  const statusDisplay = (statut: string) => {
    const map: Record<string, string> = {
      EN_ATTENTE: "En attente",
      VALIDE_MANAGER: "Validé manager",
      REMBOURSE: "Remboursé",
      REFUSE: "Refusé",
    };
    return map[statut] || statut;
  };

  // Actions sur l'équipe
  const handleValidate = async (id: number) => {
    try {
      await validerManagerNote(id);
      toast({ title: "Note validée (manager)" });
      loadData();
    } catch (error) {
      toast({ title: "Erreur", description: "Impossible de valider", variant: "destructive" });
    }
  };

  const handleRefuse = async (id: number) => {
    try {
      await refuserNote(id);
      toast({ title: "Note refusée" });
      loadData();
    } catch (error) {
      toast({ title: "Erreur", description: "Impossible de refuser", variant: "destructive" });
    }
  };

  // Soumettre une note personnelle
  const handleSubmitNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!catId) {
      toast({ title: "Catégorie requise", description: "Veuillez sélectionner une catégorie.", variant: "destructive" });
      return;
    }
    const m = parseFloat(montant);
    if (isNaN(m) || m <= 0) {
      toast({ title: "Montant invalide", description: "Veuillez saisir un montant positif.", variant: "destructive" });
      return;
    }
    const cat = categories.find((c) => c.id === parseInt(catId));
    if (cat && m > cat.plafond) {
      toast({
        title: "⚠ Montant supérieur au plafond",
        description: `Plafond pour ${cat.nom} : ${cat.plafond}€`,
        variant: "destructive",
      });
      return;
    }
    try {
      await createNoteFrais({
        categorieId: parseInt(catId),
        montant: m,
        motif,
      });
      toast({ title: "Note soumise" });
      setOpenDialog(false);
      setCatId("");
      setMontant("");
      setMotif("");
      loadData();
    } catch (error) {
      toast({ title: "Erreur", description: "Impossible d'envoyer la note", variant: "destructive" });
    }
  };

  // Filtrage des notes de l'équipe
  const filteredNotes = useMemo(() => {
    let result = notesEquipe;
    if (search.trim()) {
      const lower = search.toLowerCase();
      result = result.filter((n) =>
        getUserName(n.userId).toLowerCase().includes(lower)
      );
    }
    if (filterStatus !== "all") {
      result = result.filter((n) => n.statut === filterStatus);
    }
    if (filterCategory !== "all") {
      result = result.filter((n) => n.categorieId === parseInt(filterCategory));
    }
    return result;
  }, [notesEquipe, search, filterStatus, filterCategory]);

  const resetFilters = () => {
    setSearch("");
    setFilterStatus("all");
    setFilterCategory("all");
  };

  return (
    <div className="page-container">
      <h1 className="mb-6 font-heading text-2xl font-bold text-foreground">Notes de frais</h1>
      <Tabs defaultValue="mes-notes" className="space-y-4">
        <TabsList>
          <TabsTrigger value="mes-notes">Mes notes</TabsTrigger>
          <TabsTrigger value="equipe">Équipe</TabsTrigger>
        </TabsList>

        {/* Onglet 1 : Mes notes */}
        <TabsContent value="mes-notes">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Colonne gauche : Bouton de création */}
            <div className="md:col-span-1">
              <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
                <h3 className="font-heading text-lg font-semibold text-foreground mb-4">Nouvelle note</h3>
                <Dialog open={openDialog} onOpenChange={setOpenDialog}>
                  <DialogTrigger asChild>
                    <Button className="w-full"><Plus className="mr-1 h-4 w-4" />Nouvelle note</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader><DialogTitle>Nouvelle note de frais</DialogTitle></DialogHeader>
                    <form onSubmit={handleSubmitNote} className="space-y-4">
                      <div>
                        <Label>Catégorie *</Label>
                        <Select value={catId} onValueChange={setCatId}>
                          <SelectTrigger className="mt-1"><SelectValue placeholder="Sélectionner…" /></SelectTrigger>
                          <SelectContent>
                            {categories.map((c) => (
                              <SelectItem key={c.id} value={String(c.id)}>
                                {c.nom} (max {c.plafond}€)
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Montant (€) *</Label>
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          value={montant}
                          onChange={(e) => setMontant(e.target.value)}
                          className="mt-1"
                          required
                        />
                      </div>
                      <div>
                        <Label>Motif *</Label>
                        <Textarea
                          value={motif}
                          onChange={(e) => setMotif(e.target.value)}
                          className="mt-1"
                          rows={3}
                          required
                        />
                      </div>
                      <Button type="submit" className="w-full" disabled={!catId}>
                        Soumettre
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
                <p className="text-xs text-muted-foreground mt-2 text-center">
                  Vous pouvez soumettre une note de frais personnelle.
                </p>
              </div>
            </div>

            {/* Colonne droite : Liste de mes notes */}
            <div className="md:col-span-2">
              <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
                <h3 className="font-heading text-lg font-semibold text-foreground mb-4">Mes notes de frais</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border bg-muted/50">
                        <th className="px-3 py-2 text-left font-semibold text-muted-foreground">Catégorie</th>
                        <th className="px-3 py-2 text-left font-semibold text-muted-foreground">Montant</th>
                        <th className="px-3 py-2 text-left font-semibold text-muted-foreground">Motif</th>
                        <th className="px-3 py-2 text-left font-semibold text-muted-foreground">Statut</th>
                        <th className="px-3 py-2 text-left font-semibold text-muted-foreground">Remboursement</th>
                      </tr>
                    </thead>
                    <tbody>
                      {mesNotes.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-3 py-6 text-center text-muted-foreground">
                            Aucune note personnelle
                          </td>
                        </tr>
                      ) : (
                        mesNotes.map((n) => (
                          <tr key={n.id} className="border-b border-border last:border-0 hover:bg-muted/30">
                            <td className="px-3 py-2">{getCatName(n.categorieId)}</td>
                            <td className="px-3 py-2">{n.montant.toFixed(2)} €</td>
                            <td className="px-3 py-2">{n.motif}</td>
                            <td className="px-3 py-2">
                              <Badge variant={statusVariant(n.statut)}>{statusDisplay(n.statut)}</Badge>
                            </td>
                            <td className="px-3 py-2">{n.dateRemboursement || "—"}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Onglet 2 : Équipe */}
        <TabsContent value="equipe">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <h3 className="font-heading text-lg font-semibold text-foreground mb-4">Notes de l'équipe</h3>
            <div className="flex flex-wrap items-end gap-3 mb-4">
              <div className="relative flex-1 min-w-[180px]">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher par employé..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-8 h-9 text-sm"
                />
              </div>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-40 h-9 text-sm">
                  <SelectValue placeholder="Statut" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous statuts</SelectItem>
                  <SelectItem value="EN_ATTENTE">En attente</SelectItem>
                  <SelectItem value="VALIDE_MANAGER">Validé manager</SelectItem>
                  <SelectItem value="REMBOURSE">Remboursé</SelectItem>
                  <SelectItem value="REFUSE">Refusé</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger className="w-40 h-9 text-sm">
                  <SelectValue placeholder="Catégorie" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes catégories</SelectItem>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={String(c.id)}>{c.nom}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button variant="ghost" size="sm" onClick={resetFilters} className="h-9 gap-1">
                <XCircle className="h-4 w-4" /> Réinitialiser
              </Button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="px-3 py-2 text-left font-semibold text-muted-foreground">Employé</th>
                    <th className="px-3 py-2 text-left font-semibold text-muted-foreground">Catégorie</th>
                    <th className="px-3 py-2 text-left font-semibold text-muted-foreground">Montant</th>
                    <th className="px-3 py-2 text-left font-semibold text-muted-foreground">Motif</th>
                    <th className="px-3 py-2 text-left font-semibold text-muted-foreground">Statut</th>
                    <th className="px-3 py-2 text-right font-semibold text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredNotes.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-3 py-6 text-center text-muted-foreground">
                        Aucune note correspondante
                      </td>
                    </tr>
                  ) : (
                    filteredNotes.map((n) => (
                      <tr key={n.id} className="border-b border-border last:border-0 hover:bg-muted/30">
                        <td className="px-3 py-2 font-medium">{getUserName(n.userId)}</td>
                        <td className="px-3 py-2">{getCatName(n.categorieId)}</td>
                        <td className="px-3 py-2">{n.montant.toFixed(2)} €</td>
                        <td className="px-3 py-2">{n.motif}</td>
                        <td className="px-3 py-2">
                          <Badge variant={statusVariant(n.statut)}>{statusDisplay(n.statut)}</Badge>
                        </td>
                        <td className="px-3 py-2 text-right">
                          {n.statut === "EN_ATTENTE" && (
                            <div className="flex justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-accent"
                                onClick={() => handleValidate(n.id)}
                              >
                                <Check className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-destructive"
                                onClick={() => handleRefuse(n.id)}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ManagerNotesFraisList;