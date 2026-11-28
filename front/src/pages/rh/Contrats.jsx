// src/pages/rh/Contrats.jsx
import { useEffect, useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Search, X, RefreshCw, Trash2, Download, Plus, FileText } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import jsPDF from 'jspdf';
import { getContrats, createContrat, renewContrat, terminateContrat, deleteContrat, getDocuments } from '@/services/contratService';
import { getUsers } from '@/services/userService';

const typeContrats = ['CDI', 'CDD', 'Stage', 'Alternance', 'Freelance'];

const statutColors = {
  ACTIF: 'bg-green-100 text-green-800',
  RENOUVELE: 'bg-blue-100 text-blue-800',
  RESILIE: 'bg-red-100 text-red-800',
  EXPIRE: 'bg-gray-100 text-gray-800',
};

// ========== GÉNÉRATION PDF PROFESSIONNELS ==========

// Génération du PDF initial (Bleu corporate)
const generateInitialPDF = (employeNom, contrat) => {
  const doc = new jsPDF('p', 'mm', 'a4');
  const pageWidth = 210;
  const margin = 20;
  let y = 20;

  // En-tête avec bandeau bleu
  doc.setFillColor(26, 86, 219);
  doc.rect(0, 0, pageWidth, 40, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('NDIAYE BUSINESS', margin, 28);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Plateforme de gestion RH', margin, 35);
  doc.text('contact@mnbusiness.com | +33 1 23 45 67 89', pageWidth - margin, 28, { align: 'right' });
  doc.text('12 rue de la République, 75001 Paris', pageWidth - margin, 35, { align: 'right' });

  y = 55;
  doc.setTextColor(26, 86, 219);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('CONTRAT DE TRAVAIL', pageWidth / 2, y, { align: 'center' });
  y += 8;
  doc.setFontSize(14);
  doc.text('Document initial', pageWidth / 2, y, { align: 'center' });
  y += 10;
  doc.setDrawColor(26, 86, 219);
  doc.setLineWidth(0.8);
  doc.line(margin, y, pageWidth - margin, y);
  y += 12;

  doc.setTextColor(50, 50, 50);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Employé :', margin, y);
  doc.setFont('helvetica', 'normal');
  doc.text(employeNom, margin + 45, y);
  y += 9;

  doc.setFont('helvetica', 'bold');
  doc.text('Type de contrat :', margin, y);
  doc.setFont('helvetica', 'normal');
  doc.text(contrat.typeContrat, margin + 55, y);
  y += 9;

  doc.setFont('helvetica', 'bold');
  doc.text('Date de début :', margin, y);
  doc.setFont('helvetica', 'normal');
  doc.text(contrat.dateDebut, margin + 50, y);
  y += 9;

  doc.setFont('helvetica', 'bold');
  doc.text('Date de fin :', margin, y);
  doc.setFont('helvetica', 'normal');
  doc.text(contrat.dateFin, margin + 50, y);
  y += 14;

  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text('Ce contrat est établi conformément à la législation en vigueur.', margin, y);
  y += 6;
  doc.text('Il engage les deux parties pour la période définie ci-dessus.', margin, y);
  y += 8;
  doc.text('Toute modification doit faire l\'objet d\'un avenant signé.', margin, y);
  y += 10;

  doc.setFontSize(11);
  doc.setTextColor(50, 50, 50);
  doc.setFont('helvetica', 'bold');
  doc.text('Signatures :', margin, y);
  y += 12;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('L\'employé : ..................................', margin + 10, y);
  doc.text('Date : .................', margin + 100, y);
  y += 10;
  doc.text('L\'employeur : ..................................', margin + 10, y);
  doc.text('Date : .................', margin + 100, y);
  y += 12;

  doc.setDrawColor(200);
  doc.setLineWidth(0.5);
  doc.line(margin, 280, pageWidth - margin, 280);
  doc.setFontSize(8);
  doc.setTextColor(150);
  doc.text('Document de NDIAYE BUSINESS', pageWidth / 2, 288, { align: 'center' });
  doc.text('Tous droits réservés © ' + new Date().getFullYear(), pageWidth / 2, 293, { align: 'center' });

  return doc;
};

// Génération du PDF de renouvellement (Vert)
const generateRenewalPDF = (contrat, employeNom, motif, annees, nouvelleDateFin) => {
  const doc = new jsPDF('p', 'mm', 'a4');
  const pageWidth = 210;
  const margin = 20;
  let y = 20;

  doc.setFillColor(34, 197, 94);
  doc.rect(0, 0, pageWidth, 40, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('NDIAYE BUSINESS', margin, 28);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Plateforme de gestion RH', margin, 35);
  doc.text('contact@mnbusiness.com | +33 1 23 45 67 89', pageWidth - margin, 28, { align: 'right' });
  doc.text('12 rue de la République, 75001 Paris', pageWidth - margin, 35, { align: 'right' });

  y = 55;
  doc.setTextColor(34, 197, 94);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('AVENANT DE RENOUVELLEMENT', pageWidth / 2, y, { align: 'center' });
  y += 8;
  doc.setFontSize(14);
  doc.text('Contrat n° ' + contrat.id, pageWidth / 2, y, { align: 'center' });
  y += 10;
  doc.setDrawColor(34, 197, 94);
  doc.setLineWidth(0.8);
  doc.line(margin, y, pageWidth - margin, y);
  y += 12;

  doc.setTextColor(50, 50, 50);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Employé :', margin, y);
  doc.setFont('helvetica', 'normal');
  doc.text(employeNom, margin + 40, y);
  y += 9;
  doc.setFont('helvetica', 'bold');
  doc.text('Type de contrat :', margin, y);
  doc.setFont('helvetica', 'normal');
  doc.text(contrat.typeContrat, margin + 50, y);
  y += 9;
  doc.setFont('helvetica', 'bold');
  doc.text('Date de début :', margin, y);
  doc.setFont('helvetica', 'normal');
  doc.text(contrat.dateDebut, margin + 50, y);
  y += 9;
  doc.setFont('helvetica', 'bold');
  doc.text('Date de fin actuelle :', margin, y);
  doc.setFont('helvetica', 'normal');
  doc.text(contrat.dateFin, margin + 55, y);
  y += 12;

  // Encadré nouveau renouvellement
  doc.setFillColor(240, 255, 240);
  doc.roundedRect(margin, y, pageWidth - (margin * 2), 65, 3, 3, 'F');
  doc.setDrawColor(34, 197, 94);
  doc.roundedRect(margin, y, pageWidth - (margin * 2), 65, 3, 3, 'S');

  let yBox = y + 8;
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(34, 197, 94);
  doc.text('Nouveau renouvellement', margin + 8, yBox);
  yBox += 8;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(50, 50, 50);
  doc.setFontSize(11);
  doc.text(`Date du renouvellement : ${new Date().toISOString().slice(0,10)}`, margin + 8, yBox);
  yBox += 7;
  doc.text(`Nombre d'années : ${annees}`, margin + 8, yBox);
  yBox += 7;
  doc.text(`Motif : ${motif}`, margin + 8, yBox);
  yBox += 7;
  doc.text(`Nouvelle date de fin : ${nouvelleDateFin}`, margin + 8, yBox);
  y += 75;

  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text('Le présent avenant annule et remplace toute clause antérieure.', margin, y);
  y += 6;
  doc.text('Il est valable à compter de la date de signature.', margin, y);
  y += 10;

  doc.setFontSize(11);
  doc.setTextColor(50, 50, 50);
  doc.setFont('helvetica', 'bold');
  doc.text('Signatures :', margin, y);
  y += 12;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('L\'employé : ..................................', margin + 10, y);
  doc.text('Date : .................', margin + 100, y);
  y += 10;
  doc.text('L\'employeur : ..................................', margin + 10, y);
  doc.text('Date : .................', margin + 100, y);
  y += 12;

  doc.setDrawColor(200);
  doc.setLineWidth(0.5);
  doc.line(margin, 280, pageWidth - margin, 280);
  doc.setFontSize(8);
  doc.setTextColor(150);
  doc.text('Document de NDIAYE BUSINESS', pageWidth / 2, 288, { align: 'center' });
  doc.text('Tous droits réservés © ' + new Date().getFullYear(), pageWidth / 2, 293, { align: 'center' });

  return doc;
};

// Génération du PDF de résiliation (Rouge)
const generateTerminationPDF = (contrat, employeNom, motif, dateEffet) => {
  const doc = new jsPDF('p', 'mm', 'a4');
  const pageWidth = 210;
  const margin = 20;
  let y = 20;

  doc.setFillColor(220, 38, 38);
  doc.rect(0, 0, pageWidth, 40, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('NDIAYE BUSINESS', margin, 28);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Plateforme de gestion RH', margin, 35);
  doc.text('contact@mnbusiness.com | +33 1 23 45 67 89', pageWidth - margin, 28, { align: 'right' });
  doc.text('12 rue de la République, 75001 Paris', pageWidth - margin, 35, { align: 'right' });

  y = 55;
  doc.setTextColor(220, 38, 38);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('RÉSILIATION DE CONTRAT', pageWidth / 2, y, { align: 'center' });
  y += 8;
  doc.setFontSize(14);
  doc.text('Contrat n° ' + contrat.id, pageWidth / 2, y, { align: 'center' });
  y += 10;
  doc.setDrawColor(220, 38, 38);
  doc.setLineWidth(0.8);
  doc.line(margin, y, pageWidth - margin, y);
  y += 12;

  doc.setTextColor(50, 50, 50);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Employé :', margin, y);
  doc.setFont('helvetica', 'normal');
  doc.text(employeNom, margin + 40, y);
  y += 9;
  doc.setFont('helvetica', 'bold');
  doc.text('Type de contrat :', margin, y);
  doc.setFont('helvetica', 'normal');
  doc.text(contrat.typeContrat, margin + 50, y);
  y += 9;
  doc.setFont('helvetica', 'bold');
  doc.text('Date de début :', margin, y);
  doc.setFont('helvetica', 'normal');
  doc.text(contrat.dateDebut, margin + 50, y);
  y += 9;
  doc.setFont('helvetica', 'bold');
  doc.text('Date de fin :', margin, y);
  doc.setFont('helvetica', 'normal');
  doc.text(contrat.dateFin, margin + 50, y);
  y += 12;

  // Encadré résiliation
  doc.setFillColor(255, 240, 240);
  doc.roundedRect(margin, y, pageWidth - (margin * 2), 45, 3, 3, 'F');
  doc.setDrawColor(220, 38, 38);
  doc.roundedRect(margin, y, pageWidth - (margin * 2), 45, 3, 3, 'S');

  let yBox = y + 8;
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(220, 38, 38);
  doc.text('Résiliation', margin + 8, yBox);
  yBox += 8;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(50, 50, 50);
  doc.setFontSize(11);
  doc.text(`Date d'effet : ${dateEffet}`, margin + 8, yBox);
  yBox += 7;
  doc.text(`Motif : ${motif}`, margin + 8, yBox);
  y += 55;

  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text('La résiliation prend effet à la date mentionnée ci-dessus.', margin, y);
  y += 6;
  doc.text('Toutes les obligations réciproques cessent à cette date.', margin, y);
  y += 6;
  doc.text('Les comptes seront soldés et les documents remis dans les délais légaux.', margin, y);
  y += 10;

  doc.setFontSize(11);
  doc.setTextColor(50, 50, 50);
  doc.setFont('helvetica', 'bold');
  doc.text('Signatures :', margin, y);
  y += 12;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('L\'employé : ..................................', margin + 10, y);
  doc.text('Date : .................', margin + 100, y);
  y += 10;
  doc.text('L\'employeur : ..................................', margin + 10, y);
  doc.text('Date : .................', margin + 100, y);
  y += 12;

  doc.setDrawColor(200);
  doc.setLineWidth(0.5);
  doc.line(margin, 280, pageWidth - margin, 280);
  doc.setFontSize(8);
  doc.setTextColor(150);
  doc.text('Document de NDIAYE BUSINESS', pageWidth / 2, 288, { align: 'center' });
  doc.text('Tous droits réservés © ' + new Date().getFullYear(), pageWidth / 2, 293, { align: 'center' });

  return doc;
};

// ========== COMPOSANT PRINCIPAL ==========

export default function RHContrats() {
  const { toast } = useToast();
  const [contrats, setContrats] = useState([]);
  const [employes, setEmployes] = useState([]);
  const [loading, setLoading] = useState(true);

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ employeId: '', typeContrat: 'CDI', dateDebut: '', dateFin: '' });

  const [search, setSearch] = useState('');
  const [filterStatut, setFilterStatut] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [filterEmploye, setFilterEmploye] = useState('all');

  const [renewModalOpen, setRenewModalOpen] = useState(false);
  const [terminateModalOpen, setTerminateModalOpen] = useState(false);
  const [selectedContrat, setSelectedContrat] = useState(null);
  const [motif, setMotif] = useState('');
  const [annees, setAnnees] = useState(1);
  const [dateEffet, setDateEffet] = useState(new Date().toISOString().slice(0, 10));

  const [documentsModalOpen, setDocumentsModalOpen] = useState(false);
  const [currentDocs, setCurrentDocs] = useState([]);

  // États pour la confirmation de suppression
  const [deleteId, setDeleteId] = useState(null);
  const [openDeleteConfirm, setOpenDeleteConfirm] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [contratsData, usersData] = await Promise.all([getContrats(), getUsers()]);
      setContrats(Array.isArray(contratsData) ? contratsData : []);
      setEmployes(Array.isArray(usersData) ? usersData : []);
    } catch (error) {
      console.error(error);
      toast({ title: 'Erreur', description: 'Impossible de charger les données', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getUserName = (employeId) => {
    const emp = employes.find(e => e.id === employeId);
    return emp ? `${emp.prenom} ${emp.nom}` : `#${employeId}`;
  };

  const handleSubmit = async () => {
    if (!form.employeId || !form.dateDebut || !form.dateFin || !form.typeContrat) {
      toast({ title: 'Champs manquants', variant: 'destructive' });
      return;
    }
    try {
      const emp = employes.find(e => e.id === Number(form.employeId));
      const employeNom = emp ? `${emp.prenom} ${emp.nom}` : 'Employé';
      const contratData = {
        employeId: Number(form.employeId),
        typeContrat: form.typeContrat,
        dateDebut: form.dateDebut,
        dateFin: form.dateFin,
      };
      const doc = generateInitialPDF(employeNom, contratData);
      const pdfBase64 = doc.output('datauristring').split(',')[1];
      await createContrat({ ...contratData, documentBase64: pdfBase64 });
      toast({ title: 'Contrat créé' });
      setOpen(false);
      setForm({ employeId: '', typeContrat: 'CDI', dateDebut: '', dateFin: '' });
      loadData();
    } catch (error) {
      toast({ title: 'Erreur', description: error.response?.data?.message || 'Création impossible', variant: 'destructive' });
    }
  };

  const handleRenew = async () => {
    if (!motif.trim() || annees <= 0) {
      toast({ title: 'Motif et nombre d’années requis', variant: 'destructive' });
      return;
    }
    if (!selectedContrat) return;
    try {
      const emp = employes.find(e => e.id === selectedContrat.employeId);
      const employeNom = emp ? `${emp.prenom} ${emp.nom}` : 'Employé';
      const currentFin = new Date(selectedContrat.dateFin);
      const newFin = new Date(currentFin);
      newFin.setFullYear(currentFin.getFullYear() + annees);
      const newDateFinStr = newFin.toISOString().slice(0, 10);
      const doc = generateRenewalPDF(selectedContrat, employeNom, motif, annees, newDateFinStr);
      const pdfBase64 = doc.output('datauristring').split(',')[1];
      await renewContrat(selectedContrat.id, { annees, motif, documentBase64: pdfBase64 });
      toast({ title: 'Contrat renouvelé' });
      setRenewModalOpen(false);
      setMotif('');
      setAnnees(1);
      setSelectedContrat(null);
      loadData();
    } catch (error) {
      toast({ title: 'Erreur', description: error.response?.data?.message || 'Renouvellement impossible', variant: 'destructive' });
    }
  };

  const handleTerminate = async () => {
    if (!motif.trim()) {
      toast({ title: 'Motif requis', variant: 'destructive' });
      return;
    }
    if (!selectedContrat) return;
    try {
      const emp = employes.find(e => e.id === selectedContrat.employeId);
      const employeNom = emp ? `${emp.prenom} ${emp.nom}` : 'Employé';
      const doc = generateTerminationPDF(selectedContrat, employeNom, motif, dateEffet);
      const pdfBase64 = doc.output('datauristring').split(',')[1];
      await terminateContrat(selectedContrat.id, { dateEffet, motif, documentBase64: pdfBase64 });
      toast({ title: 'Contrat résilié' });
      setTerminateModalOpen(false);
      setMotif('');
      setDateEffet(new Date().toISOString().slice(0, 10));
      setSelectedContrat(null);
      loadData();
    } catch (error) {
      toast({ title: 'Erreur', description: error.response?.data?.message || 'Résiliation impossible', variant: 'destructive' });
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteContrat(deleteId);
      toast({ title: 'Contrat supprimé' });
      setOpenDeleteConfirm(false);
      setDeleteId(null);
      loadData();
    } catch (error) {
      toast({ title: 'Erreur', description: error.response?.data?.message || 'Suppression impossible', variant: 'destructive' });
    }
  };

  const openRenewModal = (contrat) => {
    setSelectedContrat(contrat);
    setMotif('');
    setAnnees(1);
    setRenewModalOpen(true);
  };

  const openTerminateModal = (contrat) => {
    if (contrat.statut === 'RESILIE') {
      toast({ title: 'Contrat déjà résilié', variant: 'destructive' });
      return;
    }
    setSelectedContrat(contrat);
    setMotif('');
    setDateEffet(new Date().toISOString().slice(0, 10));
    setTerminateModalOpen(true);
  };

  const openDocumentsModal = async (contrat) => {
    try {
      const docs = await getDocuments(contrat.id);
      setCurrentDocs(docs || []);
      setDocumentsModalOpen(true);
    } catch (error) {
      toast({ title: 'Erreur', description: 'Impossible de charger les documents', variant: 'destructive' });
    }
  };

  const downloadDocument = (doc) => {
    if (doc.contenuBase64) {
      const link = document.createElement('a');
      link.href = `data:application/pdf;base64,${doc.contenuBase64}`;
      link.download = doc.nom;
      link.click();
    } else {
      toast({ title: 'Document non disponible', variant: 'destructive' });
    }
  };

  // Filtrage
  const filteredContrats = useMemo(() => {
    let result = contrats;
    if (search) result = result.filter(c => getUserName(c.employeId).toLowerCase().includes(search.toLowerCase()));
    if (filterStatut !== 'all') result = result.filter(c => c.statut === filterStatut);
    if (filterType !== 'all') result = result.filter(c => c.typeContrat === filterType);
    if (filterEmploye !== 'all') result = result.filter(c => c.employeId === Number(filterEmploye));
    return result;
  }, [contrats, search, filterStatut, filterType, filterEmploye]);

  const totalActifs = contrats.filter(c => c.statut === 'ACTIF' || c.statut === 'RENOUVELE').length;
  const totalExpires = contrats.filter(c => c.statut === 'EXPIRE').length;
  const totalResilies = contrats.filter(c => c.statut === 'RESILIE').length;
  const expiringSoon = contrats.filter(c => {
    if (c.statut !== 'ACTIF' && c.statut !== 'RENOUVELE') return false;
    const daysLeft = (new Date(c.dateFin).getTime() - new Date().getTime()) / (1000 * 3600 * 24);
    return daysLeft <= 30 && daysLeft >= 0;
  }).length;

  const resetFilters = () => {
    setSearch('');
    setFilterStatut('all');
    setFilterType('all');
    setFilterEmploye('all');
  };

  if (loading) return <div className="p-8 text-center">Chargement...</div>;

  return (
    <div className="page-container space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-2xl font-bold">Gestion des contrats</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4 mr-1" /> Nouveau contrat</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>Ajouter un contrat initial</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div><Label>Employé</Label>
                <Select value={form.employeId} onValueChange={v => setForm({...form, employeId: v})}>
                  <SelectTrigger><SelectValue placeholder="Choisir" /></SelectTrigger>
                  <SelectContent>
                    {employes.map(e => <SelectItem key={e.id} value={String(e.id)}>{e.prenom} {e.nom}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div><Label>Type</Label>
                <Select value={form.typeContrat} onValueChange={v => setForm({...form, typeContrat: v})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {typeContrats.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div><Label>Date de début</Label>
                <Input type="date" value={form.dateDebut} onChange={e => setForm({...form, dateDebut: e.target.value})} />
              </div>
              <div><Label>Date de fin</Label>
                <Input type="date" value={form.dateFin} onChange={e => setForm({...form, dateFin: e.target.value})} />
              </div>
              <Button onClick={handleSubmit} className="w-full">Enregistrer</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Statistiques */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Actifs</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{totalActifs}</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Expirations ≤30j</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold text-orange-600">{expiringSoon}</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Expirés</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold text-red-600">{totalExpires}</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Résiliés</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold text-gray-600">{totalResilies}</div></CardContent></Card>
      </div>

      {/* Filtres */}
      <div className="flex flex-wrap gap-2 items-end bg-muted/30 p-4 rounded-lg">
        <div className="flex-1 min-w-[180px]"><Label>Recherche</Label><Input placeholder="Nom employé" value={search} onChange={e => setSearch(e.target.value)} /></div>
        <div className="w-40"><Label>Statut</Label><Select value={filterStatut} onValueChange={setFilterStatut}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Tous</SelectItem><SelectItem value="ACTIF">Actif</SelectItem><SelectItem value="RENOUVELE">Renouvelé</SelectItem><SelectItem value="EXPIRE">Expiré</SelectItem><SelectItem value="RESILIE">Résilié</SelectItem></SelectContent></Select></div>
        <div className="w-40"><Label>Type</Label><Select value={filterType} onValueChange={setFilterType}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Tous</SelectItem>{typeContrats.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent></Select></div>
        <div className="w-48"><Label>Employé</Label><Select value={filterEmploye} onValueChange={setFilterEmploye}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Tous</SelectItem>{employes.map(e => <SelectItem key={e.id} value={String(e.id)}>{e.prenom} {e.nom}</SelectItem>)}</SelectContent></Select></div>
        <Button variant="ghost" onClick={resetFilters}><X className="h-4 w-4" /> Réinitialiser</Button>
      </div>

      {/* Tableau */}
      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employé</TableHead><TableHead>Type</TableHead><TableHead>Date début</TableHead><TableHead>Date fin</TableHead><TableHead>Statut</TableHead><TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredContrats.map(c => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{getUserName(c.employeId)}</TableCell>
                  <TableCell>{c.typeContrat}</TableCell>
                  <TableCell>{c.dateDebut}</TableCell>
                  <TableCell>{c.dateFin}</TableCell>
                  <TableCell><Badge className={statutColors[c.statut]}>{c.statut}</Badge></TableCell>
                  <TableCell className="text-right space-x-1">
                    {(c.statut === 'ACTIF' || c.statut === 'RENOUVELE') && (
                      <Button variant="ghost" size="icon" onClick={() => openRenewModal(c)} title="Renouveler"><RefreshCw className="h-4 w-4" /></Button>
                    )}
                    {(c.statut === 'ACTIF' || c.statut === 'RENOUVELE') && (
                      <Button variant="ghost" size="icon" className="text-destructive" onClick={() => openTerminateModal(c)} title="Résilier"><Trash2 className="h-4 w-4" /></Button>
                    )}
                    <Button variant="ghost" size="icon" onClick={() => openDocumentsModal(c)} title="Documents"><FileText className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" className="text-red-500" onClick={() => { setDeleteId(c.id); setOpenDeleteConfirm(true); }} title="Supprimer"><Trash2 className="h-4 w-4" /></Button>
                  </TableCell>
                </TableRow>
              ))}
              {filteredContrats.length === 0 && <TableRow><TableCell colSpan={6} className="text-center py-8">Aucun contrat</TableCell></TableRow>}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Modale renouvellement */}
      <Dialog open={renewModalOpen} onOpenChange={setRenewModalOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Renouvellement du contrat</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Nombre d'années *</Label><Input type="number" min="1" value={annees} onChange={e => setAnnees(parseInt(e.target.value) || 1)} /></div>
            <div><Label>Motif *</Label><Textarea rows={3} value={motif} onChange={e => setMotif(e.target.value)} placeholder="Ex: Fin de période d'essai, augmentation de responsabilités..." /></div>
            <Button onClick={handleRenew}>Renouveler</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modale résiliation */}
      <Dialog open={terminateModalOpen} onOpenChange={setTerminateModalOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Résiliation du contrat</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Date d'effet *</Label><Input type="date" value={dateEffet} onChange={e => setDateEffet(e.target.value)} /></div>
            <div><Label>Motif *</Label><Textarea rows={3} value={motif} onChange={e => setMotif(e.target.value)} placeholder="Ex: Démission, licenciement, fin de CDD..." /></div>
            <Button onClick={handleTerminate}>Résilier</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modale documents */}
      <Dialog open={documentsModalOpen} onOpenChange={setDocumentsModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Documents du contrat</DialogTitle></DialogHeader>
          {currentDocs.length === 0 ? (
            <p className="text-muted-foreground text-center py-6">Aucun document.</p>
          ) : (
            <ul className="space-y-2 max-h-96 overflow-y-auto">
              {currentDocs.map((doc) => (
                <li key={doc.id} className="flex justify-between items-center border-b pb-2">
                  <span className="text-sm">{doc.nom}</span>
                  <Button variant="ghost" size="sm" onClick={() => downloadDocument(doc)}><Download className="h-4 w-4 mr-1" /> Télécharger</Button>
                </li>
              ))}
            </ul>
          )}
        </DialogContent>
      </Dialog>

      {/* Dialog de confirmation de suppression */}
      <Dialog open={openDeleteConfirm} onOpenChange={setOpenDeleteConfirm}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>Confirmer la suppression</DialogTitle></DialogHeader>
          <p className="text-sm text-gray-600">Supprimer définitivement ce contrat ? Cette action est irréversible.</p>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" size="sm" onClick={() => setOpenDeleteConfirm(false)}>Annuler</Button>
            <Button variant="destructive" size="sm" onClick={handleDelete}>Supprimer</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}