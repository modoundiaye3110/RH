import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog';
import {
  Plus, Search, Eye, Trash2, ArrowUpDown, ChevronUp, ChevronDown, X,
  Download, Filter
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import jsPDF from 'jspdf';
import { getDepenses, createDepense, deleteDepense } from '@/services/depenseService';

// -------- LISTES FIXES --------
const SERVICES_FIXES = ['Recrutement', 'Formation', 'Administration', 'IT', 'Marketing', 'Juridique'];
const CATEGORIES_FIXES = ['Publicité', 'Formations externes', 'Fournitures', 'Prestations', 'Logiciels', 'Déplacements', 'Matériel', 'Maintenance'];

export default function DepensesRH() {
  const { toast } = useToast();
  const [depenses, setDepenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [inventoriedMonths, setInventoriedMonths] = useState([]);

  const [openForm, setOpenForm] = useState(false);
  const [form, setForm] = useState({
    service: '',
    categorie: '',
    montant: '',
    date: new Date().toISOString().slice(0, 10),
    description: '',
    modePaiement: 'Virement'
  });
  const [formErrors, setFormErrors] = useState({});

  const [search, setSearch] = useState('');
  const [filterService, setFilterService] = useState('');
  const [filterCategorie, setFilterCategorie] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' });

  const [selectedItem, setSelectedItem] = useState(null);
  const [openDetail, setOpenDetail] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [openDeleteConfirm, setOpenDeleteConfirm] = useState(false);

  const [generating, setGenerating] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await getDepenses();
      setDepenses(data);
      const stored = localStorage.getItem('depenses_inventoried_months');
      if (stored) setInventoriedMonths(JSON.parse(stored));
    } catch (error) {
      console.error(error);
      toast({ title: 'Erreur', description: 'Impossible de charger les dépenses', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const saveInventoriedMonths = (months) => {
    localStorage.setItem('depenses_inventoried_months', JSON.stringify(months));
    setInventoriedMonths(months);
  };

  const allServices = [...new Set([...SERVICES_FIXES, ...depenses.map(d => d.service)])].filter(Boolean);
  const allCategories = [...new Set([...CATEGORIES_FIXES, ...depenses.map(d => d.categorie)])].filter(Boolean);

  const totalGeneral = depenses.reduce((sum, d) => sum + d.montant, 0);
  const nombreTotal = depenses.length;
  const moyenne = nombreTotal > 0 ? totalGeneral / nombreTotal : 0;
  const depenseMax = depenses.length > 0 ? Math.max(...depenses.map(d => d.montant)) : 0;

  const formatMontant = (val) => `${(val || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
  const formatDate = (dateStr) => new Date(dateStr).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });

  const applyFilters = (list) => {
    return list.filter(item => {
      const desc = item.description?.toLowerCase() || '';
      const serv = item.service?.toLowerCase() || '';
      if (search && !desc.includes(search.toLowerCase()) && !serv.includes(search.toLowerCase())) return false;
      if (filterService && item.service !== filterService) return false;
      if (filterCategorie && item.categorie !== filterCategorie) return false;
      return true;
    });
  };

  const sortData = (data) => {
    if (!sortConfig.key) return data;
    return [...data].sort((a, b) => {
      let aVal = a[sortConfig.key];
      let bVal = b[sortConfig.key];
      if (sortConfig.key === 'montant') {
        aVal = parseFloat(aVal);
        bVal = parseFloat(bVal);
      }
      if (sortConfig.key === 'date') {
        aVal = new Date(aVal);
        bVal = new Date(bVal);
      }
      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  };

  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') direction = 'desc';
    setSortConfig({ key, direction });
  };
  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return <ArrowUpDown className="h-3 w-3 ml-1 text-gray-400" />;
    return sortConfig.direction === 'asc' ? <ChevronUp className="h-3 w-3 ml-1" /> : <ChevronDown className="h-3 w-3 ml-1" />;
  };

  const filteredDepenses = sortData(applyFilters(depenses));

  const validateForm = () => {
    const errs = {};
    if (!form.service.trim()) errs.service = 'Champ obligatoire';
    if (!form.categorie.trim()) errs.categorie = 'Champ obligatoire';
    if (!form.montant || isNaN(Number(form.montant)) || Number(form.montant) <= 0) errs.montant = 'Montant invalide';
    if (!form.date) errs.date = 'Champ obligatoire';
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    try {
      const newItem = {
        service: form.service.trim(),
        categorie: form.categorie.trim(),
        montant: parseFloat(form.montant),
        date: form.date,
        description: form.description.trim(),
        modePaiement: form.modePaiement
      };
      await createDepense(newItem);
      toast({ title: 'Dépense ajoutée', description: `${newItem.service} - ${formatMontant(newItem.montant)}` });
      setOpenForm(false);
      setForm({
        service: '', categorie: '', montant: '', date: new Date().toISOString().slice(0, 10), description: '',
        modePaiement: 'Virement'
      });
      setFormErrors({});
      loadData();
    } catch (error) {
      toast({ title: 'Erreur', description: error.response?.data?.message || 'Impossible d\'ajouter', variant: 'destructive' });
    }
  };

  const deleteItem = async () => {
    if (!deleteId) return;
    try {
      await deleteDepense(deleteId);
      toast({ title: 'Supprimée', description: 'La dépense a été supprimée.' });
      setOpenDeleteConfirm(false);
      setDeleteId(null);
      loadData();
    } catch (error) {
      toast({ title: 'Erreur', description: 'Impossible de supprimer', variant: 'destructive' });
    }
  };

  const generateMonthlyReport = () => {
    if (generating) return;

    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();
    const monthKey = `${currentYear}-${String(currentMonth).padStart(2, '0')}`;

    if (inventoriedMonths.includes(monthKey)) {
      toast({ title: 'Déjà généré', description: 'Le rapport de ce mois a déjà été généré.', variant: 'destructive' });
      return;
    }

    setGenerating(true);

    const startDate = `${currentYear}-${String(currentMonth).padStart(2, '0')}-01`;
    const endDate = `${currentYear}-${String(currentMonth).padStart(2, '0')}-${new Date(currentYear, currentMonth, 0).getDate()}`;
    const monthDepenses = depenses.filter(d => d.date >= startDate && d.date <= endDate);

    if (monthDepenses.length === 0) {
      toast({ title: 'Aucune dépense', description: 'Aucune dépense enregistrée pour ce mois.', variant: 'destructive' });
      setGenerating(false);
      return;
    }

    const total = monthDepenses.reduce((s, d) => s + d.montant, 0);
    const count = monthDepenses.length;
    const avg = total / count;
    const max = Math.max(...monthDepenses.map(d => d.montant));

    const serviceStats = {};
    monthDepenses.forEach(d => {
      serviceStats[d.service] = (serviceStats[d.service] || 0) + d.montant;
    });
    const serviceRows = Object.entries(serviceStats).sort((a, b) => b[1] - a[1]);

    const categorieStats = {};
    monthDepenses.forEach(d => {
      categorieStats[d.categorie] = (categorieStats[d.categorie] || 0) + d.montant;
    });
    const categorieRows = Object.entries(categorieStats).sort((a, b) => b[1] - a[1]);

    const doc = new jsPDF('p', 'mm', 'a4');
    const pageWidth = 210;
    const margin = 20;
    let y = 20;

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
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('RAPPORT MENSUEL DES DÉPENSES RH', pageWidth / 2, y, { align: 'center' });
    y += 8;
    doc.setFontSize(14);
    doc.text(`Mois : ${new Date(currentYear, currentMonth-1, 1).toLocaleString('fr', { month: 'long', year: 'numeric' })}`, pageWidth / 2, y, { align: 'center' });
    y += 10;
    doc.setDrawColor(26, 86, 219);
    doc.setLineWidth(0.8);
    doc.line(margin, y, pageWidth - margin, y);
    y += 12;

    doc.setTextColor(50, 50, 50);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('📊 Synthèse globale', margin, y);
    y += 8;
    doc.setFont('helvetica', 'normal');
    doc.text(`Total des dépenses : ${formatMontant(total)}`, margin, y);
    y += 7;
    doc.text(`Nombre de dépenses : ${count}`, margin, y);
    y += 7;
    doc.text(`Moyenne : ${formatMontant(avg)}`, margin, y);
    y += 7;
    doc.text(`Dépense maximum : ${formatMontant(max)}`, margin, y);
    y += 10;

    if (serviceRows.length > 0) {
      doc.setFont('helvetica', 'bold');
      doc.text('🏷️ Par service', margin, y);
      y += 8;
      doc.setFont('helvetica', 'normal');
      serviceRows.forEach(([service, montant]) => {
        doc.text(`${service} : ${formatMontant(montant)}`, margin + 5, y);
        y += 6;
      });
      y += 4;
    }

    if (categorieRows.length > 0) {
      doc.setFont('helvetica', 'bold');
      doc.text('📂 Par catégorie', margin, y);
      y += 8;
      doc.setFont('helvetica', 'normal');
      categorieRows.forEach(([categorie, montant]) => {
        doc.text(`${categorie} : ${formatMontant(montant)}`, margin + 5, y);
        y += 6;
      });
      y += 4;
    }

    doc.setFont('helvetica', 'bold');
    doc.text('📋 Détail des dépenses', margin, y);
    y += 8;
    doc.setFont('helvetica', 'normal');
    monthDepenses.slice(0, 20).forEach(d => {
      doc.text(`${d.date} - ${d.service} (${d.categorie}) : ${formatMontant(d.montant)}`, margin + 5, y);
      y += 6;
    });
    if (monthDepenses.length > 20) {
      doc.text(`... et ${monthDepenses.length - 20} autres dépenses`, margin + 5, y);
      y += 6;
    }

    y += 10;
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text('Document de NDIAYE BUSINESS', pageWidth / 2, y, { align: 'center' });
    y += 6;
    doc.text('Tous droits réservés © ' + new Date().getFullYear(), pageWidth / 2, y, { align: 'center' });

    doc.save(`rapport_depenses_${monthKey}.pdf`);

    // Marquer le mois comme inventorié
    const updatedMonths = [...inventoriedMonths, monthKey];
    saveInventoriedMonths(updatedMonths);

    toast({ title: 'Rapport généré', description: `PDF téléchargé pour ${monthKey}` });
    setGenerating(false);
  };

  if (loading) return <div className="p-8 text-center">Chargement...</div>;

  return (
    <div className="bg-gray-50 min-h-screen p-6 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dépenses RH</h1>
          <p className="text-sm text-gray-500 mt-1">Suivi et gestion des dépenses</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={generateMonthlyReport}
            disabled={generating || inventoriedMonths.includes(`${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`)}
          >
            <Download className="h-4 w-4 mr-1" /> Générer les dépenses
          </Button>
          <Dialog open={openForm} onOpenChange={setOpenForm}>
            <DialogTrigger asChild>
              <Button size="sm" className="gap-1">
                <Plus className="h-4 w-4" /> Nouvelle dépense
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader><DialogTitle>Ajouter une dépense</DialogTitle></DialogHeader>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
                <div>
                  <Label>Service *</Label>
                  <select
                    value={form.service}
                    onChange={(e) => setForm({ ...form, service: e.target.value })}
                    className={`w-full mt-1 border rounded p-2 ${formErrors.service ? 'border-red-500' : ''}`}
                  >
                    <option value="">Choisir...</option>
                    {allServices.map(s => <option key={s} value={s}>{s}</option>)}
                    <option value="__autre__">Autre</option>
                  </select>
                  {formErrors.service && <p className="text-red-500 text-xs">{formErrors.service}</p>}
                </div>
                <div>
                  <Label>Catégorie *</Label>
                  <select
                    value={form.categorie}
                    onChange={(e) => setForm({ ...form, categorie: e.target.value })}
                    className={`w-full mt-1 border rounded p-2 ${formErrors.categorie ? 'border-red-500' : ''}`}
                  >
                    <option value="">Choisir...</option>
                    {allCategories.map(c => <option key={c} value={c}>{c}</option>)}
                    <option value="__autre__">Autre</option>
                  </select>
                  {formErrors.categorie && <p className="text-red-500 text-xs">{formErrors.categorie}</p>}
                </div>
                <div>
                  <Label>Montant (€) *</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={form.montant}
                    onChange={(e) => setForm({ ...form, montant: e.target.value })}
                    className={formErrors.montant ? 'border-red-500' : ''}
                  />
                  {formErrors.montant && <p className="text-red-500 text-xs">{formErrors.montant}</p>}
                </div>
                <div>
                  <Label>Date *</Label>
                  <Input
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className={formErrors.date ? 'border-red-500' : ''}
                  />
                  {formErrors.date && <p className="text-red-500 text-xs">{formErrors.date}</p>}
                </div>
                <div>
                  <Label>Mode de paiement</Label>
                  <select
                    value={form.modePaiement}
                    onChange={(e) => setForm({ ...form, modePaiement: e.target.value })}
                    className="w-full mt-1 border rounded p-2"
                  >
                    <option value="Virement">Virement</option>
                    <option value="Chèque">Chèque</option>
                    <option value="Carte">Carte</option>
                    <option value="Prélèvement">Prélèvement</option>
                    <option value="Espèces">Espèces</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <Label>Description</Label>
                  <Input
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Détail de la dépense"
                  />
                </div>
              </div>
              <Button onClick={handleSubmit} className="w-full">Enregistrer</Button>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card><CardContent className="p-4"><p className="text-xs text-gray-500">Total général</p><p className="text-2xl font-bold">{formatMontant(totalGeneral)}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-gray-500">Nb dépenses</p><p className="text-2xl font-bold">{nombreTotal}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-gray-500">Moyenne</p><p className="text-2xl font-bold">{formatMontant(moyenne)}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-gray-500">Dépense max</p><p className="text-2xl font-bold text-red-600">{formatMontant(depenseMax)}</p></CardContent></Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <CardTitle className="text-base font-semibold">Liste des dépenses</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="flex flex-wrap items-center gap-2 p-4 bg-gray-50 border-y">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
              <Input placeholder="Rechercher (service, description)..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-8 h-9 text-sm" />
            </div>
            <select value={filterService} onChange={(e) => setFilterService(e.target.value)} className="border rounded-md px-2 py-1.5 text-sm h-9">
              <option value="">Tous services</option>
              {allServices.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <select value={filterCategorie} onChange={(e) => setFilterCategorie(e.target.value)} className="border rounded-md px-2 py-1.5 text-sm h-9">
              <option value="">Toutes catégories</option>
              {allCategories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <Button variant="ghost" size="sm" onClick={() => { setSearch(''); setFilterService(''); setFilterCategorie(''); }} className="h-9">
              <X className="h-4 w-4 mr-1" /> Réinitialiser
            </Button>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-gray-50">
                <TableRow>
                  <TableHead onClick={() => requestSort('service')} className="cursor-pointer">Service {getSortIcon('service')}</TableHead>
                  <TableHead onClick={() => requestSort('categorie')} className="cursor-pointer">Catégorie {getSortIcon('categorie')}</TableHead>
                  <TableHead onClick={() => requestSort('montant')} className="cursor-pointer text-right">Montant {getSortIcon('montant')}</TableHead>
                  <TableHead onClick={() => requestSort('date')} className="cursor-pointer">Date {getSortIcon('date')}</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="w-12">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDepenses.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-12 text-gray-500">Aucune dépense</TableCell></TableRow>
                ) : (
                  filteredDepenses.map(d => (
                    <TableRow key={d.id}>
                      <TableCell>{d.service}</TableCell>
                      <TableCell><Badge variant="outline">{d.categorie}</Badge></TableCell>
                      <TableCell className="text-right font-mono">{formatMontant(d.montant)}</TableCell>
                      <TableCell>{formatDate(d.date)}</TableCell>
                      <TableCell className="truncate max-w-[150px]">{d.description || '—'}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setSelectedItem(d); setOpenDetail(true); }}><Eye className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500" onClick={() => { setDeleteId(d.id); setOpenDeleteConfirm(true); }}><Trash2 className="h-4 w-4" /></Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          <div className="flex justify-between p-4 bg-gray-50 border-t text-xs text-gray-500">
            <div>{filteredDepenses.length} dépense(s) affichée(s) sur {depenses.length} totale(s)</div>
            <div>Total : {formatMontant(filteredDepenses.reduce((s, d) => s + d.montant, 0))}</div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={openDetail} onOpenChange={setOpenDetail}>
        <DialogContent>
          <DialogHeader><DialogTitle>Détail de la dépense</DialogTitle></DialogHeader>
          {selectedItem && (
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Service</Label><p>{selectedItem.service}</p></div>
              <div><Label>Catégorie</Label><p>{selectedItem.categorie}</p></div>
              <div><Label>Montant</Label><p className="font-mono">{formatMontant(selectedItem.montant)}</p></div>
              <div><Label>Date</Label><p>{formatDate(selectedItem.date)}</p></div>
              <div className="col-span-2"><Label>Description</Label><p>{selectedItem.description || '—'}</p></div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={openDeleteConfirm} onOpenChange={setOpenDeleteConfirm}>
        <DialogContent>
          <DialogHeader><DialogTitle>Confirmer la suppression</DialogTitle></DialogHeader>
          <p className="text-sm text-gray-600">Cette action est irréversible.</p>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setOpenDeleteConfirm(false)}>Annuler</Button>
            <Button variant="destructive" onClick={deleteItem}>Supprimer</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}