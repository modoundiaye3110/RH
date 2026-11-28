import { useEffect, useState, useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import { getSoldesEquipe, SoldeConge } from "@/services/soldeCongeService";
import { getMyTeamFromGroups, EmployeDTO } from "@/services/equipeService";
import { getTypesConge, TypeConge } from "@/services/typeCongeService";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, Users, CalendarDays } from "lucide-react";

const ManagerSoldesConges = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [soldes, setSoldes] = useState<SoldeConge[]>([]);
  const [employees, setEmployees] = useState<EmployeDTO[]>([]);
  const [types, setTypes] = useState<TypeConge[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<number | "all">("all");

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      try {
        const [s, e, t] = await Promise.all([
          getSoldesEquipe(),
          getMyTeamFromGroups(),
          getTypesConge(),
        ]);
        setSoldes(Array.isArray(s) ? s : []);
        setEmployees(Array.isArray(e) ? e : []);
        setTypes(Array.isArray(t) ? t : []);
      } catch (error) {
        toast({
          title: "Erreur",
          description: "Impossible de charger les soldes de l'équipe",
          variant: "destructive",
        });
      }
    };
    load();
  }, [user, toast]);

  const getUserName = (id: number) => {
    const emp = employees.find((e) => Number(e.id) === Number(id));
    return emp ? `${emp.prenom} ${emp.nom}` : `#${id}`;
  };

  const getTypeName = (id: number) => {
    const type = types.find((t) => t.id === id);
    return type?.nom || String(id);
  };

  // Filtrer les soldes
  const filteredSoldes = useMemo(() => {
    let result = soldes;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter((s) =>
        getUserName(s.employeId).toLowerCase().includes(term)
      );
    }
    if (filterType !== "all") {
      result = result.filter((s) => s.typeCongeId === filterType);
    }
    return result;
  }, [soldes, searchTerm, filterType]);

  // Statistiques globales
  const totalEmployes = employees.length;
  const totalSoldes = soldes.length;

  return (
    <div className="page-container space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Soldes de l'équipe
          </h1>
          <p className="text-sm text-muted-foreground">
            {totalEmployes} employé(s) · {totalSoldes} soldes affichés
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher un employé..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 w-48 sm:w-56"
            />
          </div>
          <select
            value={filterType}
            onChange={(e) =>
              setFilterType(e.target.value === "all" ? "all" : Number(e.target.value))
            }
            className="border rounded-md px-3 py-2 text-sm bg-background"
          >
            <option value="all">Tous types</option>
            {types.map((t) => (
              <option key={t.id} value={t.id}>
                {t.nom}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Cartes de synthèse */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl p-4 border flex items-center gap-3">
          <div className="rounded-full bg-primary/20 p-2">
            <Users className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Employés</p>
            <p className="text-2xl font-bold">{totalEmployes}</p>
          </div>
        </div>
        <div className="bg-gradient-to-br from-blue-500/10 to-blue-500/5 rounded-xl p-4 border flex items-center gap-3">
          <div className="rounded-full bg-blue-500/20 p-2">
            <CalendarDays className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Soldes total</p>
            <p className="text-2xl font-bold">{totalSoldes}</p>
          </div>
        </div>
        <div className="bg-gradient-to-br from-yellow-500/10 to-yellow-500/5 rounded-xl p-4 border flex items-center gap-3">
          <div className="rounded-full bg-yellow-500/20 p-2">
            <span className="text-yellow-600 text-lg font-bold">⚠</span>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Soldes critiques</p>
            <p className="text-2xl font-bold">
              {soldes.filter((s) => s.soldeRestant <= 5).length}
            </p>
          </div>
        </div>
      </div>

      {/* Tableau amélioré */}
      <div className="table-container">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Employé</th>
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Type</th>
                <th className="px-4 py-3 text-center font-semibold text-muted-foreground">Initial</th>
                <th className="px-4 py-3 text-center font-semibold text-muted-foreground">Pris</th>
                <th className="px-4 py-3 text-center font-semibold text-muted-foreground">Restant</th>
                <th className="px-4 py-3 text-center font-semibold text-muted-foreground">Progression</th>
              </tr>
            </thead>
            <tbody>
              {filteredSoldes.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                    Aucun solde correspondant.
                  </td>
                </tr>
              ) : (
                filteredSoldes.map((s, i) => {
                  const pourcentage =
                    s.soldeInitial > 0
                      ? Math.min(100, (s.soldeRestant / s.soldeInitial) * 100)
                      : 0;
                  const estCritique = s.soldeRestant <= 5;
                  return (
                    <tr
                      key={i}
                      className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors"
                    >
                      <td className="px-4 py-3 font-medium text-foreground">
                        {getUserName(s.employeId)}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {getTypeName(s.typeCongeId)}
                      </td>
                      <td className="px-4 py-3 text-center">{s.soldeInitial}</td>
                      <td className="px-4 py-3 text-center">{s.soldePris}</td>
                      <td className="px-4 py-3 text-center">
                        <Badge
                          variant={estCritique ? "destructive" : "default"}
                          className="px-3 py-1"
                        >
                          {s.soldeRestant} j
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                pourcentage <= 20
                                  ? "bg-destructive"
                                  : pourcentage <= 50
                                  ? "bg-yellow-500"
                                  : "bg-primary"
                              }`}
                              style={{ width: `${pourcentage}%` }}
                            />
                          </div>
                          <span className="text-xs text-muted-foreground whitespace-nowrap">
                            {Math.round(pourcentage)}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ManagerSoldesConges;