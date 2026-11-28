// src/pages/admin/SoldesCongesAdmin.tsx
import { useEffect, useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Minus, Search, Filter } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { getAllSoldes, ajusterSolde, SoldeConge } from "@/services/soldeCongeService";
import { getUsers, User } from "@/services/userService";
import { getTypesConge, TypeConge } from "@/services/typeCongeService";

const SoldesCongesAdmin = () => {
  const { toast } = useToast();
  const [soldes, setSoldes] = useState<SoldeConge[]>([]);
  const [employees, setEmployees] = useState<User[]>([]);
  const [types, setTypes] = useState<TypeConge[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [filterEmployee, setFilterEmployee] = useState<string>("all");

  const loadData = async () => {
    try {
      setLoading(true);
      const [soldesData, usersData, typesData] = await Promise.all([
        getAllSoldes(),
        getUsers(),
        getTypesConge(),
      ]);
      setSoldes(soldesData);
      setEmployees(usersData);
      setTypes(typesData);
    } catch (error) {
      console.error("Erreur chargement soldes", error);
      toast({ title: "Erreur", description: "Impossible de charger les soldes", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getUserName = (employeId: number) => {
    const e = employees.find((u) => u.id === employeId);
    return e ? `${e.prenom} ${e.nom}` : `ID ${employeId}`;
  };
  const getTypeName = (typeId: number) => types.find((t) => t.id === typeId)?.nom || `Type ${typeId}`;

  const filteredSoldes = useMemo(() => {
    let result = soldes;
    if (filterType !== "all") {
      result = result.filter((s) => s.typeCongeId === Number(filterType));
    }
    if (filterEmployee !== "all") {
      result = result.filter((s) => s.employeId === Number(filterEmployee));
    }
    if (search) {
      const lowerSearch = search.toLowerCase();
      result = result.filter((s) => {
        const emp = employees.find((e) => e.id === s.employeId);
        const fullName = emp ? `${emp.prenom} ${emp.nom}`.toLowerCase() : "";
        return fullName.includes(lowerSearch);
      });
    }
    return result;
  }, [soldes, filterType, filterEmployee, search, employees]);

  const totalRestant = filteredSoldes.reduce((acc, s) => acc + s.soldeRestant, 0);
  const totalEmployes = new Set(filteredSoldes.map((s) => s.employeId)).size;

  const statsByType = useMemo(() => {
    const stats: Record<number, { restant: number; count: number }> = {};
    filteredSoldes.forEach((s) => {
      const typeId = s.typeCongeId;
      if (!stats[typeId]) stats[typeId] = { restant: 0, count: 0 };
      stats[typeId].restant += s.soldeRestant;
      stats[typeId].count += 1;
    });
    return stats;
  }, [filteredSoldes]);

  const handleAdjust = async (employeId: number, typeCongeId: number, ajustement: number) => {
    try {
      await ajusterSolde(employeId, typeCongeId, ajustement);
      toast({ title: `Solde ajusté de ${ajustement > 0 ? "+" : ""}${ajustement} jour(s)` });
      loadData();
    } catch (error: any) {
      toast({ title: "Erreur", description: error.response?.data?.message || "Ajustement impossible", variant: "destructive" });
    }
  };

  const resetFilters = () => {
    setSearch("");
    setFilterType("all");
    setFilterEmployee("all");
  };

  if (loading) return <div className="page-container text-center py-8">Chargement...</div>;

  return (
    <div className="page-container space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-2xl font-bold text-foreground">Soldes de congés (Admin)</h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total restant</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalRestant} jours</div>
            <p className="text-xs text-muted-foreground">{totalEmployes} employés</p>
          </CardContent>
        </Card>
        {types.slice(0, 3).map((type) => {
          const stats = statsByType[type.id];
          if (!stats) return null;
          return (
            <Card key={type.id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{type.nom}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.restant} j</div>
                <p className="text-xs text-muted-foreground">{stats.count} employés</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-3 items-end bg-muted/30 p-4 rounded-lg">
        <div className="flex-1 min-w-[180px]">
          <Label className="text-xs">Recherche (nom, prénom)</Label>
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Employé..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 h-9"
            />
          </div>
        </div>
        <div className="w-48">
          <Label className="text-xs">Type de congé</Label>
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les types</SelectItem>
              {types.map((t) => <SelectItem key={t.id} value={String(t.id)}>{t.nom}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="w-56">
          <Label className="text-xs">Employé</Label>
          <Select value={filterEmployee} onValueChange={setFilterEmployee}>
            <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les employés</SelectItem>
              {employees.map((e) => <SelectItem key={e.id} value={String(e.id)}>{e.prenom} {e.nom}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <Button variant="ghost" size="sm" onClick={resetFilters} className="h-9">
          <Filter className="h-4 w-4 mr-1" /> Réinitialiser
        </Button>
      </div>

      <div className="table-container">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Employé</th>
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Type</th>
                <th className="px-4 py-3 text-center font-semibold text-muted-foreground">Année</th>
                <th className="px-4 py-3 text-center font-semibold text-muted-foreground">Initial</th>
                <th className="px-4 py-3 text-center font-semibold text-muted-foreground">Pris</th>
                <th className="px-4 py-3 text-center font-semibold text-muted-foreground">Restant</th>
                <th className="px-4 py-3 text-right font-semibold text-muted-foreground">Ajuster</th>
              </tr>
            </thead>
            <tbody>
              {filteredSoldes.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">Aucune donnée trouvée</td></tr>
              ) : (
                filteredSoldes.map((s) => (
                  <tr key={`${s.employeId}-${s.typeCongeId}-${s.annee}`} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-medium text-foreground">{getUserName(s.employeId)}</td>
                    <td className="px-4 py-3 text-muted-foreground">{getTypeName(s.typeCongeId)}</td>
                    <td className="px-4 py-3 text-center">{s.annee}</td>
                    <td className="px-4 py-3 text-center">{s.soldeInitial}</td>
                    <td className="px-4 py-3 text-center">{s.soldePris}</td>
                    <td className="px-4 py-3 text-center font-semibold">{s.soldeRestant}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleAdjust(s.employeId, s.typeCongeId, -1)}>
                          <Minus className="h-3 w-3" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleAdjust(s.employeId, s.typeCongeId, 1)}>
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="text-xs text-muted-foreground text-right mt-2">
          {filteredSoldes.length} enregistrement(s)
        </div>
      </div>
    </div>
  );
};

export default SoldesCongesAdmin;