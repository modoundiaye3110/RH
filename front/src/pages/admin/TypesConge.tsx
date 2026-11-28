import { useEffect, useState } from "react";
import { mockApi } from "@/services/mockApi";
import type { TypeConge } from "@/data/mockData";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Switch } from "@/components/ui/switch";

const TypesConge = () => {
  const { toast } = useToast();
  const [types, setTypes] = useState<TypeConge[]>([]);
  const [nom, setNom] = useState("");
  const [jours, setJours] = useState("25");
  const [deductible, setDeductible] = useState(true);

  const load = () => mockApi.getTypesConge().then(setTypes);
  useEffect(() => { load(); }, []);

  const handleAdd = async () => {
    if (!nom) return;
    await mockApi.addTypeConge({ nom, joursAnnuels: parseInt(jours), deductible });
    toast({ title: "Type ajouté" });
    setNom(""); setJours("25"); setDeductible(true);
    load();
  };

  const handleDelete = async (id: string) => {
    await mockApi.deleteTypeConge(id);
    toast({ title: "Type supprimé" });
    load();
  };

  return (
    <div className="page-container">
      <h1 className="mb-6 font-heading text-2xl font-bold text-foreground">Types de congé</h1>
      <div className="mb-6 rounded-2xl border border-border bg-card p-5" style={{ boxShadow: "var(--shadow-card)" }}>
        <h3 className="mb-3 font-heading text-sm font-semibold">Ajouter un type</h3>
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[160px]"><Label className="text-xs">Nom</Label><Input value={nom} onChange={(e) => setNom(e.target.value)} className="mt-1 h-9" /></div>
          <div className="w-24"><Label className="text-xs">Jours/an</Label><Input type="number" value={jours} onChange={(e) => setJours(e.target.value)} className="mt-1 h-9" /></div>
          <div className="flex items-center gap-2"><Label className="text-xs">Déductible</Label><Switch checked={deductible} onCheckedChange={setDeductible} /></div>
          <Button size="sm" onClick={handleAdd} disabled={!nom}><Plus className="mr-1 h-4 w-4" />Ajouter</Button>
        </div>
      </div>
      <div className="table-container">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Nom</th>
                <th className="px-4 py-3 text-center font-semibold text-muted-foreground">Jours annuels</th>
                <th className="px-4 py-3 text-center font-semibold text-muted-foreground">Déductible</th>
                <th className="px-4 py-3 text-right font-semibold text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {types.map((t) => (
                <tr key={t.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3 font-medium text-foreground">{t.nom}</td>
                  <td className="px-4 py-3 text-center">{t.joursAnnuels}</td>
                  <td className="px-4 py-3 text-center">{t.deductible ? "Oui" : "Non"}</td>
                  <td className="px-4 py-3 text-right"><Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(t.id)}><Trash2 className="h-4 w-4" /></Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TypesConge;
