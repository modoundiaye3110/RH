import { useEffect, useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, X, Download, History } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getUsers } from '@/services/userService';
import { getSalaires } from '@/services/salaireService';
import { getPrimes } from '@/services/primeService';
import { getDeductions } from '@/services/deductionService';
import { getHistoriquePaies } from '@/services/paieService';

export default function AdminPaieList() {
  const { toast } = useToast();
  const [employes, setEmployes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterEmploye, setFilterEmploye] = useState('all');

  const [salaires, setSalaires] = useState({});
  const [primes, setPrimes] = useState({});
  const [deductions, setDeductions] = useState({});
  const [historiqueItems, setHistoriqueItems] = useState([]);
  const [openHistoriqueModal, setOpenHistoriqueModal] = useState(false);

  // États pour l'historique des salaires
  const [salaryHistoryOpen, setSalaryHistoryOpen] = useState(false);
  const [salaryHistoryData, setSalaryHistoryData] = useState([]);
  const [salaryHistoryEmploye, setSalaryHistoryEmploye] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const users = await getUsers();
      setEmployes(users);
      const salairesMap = {};
      const primesMap = {};
      const deductionsMap = {};
      for (const emp of users) {
        const [sal, prim, ded] = await Promise.all([
          getSalaires(emp.id),
          getPrimes(emp.id),
          getDeductions(emp.id),
        ]);
        salairesMap[emp.id] = sal;
        primesMap[emp.id] = prim;
        deductionsMap[emp.id] = ded;
      }
      setSalaires(salairesMap);
      setPrimes(primesMap);
      setDeductions(deductionsMap);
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
    return sorted[0].montant;
  };

  const calculateFiche = (empId) => {
    const salaireBase = getSalaireActuel(empId);
    const primesList = primes[empId] || [];
    const deductionsList = deductions[empId] || [];
    const totalPrimes = primesList.reduce((s, p) => s + p.montant, 0);
    const totalDeductions = deductionsList.reduce((s, d) => s + d.montant, 0);
    return { salaireBase, totalPrimes, totalDeductions, net: salaireBase + totalPrimes - totalDeductions };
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

  // ✅ Correction : afficher l'historique des salaires dans une Dialog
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

  const downloadDocument = (contenuPdf, nomFichier) => {
    if (contenuPdf) {
      const link = document.createElement('a');
      link.href = `data:application/pdf;base64,${contenuPdf}`;
      link.download = nomFichier;
      link.click();
    } else {
      toast({ title: 'Erreur', description: 'Le PDF n\'est pas disponible', variant: 'destructive' });
    }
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-2xl font-bold">Gestion des paies (Consultation)</h1>
      </div>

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
                return (
                  <TableRow key={emp.id}>
                    <TableCell className="font-medium">{emp.prenom} {emp.nom}</TableCell>
                    <TableCell>{salaireActuel.toFixed(2)} €</TableCell>
                    <TableCell>{fiche.totalPrimes.toFixed(2)} €</TableCell>
                    <TableCell>{fiche.totalDeductions.toFixed(2)} €</TableCell>
                    <TableCell className="font-bold">{fiche.net.toFixed(2)} €</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        <Button size="sm" variant="ghost" onClick={() => showSalaryHistory(emp.id)} title="Historique des salaires">
                          <History className="h-3 w-3" />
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

      {/* Modal Historique des paiements */}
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

      {/* ✅ Nouvelle Dialog : Historique des salaires */}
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