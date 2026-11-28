import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload } from "lucide-react";
import { mockApi } from "@/services/mockApi";
import { useToast } from "@/hooks/use-toast";
import type { DocumentRH } from "@/data/mockData";

interface Props {
  userId?: string | null;
  onUploaded?: (doc: DocumentRH) => void;
}

const DocumentUpload = ({ userId = null, onUploaded }: Props) => {
  const { toast } = useToast();
  const [nom, setNom] = useState("");
  const [type, setType] = useState<DocumentRH["type"]>("contrat");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const doc = await mockApi.addDocument({
      userId,
      nom,
      type,
      url: `https://example.com/${nom.replace(/\s/g, "_").toLowerCase()}.pdf`,
    });
    toast({ title: "Document ajouté", description: nom });
    setNom("");
    onUploaded?.(doc);
    setSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-3">
      <div className="flex-1 min-w-[200px]">
        <Label className="text-xs">Nom du document</Label>
        <Input value={nom} onChange={(e) => setNom(e.target.value)} className="mt-1 h-9" required />
      </div>
      <div className="w-40">
        <Label className="text-xs">Type</Label>
        <Select value={type} onValueChange={(v) => setType(v as DocumentRH["type"])}>
          <SelectTrigger className="mt-1 h-9"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="contrat">Contrat</SelectItem>
            <SelectItem value="avenant">Avenant</SelectItem>
            <SelectItem value="attestation">Attestation</SelectItem>
            <SelectItem value="certificat">Certificat</SelectItem>
            <SelectItem value="reglement">Règlement</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <Button type="submit" size="sm" disabled={submitting || !nom}>
        <Upload className="mr-1 h-4 w-4" /> Ajouter
      </Button>
    </form>
  );
};

export default DocumentUpload;
