import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  getMesDemandes,
  getCongesPourManager,
  createDemandeConge,
  validerManagerConge,
  refuserConge,
  DemandeConge,
} from "@/services/congeService";
import { getMyTeamFromGroups, EmployeDTO } from "@/services/equipeService";
import { getTypesConge, TypeConge } from "@/services/typeCongeService";
import { getMesSoldes, SoldeConge } from "@/services/soldeCongeService"; // pour le solde
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Check, X, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const ManagerCongesList = () => {
  const { user } = useAuth();
  const { toast } = useToast();

  // États pour les données
  const [mesDemandes, setMesDemandes] = useState<DemandeConge[]>([]);
  const [demandesEquipe, setDemandesEquipe] = useState<DemandeConge[]>([]);
  const [employees, setEmployees] = useState<EmployeDTO[]>([]);
  const [types, setTypes] = useState<TypeConge[]>([]);
  const [soldes, setSoldes] = useState<SoldeConge[]>([]);

  // États pour le dialogue de demande
  const [openDialog, setOpenDialog] = useState(false);
  const [form, setForm] = useState({
    typeCongeId: "",
    dateDebut: "",
    dateFin: "",
    motif: "",
  });

  // Chargement des données
  const loadData = async () => {
    if (!user) return;
    try {
      const [mesDemandesData, equipeData, typesData, soldesData, employesData] = await Promise.all([
        getMesDemandes(),
        getCongesPourManager(),
        getTypesConge(),
        getMesSoldes(),
        getMyTeamFromGroups(),
      ]);
      setMesDemandes(Array.isArray(mesDemandesData) ? mesDemandesData : []);
      setDemandesEquipe(Array.isArray(equipeData) ? equipeData : []);
      setTypes(Array.isArray(typesData) ? typesData : []);
      setSoldes(Array.isArray(soldesData) ? soldesData : []);
      setEmployees(Array.isArray(employesData) ? employesData : []);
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

  const getTypeName = (id: number) => {
    const type = types.find((t) => Number(t.id) === Number(id));
    return type?.nom || String(id);
  };

  const statusVariant = (statut: string) => {
    if (statut === "VALIDE" || statut === "VALIDÉ") return "default";
    if (statut === "REFUSE") return "destructive";
    return "secondary";
  };

  const statusDisplay = (statut: string) => {
    const map: Record<string, string> = {
      EN_ATTENTE: "En attente",
      VALIDE_MANAGER: "Validé manager",
      VALIDE: "Validé",
      REFUSE: "Refusé",
    };
    return map[statut] || statut;
  };

  // Actions sur l'équipe
  const handleValidate = async (id: number) => {
    try {
      await validerManagerConge(id);
      toast({ title: "Demande validée (manager)" });
      loadData();
    } catch (error) {
      toast({ title: "Erreur", description: "Impossible de valider", variant: "destructive" });
    }
  };

  const handleRefuse = async (id: number) => {
    try {
      await refuserConge(id);
      toast({ title: "Demande refusée" });
      loadData();
    } catch (error) {
      toast({ title: "Erreur", description: "Impossible de refuser", variant: "destructive" });
    }
  };

  // Soumettre une demande (pour soi-même)
  const handleSubmitDemande = async () => {
    if (!user) return;
    if (!form.typeCongeId || !form.dateDebut || !form.dateFin) {
      toast({ title: "Champs manquants", description: "Veuillez remplir tous les champs", variant: "destructive" });
      return;
    }
    try {
      await createDemandeConge({
        typeCongeId: parseInt(form.typeCongeId),
        dateDebut: form.dateDebut,
        dateFin: form.dateFin,
        motif: form.motif,
      });
      toast({ title: "Demande envoyée", description: "Votre demande de congé a été soumise." });
      setOpenDialog(false);
      setForm({ typeCongeId: "", dateDebut: "", dateFin: "", motif: "" });
      loadData(); // rafraîchir
    } catch (error: any) {
      toast({ title: "Erreur", description: error.response?.data?.message || "Impossible d'envoyer la demande", variant: "destructive" });
    }
  };

  // Fonction pour afficher les soldes sous forme de carte
  const renderSoldes = () => {
    if (soldes.length === 0) return <p className="text-sm text-muted-foreground">Aucun solde disponible.</p>;
    return (
      <div className="grid grid-cols-2 gap-2">
        {soldes.map((s) => (
          <div key={s.typeCongeId} className="bg-secondary/30 rounded-lg p-3 text-center">
            <p className="text-xs text-muted-foreground uppercase tracking-wider">{s.typeCongeNom || `Type ${s.typeCongeId}`}</p>
            <p className="text-xl font-bold text-primary">{s.soldeRestant}</p>
            <p className="text-[10px] text-muted-foreground">/ {s.soldeInitial} jours</p>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="page-container">
      <h1 className="mb-6 font-heading text-2xl font-bold text-foreground">Congés</h1>
      <Tabs defaultValue="mes-demandes" className="space-y-4">
        <TabsList>
          <TabsTrigger value="mes-demandes">Mes congés</TabsTrigger>
          <TabsTrigger value="equipe">Équipe</TabsTrigger>
        </TabsList>

        {/* Onglet 1 : Mes congés */}
        <TabsContent value="mes-demandes">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Colonne gauche : Soldes + Nouvelle demande */}
            <div className="md:col-span-1 space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Solde de congés</CardTitle>
                </CardHeader>
                <CardContent>{renderSoldes()}</CardContent>
              </Card>
              <Button className="w-full" onClick={() => setOpenDialog(true)}>
                <Plus className="mr-1 h-4 w-4" /> Demander un congé
              </Button>
            </div>

            {/* Colonne droite : Liste de mes demandes */}
            <div className="md:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Mes demandes</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border bg-muted/50">
                          <th className="px-3 py-2 text-left font-semibold text-muted-foreground">Type</th>
                          <th className="px-3 py-2 text-left font-semibold text-muted-foreground">Début</th>
                          <th className="px-3 py-2 text-left font-semibold text-muted-foreground">Fin</th>
                          <th className="px-3 py-2 text-left font-semibold text-muted-foreground">Statut</th>
                          <th className="px-3 py-2 text-left font-semibold text-muted-foreground">Motif</th>
                        </tr>
                      </thead>
                      <tbody>
                        {mesDemandes.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="px-3 py-6 text-center text-muted-foreground">
                              Aucune demande
                            </td>
                          </tr>
                        ) : (
                          mesDemandes.map((c) => (
                            <tr key={c.id} className="border-b border-border last:border-0">
                              <td className="px-3 py-2">{getTypeName(c.typeCongeId)}</td>
                              <td className="px-3 py-2">{c.dateDebut}</td>
                              <td className="px-3 py-2">{c.dateFin}</td>
                              <td className="px-3 py-2">
                                <Badge variant={statusVariant(c.statut)}>{statusDisplay(c.statut)}</Badge>
                              </td>
                              <td className="px-3 py-2 text-muted-foreground text-xs">{c.motif || "—"}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Onglet 2 : Équipe */}
        <TabsContent value="equipe">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Demandes de l'équipe</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="px-3 py-2 text-left font-semibold text-muted-foreground">Employé</th>
                      <th className="px-3 py-2 text-left font-semibold text-muted-foreground">Type</th>
                      <th className="px-3 py-2 text-left font-semibold text-muted-foreground">Début</th>
                      <th className="px-3 py-2 text-left font-semibold text-muted-foreground">Fin</th>
                      <th className="px-3 py-2 text-left font-semibold text-muted-foreground">Statut</th>
                      <th className="px-3 py-2 text-right font-semibold text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {demandesEquipe.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-3 py-6 text-center text-muted-foreground">
                          Aucune demande en attente
                        </td>
                      </tr>
                    ) : (
                      demandesEquipe.map((c) => (
                        <tr key={c.id} className="border-b border-border last:border-0">
                          <td className="px-3 py-2 font-medium">{getUserName(c.userId)}</td>
                          <td className="px-3 py-2">{getTypeName(c.typeCongeId)}</td>
                          <td className="px-3 py-2">{c.dateDebut}</td>
                          <td className="px-3 py-2">{c.dateFin}</td>
                          <td className="px-3 py-2">
                            <Badge variant={statusVariant(c.statut)}>{statusDisplay(c.statut)}</Badge>
                          </td>
                          <td className="px-3 py-2 text-right">
                            {c.statut === "EN_ATTENTE" && (
                              <div className="flex justify-end gap-1">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-accent"
                                  onClick={() => handleValidate(c.id)}
                                >
                                  <Check className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-destructive"
                                  onClick={() => handleRefuse(c.id)}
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
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Dialogue de demande de congé */}
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Demander un congé</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label>Type de congé *</Label>
              <Select value={form.typeCongeId} onValueChange={(v) => setForm({ ...form, typeCongeId: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner..." />
                </SelectTrigger>
                <SelectContent>
                  {types.map((t) => (
                    <SelectItem key={t.id} value={String(t.id)}>
                      {t.nom}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Date de début *</Label>
              <Input
                type="date"
                value={form.dateDebut}
                onChange={(e) => setForm({ ...form, dateDebut: e.target.value })}
              />
            </div>
            <div>
              <Label>Date de fin *</Label>
              <Input
                type="date"
                value={form.dateFin}
                onChange={(e) => setForm({ ...form, dateFin: e.target.value })}
              />
            </div>
            <div>
              <Label>Motif (optionnel)</Label>
              <Textarea
                value={form.motif}
                onChange={(e) => setForm({ ...form, motif: e.target.value })}
                placeholder="Raison de votre demande..."
              />
            </div>
            <Button onClick={handleSubmitDemande} className="w-full">
              Envoyer la demande
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ManagerCongesList;