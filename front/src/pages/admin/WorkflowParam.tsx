import { useEffect, useState } from "react";
import { mockApi } from "@/services/mockApi";
import type { Parametres } from "@/data/mockData";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const WorkflowParam = () => {
  const { toast } = useToast();
  const [params, setParams] = useState<Parametres | null>(null);

  useEffect(() => { mockApi.getParametres().then(setParams); }, []);

  const save = async () => {
    if (!params) return;
    await mockApi.updateParametres({ workflow: params.workflow });
    toast({ title: "Workflow mis à jour" });
  };

  if (!params) return null;

  return (
    <div className="page-container">
      <h1 className="mb-6 font-heading text-2xl font-bold text-foreground">Paramétrage du workflow</h1>
      <div className="max-w-lg rounded-2xl border border-border bg-card p-6 space-y-6" style={{ boxShadow: "var(--shadow-card)" }}>
        <div>
          <Label>Niveaux de validation – Congés</Label>
          <p className="text-xs text-muted-foreground mb-2">1 = Manager seul, 2 = Manager puis RH</p>
          <Select value={String(params.workflow.niveauxValidationConges)} onValueChange={(v) => setParams({ ...params, workflow: { ...params.workflow, niveauxValidationConges: parseInt(v) as 1 | 2 } })}>
            <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="1">1 niveau (Manager)</SelectItem>
              <SelectItem value="2">2 niveaux (Manager + RH)</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Niveaux de validation – Notes de frais</Label>
          <p className="text-xs text-muted-foreground mb-2">1 = Manager seul, 2 = Manager puis RH</p>
          <Select value={String(params.workflow.niveauxValidationFrais)} onValueChange={(v) => setParams({ ...params, workflow: { ...params.workflow, niveauxValidationFrais: parseInt(v) as 1 | 2 } })}>
            <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="1">1 niveau (Manager)</SelectItem>
              <SelectItem value="2">2 niveaux (Manager + RH)</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button onClick={save} className="w-full">Enregistrer</Button>
      </div>
    </div>
  );
};

export default WorkflowParam;
