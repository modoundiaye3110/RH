import { useEffect, useState, useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import { getAllNotesFrais, NoteFrais } from "@/services/noteFraisService";
import { getCategoriesFrais, CategorieFrais } from "@/services/categorieFraisService";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Eye, Search, XCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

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

const AdminNotesFraisList = () => {
  const { toast } = useToast();
  const [notes, setNotes] = useState<NoteFrais[]>([]);
  const [categories, setCategories] = useState<CategorieFrais[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterCategory, setFilterCategory] = useState<string>("all");

  // État pour les détails
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedNote, setSelectedNote] = useState<NoteFrais | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [catData, notesData] = await Promise.all([
        getCategoriesFrais(),
        getAllNotesFrais(),
      ]);
      setCategories(Array.isArray(catData) ? catData : []);
      setNotes(Array.isArray(notesData) ? notesData : []);
    } catch (error) {
      toast({ title: "Erreur", description: "Impossible de charger les notes", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getCatNom = (id: number) => {
    const cat = categories.find((c) => c.id === id);
    return cat?.nom || String(id);
  };

  const filteredNotes = useMemo(() => {
    let result = notes;
    if (search.trim()) {
      const lower = search.toLowerCase();
      result = result.filter((n) =>
        `${n.employePrenom} ${n.employeNom}`.toLowerCase().includes(lower)
      );
    }
    if (filterStatus !== "all") {
      result = result.filter((n) => n.statut === filterStatus);
    }
    if (filterCategory !== "all") {
      result = result.filter((n) => n.categorieId === parseInt(filterCategory));
    }
    return result;
  }, [notes, search, filterStatus, filterCategory]);

  const resetFilters = () => {
    setSearch("");
    setFilterStatus("all");
    setFilterCategory("all");
  };

  const openDetails = (note: NoteFrais) => {
    setSelectedNote(note);
    setDetailOpen(true);
  };

  if (loading) return <div className="p-4 text-center">Chargement...</div>;

  return (
    <div className="page-container space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Notes de frais (Admin)
          </h1>
          <p className="text-sm text-muted-foreground">
            {filteredNotes.length} / {notes.length} note(s) affichée(s)
          </p>
        </div>
        <div className="flex gap-2 text-sm">
          <Badge variant="secondary" className="px-3 py-1">
            À traiter : {notes.filter((n) => n.statut === "EN_ATTENTE" || n.statut === "VALIDE_MANAGER").length}
          </Badge>
          <Badge variant="default" className="px-3 py-1">
            Remboursées : {notes.filter((n) => n.statut === "REMBOURSE").length}
          </Badge>
          <Badge variant="destructive" className="px-3 py-1">
            Refusées : {notes.filter((n) => n.statut === "REFUSE").length}
          </Badge>
        </div>
      </div>

      {/* Filtres */}
      <div className="rounded-lg border border-border bg-card p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Employé (nom, prénom)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8"
            />
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger><SelectValue placeholder="Statut" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous statuts</SelectItem>
              <SelectItem value="EN_ATTENTE">En attente</SelectItem>
              <SelectItem value="VALIDE_MANAGER">Validé manager</SelectItem>
              <SelectItem value="REMBOURSE">Remboursé</SelectItem>
              <SelectItem value="REFUSE">Refusé</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger><SelectValue placeholder="Catégorie" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes catégories</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c.id} value={String(c.id)}>{c.nom}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="ghost" onClick={resetFilters} className="gap-1">
            <XCircle className="h-4 w-4" /> Réinitialiser
          </Button>
        </div>
      </div>

      {/* Tableau */}
      <div className="table-container">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Employé</th>
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Catégorie</th>
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Montant</th>
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Motif</th>
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Statut</th>
                <th className="px-4 py-3 text-right font-semibold text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredNotes.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                    Aucune note correspondante
                  </td>
                </tr>
              ) : (
                filteredNotes.map((n) => (
                  <tr key={n.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-medium text-foreground">
                      {n.employePrenom} {n.employeNom}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {n.categorieNom || getCatNom(n.categorieId)}
                    </td>
                    <td className="px-4 py-3 text-foreground">{n.montant.toFixed(2)} €</td>
                    <td className="px-4 py-3 text-muted-foreground">{n.motif || "—"}</td>
                    <td className="px-4 py-3">
                      <Badge variant={statusVariant(n.statut)}>{statusDisplay(n.statut)}</Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-primary"
                        onClick={() => openDetails(n)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dialogue Détails */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Détails de la note de frais</DialogTitle></DialogHeader>
          {selectedNote && (
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="font-semibold">Employé :</span> {selectedNote.employePrenom} {selectedNote.employeNom}</div>
              <div><span className="font-semibold">Catégorie :</span> {selectedNote.categorieNom || getCatNom(selectedNote.categorieId)}</div>
              <div><span className="font-semibold">Montant :</span> {selectedNote.montant.toFixed(2)} €</div>
              <div><span className="font-semibold">Motif :</span> {selectedNote.motif || "—"}</div>
              <div><span className="font-semibold">Statut :</span> {statusDisplay(selectedNote.statut)}</div>
              <div><span className="font-semibold">Date création :</span> {selectedNote.createdAt ? new Date(selectedNote.createdAt).toLocaleDateString("fr-FR") : "—"}</div>
              {selectedNote.dateRemboursement && (
                <div><span className="font-semibold">Date remboursement :</span> {selectedNote.dateRemboursement}</div>
              )}
              {selectedNote.commentaire && (
                <div className="col-span-2"><span className="font-semibold">Commentaire :</span> {selectedNote.commentaire}</div>
              )}
              {selectedNote.montantRembourse && (
                <div><span className="font-semibold">Montant remboursé :</span> {selectedNote.montantRembourse.toFixed(2)} €</div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminNotesFraisList;