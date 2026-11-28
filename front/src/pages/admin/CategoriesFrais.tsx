import { useEffect, useState } from "react";
import { mockApi } from "@/services/mockApi";
import type { CategorieFrais } from "@/data/mockData";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const CategoriesFrais = () => {
  const { toast } = useToast();
  const [cats, setCats] = useState<CategorieFrais[]>([]);
  const [nom, setNom] = useState("");
  const [plafond, setPlafond] = useState("50");

  const load = () => mockApi.getCategoriesFrais().then(setCats);
  useEffect(() => { load(); }, []);

  const handleAdd = async () => {
    if (!nom) return;
    await mockApi.addCategorieFrais({ nom, plafond: parseFloat(plafond) });
    toast({ title: "Catégorie ajoutée" });
    setNom(""); setPlafond("50");
    load();
  };

  const handleDelete = async (id: string) => {
    await mockApi.deleteCategorieFrais(id);
    toast({ title: "Catégorie supprimée" });
    load();
  };

  return (
    <div className="page-container">
      <h1 className="mb-6 font-heading text-2xl font-bold text-foreground">Catégories de frais</h1>
      <div className="mb-6 rounded-2xl border border-border bg-card p-5" style={{ boxShadow: "var(--shadow-card)" }}>
        <h3 className="mb-3 font-heading text-sm font-semibold">Ajouter une catégorie</h3>
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[160px]"><Label className="text-xs">Nom</Label><Input value={nom} onChange={(e) => setNom(e.target.value)} className="mt-1 h-9" /></div>
          <div className="w-28"><Label className="text-xs">Plafond (€)</Label><Input type="number" value={plafond} onChange={(e) => setPlafond(e.target.value)} className="mt-1 h-9" /></div>
          <Button size="sm" onClick={handleAdd} disabled={!nom}><Plus className="mr-1 h-4 w-4" />Ajouter</Button>
        </div>
      </div>
      <div className="table-container">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Nom</th>
                <th className="px-4 py-3 text-center font-semibold text-muted-foreground">Plafond (€)</th>
                <th className="px-4 py-3 text-right font-semibold text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {cats.map((c) => (
                <tr key={c.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3 font-medium text-foreground">{c.nom}</td>
                  <td className="px-4 py-3 text-center">{c.plafond.toFixed(2)} €</td>
                  <td className="px-4 py-3 text-right"><Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(c.id)}><Trash2 className="h-4 w-4" /></Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default CategoriesFrais;
