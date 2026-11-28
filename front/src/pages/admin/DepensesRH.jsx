import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Search, Eye, Trash2, ArrowUpDown, ChevronUp, ChevronDown, X, Filter, Download } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import jsPDF from 'jspdf';
import { getDepenses, deleteDepense } from '@/services/depenseService';

const SERVICES_FIXES = ['Recrutement', 'Formation', 'Administration', 'IT', 'Marketing', 'Juridique'];
const CATEGORIES_FIXES = ['Publicité', 'Formations externes', 'Fournitures', 'Prestations', 'Logiciels', 'Déplacements', 'Matériel', 'Maintenance'];

export default function AdminDepensesRH() {
  const { toast } = useToast();
  const [depenses, setDepenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterService, setFilterService] = useState('');
  const [filterCategorie, setFilterCategorie] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' });
  const [selectedItem, setSelectedItem] = useState(null);
  const [openDetail, setOpenDetail] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [openDeleteConfirm, setOpenDeleteConfirm] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [inventoriedMonths, setInventoriedMonths] = useState([]);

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

    if (monthDepenses.length <= 20) {
      doc.setFont('helvetica', 'bold');
      doc.text('📋 Détail des dépenses', margin, y);
      y += 8;
      doc.setFont('helvetica', 'normal');
      monthDepenses.forEach(d => {
        doc.text(`${d.date} - ${d.service} (${d.categorie}) : ${formatMontant(d.montant)}`, margin + 5, y);
        y += 6;
      });
    } else {
      doc.text(`(${monthDepenses.length} dépenses au total)`, margin, y);
      y += 6;
    }

    y += 10;
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text('Document de NDIAYE BUSINESS', pageWidth / 2, y, { align: 'center' });
    y += 6;
    doc.text('Tous droits réservés © ' + new Date().getFullYear(), pageWidth / 2, y, { align: 'center' });

    const pdfBase64 = doc.output('datauristring').split(',')[1];
    if (pdfBase64) {
      const link = document.createElement('a');
      link.href = `data:application/pdf;base64,${pdfBase64}`;
      link.download = `depenses_${monthKey}.pdf`;
      link.click();
    }

    saveInventoriedMonths([...inventoriedMonths, monthKey]);
    toast({ title: 'Rapport généré', description: `Fiche des dépenses de ${monthKey} téléchargée.` });
    setGenerating(false);
  };

  if (loading) return <div className="p-8 text-center">Chargement...</div>;

  return (
    <div className="bg-gray-50 min-h-screen p-6 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dépenses RH (Consultation)</h1>
          <p className="text-sm text-gray-500 mt-1">Suivi et visualisation des dépenses</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={generateMonthlyReport}
            disabled={generating || inventoriedMonths.includes(`${new Date().getFullYear()}-${String(new Date().getMonth()+1).padStart(2, '0')}`)}
          >
            <Download className="h-4 w-4 mr-1" /> Générer les dépenses
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-0 shadow-sm"><CardContent className="p-4"><p className="text-xs text-gray-500">Total général</p><p className="text-2xl font-bold">{formatMontant(totalGeneral)}</p></CardContent></Card>
        <Card className="border-0 shadow-sm"><CardContent className="p-4"><p className="text-xs text-gray-500">Nb dépenses</p><p className="text-2xl font-bold">{nombreTotal}</p></CardContent></Card>
        <Card className="border-0 shadow-sm"><CardContent className="p-4"><p className="text-xs text-gray-500">Moyenne</p><p className="text-2xl font-bold">{formatMontant(moyenne)}</p></CardContent></Card>
        <Card className="border-0 shadow-sm"><CardContent className="p-4"><p className="text-xs text-gray-500">Dépense max</p><p className="text-2xl font-bold text-red-600">{formatMontant(depenseMax)}</p></CardContent></Card>
      </div>

      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <CardTitle className="text-base font-semibold">Liste des dépenses</CardTitle>
            <div className="flex items-center gap-2"><Filter className="h-4 w-4 text-gray-400" /><span className="text-xs text-gray-500">Filtres : {[filterService, filterCategorie].filter(Boolean).length}</span></div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="flex flex-wrap items-center gap-2 p-4 bg-gray-50 border-y">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
              <Input placeholder="Rechercher..." value={search} onChange={e => setSearch(e.target.value)} className="pl-8 h-9 text-sm" />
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
                  <TableRow><TableCell colSpan={6} className="text-center py-12">Aucune dépense</TableCell></TableRow>
                ) : (
                  filteredDepenses.map(d => (
                    <TableRow key={d.id} className="hover:bg-gray-50">
                      <TableCell className="font-medium">{d.service}</TableCell>
                      <TableCell><Badge variant="outline" className="text-xs font-normal">{d.categorie}</Badge></TableCell>
                      <TableCell className="text-right font-mono">{formatMontant(d.montant)}</TableCell>
                      <TableCell>{formatDate(d.date)}</TableCell>
                      <TableCell className="max-w-[200px] truncate text-gray-600">{d.description || '—'}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setSelectedItem(d); setOpenDetail(true); }}><Eye className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-700" onClick={() => { setDeleteId(d.id); setOpenDeleteConfirm(true); }}><Trash2 className="h-4 w-4" /></Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          <div className="flex justify-between items-center p-4 bg-gray-50 border-t text-xs text-gray-500">
            <div>{filteredDepenses.length} dépense(s) affichée(s) sur {depenses.length} totale(s)</div>
            <div>Total : {formatMontant(filteredDepenses.reduce((s, d) => s + d.montant, 0))}</div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={openDetail} onOpenChange={setOpenDetail}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Détail</DialogTitle></DialogHeader>
          {selectedItem && (
            <div className="grid grid-cols-2 gap-4">
              <div><Label className="text-xs text-gray-500">Service</Label><p className="text-sm font-medium">{selectedItem.service}</p></div>
              <div><Label className="text-xs text-gray-500">Catégorie</Label><p className="text-sm font-medium">{selectedItem.categorie}</p></div>
              <div><Label className="text-xs text-gray-500">Montant</Label><p className="text-sm font-mono">{formatMontant(selectedItem.montant)}</p></div>
              <div><Label className="text-xs text-gray-500">Date</Label><p className="text-sm">{formatDate(selectedItem.date)}</p></div>
              <div className="col-span-2"><Label className="text-xs text-gray-500">Description</Label><p className="text-sm">{selectedItem.description || '—'}</p></div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={openDeleteConfirm} onOpenChange={setOpenDeleteConfirm}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>Confirmer la suppression</DialogTitle></DialogHeader>
          <p className="text-sm text-gray-600">Cette action est irréversible.</p>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" size="sm" onClick={() => setOpenDeleteConfirm(false)}>Annuler</Button>
            <Button variant="destructive" size="sm" onClick={deleteItem}>Supprimer</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}