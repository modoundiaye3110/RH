import { useAuth } from "@/context/AuthContext";
import { CalendarDays, Receipt, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { getCongesPourManager, validerManagerConge, refuserConge, DemandeConge } from "@/services/congeService";
import { getNotesPourManager, validerManagerNote, refuserNote, NoteFrais } from "@/services/noteFraisService";
import { getMyTeamFromGroups, EmployeDTO } from "@/services/equipeService";
import { getTypesConge, TypeConge } from "@/services/typeCongeService";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Check, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const ManagerDashboard = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [teamConges, setTeamConges] = useState<DemandeConge[]>([]);
  const [teamNotes, setTeamNotes] = useState<NoteFrais[]>([]);
  const [employees, setEmployees] = useState<EmployeDTO[]>([]);
  const [types, setTypes] = useState<TypeConge[]>([]);
  const [teamSize, setTeamSize] = useState(0);
  const [pendingNotes, setPendingNotes] = useState(0);

  const load = async () => {
    if (!user) return;
    try {
      const [conges, notes, emps, tc] = await Promise.all([
        getCongesPourManager(),
        getNotesPourManager(),
        getMyTeamFromGroups(),
        getTypesConge(),
      ]);

      setEmployees(Array.isArray(emps) ? emps : []);
      setTypes(Array.isArray(tc) ? tc : []);
      setTeamSize(emps.length);
      setTeamConges(Array.isArray(conges) ? conges : []);
      const notesData = Array.isArray(notes) ? notes : [];
      setTeamNotes(notesData);
      setPendingNotes(notesData.filter(n => n.statut === "EN_ATTENTE").length);
    } catch (error) {
      console.error("Erreur chargement :", error);
      toast({ title: "Erreur", description: "Impossible de charger les données", variant: "destructive" });
    }
  };

  useEffect(() => {
    load();
  }, [user]);

  // Helper robuste pour récupérer le nom
  const getUserName = (id: number) => {
    const emp = employees.find((e) => Number(e.id) === Number(id));
    return emp ? `${emp.prenom} ${emp.nom}` : `#${id}`;
  };

  const getTypeName = (id: number) => {
    const type = types.find((t) => t.id === id);
    return type?.nom || String(id);
  };

  const congeStatusVariant = (statut: string) => {
    if (statut === "VALIDE" || statut === "VALIDÉ") return "default";
    if (statut === "REFUSE") return "destructive";
    return "secondary";
  };

  const congeStatusDisplay = (statut: string) => {
    const map: Record<string, string> = {
      EN_ATTENTE: "En attente",
      VALIDE_MANAGER: "Validé manager",
      VALIDE: "Validé",
      REFUSE: "Refusé",
    };
    return map[statut] || statut;
  };

  const noteStatusVariant = (statut: string) => {
    if (statut === "REMBOURSE") return "default";
    if (statut === "REFUSE") return "destructive";
    return "secondary";
  };

  const noteStatusDisplay = (statut: string) => {
    const map: Record<string, string> = {
      EN_ATTENTE: "En attente",
      VALIDE_MANAGER: "Validé manager",
      REMBOURSE: "Remboursé",
      REFUSE: "Refusé",
    };
    return map[statut] || statut;
  };

  const getCatName = (categorieId: number) => {
    return `Catégorie #${categorieId}`;
  };

  const handleValidateConge = async (id: number) => {
    try {
      await validerManagerConge(id);
      toast({ title: "Demande validée" });
      load();
    } catch (error) {
      toast({ title: "Erreur", description: "Impossible de valider", variant: "destructive" });
    }
  };

  const handleRefuseConge = async (id: number) => {
    try {
      await refuserConge(id);
      toast({ title: "Demande refusée" });
      load();
    } catch (error) {
      toast({ title: "Erreur", description: "Impossible de refuser", variant: "destructive" });
    }
  };

  const handleValidateNote = async (id: number) => {
    try {
      await validerManagerNote(id);
      toast({ title: "Note validée" });
      load();
    } catch (error) {
      toast({ title: "Erreur", description: "Impossible de valider", variant: "destructive" });
    }
  };

  const handleRefuseNote = async (id: number) => {
    try {
      await refuserNote(id);
      toast({ title: "Note refusée" });
      load();
    } catch (error) {
      toast({ title: "Erreur", description: "Impossible de refuser", variant: "destructive" });
    }
  };

  const pendingConges = teamConges.filter(c => c.statut === "EN_ATTENTE");

  // 🔥 Récupérer les 5 dernières demandes (les plus récentes)
  const recentConges = [...teamConges]
    .sort((a, b) => b.id - a.id) // tri par ID décroissant (le plus récent en premier)
    .slice(0, 5);

  const recentNotes = [...teamNotes]
    .sort((a, b) => b.id - a.id)
    .slice(0, 5);

  return (
    <div className="page-container">
      <div className="mb-8 flex items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary font-heading text-xl font-bold text-primary-foreground shadow-md shadow-primary/20">
          {user?.prenom?.[0]}{user?.nom?.[0]}
        </div>
        <div>
          <h2 className="font-heading text-2xl font-bold text-foreground">
            Bonjour, {user?.prenom} 👋
          </h2>
          <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
            Manager
          </span>
        </div>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className="stat-card flex items-start gap-4 bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl p-4 border">
          <div className="rounded-xl bg-background/80 p-3 text-primary"><Users className="h-6 w-6" /></div>
          <div><p className="text-sm text-muted-foreground">Mon équipe</p><p className="font-heading text-3xl font-bold text-foreground">{teamSize}</p></div>
        </div>
        <div className="stat-card flex items-start gap-4 bg-gradient-to-br from-yellow-500/10 to-yellow-500/5 rounded-xl p-4 border">
          <div className="rounded-xl bg-background/80 p-3 text-yellow-600"><CalendarDays className="h-6 w-6" /></div>
          <div><p className="text-sm text-muted-foreground">Congés à valider</p><p className="font-heading text-3xl font-bold text-foreground">{pendingConges.length}</p></div>
        </div>
        <div className="stat-card flex items-start gap-4 bg-gradient-to-br from-blue-500/10 to-blue-500/5 rounded-xl p-4 border">
          <div className="rounded-xl bg-background/80 p-3 text-blue-600"><Receipt className="h-6 w-6" /></div>
          <div><p className="text-sm text-muted-foreground">Notes à valider</p><p className="font-heading text-3xl font-bold text-foreground">{pendingNotes}</p></div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        {/* Congés – 5 dernières */}
        <div className="flex-1 min-w-0 table-container">
          <div className="border-b border-border px-6 py-4">
            <h3 className="font-heading text-lg font-semibold">Congés de l'équipe (5 dernières)</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Employé</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Type</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Dates</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Statut</th>
                  <th className="px-4 py-3 text-right font-semibold text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentConges.length === 0 ? (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">Aucune demande</td></tr>
                ) : (
                  recentConges.map((c) => (
                    <tr key={c.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 font-medium text-foreground">{getUserName(c.userId)}</td>
                      <td className="px-4 py-3 text-muted-foreground">{getTypeName(c.typeCongeId)}</td>
                      <td className="px-4 py-3 text-muted-foreground">{c.dateDebut} → {c.dateFin}</td>
                      <td className="px-4 py-3"><Badge variant={congeStatusVariant(c.statut)}>{congeStatusDisplay(c.statut)}</Badge></td>
                      <td className="px-4 py-3 text-right">
                        {c.statut === "EN_ATTENTE" && (
                          <div className="flex justify-end gap-1">
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-accent" onClick={() => handleValidateConge(c.id)}><Check className="h-4 w-4" /></Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleRefuseConge(c.id)}><X className="h-4 w-4" /></Button>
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

        {/* Notes de frais – 5 dernières */}
        <div className="flex-1 min-w-0 table-container">
          <div className="border-b border-border px-6 py-4">
            <h3 className="font-heading text-lg font-semibold">Notes de frais (5 dernières)</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Employé</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Catégorie</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Montant</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Statut</th>
                  <th className="px-4 py-3 text-right font-semibold text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentNotes.length === 0 ? (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">Aucune note</td></tr>
                ) : (
                  recentNotes.map((n) => (
                    <tr key={n.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 font-medium text-foreground">{getUserName(n.userId)}</td>
                      <td className="px-4 py-3 text-muted-foreground">{n.categorieNom || getCatName(n.categorieId)}</td>
                      <td className="px-4 py-3 text-foreground">{n.montant.toFixed(2)} €</td>
                      <td className="px-4 py-3"><Badge variant={noteStatusVariant(n.statut)}>{noteStatusDisplay(n.statut)}</Badge></td>
                      <td className="px-4 py-3 text-right">
                        {n.statut === "EN_ATTENTE" && (
                          <div className="flex justify-end gap-1">
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-accent" onClick={() => handleValidateNote(n.id)}><Check className="h-4 w-4" /></Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleRefuseNote(n.id)}><X className="h-4 w-4" /></Button>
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
      </div>
    </div>
  );
};

export default ManagerDashboard;