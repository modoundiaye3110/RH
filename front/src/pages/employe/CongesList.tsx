import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { getMesDemandes, createDemandeConge } from "@/services/congeService";
import { getTypesConge, TypeConge } from "@/services/typeCongeService";
import { getMesSoldes, SoldeConge } from "@/services/soldeCongeService";
import { DemandeConge } from "@/services/congeService";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const EmployeCongesList = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [conges, setConges] = useState<DemandeConge[]>([]);
  const [types, setTypes] = useState<TypeConge[]>([]);
  const [soldes, setSoldes] = useState<SoldeConge[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [typeId, setTypeId] = useState("");
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");
  const [motif, setMotif] = useState("");

  const load = async () => {
    if (!user) return;
    try {
      const [c, t, s] = await Promise.all([
        getMesDemandes(),
        getTypesConge(),
        getMesSoldes(),
      ]);
      setConges(Array.isArray(c) ? c : []);
      setTypes(Array.isArray(t) ? t : []);
      setSoldes(Array.isArray(s) ? s : []);
    } catch (error) {
      toast({ title: "Erreur", description: "Impossible de charger vos données", variant: "destructive" });
    }
  };

  useEffect(() => {
    load();
  }, [user]);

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

  const getTypeName = (id: number) => {
    const type = types.find((t) => t.id === id);
    return type?.nom || String(id);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !typeId) return;
    const d1 = new Date(dateDebut);
    const d2 = new Date(dateFin);
    const nbJours = Math.max(1, Math.ceil((d2.getTime() - d1.getTime()) / 86400000) + 1);
    const type = types.find((t) => t.id === parseInt(typeId));
    if (type?.deductible) {
      const solde = soldes.find((s) => s.typeCongeId === parseInt(typeId));
      if (solde && solde.soldeRestant < nbJours && type.nom !== "Sans solde") {
        toast({
          title: "Solde insuffisant",
          description: `Il vous reste ${solde.soldeRestant} jours`,
          variant: "destructive",
        });
        return;
      }
    }
    try {
      await createDemandeConge({
        userId: user.id,
        typeCongeId: parseInt(typeId),
        dateDebut,
        dateFin,
        nbJours,
        motif,
      });
      toast({ title: "Demande envoyée" });
      setDialogOpen(false);
      setTypeId("");
      setDateDebut("");
      setDateFin("");
      setMotif("");
      load();
    } catch (error) {
      toast({ title: "Erreur", description: "Impossible d'envoyer la demande", variant: "destructive" });
    }
  };

  return (
    <div className="page-container">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-heading text-2xl font-bold text-foreground">Mes congés</h1>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm"><Plus className="mr-1 h-4 w-4" />Nouvelle demande</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Nouvelle demande de congé</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>Type</Label>
                <Select value={typeId} onValueChange={setTypeId}>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Sélectionner…" /></SelectTrigger>
                  <SelectContent>
                    {types.map((t) => (
                      <SelectItem key={t.id} value={String(t.id)}>{t.nom}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Début</Label><Input type="date" value={dateDebut} onChange={(e) => setDateDebut(e.target.value)} className="mt-1" required /></div>
                <div><Label>Fin</Label><Input type="date" value={dateFin} onChange={(e) => setDateFin(e.target.value)} className="mt-1" required /></div>
              </div>
              <div><Label>Motif</Label><Textarea value={motif} onChange={(e) => setMotif(e.target.value)} className="mt-1" rows={3} required /></div>
              <Button type="submit" className="w-full" disabled={!typeId}>Soumettre</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <div className="table-container">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Type</th>
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Début</th>
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Fin</th>
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Jours</th>
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Motif</th>
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Statut</th>
              </tr>
            </thead>
            <tbody>
              {conges.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">Aucune demande</td></tr>
              ) : (
                conges.map((c) => (
                  <tr key={c.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-medium text-foreground">{getTypeName(c.typeCongeId)}</td>
                    <td className="px-4 py-3 text-muted-foreground">{c.dateDebut}</td>
                    <td className="px-4 py-3 text-muted-foreground">{c.dateFin}</td>
                    <td className="px-4 py-3 text-muted-foreground">{c.nbJours}</td>
                    <td className="px-4 py-3 text-muted-foreground">{c.motif}</td>
                    <td className="px-4 py-3"><Badge variant={statusVariant(c.statut)}>{statusDisplay(c.statut)}</Badge></td>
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

export default EmployeCongesList;