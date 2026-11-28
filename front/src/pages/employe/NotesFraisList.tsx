import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { getMesNotes, createNoteFrais, NoteFrais } from "@/services/noteFraisService";
import { getCategoriesFrais, CategorieFrais } from "@/services/categorieFraisService";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const EmployeNotesFraisList = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [notes, setNotes] = useState<NoteFrais[]>([]);
  const [categories, setCategories] = useState<CategorieFrais[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [catId, setCatId] = useState("");
  const [montant, setMontant] = useState("");
  const [motif, setMotif] = useState("");

  const load = async () => {
    if (!user) return;
    try {
      const [n, c] = await Promise.all([getMesNotes(), getCategoriesFrais()]);
      setNotes(Array.isArray(n) ? n : []);
      setCategories(Array.isArray(c) ? c : []);
    } catch (error) {
      toast({ title: "Erreur", description: "Impossible de charger vos données", variant: "destructive" });
    }
  };

  useEffect(() => {
    load();
  }, [user]);

  const statusVariant = (s: string) => {
    if (s === "REMBOURSE") return "default";
    if (s === "REFUSE") return "destructive";
    return "secondary";
  };

  const statusDisplay = (s: string) => {
    const map: Record<string, string> = {
      EN_ATTENTE: "En attente",
      VALIDE_MANAGER: "Validé manager",
      REMBOURSE: "Remboursé",
      REFUSE: "Refusé",
    };
    return map[s] || s;
  };

  const getCatName = (id: number) => {
    const cat = categories.find((c) => c.id === id);
    return cat?.nom || String(id);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !catId) {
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
        userId: user.id,
        categorieId: parseInt(catId),
        montant: m,
        motif,
        // plus de justificatif
      });
      toast({ title: "Note soumise" });
      setDialogOpen(false);
      setCatId("");
      setMontant("");
      setMotif("");
      load();
    } catch (error) {
      toast({ title: "Erreur", description: "Impossible d'envoyer la note", variant: "destructive" });
    }
  };

  return (
    <div className="page-container">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-heading text-2xl font-bold text-foreground">Mes notes de frais</h1>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm"><Plus className="mr-1 h-4 w-4" />Nouvelle note</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Nouvelle note de frais</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>Catégorie</Label>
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
                <Label>Montant (€)</Label>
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
                <Label>Motif</Label>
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
      </div>
      <div className="table-container">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Catégorie</th>
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Montant</th>
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Motif</th>
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Statut</th>
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Remboursement</th>
              </tr>
            </thead>
            <tbody>
              {notes.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">Aucune note</td></tr>
              ) : (
                notes.map((n) => (
                  <tr key={n.id} className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3 font-medium text-foreground">{getCatName(n.categorieId)}</td>
                    <td className="px-4 py-3 text-foreground">{n.montant.toFixed(2)} €</td>
                    <td className="px-4 py-3 text-muted-foreground">{n.motif}</td>
                    <td className="px-4 py-3"><Badge variant={statusVariant(n.statut)}>{statusDisplay(n.statut)}</Badge></td>
                    <td className="px-4 py-3 text-muted-foreground">{n.dateRemboursement || "—"}</td>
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

export default EmployeNotesFraisList;