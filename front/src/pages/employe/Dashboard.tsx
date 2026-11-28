import { useAuth } from "@/context/AuthContext";
import { useEffect, useState } from "react";
import { getMesDemandes, DemandeConge } from "@/services/congeService";
import { getMesNotes, NoteFrais } from "@/services/noteFraisService";
import { getTypesConge, TypeConge } from "@/services/typeCongeService";
import { getMesSoldes, SoldeConge } from "@/services/soldeCongeService";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

const EmployeDashboard = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [conges, setConges] = useState<DemandeConge[]>([]);
  const [notes, setNotes] = useState<NoteFrais[]>([]);
  const [types, setTypes] = useState<TypeConge[]>([]);
  const [soldes, setSoldes] = useState<SoldeConge[]>([]);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      try {
        const [c, n, t, s] = await Promise.all([
          getMesDemandes(),
          getMesNotes(),
          getTypesConge(),
          getMesSoldes(),
        ]);
        setTypes(Array.isArray(t) ? t : []);
        setSoldes(Array.isArray(s) ? s : []);
        const congesData = Array.isArray(c) ? c : [];
        const notesData = Array.isArray(n) ? n : [];
        // Les 5 dernières (les plus récentes en premier)
        setConges(congesData.slice(-5).reverse());
        setNotes(notesData.slice(-5).reverse());
      } catch (error) {
        toast({
          title: "Erreur",
          description: "Impossible de charger vos données",
          variant: "destructive",
        });
      }
    };
    load();
  }, [user, toast]);

  // Helpers pour les congés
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

  // Helpers pour les notes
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
    // Pour le moment on n'a pas la liste des catégories dans le dashboard, on peut juste afficher l'ID
    // Si vous voulez le nom, il faudrait importer getCategoriesFrais, mais ce n'est pas nécessaire pour l'instant.
    return `Catégorie #${categorieId}`;
  };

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
            Employé
          </span>
        </div>
      </div>

      {/* Soldes de congés */}
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        {soldes.length === 0 ? (
          <p className="text-muted-foreground col-span-3 text-center py-4">
            Aucun solde disponible.
          </p>
        ) : (
          soldes.map((s, i) => (
            <div
              key={i}
              className="stat-card bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl p-4 border"
            >
              <p className="text-sm text-muted-foreground">{getTypeName(s.typeCongeId)}</p>
              <p className="font-heading text-3xl font-bold text-foreground">
                {s.soldeRestant}
                <span className="text-lg text-muted-foreground">/{s.soldeInitial}</span>
              </p>
              <p className="text-xs text-muted-foreground">jours restants</p>
            </div>
          ))
        )}
      </div>

      {/* Dernières demandes : Congés à gauche / Notes à droite */}
      <div className="flex flex-col md:flex-row gap-4">
        {/* Congés */}
        <div className="flex-1 min-w-0 table-container">
          <div className="border-b border-border px-6 py-4">
            <h3 className="font-heading text-lg font-semibold">Mes dernières demandes de congé</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Type</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Dates</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Statut</th>
                </tr>
              </thead>
              <tbody>
                {conges.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-4 py-8 text-center text-muted-foreground">
                      Aucune demande
                    </td>
                  </tr>
                ) : (
                  conges.map((c) => (
                    <tr key={c.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 font-medium text-foreground">
                        {getTypeName(c.typeCongeId)}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {c.dateDebut} → {c.dateFin}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={congeStatusVariant(c.statut)}>
                          {congeStatusDisplay(c.statut)}
                        </Badge>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Notes de frais */}
        <div className="flex-1 min-w-0 table-container">
          <div className="border-b border-border px-6 py-4">
            <h3 className="font-heading text-lg font-semibold">Mes dernières notes de frais</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Catégorie</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Montant</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Motif</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Statut</th>
                </tr>
              </thead>
              <tbody>
                {notes.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                      Aucune note
                    </td>
                  </tr>
                ) : (
                  notes.map((n) => (
                    <tr key={n.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 font-medium text-foreground">
                        {n.categorieNom || getCatName(n.categorieId)}
                      </td>
                      <td className="px-4 py-3 text-foreground">{n.montant.toFixed(2)} €</td>
                      <td className="px-4 py-3 text-muted-foreground">{n.motif}</td>
                      <td className="px-4 py-3">
                        <Badge variant={noteStatusVariant(n.statut)}>
                          {noteStatusDisplay(n.statut)}
                        </Badge>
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

export default EmployeDashboard;