import { useEffect, useState } from "react";
import { documentService } from "@/services/documentService";
import { getUsers } from "@/services/userService";
import { uploadService } from "@/services/uploadService";
import type { User } from "@/data/mockData";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trash2, ExternalLink, Plus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import DocumentSelector from "@/components/DocumentSelector";
import FileUpload from "@/components/FileUpload";
import { useToast } from "@/hooks/use-toast";

interface BackendDocument {
  id: number;
  nom: string;
  type: string;
  url: string;
  cible: "TOUS" | "EMPLOYE" | "MANAGER" | "GROUPE";
  cibleId?: number;
  auteurId?: number;
  dateEnvoi: string;
}

const AdminDocuments = () => {
  const { toast } = useToast();
  const [docs, setDocs] = useState<BackendDocument[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [destinataires, setDestinataires] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);

  const [nom, setNom] = useState("");
  const [type, setType] = useState<string>("contrat");
  const [targetUserId, setTargetUserId] = useState<number | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const loadData = async () => {
    try {
      const [documents, utilisateurs] = await Promise.all([
        documentService.getDocuments(),
        getUsers(),
      ]);
      setDocs(documents);
      setUsers(utilisateurs);
      const dests = utilisateurs.filter(
        (u) => u.role === "EMPLOYE" || u.role === "MANAGER"
      );
      setDestinataires(dests);
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de charger les données",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // 🔥 CORRECTION : comparaison directe en nombre
  const getUserName = (id: number | null | undefined) => {
    if (!id) return "Global";
    const u = users.find((u) => u.id === id);
    return u ? `${u.prenom} ${u.nom}` : `Utilisateur ${id}`;
  };

  const handleDelete = async (id: number) => {
    try {
      await documentService.deleteDocument(id);
      toast({ title: "Document supprimé" });
      await loadData();
    } catch (error) {
      toast({ title: "Erreur", description: "Échec de la suppression", variant: "destructive" });
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nom || !file) {
      toast({ title: "Champs manquants", description: "Titre et fichier requis", variant: "destructive" });
      return;
    }

    setUploading(true);
    try {
      const uploadedUrl = await uploadService.uploadFile(file);
      console.log("✅ URL uploadée :", uploadedUrl);

      const newDoc = await documentService.createDocument(nom, type, uploadedUrl);
      console.log("📄 Réponse brute de createDocument :", newDoc);

      const docId = newDoc.id;
      console.log("🔑 ID extrait :", docId);

      if (!docId) {
        toast({
          title: "Erreur",
          description: "L'ID du document n'a pas été retourné par le serveur",
          variant: "destructive",
        });
        return;
      }

      if (targetUserId === null) {
        await documentService.envoyerATous(docId);
        toast({ title: "Document envoyé à tous" });
      } else {
        await documentService.envoyerAEmploye(docId, targetUserId);
        toast({ title: `Document envoyé à ${getUserName(targetUserId)}` });
      }

      setDialogOpen(false);
      setNom("");
      setType("contrat");
      setTargetUserId(null);
      setFile(null);
      await loadData();
    } catch (error: any) {
      console.error("❌ Erreur lors de l'ajout :", error);
      toast({
        title: "Erreur",
        description: error.message || "Échec de l'ajout",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-heading text-2xl font-bold text-foreground">Documents RH</h1>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm" disabled={loading}>
              <Plus className="mr-1 h-4 w-4" />Ajouter un document
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Ajouter un document</DialogTitle>
              <p className="text-sm text-muted-foreground">
                Remplissez les champs ci-dessous pour ajouter un document.
              </p>
            </DialogHeader>
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <Label>Titre du document</Label>
                <Input
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  className="mt-1"
                  required
                />
              </div>
              <div>
                <Label>Type</Label>
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="contrat">Contrat</SelectItem>
                    <SelectItem value="avenant">Avenant</SelectItem>
                    <SelectItem value="attestation">Attestation</SelectItem>
                    <SelectItem value="certificat">Certificat</SelectItem>
                    <SelectItem value="reglement">Règlement</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <DocumentSelector
                users={destinataires}
                onTargetChange={setTargetUserId}
              />
              <FileUpload
                onFileSelected={setFile}
                label="Joindre le fichier"
              />
              <Button
                type="submit"
                className="w-full"
                disabled={!nom || !file || uploading}
              >
                {uploading ? "Traitement..." : "Ajouter et envoyer"}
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
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Nom</th>
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Type</th>
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Destinataire</th>
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Date</th>
                <th className="px-4 py-3 text-right font-semibold text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">Chargement…</td></tr>
              ) : docs.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">Aucun document</td></tr>
              ) : (
                docs.map((d) => (
                  <tr key={d.id} className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3 font-medium text-foreground">{d.nom}</td>
                    <td className="px-4 py-3">
                      <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">
                        {d.type}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      <Badge
                        variant={d.cible === "TOUS" ? "secondary" : "outline"}
                        className={d.cible === "TOUS" ? "bg-info/10 text-info border-info/20" : ""}
                      >
                        {d.cible === "TOUS" ? "Global" : getUserName(d.cibleId)}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {new Date(d.dateEnvoi).toLocaleDateString("fr-FR")}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => window.open(d.url, "_blank")}
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive"
                        onClick={() => handleDelete(d.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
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

export default AdminDocuments;