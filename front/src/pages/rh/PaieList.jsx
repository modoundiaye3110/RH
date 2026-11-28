// src/pages/rh/PaieList.tsx
import { useEffect, useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, DollarSign, Download, Search, X, Edit, Trash2, History, CreditCard } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import jsPDF from 'jspdf';
import { getUsers } from '@/services/userService';
import { getSalaires, ajouterSalaire } from '@/services/salaireService';
import { getPrimes, ajouterPrime, modifierPrime, supprimerPrime } from '@/services/primeService';
import { getDeductions, ajouterDeduction, modifierDeduction, supprimerDeduction } from '@/services/deductionService';
import { genererPaie, getHistoriquePaies, sontPayes } from '@/services/paieService';

// Génération PDF professionnel (avec période personnalisée)
const generatePaiePDF = (employeNom, moisListe, annee, fiche) => {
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
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('FICHE DE PAIE', pageWidth / 2, y, { align: 'center' });
  y += 8;
  doc.setFontSize(14);
  const periode = moisListe.map(m => new Date(2000, m-1, 1).toLocaleString('fr', { month: 'long' })).join(' - ');
  doc.text(`Période : ${periode} ${annee} (${moisListe.length} mois)`, pageWidth / 2, y, { align: 'center' });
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
  doc.text('Salaire de base (cumul) :', margin, y);
  doc.setFont('helvetica', 'normal');
  doc.text((fiche.salaireBase || 0).toFixed(2) + ' €', margin + 70, y);
  y += 9;
  doc.setFont('helvetica', 'bold');
  doc.text('Total primes (cumul) :', margin, y);
  doc.setFont('helvetica', 'normal');
  doc.text((fiche.totalPrimes || 0).toFixed(2) + ' €', margin + 70, y);
  y += 9;
  doc.setFont('helvetica', 'bold');
  doc.text('Total déductions (cumul) :', margin, y);
  doc.setFont('helvetica', 'normal');
  doc.text((fiche.totalDeductions || 0).toFixed(2) + ' €', margin + 70, y);
  y += 12;

  doc.setDrawColor(200);
  doc.setLineWidth(0.5);
  doc.line(margin, y, pageWidth - margin, y);
  y += 10;

  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(26, 86, 219);
  const netTotal = fiche.net || 0;
  doc.text('TOTAL À PAYER (période complète) :', margin, y);
  doc.text(netTotal.toFixed(2) + ' €', pageWidth - margin, y, { align: 'right' });
  y += 12;

  doc.setFontSize(11);
  doc.setTextColor(80, 80, 80);
  doc.text(`(Cumul sur ${moisListe.length} mois)`, margin, y);
  y += 15;

  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text('Document de NDIAYE BUSINESS', pageWidth / 2, y, { align: 'center' });
  y += 6;
  doc.text('Tous droits réservés © ' + new Date().getFullYear(), pageWidth / 2, y, { align: 'center' });

  return doc;
};

export default function RHPaieList() {
  const { toast } = useToast();
  const [employes, setEmployes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterEmploye, setFilterEmploye] = useState('all');

  const [salaires, setSalaires] = useState({});
  const [primes, setPrimes] = useState({});
  const [deductions, setDeductions] = useState({});
  const [paidStatus, setPaidStatus] = useState({});

  const [openSalaireModal, setOpenSalaireModal] = useState(false);
  const [selectedEmploye, setSelectedEmploye] = useState(null);
  const [newSalaire, setNewSalaire] = useState({ montant: '', date: new Date().toISOString().slice(0,10) });

  const [openPrimeModal, setOpenPrimeModal] = useState(false);
  const [primeForm, setPrimeForm] = useState({ montant: '', motif: '', date: new Date().toISOString().slice(0,10) });
  const [editingPrimeId, setEditingPrimeId] = useState(null);

  const [openDeductionModal, setOpenDeductionModal] = useState(false);
  const [deductionForm, setDeductionForm] = useState({ montant: '', motif: '', date: new Date().toISOString().slice(0,10) });
  const [editingDeductionId, setEditingDeductionId] = useState(null);

  const [openHistoriqueModal, setOpenHistoriqueModal] = useState(false);
  const [historiqueItems, setHistoriqueItems] = useState([]);

  const [payerModalOpen, setPayerModalOpen] = useState(false);
  const [selectedEmployeForPaiement, setSelectedEmployeForPaiement] = useState(null);
  const [selectedMois, setSelectedMois] = useState([]);
  const [anneePaiement, setAnneePaiement] = useState(new Date().getFullYear());

  // États pour les confirmations
  const [primeDeleteId, setPrimeDeleteId] = useState(null);
  const [openPrimeDeleteConfirm, setOpenPrimeDeleteConfirm] = useState(false);
  const [deductionDeleteId, setDeductionDeleteId] = useState(null);
  const [openDeductionDeleteConfirm, setOpenDeductionDeleteConfirm] = useState(false);
  const [salaryHistoryOpen, setSalaryHistoryOpen] = useState(false);
  const [salaryHistoryData, setSalaryHistoryData] = useState([]);
  const [salaryHistoryEmploye, setSalaryHistoryEmploye] = useState('');

  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();

  const loadData = async () => {
    try {
      setLoading(true);
      const users = await getUsers();
      setEmployes(users);

      const salairesMap = {};
      const primesMap = {};
      const deductionsMap = {};
      const paidMap = {};

      for (const emp of users) {
        const [sal, prim, ded] = await Promise.all([
          getSalaires(emp.id),
          getPrimes(emp.id),
          getDeductions(emp.id),
        ]);
        salairesMap[emp.id] = sal;
        primesMap[emp.id] = prim;
        deductionsMap[emp.id] = ded;
        const paid = await sontPayes(emp.id, currentYear, [currentMonth]);
        paidMap[emp.id] = paid;
      }
      setSalaires(salairesMap);
      setPrimes(primesMap);
      setDeductions(deductionsMap);
      setPaidStatus(paidMap);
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

  const getUserName = (id) => {
    const emp = employes.find(e => e.id === id);
    return emp ? `${emp.prenom} ${emp.nom}` : `#${id}`;
  };

  const getSalaireActuel = (empId) => {
    const hist = salaires[empId] || [];
    if (hist.length === 0) return 0;
    const sorted = [...hist].sort((a, b) => new Date(b.dateDebut) - new Date(a.dateDebut));
    return sorted[0]?.montant || 0;
  };

  const calculateFiche = (empId) => {
    const salaireBase = getSalaireActuel(empId);
    const primesList = primes[empId] || [];
    const deductionsList = deductions[empId] || [];
    const totalPrimes = primesList.reduce((s, p) => s + p.montant, 0);
    const totalDeductions = deductionsList.reduce((s, d) => s + d.montant, 0);
    return { salaireBase, totalPrimes, totalDeductions, net: salaireBase + totalPrimes - totalDeductions };
  };

  const handleModifySalary = async () => {
    if (!selectedEmploye || !newSalaire.montant || parseFloat(newSalaire.montant) <= 0) {
      toast({ title: 'Montant invalide', variant: 'destructive' });
      return;
    }
    try {
      await ajouterSalaire(selectedEmploye.id, parseFloat(newSalaire.montant), newSalaire.date);
      toast({ title: 'Salaire modifié' });
      setOpenSalaireModal(false);
      setSelectedEmploye(null);
      setNewSalaire({ montant: '', date: new Date().toISOString().slice(0,10) });
      await loadData();
    } catch (error) {
      toast({ title: 'Erreur', description: error.response?.data?.message || 'Impossible de modifier', variant: 'destructive' });
    }
  };

  const handleSavePrime = async () => {
    if (!selectedEmploye || !primeForm.montant || parseFloat(primeForm.montant) <= 0 || !primeForm.motif) {
      toast({ title: 'Champs invalides', variant: 'destructive' });
      return;
    }
    try {
      const data = { employeId: selectedEmploye.id, montant: parseFloat(primeForm.montant), motif: primeForm.motif, date: primeForm.date };
      if (editingPrimeId) {
        await modifierPrime(editingPrimeId, data);
        toast({ title: 'Prime modifiée' });
      } else {
        await ajouterPrime(data);
        toast({ title: 'Prime ajoutée' });
      }
      setOpenPrimeModal(false);
      setPrimeForm({ montant: '', motif: '', date: new Date().toISOString().slice(0,10) });
      setEditingPrimeId(null);
      setSelectedEmploye(null);
      await loadData();
    } catch (error) {
      toast({ title: 'Erreur', description: error.response?.data?.message || 'Impossible de sauvegarder', variant: 'destructive' });
    }
  };

  const handleDeletePrime = async () => {
    if (!primeDeleteId) return;
    try {
      await supprimerPrime(primeDeleteId);
      toast({ title: 'Prime supprimée' });
      setOpenPrimeDeleteConfirm(false);
      setPrimeDeleteId(null);
      await loadData();
    } catch (error) {
      toast({ title: 'Erreur', description: 'Impossible de supprimer', variant: 'destructive' });
    }
  };

  const handleSaveDeduction = async () => {
    if (!selectedEmploye || !deductionForm.montant || parseFloat(deductionForm.montant) <= 0 || !deductionForm.motif) {
      toast({ title: 'Champs invalides', variant: 'destructive' });
      return;
    }
    try {
      const data = { employeId: selectedEmploye.id, montant: parseFloat(deductionForm.montant), motif: deductionForm.motif, date: deductionForm.date };
      if (editingDeductionId) {
        await modifierDeduction(editingDeductionId, data);
        toast({ title: 'Déduction modifiée' });
      } else {
        await ajouterDeduction(data);
        toast({ title: 'Déduction ajoutée' });
      }
      setOpenDeductionModal(false);
      setDeductionForm({ montant: '', motif: '', date: new Date().toISOString().slice(0,10) });
      setEditingDeductionId(null);
      setSelectedEmploye(null);
      await loadData();
    } catch (error) {
      toast({ title: 'Erreur', description: error.response?.data?.message || 'Impossible de sauvegarder', variant: 'destructive' });
    }
  };

  const handleDeleteDeduction = async () => {
    if (!deductionDeleteId) return;
    try {
      await supprimerDeduction(deductionDeleteId);
      toast({ title: 'Déduction supprimée' });
      setOpenDeductionDeleteConfirm(false);
      setDeductionDeleteId(null);
      await loadData();
    } catch (error) {
      toast({ title: 'Erreur', description: 'Impossible de supprimer', variant: 'destructive' });
    }
  };

  const openPayerModal = (emp) => {
    setSelectedEmployeForPaiement(emp);
    setSelectedMois([]);
    setAnneePaiement(currentYear);
    setPayerModalOpen(true);
  };

  const handlePayer = async () => {
    if (!selectedEmployeForPaiement || selectedMois.length === 0) {
      toast({ title: 'Erreur', description: 'Veuillez sélectionner au moins un mois', variant: 'destructive' });
      return;
    }
    try {
      const emp = selectedEmployeForPaiement;
      const fiche = calculateFiche(emp.id);
      const salaireMensuel = getSalaireActuel(emp.id);
      let salaireTotal = salaireMensuel * selectedMois.length;
      let primesTotal = 0;
      let deductionsTotal = 0;
      for (const m of selectedMois) {
        primesTotal += fiche.totalPrimes || 0;
        deductionsTotal += fiche.totalDeductions || 0;
      }
      const netTotal = salaireTotal + primesTotal - deductionsTotal;
      const ficheCumul = {
        salaireBase: salaireTotal,
        totalPrimes: primesTotal,
        totalDeductions: deductionsTotal,
        net: netTotal,
      };

      const doc = generatePaiePDF(emp.prenom + ' ' + emp.nom, selectedMois, anneePaiement, ficheCumul);
      const pdfBase64 = doc.output('datauristring').split(',')[1];
      if (!pdfBase64 || pdfBase64.length < 100) {
        toast({ title: 'Erreur', description: 'Génération du PDF échouée', variant: 'destructive' });
        return;
      }
      await genererPaie(emp.id, anneePaiement, selectedMois, pdfBase64);
      toast({ title: 'Paie générée', description: `Période : ${selectedMois.join('-')}/${anneePaiement}` });
      setPayerModalOpen(false);
      setSelectedMois([]);
      setSelectedEmployeForPaiement(null);
      await loadData();
    } catch (error) {
      console.error('Erreur paiement :', error);
      toast({ title: 'Erreur', description: error.response?.data?.message || 'Échec du paiement', variant: 'destructive' });
    }
  };

  const openHistorique = async (empId) => {
    try {
      const data = await getHistoriquePaies(empId);
      setHistoriqueItems(data);
      setOpenHistoriqueModal(true);
    } catch (error) {
      toast({ title: 'Erreur', description: 'Impossible de charger l\'historique', variant: 'destructive' });
    }
  };

  const downloadDocument = (contenuPdf, nomFichier) => {
    if (!contenuPdf || contenuPdf.length < 100) {
      toast({ title: 'Erreur', description: 'Le PDF est vide ou corrompu', variant: 'destructive' });
      return;
    }
    try {
      let cleanPdf = contenuPdf;
      if (cleanPdf.startsWith('data:application/pdf;base64,')) {
        cleanPdf = cleanPdf.replace('data:application/pdf;base64,', '');
      }
      const link = document.createElement('a');
      link.href = `data:application/pdf;base64,${cleanPdf}`;
      link.download = nomFichier || 'document.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast({ title: 'Téléchargement démarré' });
    } catch (error) {
      console.error('Erreur téléchargement :', error);
      toast({ title: 'Erreur', description: 'Impossible de télécharger le PDF', variant: 'destructive' });
    }
  };

  const showSalaryHistory = (empId) => {
    const hist = salaires[empId] || [];
    if (hist.length === 0) {
      toast({ title: 'Aucun historique', description: 'Aucune modification de salaire enregistrée.' });
      return;
    }
    const emp = employes.find(e => e.id === empId);
    setSalaryHistoryEmploye(emp ? `${emp.prenom} ${emp.nom}` : `#${empId}`);
    setSalaryHistoryData(hist);
    setSalaryHistoryOpen(true);
  };

  const filteredEmployes = useMemo(() => {
    let result = employes;
    if (search) {
      const term = search.toLowerCase();
      result = result.filter(e => `${e.prenom} ${e.nom}`.toLowerCase().includes(term));
    }
    if (filterEmploye !== 'all') {
      result = result.filter(e => e.id === Number(filterEmploye));
    }
    return result;
  }, [employes, search, filterEmploye]);

  if (loading) return <div className="p-8 text-center">Chargement...</div>;

  return (
    <div className="page-container space-y-6">
      <div className="flex flex-wrap gap-2 items-end bg-muted/30 p-4 rounded-lg">
        <div className="flex-1 min-w-[180px]">
          <Label>Recherche</Label>
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Employé" value={search} onChange={e => setSearch(e.target.value)} className="pl-8" />
          </div>
        </div>
        <div className="w-48">
          <Label>Employé</Label>
          <Select value={filterEmploye} onValueChange={setFilterEmploye}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous</SelectItem>
              {employes.map(e => <SelectItem key={e.id} value={String(e.id)}>{e.prenom} {e.nom}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <Button variant="ghost" onClick={() => { setSearch(''); setFilterEmploye('all'); }}>
          <X className="h-4 w-4 mr-1" /> Réinitialiser
        </Button>
      </div>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employé</TableHead>
                <TableHead>Salaire actuel</TableHead>
                <TableHead>Primes (mois)</TableHead>
                <TableHead>Déductions (mois)</TableHead>
                <TableHead>Net mois</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEmployes.map(emp => {
                const fiche = calculateFiche(emp.id);
                const salaireActuel = getSalaireActuel(emp.id);
                const dejaPaye = paidStatus[emp.id] || false;
                return (
                  <TableRow key={emp.id}>
                    <TableCell className="font-medium">{emp.prenom} {emp.nom}</TableCell>
                    <TableCell>{salaireActuel.toFixed(2)} €</TableCell>
                    <TableCell>{fiche.totalPrimes.toFixed(2)} €</TableCell>
                    <TableCell>{fiche.totalDeductions.toFixed(2)} €</TableCell>
                    <TableCell className="font-bold">{fiche.net.toFixed(2)} €</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        <Button size="sm" variant="outline" onClick={() => { setSelectedEmploye(emp); setOpenSalaireModal(true); }}>
                          <DollarSign className="h-3 w-3 mr-1" /> Salaire
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => { setSelectedEmploye(emp); setOpenPrimeModal(true); setEditingPrimeId(null); setPrimeForm({ montant: '', motif: '', date: new Date().toISOString().slice(0,10) }); }}>
                          <Plus className="h-3 w-3 mr-1" /> Prime
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => { setSelectedEmploye(emp); setOpenDeductionModal(true); setEditingDeductionId(null); setDeductionForm({ montant: '', motif: '', date: new Date().toISOString().slice(0,10) }); }}>
                          <Plus className="h-3 w-3 mr-1" /> Déduction
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => showSalaryHistory(emp.id)} title="Historique des salaires">
                          <History className="h-3 w-3" />
                        </Button>
                        <Button size="sm" variant="outline" className="text-green-600" onClick={() => openPayerModal(emp)} disabled={dejaPaye}>
                          <CreditCard className="h-3 w-3 mr-1" /> Payer
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => openHistorique(emp.id)}>
                          <Download className="h-3 w-3 mr-1" /> Hist. paiements
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Modale Salaire */}
      <Dialog open={openSalaireModal} onOpenChange={setOpenSalaireModal}>
        <DialogContent>
          <DialogHeader><DialogTitle>Modifier le salaire de {selectedEmploye?.prenom} {selectedEmploye?.nom}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Nouveau salaire (€)</Label><Input type="number" value={newSalaire.montant} onChange={e => setNewSalaire({...newSalaire, montant: e.target.value})} /></div>
            <div><Label>Date d'effet</Label><Input type="date" value={newSalaire.date} onChange={e => setNewSalaire({...newSalaire, date: e.target.value})} /></div>
            <Button onClick={handleModifySalary}>Appliquer</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modale Prime */}
      <Dialog open={openPrimeModal} onOpenChange={setOpenPrimeModal}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingPrimeId ? 'Modifier' : 'Ajouter'} une prime</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Montant (€)</Label><Input type="number" value={primeForm.montant} onChange={e => setPrimeForm({...primeForm, montant: e.target.value})} /></div>
            <div><Label>Motif</Label><Input value={primeForm.motif} onChange={e => setPrimeForm({...primeForm, motif: e.target.value})} /></div>
            <div><Label>Date</Label><Input type="date" value={primeForm.date} onChange={e => setPrimeForm({...primeForm, date: e.target.value})} /></div>
            <Button onClick={handleSavePrime}>Enregistrer</Button>
          </div>
          {selectedEmploye && primes[selectedEmploye.id]?.length > 0 && (
            <div className="mt-4 border-t pt-3">
              <Label>Primes existantes</Label>
              <ul className="space-y-1 mt-2">
                {primes[selectedEmploye.id].map(p => (
                  <li key={p.id} className="flex justify-between items-center text-sm border-b pb-1">
                    <span>{p.date} : {p.motif} : {p.montant} €</span>
                    <div>
                      <Button size="sm" variant="ghost" onClick={() => { setEditingPrimeId(p.id); setPrimeForm({ montant: p.montant, motif: p.motif, date: p.date }); setSelectedEmploye(employes.find(e => e.id === p.employeId)); }}><Edit className="h-3 w-3" /></Button>
                      <Button size="sm" variant="ghost" onClick={() => { setPrimeDeleteId(p.id); setOpenPrimeDeleteConfirm(true); }}><Trash2 className="h-3 w-3 text-destructive" /></Button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Modale Déduction */}
      <Dialog open={openDeductionModal} onOpenChange={setOpenDeductionModal}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingDeductionId ? 'Modifier' : 'Ajouter'} une déduction</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Montant (€)</Label><Input type="number" value={deductionForm.montant} onChange={e => setDeductionForm({...deductionForm, montant: e.target.value})} /></div>
            <div><Label>Motif</Label><Input value={deductionForm.motif} onChange={e => setDeductionForm({...deductionForm, motif: e.target.value})} /></div>
            <div><Label>Date</Label><Input type="date" value={deductionForm.date} onChange={e => setDeductionForm({...deductionForm, date: e.target.value})} /></div>
            <Button onClick={handleSaveDeduction}>Enregistrer</Button>
          </div>
          {selectedEmploye && deductions[selectedEmploye.id]?.length > 0 && (
            <div className="mt-4 border-t pt-3">
              <Label>Déductions existantes</Label>
              <ul className="space-y-1 mt-2">
                {deductions[selectedEmploye.id].map(d => (
                  <li key={d.id} className="flex justify-between items-center text-sm border-b pb-1">
                    <span>{d.date} : {d.motif} : {d.montant} €</span>
                    <div>
                      <Button size="sm" variant="ghost" onClick={() => { setEditingDeductionId(d.id); setDeductionForm({ montant: d.montant, motif: d.motif, date: d.date }); setSelectedEmploye(employes.find(e => e.id === d.employeId)); }}><Edit className="h-3 w-3" /></Button>
                      <Button size="sm" variant="ghost" onClick={() => { setDeductionDeleteId(d.id); setOpenDeductionDeleteConfirm(true); }}><Trash2 className="h-3 w-3 text-destructive" /></Button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Modale Paiement multi-mois */}
      <Dialog open={payerModalOpen} onOpenChange={setPayerModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Payer un employé</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Année</Label>
              <Input type="number" value={anneePaiement} onChange={e => setAnneePaiement(parseInt(e.target.value))} />
            </div>
            <div>
              <Label>Mois à payer</Label>
              <div className="grid grid-cols-4 gap-2 mt-2">
                {[1,2,3,4,5,6,7,8,9,10,11,12].map(m => (
                  <label key={m} className="flex items-center gap-1 text-sm">
                    <input
                      type="checkbox"
                      checked={selectedMois.includes(m)}
                      onChange={() => {
                        setSelectedMois(prev => prev.includes(m) ? prev.filter(x => x !== m) : [...prev, m]);
                      }}
                    />
                    <span>{new Date(2000, m-1, 1).toLocaleString('fr', { month: 'long' })}</span>
                  </label>
                ))}
              </div>
            </div>
            <Button onClick={handlePayer} className="w-full">Générer la paie</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modale Historique des paiements */}
      <Dialog open={openHistoriqueModal} onOpenChange={setOpenHistoriqueModal}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Historique des paiements</DialogTitle></DialogHeader>
          {historiqueItems.length === 0 ? (
            <p className="text-center text-muted-foreground">Aucun paiement enregistré.</p>
          ) : (
            <ul className="space-y-2 max-h-96 overflow-y-auto">
              {historiqueItems.map(item => (
                <li key={item.id} className="flex justify-between items-center border-b pb-2">
                  <span>{item.mois}/{item.annee} - {item.netAPayer.toFixed(2)} €</span>
                  <Button size="sm" variant="ghost" onClick={() => downloadDocument(item.contenuPdf, `paie_${item.id}.pdf`)}>
                    <Download className="h-4 w-4 mr-1" /> Télécharger
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </DialogContent>
      </Dialog>

      {/* Confirmation suppression prime */}
      <Dialog open={openPrimeDeleteConfirm} onOpenChange={setOpenPrimeDeleteConfirm}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>Confirmer la suppression</DialogTitle></DialogHeader>
          <p className="text-sm text-gray-600">Supprimer cette prime ? Cette action est irréversible.</p>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" size="sm" onClick={() => setOpenPrimeDeleteConfirm(false)}>Annuler</Button>
            <Button variant="destructive" size="sm" onClick={handleDeletePrime}>Supprimer</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Confirmation suppression déduction */}
      <Dialog open={openDeductionDeleteConfirm} onOpenChange={setOpenDeductionDeleteConfirm}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>Confirmer la suppression</DialogTitle></DialogHeader>
          <p className="text-sm text-gray-600">Supprimer cette déduction ? Cette action est irréversible.</p>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" size="sm" onClick={() => setOpenDeductionDeleteConfirm(false)}>Annuler</Button>
            <Button variant="destructive" size="sm" onClick={handleDeleteDeduction}>Supprimer</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Historique des salaires */}
      <Dialog open={salaryHistoryOpen} onOpenChange={setSalaryHistoryOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Historique des salaires</DialogTitle>
            <p className="text-sm text-muted-foreground">{salaryHistoryEmploye}</p>
          </DialogHeader>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {salaryHistoryData.map((s, index) => (
              <div key={index} className="flex justify-between items-center border-b pb-1 text-sm">
                <span>{s.dateDebut}</span>
                <span className="font-medium">{s.montant.toFixed(2)} €</span>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}