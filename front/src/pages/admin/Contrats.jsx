import { useEffect, useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Search, X, FileText, Download } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getContrats } from '@/services/contratService';
import { getUsers } from '@/services/userService';

const typeContrats = ['CDI', 'CDD', 'Stage', 'Alternance', 'Freelance'];
const statutColors = {
  ACTIF: 'bg-green-100 text-green-800',
  RENOUVELE: 'bg-blue-100 text-blue-800',
  RESILIE: 'bg-red-100 text-red-800',
  EXPIRE: 'bg-gray-100 text-gray-800',
};

export default function AdminContrats() {
  const { toast } = useToast();
  const [contrats, setContrats] = useState([]);
  const [employes, setEmployes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatut, setFilterStatut] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [filterEmploye, setFilterEmploye] = useState('all');
  const [documentsModalOpen, setDocumentsModalOpen] = useState(false);
  const [currentDocs, setCurrentDocs] = useState([]);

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

  const openDocumentsModal = (contrat) => {
    setCurrentDocs(contrat.documents || []);
    setDocumentsModalOpen(true);
  };

  const downloadDocument = (doc) => {
    if (doc.contenuBase64) {
      const link = document.createElement('a');
      link.href = `data:application/pdf;base64,${doc.contenuBase64}`;
      link.download = doc.nom || 'document.pdf';
      link.click();
    } else {
      toast({ title: 'Document non disponible', variant: 'destructive' });
    }
  };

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
        <h1 className="font-heading text-2xl font-bold">Contrats (Consultation)</h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Actifs</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{totalActifs}</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Expirations ≤30j</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold text-orange-600">{expiringSoon}</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Expirés</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold text-red-600">{totalExpires}</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Résiliés</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold text-gray-600">{totalResilies}</div></CardContent></Card>
      </div>

      <div className="flex flex-wrap gap-2 items-end bg-muted/30 p-4 rounded-lg">
        <div className="flex-1 min-w-[180px]"><Label>Recherche</Label><Input placeholder="Nom employé" value={search} onChange={e => setSearch(e.target.value)} /></div>
        <div className="w-40"><Label>Statut</Label><Select value={filterStatut} onValueChange={setFilterStatut}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Tous</SelectItem><SelectItem value="ACTIF">Actif</SelectItem><SelectItem value="RENOUVELE">Renouvelé</SelectItem><SelectItem value="EXPIRE">Expiré</SelectItem><SelectItem value="RESILIE">Résilié</SelectItem></SelectContent></Select></div>
        <div className="w-40"><Label>Type</Label><Select value={filterType} onValueChange={setFilterType}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Tous</SelectItem>{typeContrats.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent></Select></div>
        <div className="w-48"><Label>Employé</Label><Select value={filterEmploye} onValueChange={setFilterEmploye}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Tous</SelectItem>{employes.map(e => <SelectItem key={e.id} value={String(e.id)}>{e.prenom} {e.nom}</SelectItem>)}</SelectContent></Select></div>
        <Button variant="ghost" onClick={resetFilters}><X className="h-4 w-4" /> Réinitialiser</Button>
      </div>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employé</TableHead><TableHead>Type</TableHead><TableHead>Date début</TableHead><TableHead>Date fin</TableHead><TableHead>Statut</TableHead><TableHead className="text-right">Documents</TableHead>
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
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => openDocumentsModal(c)} title="Documents"><FileText className="h-4 w-4" /></Button>
                  </TableCell>
                </TableRow>
              ))}
              {filteredContrats.length === 0 && <TableRow><TableCell colSpan={6} className="text-center py-8">Aucun contrat</TableCell></TableRow>}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={documentsModalOpen} onOpenChange={setDocumentsModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Documents du contrat</DialogTitle></DialogHeader>
          {currentDocs.length === 0 ? (
            <p className="text-muted-foreground text-center py-6">Aucun document.</p>
          ) : (
            <ul className="space-y-2 max-h-96 overflow-y-auto">
              {currentDocs.map((doc, idx) => (
                <li key={idx} className="flex justify-between items-center border-b pb-2">
                  <span className="text-sm">{doc.nom || 'Document'}</span>
                  <Button variant="ghost" size="sm" onClick={() => downloadDocument(doc)}><Download className="h-4 w-4 mr-1" /> Télécharger</Button>
                </li>
              ))}
            </ul>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}