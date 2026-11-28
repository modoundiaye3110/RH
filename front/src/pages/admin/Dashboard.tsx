import { useAuth } from "@/context/AuthContext";
import { Receipt, Users, Clock, CalendarCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import axiosInstance from "@/services/axiosInstance";

interface DemandeCongeDTO {
  id: number;
  employeId: number;
  employeNom: string;
  employePrenom: string;
  typeCongeId: number;
  typeCongeNom: string;
  dateDebut: string;
  dateFin: string;
  statut: string;
}

interface DashboardData {
  effectifTotal: number;
  congesEnAttente: number;
  notesARembourser: number;
  prochainFerie: { date: string; libelle: string } | null;
  dernieresDemandes: DemandeCongeDTO[];
}

const AdminDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await axiosInstance.get("/dashboard/admin");
        setDashboardData(response.data);
      } catch (error) {
        console.error("Erreur chargement dashboard", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });

  const statusVariant = (statut: string) => {
    if (statut === "VALIDE" || statut === "VALIDÉ") return "default";
    if (statut === "REFUSE" || statut === "REFUSÉ") return "destructive";
    return "secondary";
  };

  const statusLabel = (statut: string) => {
    const map: Record<string, string> = {
      VALIDE: "Validé",
      EN_ATTENTE: "En attente",
      VALIDE_MANAGER: "Validé manager",
      REFUSE: "Refusé",
    };
    return map[statut] || statut;
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!dashboardData) return null;

  const cards = [
    { label: "Effectif total", value: String(dashboardData.effectifTotal), icon: Users, color: "text-info" },
    { label: "Congés en attente", value: String(dashboardData.congesEnAttente), icon: Clock, color: "text-warning" },
    { label: "Notes à rembourser", value: String(dashboardData.notesARembourser), icon: Receipt, color: "text-primary" },
    {
      label: "Prochain jour férié",
      value: dashboardData.prochainFerie ? formatDate(dashboardData.prochainFerie.date) : "—",
      sub: dashboardData.prochainFerie?.libelle,
      icon: CalendarCheck,
      color: "text-success",
    },
  ];

  const recentConges = dashboardData.dernieresDemandes;

  return (
    <div className="page-container">
      <div className="mb-8 flex items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary/60 font-heading text-xl font-bold text-primary-foreground shadow-lg shadow-primary/20">
          {user?.prenom?.[0]}{user?.nom?.[0]}
        </div>
        <div>
          <h2 className="font-heading text-2xl font-bold text-foreground">Bonjour, {user?.prenom} 👋</h2>
          <div className="text-muted-foreground">
            <Badge className="bg-primary/10 text-primary border-primary/20">
              {user?.role || user?.roleLibelle}
            </Badge>
            <span className="ml-2 text-sm">Vue d'ensemble de l'entreprise</span>
          </div>
        </div>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="stat-card flex items-start gap-4">
            <div className={`rounded-xl bg-muted p-3 ${c.color}`}>
              <c.icon className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <p className="text-sm text-muted-foreground">{c.label}</p>
              <p className="font-heading text-2xl font-bold text-card-foreground truncate">{c.value}</p>
              {c.sub && <p className="text-xs text-muted-foreground truncate">{c.sub}</p>}
            </div>
          </div>
        ))}
      </div>

      <div className="table-container">
        <div className="border-b border-border px-6 py-4">
          <h3 className="font-heading text-lg font-semibold text-card-foreground">
            5 dernières demandes de congé
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="px-6 py-3 text-left font-semibold text-muted-foreground">Employé</th>
                <th className="px-6 py-3 text-left font-semibold text-muted-foreground">Type</th>
                <th className="px-6 py-3 text-left font-semibold text-muted-foreground">Dates</th>
                <th className="px-6 py-3 text-left font-semibold text-muted-foreground">Statut</th>
              </tr>
            </thead>
            <tbody>
              {recentConges.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-muted-foreground">
                    Aucune demande récente
                  </td>
                </tr>
              ) : (
                recentConges.map((c) => (
                  <tr key={c.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-3 font-medium text-card-foreground">
                      {c.employePrenom} {c.employeNom}
                    </td>
                    <td className="px-6 py-3 text-muted-foreground">{c.typeCongeNom}</td>
                    <td className="px-6 py-3 text-muted-foreground">
                      {c.dateDebut} → {c.dateFin}
                    </td>
                    <td className="px-6 py-3">
                      <Badge variant={statusVariant(c.statut) as any}>
                        {statusLabel(c.statut)}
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
  );
};

export default AdminDashboard;