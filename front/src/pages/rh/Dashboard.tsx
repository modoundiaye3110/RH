import { useAuth } from "@/context/AuthContext";
import { CalendarDays, Receipt, Users, Clock } from "lucide-react";
import { useEffect, useState } from "react";
import { getAllConges, DemandeConge } from "@/services/congeService";
import { getAllNotesFrais, NoteFrais } from "@/services/noteFraisService";
import { getUsers, User } from "@/services/userService";
import { getTypesConge, TypeConge } from "@/services/typeCongeService";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

const RHDashboard = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [stats, setStats] = useState({
    congesEnAttente: 0,
    notesEnAttente: 0,
    employes: 0,
    totalConges: 0,
  });
  const [recentConges, setRecentConges] = useState<DemandeConge[]>([]);
  const [recentNotes, setRecentNotes] = useState<NoteFrais[]>([]);
  const [employees, setEmployees] = useState<User[]>([]);
  const [types, setTypes] = useState<TypeConge[]>([]);

  const loadData = async () => {
    try {
      const [conges, notes, usersData, typesData] = await Promise.all([
        getAllConges(),
        getAllNotesFrais(),
        getUsers(),
        getTypesConge(),
      ]);

      const congesArray = Array.isArray(conges) ? conges : [];
      const notesArray = Array.isArray(notes) ? notes : [];
      const usersArray = Array.isArray(usersData) ? usersData : [];
      const typesArray = Array.isArray(typesData) ? typesData : [];

      setEmployees(usersArray);
      setTypes(typesArray);

      // Statistiques
      setStats({
        employes: usersArray.length,
        totalConges: congesArray.length,
        congesEnAttente: congesArray.filter(
          (c) => c.statut === "EN_ATTENTE" || c.statut === "VALIDE_MANAGER"
        ).length,
        notesEnAttente: notesArray.filter(
          (n) => n.statut === "EN_ATTENTE" || n.statut === "VALIDE_MANAGER"
        ).length,
      });

      // 🔥 5 dernières demandes de congé (triées par ID décroissant)
      const sortedConges = [...congesArray].sort((a, b) => b.id - a.id);
      setRecentConges(sortedConges.slice(0, 5));

      // 🔥 5 dernières notes de frais (triées par ID décroissant)
      const sortedNotes = [...notesArray].sort((a, b) => b.id - a.id);
      setRecentNotes(sortedNotes.slice(0, 5));
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de charger les données",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getTypeName = (id: number) => {
    const type = types.find((t) => t.id === id);
    return type?.nom || String(id);
  };

  const getUserName = (id: number) => {
    const emp = employees.find((u) => Number(u.id) === Number(id));
    return emp ? `${emp.prenom} ${emp.nom}` : `#${id}`;
  };

  const getCatName = (id: number) => {
    // Si vous avez un service getCategoriesFrais, vous pouvez l'utiliser
    // Sinon, on affiche simplement l'ID
    return `Catégorie #${id}`;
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

  const cards = [
    {
      label: "Effectif",
      value: stats.employes,
      icon: Users,
      gradient: "from-primary/10 to-primary/5",
      iconColor: "text-primary",
    },
    {
      label: "Congés à valider",
      value: stats.congesEnAttente,
      icon: CalendarDays,
      gradient: "from-yellow-500/10 to-yellow-500/5",
      iconColor: "text-yellow-600",
    },
    {
      label: "Notes à traiter",
      value: stats.notesEnAttente,
      icon: Receipt,
      gradient: "from-blue-500/10 to-blue-500/5",
      iconColor: "text-blue-600",
    },
    {
      label: "Total congés",
      value: stats.totalConges,
      icon: Clock,
      gradient: "from-info/10 to-info/5",
      iconColor: "text-info",
    },
  ];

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
            {user?.role}
          </span>
        </div>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div
            key={c.label}
            className={`stat-card flex items-start gap-4 bg-gradient-to-br ${c.gradient} rounded-xl p-4 border`}
          >
            <div className={`rounded-xl bg-background/80 p-3 ${c.iconColor}`}>
              <c.icon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{c.label}</p>
              <p className="font-heading text-3xl font-bold text-foreground">{c.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* 🔥 Affichage en flex : 5 dernières demandes de congé + 5 dernières notes */}
      <div className="flex flex-col md:flex-row gap-4">
        {/* Congés */}
        <div className="flex-1 min-w-0 table-container">
          <div className="border-b border-border px-6 py-4">
            <h3 className="font-heading text-lg font-semibold text-foreground">
              Dernières demandes de congé (5)
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Employé</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Type</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Dates</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Statut</th>
                </tr>
              </thead>
              <tbody>
                {recentConges.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                      Aucune demande
                    </td>
                  </tr>
                ) : (
                  recentConges.map((c) => (
                    <tr key={c.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 font-medium text-foreground">
                        {getUserName(c.userId)}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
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
            <h3 className="font-heading text-lg font-semibold text-foreground">
              Dernières notes de frais (5)
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Employé</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Catégorie</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Montant</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Statut</th>
                </tr>
              </thead>
              <tbody>
                {recentNotes.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                      Aucune note
                    </td>
                  </tr>
                ) : (
                  recentNotes.map((n) => (
                    <tr key={n.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 font-medium text-foreground">
                        {getUserName(n.userId)}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {n.categorieNom || getCatName(n.categorieId)}
                      </td>
                      <td className="px-4 py-3 text-foreground">
                        {n.montant.toFixed(2)} €
                      </td>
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

export default RHDashboard;