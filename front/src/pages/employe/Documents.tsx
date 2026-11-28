import { useEffect, useState } from "react";
import { documentService } from "@/services/documentService";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink } from "lucide-react";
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

const EmployeDocuments = () => {
  const { toast } = useToast();
  const [docs, setDocs] = useState<BackendDocument[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDocs = async () => {
      try {
        const data = await documentService.getDocumentsRecus();
        setDocs(data);
      } catch (error) {
        toast({
          title: "Erreur",
          description: "Impossible de charger vos documents",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };
    fetchDocs();
  }, []);

  return (
    <div className="page-container">
      <h1 className="mb-6 font-heading text-2xl font-bold text-foreground">Mes documents</h1>
      <div className="table-container">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Nom</th>
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Type</th>
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Date</th>
                <th className="px-4 py-3 text-right font-semibold text-muted-foreground">Télécharger</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">Chargement…</td></tr>
              ) : docs.length === 0 ? (
                <tr><td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">Aucun document reçu</td></tr>
              ) : (
                docs.map((d) => (
                  <tr key={d.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-medium text-foreground">{d.nom}</td>
                    <td className="px-4 py-3">
                      <Badge variant="secondary">{d.type}</Badge>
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

export default EmployeDocuments;