import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, FileText, Settings } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
import { getOffres, createOffre, updateOffre, deleteOffre, OffreEmploi } from "@/services/offreService";

type OffreFormData = Omit<OffreEmploi, "id">;

const emptyOffre: OffreFormData = {
  titre: "",
  description: "",
  service: "Tech",
  typeContrat: "CDI",
  datePublication: new Date().toISOString().split("T")[0],
  statut: "Ouverte",
};

const DEFAULT_CONFIG = {
  adresse: "15 rue des Solutions, 75000 Paris",
  emailPostulation: "recrutement@mnbusiness.fr",
};

// Composant formulaire interne
const OffreForm = ({
  initialData,
  onSave,
  onCancel,
}: {
  initialData: OffreFormData;
  onSave: (data: OffreFormData) => void;
  onCancel: () => void;
}) => {
  const [form, setForm] = useState(initialData);

  return (
    <div className="space-y-3">
      <div>
        <Label>Titre</Label>
        <Input
          value={form.titre}
          onChange={(e) => setForm({ ...form, titre: e.target.value })}
        />
      </div>
      <div>
        <Label>Description</Label>
        <Textarea
          rows={5}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label>Service</Label>
          <Input
            value={form.service}
            onChange={(e) => setForm({ ...form, service: e.target.value })}
          />
        </div>
        <div>
          <Label>Contrat</Label>
          <Select value={form.typeContrat} onValueChange={(v) => setForm({ ...form, typeContrat: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="CDI">CDI</SelectItem>
              <SelectItem value="CDD">CDD</SelectItem>
              <SelectItem value="Stage">Stage</SelectItem>
              <SelectItem value="Alternance">Alternance</SelectItem>
              <SelectItem value="Freelance">Freelance</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label>Date publication</Label>
          <Input
            type="date"
            value={form.datePublication}
            onChange={(e) => setForm({ ...form, datePublication: e.target.value })}
          />
        </div>
        <div>
          <Label>Statut</Label>
          <Select value={form.statut} onValueChange={(v) => setForm({ ...form, statut: v as "Ouverte" | "Fermée" })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Ouverte">Ouverte</SelectItem>
              <SelectItem value="Fermée">Fermée</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="flex gap-2 pt-2">
        <Button variant="outline" className="flex-1" onClick={onCancel}>Annuler</Button>
        <Button className="flex-1" onClick={() => onSave(form)}>Enregistrer</Button>
      </div>
    </div>
  );
};

interface OffresEmploiProps {
  readOnly?: boolean;
}

const OffresEmploi = ({ readOnly = false }: OffresEmploiProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [offres, setOffres] = useState<OffreEmploi[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [config, setConfig] = useState(() => {
    const saved = localStorage.getItem("offre_pdf_config_v2");
    return saved ? JSON.parse(saved) : DEFAULT_CONFIG;
  });
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [openDeleteConfirm, setOpenDeleteConfirm] = useState(false);

  // Charger les offres
  const loadOffres = async () => {
    setLoading(true);
    try {
      const data = await getOffres();
      console.log("📋 Offres chargées :", data);
      setOffres(data);
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de charger les offres",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOffres();
  }, []);

  const saveConfig = () => {
    localStorage.setItem("offre_pdf_config_v2", JSON.stringify(config));
    toast({ title: "Configuration sauvegardée" });
  };

  const canEdit = !readOnly && (user?.role === "ADMIN" || user?.role === "RH");

  const handleSave = async (formData: OffreFormData) => {
    if (!formData.titre || !formData.description) {
      toast({ title: "Champs manquants", variant: "destructive" });
      return;
    }

    try {
      if (editingId) {
        console.log("📤 Mise à jour de l'offre", editingId, formData);
        const updated = await updateOffre(editingId, formData);
        console.log("📥 Réponse mise à jour :", updated);
        setOffres(prev => prev.map(o => o.id === editingId ? updated : o));
        toast({ title: "Offre mise à jour" });
      } else {
        const created = await createOffre(formData);
        console.log("📥 Offre créée :", created);
        setOffres(prev => [...prev, created]);
        toast({ title: "Offre publiée" });
      }
      setOpen(false);
      setEditingId(null);
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message || "Échec de l'enregistrement",
        variant: "destructive",
      });
    }
  };

  const openEdit = (o: OffreEmploi) => {
    setEditingId(o.id);
    setOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteOffre(deleteId);
      toast({ title: "Offre supprimée" });
      setOffres(prev => prev.filter(o => o.id !== deleteId));
      setOpenDeleteConfirm(false);
      setDeleteId(null);
    } catch (error) {
      toast({ title: "Erreur", description: "Échec de la suppression", variant: "destructive" });
    }
  };

  const handleDownloadPDF = (offre: OffreEmploi) => {
    const win = window.open("", "_blank");
    if (!win) return;
    const logoHtml = `<div style="display:flex;justify-content:center;margin-bottom:15px;"><div style="display:flex;align-items:center;justify-content:center;width:80px;height:80px;border-radius:50%;background:linear-gradient(135deg,#0F172A,#1E3A5F);font-size:24px;font-weight:800;letter-spacing:2px;color:#D4AF37;box-shadow:0 0 0 2px #D4AF37;">MN</div></div>`;
    const html = `
      <!DOCTYPE html>
      <html>
        <head><meta charset="UTF-8"><title>Offre - ${offre.titre}</title>
        <style>
          body { font-family: 'Segoe UI', Arial; margin:40px; line-height:1.5; background:#f9fafb; }
          .container { max-width:900px; margin:0 auto; background:white; padding:30px; border-radius:16px; }
          .header { text-align:center; border-bottom:2px solid #3b82f6; padding-bottom:20px; margin-bottom:20px; }
          .company-name { font-size:20px; font-weight:600; margin-top:8px; }
          .company-contact { font-size:12px; color:#475569; }
          h1 { font-size:26px; margin:15px 0; }
          .badge { display:inline-block; background:#e2e8f0; padding:4px 12px; border-radius:20px; font-size:12px; margin-right:8px; }
          .infos { background:#f8fafc; padding:10px 16px; border-radius:12px; margin:20px 0; }
          .description { white-space:pre-wrap; margin-top:15px; }
          .footer { margin-top:30px; border-top:1px solid #e2e8f0; padding-top:16px; font-size:12px; text-align:center; }
          @media print { body { margin:0; } .container { box-shadow:none; } }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            ${logoHtml}
            <div class="company-name">MN</div>
            <div class="company-contact">${config.adresse} • 📧 ${config.emailPostulation}</div>
            <h1>${offre.titre}</h1>
          </div>
          <div>
            <span class="badge">${offre.service}</span>
            <span class="badge">${offre.typeContrat}</span>
          </div>
          <div class="infos"><strong>Date :</strong> ${new Date(offre.datePublication).toLocaleDateString("fr-FR")}</div>
          <div class="description"><strong>Description</strong><br/><br/>${offre.description.replace(/\n/g, '<br/>')}</div>
          <div class="footer"><strong>Pour postuler</strong><br/>Envoyez CV et lettre à <a href="mailto:${config.emailPostulation}">${config.emailPostulation}</a><br/>${config.adresse}</div>
        </div>
      </body>
      </html>
    `;
    win.document.write(html);
    win.document.close();
    win.print();
  };

  const getInitialData = (): OffreFormData => {
    if (editingId) {
      const offre = offres.find(o => o.id === editingId);
      if (offre) {
        return {
          titre: offre.titre,
          description: offre.description,
          service: offre.service,
          typeContrat: offre.typeContrat,
          datePublication: offre.datePublication,
          statut: offre.statut,
        };
      }
    }
    return emptyOffre;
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
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Offres d'emploi</h2>
          <p className="text-sm text-muted-foreground">{offres.length} offre(s)</p>
        </div>
        <div className="flex gap-2">
          {canEdit && (
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" className="gap-2"><Settings className="h-4 w-4" />Configurer</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Configuration PDF</DialogTitle></DialogHeader>
                <div className="space-y-3">
                  <div><Label>Adresse</Label><Input value={config.adresse} onChange={e => setConfig({...config, adresse: e.target.value})} /></div>
                  <div><Label>Email de postulation</Label><Input value={config.emailPostulation} onChange={e => setConfig({...config, emailPostulation: e.target.value})} /></div>
                  <Button onClick={saveConfig}>Enregistrer</Button>
                </div>
              </DialogContent>
            </Dialog>
          )}
          {canEdit && (
            <Button className="gap-2" onClick={() => { setEditingId(null); setOpen(true); }}>
              <Plus className="h-4 w-4" />Nouvelle offre
            </Button>
          )}
        </div>
      </div>

      <Dialog open={open} onOpenChange={(v) => setOpen(v)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingId ? "Modifier l'offre" : "Créer une offre"}</DialogTitle>
          </DialogHeader>
          <OffreForm
            key={editingId ?? "new"}
            initialData={getInitialData()}
            onSave={handleSave}
            onCancel={() => setOpen(false)}
          />
        </DialogContent>
      </Dialog>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {offres.map((o) => {
          const isOpen = o.statut?.toUpperCase() === "OUVERTE";
          return (
            <Card key={o.id} className="flex flex-col">
              <CardHeader>
                <div className="flex justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#0F172A] to-[#1E3A5F] text-[#D4AF37] font-bold text-xs">MN</div>
                    <CardTitle className="text-base">{o.titre}</CardTitle>
                  </div>
                  <Badge variant={isOpen ? "default" : "secondary"}>
                    {isOpen ? "Ouverte" : "Fermée"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="flex-grow">
                <p className="text-sm text-muted-foreground line-clamp-3">{o.description}</p>
                <div className="flex flex-wrap gap-2 mt-3 text-xs">
                  <Badge variant="outline">{o.service}</Badge>
                  <Badge variant="outline">{o.typeContrat}</Badge>
                  <Badge variant="outline">Publié le {new Date(o.datePublication).toLocaleDateString("fr-FR")}</Badge>
                </div>
                <div className="flex gap-2 mt-4">
                  <Button size="sm" variant="outline" className="flex-1" onClick={() => handleDownloadPDF(o)}><FileText className="h-3 w-3 mr-1" />PDF</Button>
                  {canEdit && (
                    <>
                      <Button size="sm" variant="outline" className="flex-1" onClick={() => openEdit(o)}><Pencil className="h-3 w-3 mr-1" />Modifier</Button>
                      <Button size="sm" variant="outline" onClick={() => { setDeleteId(o.id); setOpenDeleteConfirm(true); }}><Trash2 className="h-3 w-3 text-destructive" /></Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
        {offres.length === 0 && <p className="col-span-full text-center py-12">Aucune offre. Créez-en une.</p>}
      </div>

      {/* Dialog de confirmation de suppression */}
      <Dialog open={openDeleteConfirm} onOpenChange={setOpenDeleteConfirm}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>Confirmer la suppression</DialogTitle></DialogHeader>
          <p className="text-sm text-gray-600">Supprimer cette offre ? Cette action est irréversible.</p>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" size="sm" onClick={() => setOpenDeleteConfirm(false)}>Annuler</Button>
            <Button variant="destructive" size="sm" onClick={handleDelete}>Supprimer</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default OffresEmploi;