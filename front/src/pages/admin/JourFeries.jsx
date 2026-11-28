import { useEffect, useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Trash2, Upload, Download, ChevronLeft, ChevronRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getJoursFeries, ajouterJourFerie, supprimerJourFerie } from '@/services/joursFeriesService';
import { useAuth } from '@/context/AuthContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

const ITEMS_PER_PAGE = 10;

export default function JoursFeries() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [feries, setFeries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newDate, setNewDate] = useState('');
  const [newLibelle, setNewLibelle] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const csvInputRef = useRef(null);
  const [deleteId, setDeleteId] = useState(null);
  const [openDeleteConfirm, setOpenDeleteConfirm] = useState(false);

  const canEdit = user?.role === 'ADMIN';

  const loadFeries = async () => {
    setLoading(true);
    try {
      const data = await getJoursFeries(currentYear);
      setFeries(data);
    } catch (error) {
      toast({ title: 'Erreur', description: 'Impossible de charger les jours fériés', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFeries();
  }, [currentYear]);

  const addFerie = async () => {
    if (!newDate || !newLibelle) {
      toast({ title: 'Champs requis', description: 'Date et libellé obligatoires.', variant: 'destructive' });
      return;
    }
    if (feries.some(f => f.date === newDate)) {
      toast({ title: 'Date déjà existante', variant: 'destructive' });
      return;
    }
    try {
      const newFerie = await ajouterJourFerie(newDate, newLibelle);
      setFeries([...feries, newFerie]);
      setNewDate('');
      setNewLibelle('');
      toast({ title: 'Ajouté', description: `${newLibelle} (${newDate}) a été ajouté.` });
      const newTotalPages = Math.ceil((feries.length + 1) / ITEMS_PER_PAGE);
      setCurrentPage(newTotalPages);
    } catch (error) {
      toast({ title: 'Erreur', description: 'Échec de l\'ajout', variant: 'destructive' });
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const ferie = feries.find(f => f.id === deleteId);
    try {
      await supprimerJourFerie(deleteId);
      setFeries(feries.filter(f => f.id !== deleteId));
      toast({ title: 'Supprimé', description: `${ferie?.libelle} a été supprimé.` });
      setOpenDeleteConfirm(false);
      setDeleteId(null);
    } catch (error) {
      toast({ title: 'Erreur', description: 'Échec de la suppression', variant: 'destructive' });
    }
  };

  const handleCsvImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const lines = ev.target.result.split('\n').filter(Boolean);
      const newFeries = [];
      for (let i = 1; i < lines.length; i++) {
        const [date, libelle] = lines[i].split(',').map(s => s.trim().replace(/"/g, ''));
        if (date && libelle && !feries.some(f => f.date === date)) {
          newFeries.push({ date, libelle });
        }
      }
      if (newFeries.length === 0) {
        toast({ title: 'Aucune nouvelle ligne', variant: 'destructive' });
        return;
      }
      try {
        const results = await Promise.all(newFeries.map(f => ajouterJourFerie(f.date, f.libelle)));
        setFeries([...feries, ...results]);
        toast({ title: 'Import CSV', description: `${results.length} jours ajoutés.` });
      } catch (error) {
        toast({ title: 'Erreur', description: 'Échec de l\'import', variant: 'destructive' });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const exportCSV = () => {
    const headers = ['date', 'libelle'];
    const rows = feries.map(f => [f.date, f.libelle]);
    const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute('download', 'jours_feries.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast({ title: 'Export CSV', description: 'Fichier téléchargé.' });
  };

  // Pagination
  const sortedFeries = [...feries].sort((a, b) => a.date.localeCompare(b.date));
  const totalPages = Math.ceil(sortedFeries.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedFeries = sortedFeries.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page);
  };

  if (loading) {
    return (
      <div className="flex min-h-[200px] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="container max-w-4xl mx-auto py-8 space-y-6">
      <div className="flex justify-between items-center flex-wrap gap-3">
        <h1 className="text-2xl font-bold">📅 Jours fériés</h1>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={exportCSV}>
            <Download className="h-4 w-4 mr-1" /> CSV
          </Button>
          <input type="file" accept=".csv" ref={csvInputRef} className="hidden" onChange={handleCsvImport} />
          <Button variant="outline" size="sm" onClick={() => csvInputRef.current?.click()}>
            <Upload className="h-4 w-4 mr-1" /> Importer CSV
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Liste des jours fériés ({currentYear})</CardTitle>
          <div className="flex items-center gap-2 mt-2">
            <Button variant="outline" size="sm" onClick={() => setCurrentYear(currentYear - 1)}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="font-medium">{currentYear}</span>
            <Button variant="outline" size="sm" onClick={() => setCurrentYear(currentYear + 1)}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {canEdit && (
            <div className="flex flex-wrap items-end gap-3 p-3 bg-muted/30 rounded-lg">
              <div className="flex-1 min-w-[140px]">
                <Label>Date</Label>
                <Input type="date" value={newDate} onChange={e => setNewDate(e.target.value)} />
              </div>
              <div className="flex-1 min-w-[160px]">
                <Label>Libellé</Label>
                <Input value={newLibelle} onChange={e => setNewLibelle(e.target.value)} placeholder="Ex: Lundi de Pâques" />
              </div>
              <Button size="sm" onClick={addFerie}><Plus className="h-4 w-4 mr-1" /> Ajouter</Button>
            </div>
          )}

          <div className="border rounded-md overflow-hidden">
            <div className="max-h-[400px] overflow-y-auto">
              <Table>
                <TableHeader className="sticky top-0 bg-muted/50">
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Libellé</TableHead>
                    {canEdit && <TableHead className="w-16">Action</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedFeries.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={canEdit ? 3 : 2} className="text-center py-8 text-muted-foreground">
                        Aucun jour férié.
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedFeries.map(ferie => (
                      <TableRow key={ferie.id}>
                        <TableCell className="font-mono text-sm">{ferie.date}</TableCell>
                        <TableCell>{ferie.libelle}</TableCell>
                        {canEdit && (
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive"
                              onClick={() => {
                                setDeleteId(ferie.id);
                                setOpenDeleteConfirm(true);
                              }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        )}
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>

          <div className="flex justify-between items-center text-sm text-muted-foreground">
            <div>{sortedFeries.length} jour(s) férié(s) au total</div>
            {totalPages > 1 && (
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 1}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span>Page {currentPage} / {totalPages}</span>
                <Button variant="outline" size="sm" onClick={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Dialog de confirmation de suppression */}
      <Dialog open={openDeleteConfirm} onOpenChange={setOpenDeleteConfirm}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>Confirmer la suppression</DialogTitle></DialogHeader>
          <p className="text-sm text-gray-600">
            Êtes-vous sûr de vouloir supprimer ce jour férié ? Cette action est irréversible.
          </p>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" size="sm" onClick={() => setOpenDeleteConfirm(false)}>Annuler</Button>
            <Button variant="destructive" size="sm" onClick={handleDelete}>Supprimer</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}