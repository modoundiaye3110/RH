import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Eye } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getUsers, User } from "@/services/userService";

const roleColors: Record<string, string> = {
  ADMIN: "bg-primary/10 text-primary",
  RH: "bg-accent/10 text-accent",
  MANAGER: "bg-warning/10 text-warning",
  EMPLOYE: "bg-muted text-muted-foreground",
};

const RHEmployesList = () => {
  const { toast } = useToast();
  const [employees, setEmployees] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<User | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const data = await getUsers();
        setEmployees(data);
      } catch (err) {
        console.error(err);
        toast({ title: "Erreur", description: "Impossible de charger les employés", variant: "destructive" });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [toast]);

  const filtered = filter === "ALL" ? employees : employees.filter((e) => e.role === filter);
  const getManager = (id: number | null | undefined) => {
    if (!id) return "—";
    const m = employees.find((e) => e.id === id);
    return m ? `${m.prenom} ${m.nom}` : "—";
  };
  const openDetails = (emp: User) => {
    setSelectedEmployee(emp);
    setDetailOpen(true);
  };

  if (loading) return <div className="p-4 text-center">Chargement...</div>;

  return (
    <div className="page-container">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-heading text-2xl font-bold text-foreground">Employés</h1>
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
      </div>

      <div className="table-container">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Nom</th>
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Email / Tél.</th>
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Poste</th>
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">CNI</th>
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Rôle</th>
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Embauche</th>
                <th className="px-4 py-3 text-center font-semibold text-muted-foreground">Détails</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((employee) => (
                <tr key={employee.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3 font-medium text-foreground">{employee.prenom} {employee.nom}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    <div>{employee.email}</div>
                    {employee.telephone && <div className="text-xs">{employee.telephone}</div>}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{employee.poste || "—"}</td>
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{employee.cni || "—"}</td>
                  <td className="px-4 py-3"><span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${roleColors[employee.role]}`}>{employee.role}</span></td>
                  <td className="px-4 py-3 text-muted-foreground">{employee.dateEmbauche || "—"}</td>
                  <td className="px-4 py-3 text-center">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openDetails(employee)}>
                      <Eye className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Détails de l'employé</DialogTitle></DialogHeader>
          {selectedEmployee && (
            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-2">
                <div><span className="font-semibold">Prénom :</span> {selectedEmployee.prenom}</div>
                <div><span className="font-semibold">Nom :</span> {selectedEmployee.nom}</div>
                <div><span className="font-semibold">Email :</span> {selectedEmployee.email}</div>
                <div><span className="font-semibold">Téléphone :</span> {selectedEmployee.telephone || "—"}</div>
                <div><span className="font-semibold">Poste :</span> {selectedEmployee.poste || "—"}</div>
                <div><span className="font-semibold">CNI :</span> {selectedEmployee.cni || "—"}</div>
                <div><span className="font-semibold">Rôle :</span> {selectedEmployee.role}</div>
                <div><span className="font-semibold">Date embauche :</span> {selectedEmployee.dateEmbauche || "—"}</div>
                <div><span className="font-semibold">Manager :</span> {getManager(selectedEmployee.managerId)}</div>
                {selectedEmployee.adresse && (
                  <div className="col-span-2"><span className="font-semibold">Adresse :</span> {selectedEmployee.adresse}</div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default RHEmployesList;