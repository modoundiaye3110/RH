import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import {
  getAccidents,
  createAccident,
  updateAccident,
  deleteAccident,
  getMaladies,
  createMaladie,
  updateMaladie,
  deleteMaladie,
  getVisites,
  createVisite,
  updateVisite,
  deleteVisite,
} from '@/services/santeSecuriteService';
import { getUsers } from '@/services/userService';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import {
  Plus, Search, Eye, Trash2, AlertTriangle, Stethoscope,
  CalendarCheck, X, ChevronUp, ChevronDown, ArrowUpDown, Pencil,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// Mapping gravité (backend → affichage)
const GRAVITE_MAP = {
  MINEUR: 'Mineur',
  GRAVE: 'Grave',
  CRITIQUE: 'Critique',
};

const GRAVITE_COLORS = {
  Mineur: '#eab308',
  Grave: '#ef4444',
  Critique: '#be123c',
};

const DEFAULT_TYPES = ['Chute', 'Brûlure', 'Accident de trajet', 'Électrique', 'Chimique', 'Autre'];

const SanteSecurite = () => {
  const { user } = useAuth();
  const { toast } = useToast();

  // États des données
  const [accidents, setAccidents] = useState([]);
  const [maladies, setMaladies] = useState([]);
  const [visites, setVisites] = useState([]);
  const [employes, setEmployes] = useState([]);
  const [loading, setLoading] = useState(true);

  // Formulaire
  const [openForm, setOpenForm] = useState(false);
  const [formType, setFormType] = useState('accident');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    employeId: '',
    date: '',
    description: '',
    gravite: 'MINEUR',
    lieu: '',
    dateDebut: '',
    dateFin: '',
    motif: '',
    commentaire: '',
    dateVisite: '',
    type: '',
    fichierUrl: '',
  });
  const [formErrors, setFormErrors] = useState({});

  // Configuration (conservée pour les graphiques)
  const [typesAccident, setTypesAccident] = useState(DEFAULT_TYPES);
  const [seuilAccidentsGraves, setSeuilAccidentsGraves] = useState(3);

  // Filtres & tri
  const [search, setSearch] = useState('');
  const [dateDebut, setDateDebut] = useState('');
  const [dateFin, setDateFin] = useState('');
  const [filterGravite, setFilterGravite] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

  // Détail & suppression
  const [selectedItem, setSelectedItem] = useState(null);
  const [openDetail, setOpenDetail] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [openDeleteConfirm, setOpenDeleteConfirm] = useState(false);

  // Chargement des données
  const loadData = async () => {
    setLoading(true);
    try {
      const [accidentsData, maladiesData, visitesData, usersData] = await Promise.all([
        getAccidents(),
        getMaladies(),
        getVisites(),
        getUsers(),
      ]);
      setAccidents(accidentsData);
      setMaladies(maladiesData);
      setVisites(visitesData);
      setEmployes(usersData);
    } catch (error) {
      toast({ title: 'Erreur', description: 'Impossible de charger les données', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const storedTypes = localStorage.getItem('admin_types_accident');
    if (storedTypes) setTypesAccident(JSON.parse(storedTypes));
    const storedSeuil = localStorage.getItem('admin_seuil');
    if (storedSeuil) setSeuilAccidentsGraves(parseInt(storedSeuil));
  }, []);

  // Helpers
  const getEmployeName = (id) => {
    const emp = employes.find(e => e.id === id);
    return emp ? `${emp.prenom} ${emp.nom}` : `Employé #${id}`;
  };

  const formatDate = (dateStr) => new Date(dateStr).toLocaleDateString('fr-FR', {
    day: '2-digit', month: 'short', year: 'numeric',
  });

  const getGraviteDisplay = (gravite) => GRAVITE_MAP[gravite] || 'Mineur';
  const getGraviteColor = (gravite) => GRAVITE_COLORS[getGraviteDisplay(gravite)] || '#6b7280';

  // Statistiques
  const totalAccidents = accidents.length;
  const accidentsGraves = accidents.filter(a => a.gravite === 'GRAVE' || a.gravite === 'CRITIQUE').length;
  const totalMaladies = maladies.length;
  const totalVisites = visites.length;

  const effectif = employes.length || 1;
  const accidentsAvecArret = accidents.filter(a => a.gravite !== 'MINEUR').length;
  const tauxFrequence = ((accidentsAvecArret / effectif) * 1000).toFixed(1);

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const accidentsMois = accidents.filter(a => {
    const d = new Date(a.date);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  });
  const accidentsGravesMois = accidentsMois.filter(a => a.gravite === 'GRAVE' || a.gravite === 'CRITIQUE').length;
  const alerteActive = accidentsGravesMois > seuilAccidentsGraves;

  // Répartition par gravité
  const repartitionGravites = ['MINEUR', 'GRAVE', 'CRITIQUE'].map(g => ({
    nom: getGraviteDisplay(g),
    couleur: getGraviteColor(g),
    count: accidents.filter(a => a.gravite === g).length,
  })).filter(r => r.count > 0);
  const maxGrav = Math.max(...repartitionGravites.map(r => r.count), 1);

  // Filtrage & tri
  const applyFilters = (list) => {
    return list.filter(item => {
      const name = getEmployeName(item.employeId).toLowerCase();
      if (search && !name.includes(search.toLowerCase())) return false;
      if (dateDebut && item.date && item.date < dateDebut) return false;
      if (dateFin && item.date && item.date > dateFin) return false;
      if (filterGravite && item.gravite !== filterGravite) return false;
      return true;
    });
  };

  const sortData = (data) => {
    if (!sortConfig.key) return data;
    return [...data].sort((a, b) => {
      let aVal = a[sortConfig.key];
      let bVal = b[sortConfig.key];
      if (sortConfig.key === 'employeId') {
        aVal = getEmployeName(a.employeId);
        bVal = getEmployeName(b.employeId);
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
    if (sortConfig.key !== key) return <ArrowUpDown className="h-4 w-4 ml-1 text-gray-400" />;
    return sortConfig.direction === 'asc'
      ? <ChevronUp className="h-4 w-4 ml-1" />
      : <ChevronDown className="h-4 w-4 ml-1" />;
  };

  const filteredAccidents = sortData(applyFilters(accidents));
  const filteredMaladies = sortData(applyFilters(maladies));
  const filteredVisites = sortData(applyFilters(visites));

  // Gestion du formulaire
  const validateForm = () => {
    const errs = {};
    if (!form.employeId) errs.employeId = 'Champ obligatoire';
    if (formType === 'accident') {
      if (!form.date) errs.date = 'Champ obligatoire';
      if (!form.description?.trim()) errs.description = 'Champ obligatoire';
      if (!form.gravite) errs.gravite = 'Champ obligatoire';
      if (!form.lieu) errs.lieu = 'Champ obligatoire';
    } else if (formType === 'maladie') {
      if (!form.dateDebut) errs.dateDebut = 'Champ obligatoire';
      if (!form.motif?.trim()) errs.motif = 'Champ obligatoire';
    } else {
      if (!form.dateVisite) errs.dateVisite = 'Champ obligatoire';
      if (!form.type?.trim()) errs.type = 'Champ obligatoire';
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const resetForm = () => {
    setForm({
      employeId: '',
      date: '',
      description: '',
      gravite: 'MINEUR',
      lieu: '',
      dateDebut: '',
      dateFin: '',
      motif: '',
      commentaire: '',
      dateVisite: '',
      type: '',
      fichierUrl: '',
    });
    setEditingId(null);
    setFormErrors({});
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    try {
      if (formType === 'accident') {
        const data = {
          employeId: parseInt(form.employeId),
          date: form.date,
          description: form.description,
          lieu: form.lieu,
          gravite: form.gravite,
        };
        if (editingId) {
          const updated = await updateAccident(editingId, data);
          setAccidents(prev => prev.map(a => a.id === editingId ? updated : a));
          toast({ title: 'Accident mis à jour' });
        } else {
          const created = await createAccident(data);
          setAccidents(prev => [...prev, created]);
          toast({ title: 'Accident enregistré' });
        }
      } else if (formType === 'maladie') {
        const data = {
          employeId: parseInt(form.employeId),
          dateDebut: form.dateDebut,
          dateFin: form.dateFin || null,
          motif: form.motif,
          commentaire: form.commentaire || '',
        };
        if (editingId) {
          const updated = await updateMaladie(editingId, data);
          setMaladies(prev => prev.map(m => m.id === editingId ? updated : m));
          toast({ title: 'Arrêt maladie mis à jour' });
        } else {
          const created = await createMaladie(data);
          setMaladies(prev => [...prev, created]);
          toast({ title: 'Arrêt maladie enregistré' });
        }
      } else {
        const data = {
          employeId: parseInt(form.employeId),
          dateVisite: form.dateVisite,
          type: form.type,
          commentaire: form.commentaire || '',
          fichierUrl: form.fichierUrl || '',
        };
        if (editingId) {
          const updated = await updateVisite(editingId, data);
          setVisites(prev => prev.map(v => v.id === editingId ? updated : v));
          toast({ title: 'Visite médicale mise à jour' });
        } else {
          const created = await createVisite(data);
          setVisites(prev => [...prev, created]);
          toast({ title: 'Visite médicale enregistrée' });
        }
      }
      setOpenForm(false);
      resetForm();
    } catch (error) {
      toast({ title: 'Erreur', description: error.message || 'Échec de l\'enregistrement', variant: 'destructive' });
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      if (accidents.some(a => a.id === deleteId)) {
        await deleteAccident(deleteId);
        setAccidents(prev => prev.filter(a => a.id !== deleteId));
        toast({ title: 'Accident supprimé' });
      } else if (maladies.some(m => m.id === deleteId)) {
        await deleteMaladie(deleteId);
        setMaladies(prev => prev.filter(m => m.id !== deleteId));
        toast({ title: 'Arrêt maladie supprimé' });
      } else {
        await deleteVisite(deleteId);
        setVisites(prev => prev.filter(v => v.id !== deleteId));
        toast({ title: 'Visite médicale supprimée' });
      }
    } catch (error) {
      toast({ title: 'Erreur', description: 'Échec de la suppression', variant: 'destructive' });
    }
    setOpenDeleteConfirm(false);
    setDeleteId(null);
  };

  // Ouvrir le formulaire pour modification
  const openEditAccident = (item) => {
    setFormType('accident');
    setEditingId(item.id);
    setForm({
      employeId: String(item.employeId),
      date: item.date,
      description: item.description,
      gravite: item.gravite,
      lieu: item.lieu,
      dateDebut: '',
      dateFin: '',
      motif: '',
      commentaire: '',
      dateVisite: '',
      type: '',
      fichierUrl: '',
    });
    setOpenForm(true);
  };

  const openEditMaladie = (item) => {
    setFormType('maladie');
    setEditingId(item.id);
    setForm({
      employeId: String(item.employeId),
      date: '',
      description: '',
      gravite: 'MINEUR',
      lieu: '',
      dateDebut: item.dateDebut,
      dateFin: item.dateFin || '',
      motif: item.motif,
      commentaire: item.commentaire || '',
      dateVisite: '',
      type: '',
      fichierUrl: '',
    });
    setOpenForm(true);
  };

  const openEditVisite = (item) => {
    setFormType('visite');
    setEditingId(item.id);
    setForm({
      employeId: String(item.employeId),
      date: '',
      description: '',
      gravite: 'MINEUR',
      lieu: '',
      dateDebut: '',
      dateFin: '',
      motif: '',
      commentaire: '',
      dateVisite: item.dateVisite,
      type: item.type,
      fichierUrl: item.fichierUrl || '',
    });
    setOpenForm(true);
  };

  if (loading) {
    return (
      <div className="flex min-h-[200px] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Alerte */}
      {alerteActive && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2">
          <AlertTriangle className="h-5 w-5" />
          <span>
            <strong>Alerte :</strong> {accidentsGravesMois} accidents graves ce mois (seuil : {seuilAccidentsGraves}).
          </span>
        </div>
      )}

      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Santé & Sécurité</h1>
          <p className="text-sm text-gray-500 mt-1">Supervision des incidents, arrêts et visites médicales</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button
            className="gap-2"
            onClick={() => {
              resetForm();
              setOpenForm(true);
            }}
          >
            <Plus className="h-4 w-4" /> Nouvel enregistrement
          </Button>
        </div>
      </div>

      {/* Dialogue formulaire */}
      <Dialog open={openForm} onOpenChange={(v) => { if (!v) { setOpenForm(false); resetForm(); } }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Modifier' : 'Nouvel enregistrement'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>Type</Label>
              <select
                value={formType}
                onChange={(e) => { setFormType(e.target.value); resetForm(); }}
                className="w-full mt-1 border rounded p-2 bg-white"
              >
                <option value="accident">Accident de travail</option>
                <option value="maladie">Arrêt maladie</option>
                <option value="visite">Visite médicale</option>
              </select>
            </div>
            <div>
              <Label>Employé</Label>
              <select
                value={form.employeId}
                onChange={(e) => setForm({ ...form, employeId: e.target.value })}
                className={`w-full mt-1 border rounded p-2 bg-white ${formErrors.employeId ? 'border-red-500' : ''}`}
              >
                <option value="">Sélectionner</option>
                {employes.map(emp => (
                  <option key={emp.id} value={String(emp.id)}>
                    {emp.prenom} {emp.nom} ({emp.role})
                  </option>
                ))}
              </select>
              {formErrors.employeId && <p className="text-red-500 text-xs">{formErrors.employeId}</p>}
            </div>

            {formType === 'accident' && (
              <>
                <div>
                  <Label>Date</Label>
                  <Input
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className={formErrors.date ? 'border-red-500' : ''}
                  />
                  {formErrors.date && <p className="text-red-500 text-xs">{formErrors.date}</p>}
                </div>
                <div>
                  <Label>Description</Label>
                  <Input
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Décrire l'accident..."
                    className={formErrors.description ? 'border-red-500' : ''}
                  />
                  {formErrors.description && <p className="text-red-500 text-xs">{formErrors.description}</p>}
                </div>
                <div>
                  <Label>Lieu</Label>
                  <Input
                    value={form.lieu}
                    onChange={(e) => setForm({ ...form, lieu: e.target.value })}
                    placeholder="Lieu de l'accident"
                    className={formErrors.lieu ? 'border-red-500' : ''}
                  />
                  {formErrors.lieu && <p className="text-red-500 text-xs">{formErrors.lieu}</p>}
                </div>
                <div>
                  <Label>Gravité</Label>
                  <select
                    value={form.gravite}
                    onChange={(e) => setForm({ ...form, gravite: e.target.value })}
                    className={`w-full mt-1 border rounded p-2 bg-white ${formErrors.gravite ? 'border-red-500' : ''}`}
                  >
                    <option value="MINEUR">Mineur</option>
                    <option value="GRAVE">Grave</option>
                    <option value="CRITIQUE">Critique</option>
                  </select>
                  {formErrors.gravite && <p className="text-red-500 text-xs">{formErrors.gravite}</p>}
                </div>
              </>
            )}

            {formType === 'maladie' && (
              <>
                <div>
                  <Label>Date début</Label>
                  <Input
                    type="date"
                    value={form.dateDebut}
                    onChange={(e) => setForm({ ...form, dateDebut: e.target.value })}
                    className={formErrors.dateDebut ? 'border-red-500' : ''}
                  />
                  {formErrors.dateDebut && <p className="text-red-500 text-xs">{formErrors.dateDebut}</p>}
                </div>
                <div>
                  <Label>Date fin</Label>
                  <Input
                    type="date"
                    value={form.dateFin}
                    onChange={(e) => setForm({ ...form, dateFin: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Motif</Label>
                  <Input
                    value={form.motif}
                    onChange={(e) => setForm({ ...form, motif: e.target.value })}
                    placeholder="Motif de l'arrêt"
                    className={formErrors.motif ? 'border-red-500' : ''}
                  />
                  {formErrors.motif && <p className="text-red-500 text-xs">{formErrors.motif}</p>}
                </div>
                <div>
                  <Label>Commentaire</Label>
                  <Input
                    value={form.commentaire}
                    onChange={(e) => setForm({ ...form, commentaire: e.target.value })}
                    placeholder="Commentaire"
                  />
                </div>
              </>
            )}

            {formType === 'visite' && (
              <>
                <div>
                  <Label>Date visite</Label>
                  <Input
                    type="date"
                    value={form.dateVisite}
                    onChange={(e) => setForm({ ...form, dateVisite: e.target.value })}
                    className={formErrors.dateVisite ? 'border-red-500' : ''}
                  />
                  {formErrors.dateVisite && <p className="text-red-500 text-xs">{formErrors.dateVisite}</p>}
                </div>
                <div>
                  <Label>Type</Label>
                  <Input
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    placeholder="Type de visite"
                    className={formErrors.type ? 'border-red-500' : ''}
                  />
                  {formErrors.type && <p className="text-red-500 text-xs">{formErrors.type}</p>}
                </div>
                <div>
                  <Label>Commentaire</Label>
                  <Input
                    value={form.commentaire}
                    onChange={(e) => setForm({ ...form, commentaire: e.target.value })}
                    placeholder="Commentaire"
                  />
                </div>
                <div>
                  <Label>Fichier (URL)</Label>
                  <Input
                    value={form.fichierUrl}
                    onChange={(e) => setForm({ ...form, fichierUrl: e.target.value })}
                    placeholder="URL du fichier"
                  />
                </div>
              </>
            )}

            <Button onClick={handleSubmit} className="w-full">
              {editingId ? 'Mettre à jour' : 'Enregistrer'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Cartes statistiques */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-blue-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">Total accidents</CardTitle>
            <AlertTriangle className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{totalAccidents}</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-red-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">Graves/Critiques</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-red-600">{accidentsGraves}</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-yellow-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">Arrêts maladie</CardTitle>
            <Stethoscope className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{totalMaladies}</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-green-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">Visites médicales</CardTitle>
            <CalendarCheck className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{totalVisites}</p>
          </CardContent>
        </Card>
      </div>

      {/* Indicateurs */}
      <div className="grid grid-cols-1 gap-4">
        <Card className="shadow-sm">
          <CardHeader className="pb-2"><CardTitle className="text-sm">Taux de fréquence (TF)</CardTitle></CardHeader>
          <CardContent>
            <span className="text-xl font-bold">{tauxFrequence}</span>
            <p className="text-xs text-gray-400">Nb accidents / effectif × 1000</p>
          </CardContent>
        </Card>
      </div>

      {/* Graphiques */}
      <div className="grid grid-cols-1 gap-4">
        <Card className="shadow-sm">
          <CardHeader><CardTitle className="text-sm">Répartition par gravité</CardTitle></CardHeader>
          <CardContent>
            {repartitionGravites.length === 0 ? (
              <p className="text-gray-500 text-sm">Aucune donnée</p>
            ) : (
              <div className="space-y-2">
                {repartitionGravites.map(r => (
                  <div key={r.nom} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: r.couleur }} />
                    <span className="text-xs w-16 truncate">{r.nom}</span>
                    <div className="flex-1 bg-gray-200 h-4 rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${(r.count / maxGrav) * 100}%`, backgroundColor: r.couleur }} />
                    </div>
                    <span className="text-xs font-medium w-6">{r.count}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Tableau accidents */}
      <Card className="shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Accidents du travail</CardTitle>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => { resetForm(); setFormType('accident'); setOpenForm(true); }}>
              <Plus className="h-4 w-4 mr-1" /> Ajouter
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="flex flex-wrap items-center gap-3 p-4 border-b">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
              <Input placeholder="Rechercher..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-8" />
            </div>
            <Input type="date" value={dateDebut} onChange={(e) => setDateDebut(e.target.value)} className="w-36" />
            <Input type="date" value={dateFin} onChange={(e) => setDateFin(e.target.value)} className="w-36" />
            <select
              value={filterGravite}
              onChange={(e) => setFilterGravite(e.target.value)}
              className="border rounded-md px-3 py-2 text-sm bg-white"
            >
              <option value="">Toutes gravités</option>
              <option value="MINEUR">Mineur</option>
              <option value="GRAVE">Grave</option>
              <option value="CRITIQUE">Critique</option>
            </select>
            <Button variant="ghost" size="sm" onClick={() => { setSearch(''); setDateDebut(''); setDateFin(''); setFilterGravite(''); }}>
              <X className="h-4 w-4 mr-1" /> Effacer
            </Button>
          </div>
          <div className="max-h-[55vh] overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead onClick={() => requestSort('employeId')} className="cursor-pointer hover:bg-gray-50">
                    Employé {getSortIcon('employeId')}
                  </TableHead>
                  <TableHead onClick={() => requestSort('date')} className="cursor-pointer hover:bg-gray-50">
                    Date {getSortIcon('date')}
                  </TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Lieu</TableHead>
                  <TableHead onClick={() => requestSort('gravite')} className="cursor-pointer hover:bg-gray-50">
                    Gravité {getSortIcon('gravite')}
                  </TableHead>
                  <TableHead className="w-20">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAccidents.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-gray-500 py-8">Aucun accident trouvé</TableCell>
                  </TableRow>
                ) : (
                  filteredAccidents.map(acc => (
                    <TableRow key={acc.id} className="hover:bg-gray-50">
                      <TableCell className="font-medium">{getEmployeName(acc.employeId)}</TableCell>
                      <TableCell>{formatDate(acc.date)}</TableCell>
                      <TableCell className="max-w-[200px] truncate">{acc.description}</TableCell>
                      <TableCell>{acc.lieu}</TableCell>
                      <TableCell>
                        <Badge
                          style={{
                            backgroundColor: getGraviteColor(acc.gravite) + '20',
                            color: getGraviteColor(acc.gravite),
                            borderColor: getGraviteColor(acc.gravite) + '40',
                          }}
                          className="text-xs border"
                        >
                          {getGraviteDisplay(acc.gravite)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" onClick={() => { setSelectedItem(acc); setOpenDetail(true); }}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => openEditAccident(acc)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => { setDeleteId(acc.id); setOpenDeleteConfirm(true); }}>
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Maladies et Visites */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Arrêts maladie</CardTitle>
            <Button variant="outline" size="sm" onClick={() => { resetForm(); setFormType('maladie'); setOpenForm(true); }}>
              <Plus className="h-4 w-4 mr-1" /> Ajouter
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="max-h-[300px] overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employé</TableHead>
                    <TableHead>Début</TableHead>
                    <TableHead>Fin</TableHead>
                    <TableHead>Motif</TableHead>
                    <TableHead className="w-16"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMaladies.length === 0 ? (
                    <TableRow><TableCell colSpan={5} className="text-center text-gray-500 py-4">Aucun arrêt</TableCell></TableRow>
                  ) : (
                    filteredMaladies.map(m => (
                      <TableRow key={m.id}>
                        <TableCell>{getEmployeName(m.employeId)}</TableCell>
                        <TableCell>{formatDate(m.dateDebut)}</TableCell>
                        <TableCell>{m.dateFin ? formatDate(m.dateFin) : '—'}</TableCell>
                        <TableCell className="truncate max-w-[100px]">{m.motif}</TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button variant="ghost" size="icon" onClick={() => { setSelectedItem(m); setOpenDetail(true); }}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => openEditMaladie(m)}>
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => { setDeleteId(m.id); setOpenDeleteConfirm(true); }}>
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Visites médicales</CardTitle>
            <Button variant="outline" size="sm" onClick={() => { resetForm(); setFormType('visite'); setOpenForm(true); }}>
              <Plus className="h-4 w-4 mr-1" /> Ajouter
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="max-h-[300px] overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employé</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="w-16"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredVisites.length === 0 ? (
                    <TableRow><TableCell colSpan={4} className="text-center text-gray-500 py-4">Aucune visite</TableCell></TableRow>
                  ) : (
                    filteredVisites.map(v => (
                      <TableRow key={v.id}>
                        <TableCell>{getEmployeName(v.employeId)}</TableCell>
                        <TableCell>{formatDate(v.dateVisite)}</TableCell>
                        <TableCell className="truncate max-w-[100px]">{v.type}</TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button variant="ghost" size="icon" onClick={() => { setSelectedItem(v); setOpenDetail(true); }}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => openEditVisite(v)}>
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => { setDeleteId(v.id); setOpenDeleteConfirm(true); }}>
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Dialogue de détail */}
      <Dialog open={openDetail} onOpenChange={setOpenDetail}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Détail</DialogTitle>
          </DialogHeader>
          {selectedItem && (
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><Label>Employé</Label><p>{getEmployeName(selectedItem.employeId)}</p></div>
              {selectedItem.date && <div><Label>Date</Label><p>{formatDate(selectedItem.date)}</p></div>}
              {selectedItem.dateDebut && <div><Label>Date début</Label><p>{formatDate(selectedItem.dateDebut)}</p></div>}
              {selectedItem.dateFin && <div><Label>Date fin</Label><p>{formatDate(selectedItem.dateFin)}</p></div>}
              {selectedItem.dateVisite && <div><Label>Date visite</Label><p>{formatDate(selectedItem.dateVisite)}</p></div>}
              {selectedItem.description && <div className="col-span-2"><Label>Description</Label><p>{selectedItem.description}</p></div>}
              {selectedItem.lieu && <div><Label>Lieu</Label><p>{selectedItem.lieu}</p></div>}
              {selectedItem.gravite && <div><Label>Gravité</Label><Badge style={{ backgroundColor: getGraviteColor(selectedItem.gravite) + '20', color: getGraviteColor(selectedItem.gravite) }}>{getGraviteDisplay(selectedItem.gravite)}</Badge></div>}
              {selectedItem.motif && <div className="col-span-2"><Label>Motif</Label><p>{selectedItem.motif}</p></div>}
              {selectedItem.type && <div><Label>Type</Label><p>{selectedItem.type}</p></div>}
              {selectedItem.commentaire && <div className="col-span-2"><Label>Commentaire</Label><p>{selectedItem.commentaire}</p></div>}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Confirmation suppression */}
      <Dialog open={openDeleteConfirm} onOpenChange={setOpenDeleteConfirm}>
        <DialogContent>
          <DialogHeader><DialogTitle>Confirmer la suppression</DialogTitle></DialogHeader>
          <p>Cette action est irréversible.</p>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setOpenDeleteConfirm(false)}>Annuler</Button>
            <Button variant="destructive" onClick={handleDelete}>Supprimer</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SanteSecurite;