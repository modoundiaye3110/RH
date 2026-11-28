import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, Mail, Phone, FileText, Trash2, ArrowRight, GripVertical, Pencil, Search, RefreshCw, Eye } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  getCandidats,
  createCandidat,
  updateEtape,
  deleteCandidat,
  updateCandidat,
  Candidat,
  EtapeCandidature,
} from "@/services/candidatService";
import { getOffres, OffreEmploi } from "@/services/offreService";

// Mapping des étapes
const ETAPE_DISPLAY: Record<EtapeCandidature, string> = {
  SOURCING: "Sourcing",
  PRESELECTION: "Présélection",
  ENTRETIEN: "Entretien",
  TEST: "Test",
  EVALUATION: "Évaluation",
  ACCEPTE: "Accepté",
  REFUSE: "Refusé",
};

const ETAPES: EtapeCandidature[] = [
  "SOURCING",
  "PRESELECTION",
  "ENTRETIEN",
  "TEST",
  "EVALUATION",
  "ACCEPTE",
  "REFUSE",
];

const etapeColor: Record<EtapeCandidature, string> = {
  SOURCING: "bg-muted text-muted-foreground",
  PRESELECTION: "bg-blue-500/10 text-blue-600",
  ENTRETIEN: "bg-purple-500/10 text-purple-600",
  TEST: "bg-amber-500/10 text-amber-600",
  EVALUATION: "bg-orange-500/10 text-orange-600",
  ACCEPTE: "bg-green-500/10 text-green-600",
  REFUSE: "bg-destructive/10 text-destructive",
};

// Formulaire
const CandidatForm = ({
  initialData,
  offres,
  onSave,
  onCancel,
}: {
  initialData: Omit<Candidat, "id" | "dateCandidature">;
  offres: OffreEmploi[];
  onSave: (data: Omit<Candidat, "id" | "dateCandidature">) => void;
  onCancel: () => void;
}) => {
  const [form, setForm] = useState(initialData);

  return (
    <div className="space-y-3">
      <div>
        <Label>Offre *</Label>
        <Select value={String(form.offreId)} onValueChange={(v) => setForm({ ...form, offreId: parseInt(v) })}>
          <SelectTrigger><SelectValue placeholder="Choisir une offre" /></SelectTrigger>
          <SelectContent>
            {offres.map((o) => <SelectItem key={o.id} value={String(o.id)}>{o.titre}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div><Label>Prénom *</Label><Input value={form.prenom} onChange={(e) => setForm({ ...form, prenom: e.target.value })} /></div>
        <div><Label>Nom *</Label><Input value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} /></div>
      </div>
      <div><Label>Email *</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
      <div><Label>Téléphone</Label><Input value={form.telephone || ''} onChange={(e) => setForm({ ...form, telephone: e.target.value })} /></div>
      <div><Label>Étape</Label>
        <Select value={form.etape} onValueChange={(v) => setForm({ ...form, etape: v as EtapeCandidature })}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {ETAPES.map((e) => <SelectItem key={e} value={e}>{ETAPE_DISPLAY[e]}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div><Label>Notes</Label><Textarea rows={3} value={form.notes || ''} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
      <div className="flex gap-2 pt-2">
        <Button variant="outline" className="flex-1" onClick={onCancel}>Annuler</Button>
        <Button className="flex-1" onClick={() => onSave(form)}>Enregistrer</Button>
      </div>
    </div>
  );
};

// Détails
const DetailCandidat = ({ candidat, offreTitre }: { candidat: Candidat; offreTitre: string }) => {
  const dateCreation = new Date(candidat.dateCandidature).toLocaleDateString("fr-FR", {
    year: "numeric", month: "long", day: "numeric"
  });
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-lg font-semibold">{candidat.prenom} {candidat.nom}</h3>
          <Badge className={etapeColor[candidat.etape]}>{ETAPE_DISPLAY[candidat.etape]}</Badge>
        </div>
      </div>
      <div className="grid gap-2 text-sm">
        <div className="flex items-center gap-2"><Mail className="h-4 w-4 text-muted-foreground" /> {candidat.email}</div>
        {candidat.telephone && <div className="flex items-center gap-2"><Phone className="h-4 w-4 text-muted-foreground" /> {candidat.telephone}</div>}
        <div className="flex items-center gap-2"><FileText className="h-4 w-4 text-muted-foreground" /> Offre : {offreTitre}</div>
        <div><span className="text-muted-foreground">Date d'ajout :</span> {dateCreation}</div>
        {candidat.notes && (
          <div className="mt-2 p-3 bg-muted/30 rounded-md">
            <span className="font-medium">Notes :</span>
            <p className="whitespace-pre-wrap text-sm mt-1">{candidat.notes}</p>
          </div>
        )}
      </div>
    </div>
  );
};

const Candidats = () => {
  const { toast } = useToast();
  const [offres, setOffres] = useState<OffreEmploi[]>([]);
  const [candidats, setCandidats] = useState<Candidat[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterOffre, setFilterOffre] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"kanban" | "list">("kanban");
  const [openDialog, setOpenDialog] = useState(false);
  const [openDetailDialog, setOpenDetailDialog] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selectedCandidat, setSelectedCandidat] = useState<Candidat | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [openDeleteConfirm, setOpenDeleteConfirm] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [candidatsData, offresData] = await Promise.all([
        getCandidats(),
        getOffres(),
      ]);
      setCandidats(candidatsData);
      setOffres(offresData);
    } catch (error) {
      toast({ title: "Erreur", description: "Impossible de charger les données", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filtered = useMemo(() => {
    let result = candidats;
    if (filterOffre !== "ALL") {
      result = result.filter((c) => String(c.offreId) === filterOffre);
    }
    if (search) {
      const term = search.toLowerCase();
      result = result.filter((c) =>
        c.prenom.toLowerCase().includes(term) ||
        c.nom.toLowerCase().includes(term) ||
        c.email.toLowerCase().includes(term)
      );
    }
    return result;
  }, [candidats, filterOffre, search]);

  const offreNom = (id: number) => offres.find((o) => o.id === id)?.titre || "—";

  const handleSaveCandidate = async (formData: Omit<Candidat, "id" | "dateCandidature">) => {
    if (!formData.offreId || !formData.nom || !formData.prenom || !formData.email) {
      toast({ title: "Champs manquants", variant: "destructive" });
      return;
    }
    try {
      if (editingId) {
        const updated = await updateCandidat(editingId, formData);
        setCandidats(prev => prev.map(c => c.id === editingId ? updated : c));
        toast({ title: "Candidat modifié" });
      } else {
        const created = await createCandidat(formData);
        setCandidats(prev => [...prev, created]);
        toast({ title: "Candidat ajouté" });
      }
      setOpenDialog(false);
      setEditingId(null);
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message || "Échec de l'enregistrement",
        variant: "destructive",
      });
    }
  };

  const openEdit = (cand: Candidat) => {
    setEditingId(cand.id);
    setOpenDialog(true);
  };

  const openDetails = (cand: Candidat) => {
    setSelectedCandidat(cand);
    setOpenDetailDialog(true);
  };

  const moveCandidat = async (id: number, etape: EtapeCandidature) => {
    try {
      const updated = await updateEtape(id, etape);
      setCandidats(prev => prev.map(c => c.id === id ? updated : c));
      toast({ title: `Déplacé vers "${ETAPE_DISPLAY[etape]}"` });
    } catch (error) {
      toast({ title: "Erreur", description: "Échec du déplacement", variant: "destructive" });
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteCandidat(deleteId);
      setCandidats(prev => prev.filter(c => c.id !== deleteId));
      toast({ title: "Supprimé" });
      setOpenDeleteConfirm(false);
      setDeleteId(null);
    } catch (error) {
      toast({ title: "Erreur", description: "Échec de la suppression", variant: "destructive" });
    }
  };

  const getInitialFormData = (): Omit<Candidat, "id" | "dateCandidature"> => {
    if (editingId) {
      const cand = candidats.find(c => c.id === editingId);
      if (cand) {
        return {
          offreId: cand.offreId,
          nom: cand.nom,
          prenom: cand.prenom,
          email: cand.email,
          telephone: cand.telephone || "",
          etape: cand.etape,
          notes: cand.notes || "",
          cvUrl: cand.cvUrl,
        };
      }
    }
    return {
      offreId: offres.length > 0 ? offres[0].id : 0,
      nom: "",
      prenom: "",
      email: "",
      telephone: "",
      etape: "SOURCING",
      notes: "",
      cvUrl: "",
    };
  };

  if (loading) {
    return (
      <div className="p-4 sm:p-6 flex items-center justify-center min-h-[200px]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* En-tête et filtres */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">Pipeline candidats</h2>
          <p className="text-sm text-muted-foreground">{filtered.length} candidat(s) suivi(s)</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Rechercher..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-8 w-48" />
          </div>
          <Select value={filterOffre} onValueChange={setFilterOffre}>
            <SelectTrigger className="w-48"><SelectValue placeholder="Filtrer par offre" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Toutes les offres</SelectItem>
              {offres.map((o) => <SelectItem key={o.id} value={String(o.id)}>{o.titre}</SelectItem>)}
            </SelectContent>
          </Select>
          <div className="flex rounded-md border overflow-hidden">
            <Button size="sm" variant={view === "kanban" ? "default" : "ghost"} onClick={() => setView("kanban")} className="rounded-none">Kanban</Button>
            <Button size="sm" variant={view === "list" ? "default" : "ghost"} onClick={() => setView("list")} className="rounded-none">Liste</Button>
          </div>
          <Button variant="outline" size="icon" onClick={loadData} title="Rafraîchir"><RefreshCw className="h-4 w-4" /></Button>
          <Button className="gap-2" onClick={() => { setEditingId(null); setOpenDialog(true); }}><Plus className="h-4 w-4" />Candidat</Button>
        </div>
      </div>

      {/* Kanban */}
      {view === "kanban" ? (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
          {ETAPES.map((etape) => {
            const items = filtered.filter((c) => c.etape === etape);
            return (
              <div key={etape} className="rounded-lg bg-muted/40 border border-border min-h-[200px] flex flex-col">
                <div className="p-2 flex items-center justify-between border-b">
                  <span className="text-xs font-semibold">{ETAPE_DISPLAY[etape]}</span>
                  <Badge variant="secondary" className="text-[10px]">{items.length}</Badge>
                </div>
                <div className="p-2 space-y-2 flex-1 overflow-y-auto max-h-[calc(100vh-250px)]">
                  {items.map((c) => (
                    <Card key={c.id} className="p-2 hover:shadow-md transition-shadow">
                      <div className="flex items-start gap-1.5">
                        <GripVertical className="h-3 w-3 text-muted-foreground mt-0.5 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium truncate">{c.prenom} {c.nom}</p>
                          <p className="text-[10px] text-muted-foreground truncate">{offreNom(c.offreId)}</p>
                          <div className="flex gap-1 mt-1.5 flex-wrap">
                            <Select
                              value={c.etape}
                              onValueChange={(v) => moveCandidat(c.id, v as EtapeCandidature)}
                            >
                              <SelectTrigger className="h-6 text-[10px] w-full"><ArrowRight className="h-2.5 w-2.5 mr-1" /><SelectValue /></SelectTrigger>
                              <SelectContent>
                                {ETAPES.map((e) => <SelectItem key={e} value={e}>{ETAPE_DISPLAY[e]}</SelectItem>)}
                              </SelectContent>
                            </Select>
                            <Button variant="ghost" size="icon" className="h-5 w-5" onClick={() => openDetails(c)}><Eye className="h-3 w-3" /></Button>
                            <Button variant="ghost" size="icon" className="h-5 w-5" onClick={() => openEdit(c)}><Pencil className="h-3 w-3" /></Button>
                            <Button variant="ghost" size="icon" className="h-5 w-5 text-destructive" onClick={() => { setDeleteId(c.id); setOpenDeleteConfirm(true); }}><Trash2 className="h-3 w-3" /></Button>
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardHeader><CardTitle className="text-base">Liste des candidats</CardTitle></CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-xs text-muted-foreground border-b">
                <tr><th className="text-left p-2">Candidat</th><th className="text-left p-2">Offre</th><th className="text-left p-2">Contact</th><th className="text-left p-2">Étape</th><th className="text-right p-2">Actions</th></tr>
              </thead>
              <tbody>
                {filtered.map((c) => (
                  <tr key={c.id} className="border-b hover:bg-muted/30">
                    <td className="p-2 font-medium">{c.prenom} {c.nom}</td>
                    <td className="p-2 text-muted-foreground">{offreNom(c.offreId)}</td>
                    <td className="p-2 text-xs">
                      <div className="flex items-center gap-1"><Mail className="h-3 w-3" />{c.email}</div>
                      {c.telephone && <div className="flex items-center gap-1"><Phone className="h-3 w-3" />{c.telephone}</div>}
                    </td>
                    <td className="p-2">
                      <Select
                        value={c.etape}
                        onValueChange={(v) => moveCandidat(c.id, v as EtapeCandidature)}
                      >
                        <SelectTrigger className="h-7 w-32 text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {ETAPES.map((e) => <SelectItem key={e} value={e}>{ETAPE_DISPLAY[e]}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="p-2 text-right space-x-1">
                      <Button size="sm" variant="ghost" onClick={() => openDetails(c)}><Eye className="h-3 w-3" /></Button>
                      <Button size="sm" variant="ghost" onClick={() => openEdit(c)}><Pencil className="h-3 w-3" /></Button>
                      <Button size="sm" variant="ghost" onClick={() => { setDeleteId(c.id); setOpenDeleteConfirm(true); }}><Trash2 className="h-3 w-3 text-destructive" /></Button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && <tr><td colSpan={5} className="text-center py-8 text-muted-foreground">Aucun candidat.</td></tr>}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {/* Dialogues */}
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{editingId ? "Modifier le candidat" : "Nouveau candidat"}</DialogTitle></DialogHeader>
          <CandidatForm
            key={editingId ?? "new"}
            initialData={getInitialFormData()}
            offres={offres}
            onSave={handleSaveCandidate}
            onCancel={() => setOpenDialog(false)}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={openDetailDialog} onOpenChange={setOpenDetailDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Détails du candidat</DialogTitle></DialogHeader>
          {selectedCandidat && (
            <DetailCandidat candidat={selectedCandidat} offreTitre={offreNom(selectedCandidat.offreId)} />
          )}
        </DialogContent>
      </Dialog>

      {/* Confirmation suppression */}
      <Dialog open={openDeleteConfirm} onOpenChange={setOpenDeleteConfirm}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>Confirmer la suppression</DialogTitle></DialogHeader>
          <p className="text-sm text-gray-600">Supprimer ce candidat ? Cette action est irréversible.</p>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" size="sm" onClick={() => setOpenDeleteConfirm(false)}>Annuler</Button>
            <Button variant="destructive" size="sm" onClick={handleDelete}>Supprimer</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Candidats;