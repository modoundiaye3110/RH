import { useState } from "react";
import type { User } from "@/data/mockData";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

interface Props {
  users: User[];
  onTargetChange: (userId: number | null) => void;
}

const DocumentSelector = ({ users, onTargetChange }: Props) => {
  const [target, setTarget] = useState<"global" | "employee">("global");
  const [selectedId, setSelectedId] = useState<string>("");

  const handleTargetChange = (value: "global" | "employee") => {
    setTarget(value);
    if (value === "global") {
      onTargetChange(null);
    } else {
      if (selectedId) onTargetChange(parseInt(selectedId));
    }
  };

  const handleSelectChange = (value: string) => {
    setSelectedId(value);
    onTargetChange(parseInt(value));
  };

  return (
    <div className="space-y-3">
      <Label className="text-xs text-muted-foreground">Destinataire</Label>
      <RadioGroup
        value={target}
        onValueChange={handleTargetChange}
        className="flex gap-4"
      >
        <div className="flex items-center gap-2">
          <RadioGroupItem value="global" id="global" />
          <Label htmlFor="global" className="text-sm cursor-pointer">Pour tout le monde</Label>
        </div>
        <div className="flex items-center gap-2">
          <RadioGroupItem value="employee" id="employee" />
          <Label htmlFor="employee" className="text-sm cursor-pointer">Pour un employé</Label>
        </div>
      </RadioGroup>
      {target === "employee" && (
        <Select value={selectedId} onValueChange={handleSelectChange}>
          <SelectTrigger className="mt-1">
            <SelectValue placeholder="Choisir un employé ou manager…" />
          </SelectTrigger>
          <SelectContent>
            {users.map((u) => (
              <SelectItem key={u.id} value={String(u.id)}>
                {u.prenom} {u.nom} ({u.role})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </div>
  );
};

export default DocumentSelector;