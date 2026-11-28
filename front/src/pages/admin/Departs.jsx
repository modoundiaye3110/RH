import { useEffect, useState, useMemo } from 'react';
import { useAuth } from '@/context/AuthContext';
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
  Plus, Search, Eye, Trash2, UserMinus, Clock,
  CheckCircle, XCircle, X, ArrowUpDown, ChevronUp, ChevronDown
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getDeparts, createDepart, validerRH, validerAdmin, refuserDepart, deleteDepart } from '@/services/departService';
import { getUsers } from '@/services/userService';

const DEFAULT_TYPES = ['DEMISSION', 'RETRAITE', 'LICENCIEMENT', 'RUPTURE_CONVENTIONNELLE'];

const typeLabel = {
  DEMISSION: 'Démission',
  RETRAITE: 'Retraite',
  LICENCIEMENT: 'Licenciement',
  RUPTURE_CONVENTIONNELLE: 'Rupture conv.',
};

const statutBadge = (s) => {
  if (!s) return 'bg-gray-100 text-gray-800';
  const map = {
    EN_ATTENTE: 'bg-yellow-100 text-yellow-800',
    VALIDE_RH: 'bg-blue-100 text-blue-800',
    VALIDE_ADMIN: 'bg-purple-100 text-purple-800',
    VALIDE: 'bg-green-100 text-green-800',
    REFUSE: 'bg-red-100 text-red-800',
  };
  return map[s] || 'bg-gray-100 text-gray-800';
};

const getUserName = (users, id) => {
  if (!id) return '—';
  const u = users.find(e => e.id === id);
  return u ? `${u.prenom} ${u.nom}` : `#${id}`;
};

export default function Departs() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [departs, setDeparts] = useState([]);
  const [employes, setEmployes] = useState([]);
  const [loading, setLoading] = useState(true);

  const [openForm, setOpenForm] = useState(false);
  const [form, setForm] = useState({
    employeId: '',
    type: 'DEMISSION',
    datePreavis: '',
    dateEffet: '',
    motif: '',
    entretienSortie: '',
  });
  const [formErrors, setFormErrors] = useState({});

  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterStatut, setFilterStatut] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

  const [selectedItem, setSelectedItem] = useState(null);
  const [openDetail, setOpenDetail] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [openDeleteConfirm, setOpenDeleteConfirm] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [departsData, usersData] = await Promise.all([getDeparts(), getUsers()]);
      setDeparts(Array.isArray(departsData) ? departsData : []);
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

  const formatDate = (dateStr) => dateStr ? new Date(dateStr).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

  // Helper pour savoir si le RH a agi
  const rhAAgi = (d) => d.rhValidateurId !== null && d.rhValidateurId !== undefined;
  // Helper pour savoir si l'Admin a agi
  const adminAAgi = (d) => d.adminValidateurId !== null && d.adminValidateurId !== undefined;

  // Afficher l'avis du RH : "Validé par ..." ou "Refusé par ..." ou "En attente"
  const getRHAvis = (d) => {
    if (!rhAAgi(d)) return { label: 'En attente', className: 'text-gray-400' };
    if (d.refuseurId === d.rhValidateurId) {
      return { label: `Refusé par ${getUserName(employes, d.rhValidateurId)}`, className: 'text-red-600' };
    }
    return { label: `Validé par ${getUserName(employes, d.rhValidateurId)}`, className: 'text-green-600' };
  };

  const getAdminAvis = (d) => {
    if (!adminAAgi(d)) return { label: 'En attente', className: 'text-gray-400' };
    if (d.refuseurId === d.adminValidateurId) {
      return { label: `Refusé par ${getUserName(employes, d.adminValidateurId)}`, className: 'text-red-600' };
    }
    return { label: `Validé par ${getUserName(employes, d.adminValidateurId)}`, className: 'text-green-600' };
  };

  const visible = useMemo(() => {
    let result = departs;
    if (search) {
      const lower = search.toLowerCase();
      result = result.filter(d => getUserName(employes, d.employeId).toLowerCase().includes(lower));
    }
    if (filterType) result = result.filter(d => d.type === filterType);
    if (filterStatut) result = result.filter(d => d.statut === filterStatut);
    if (sortConfig.key) {
      result = [...result].sort((a, b) => {
        let aVal = a[sortConfig.key];
        let bVal = b[sortConfig.key];
        if (sortConfig.key === 'employeId') {
          aVal = getUserName(employes, a.employeId);
          bVal = getUserName(employes, b.employeId);
        }
        if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return result;
  }, [departs, search, filterType, filterStatut, sortConfig, employes]);

  const total = departs.length;
  const enAttente = departs.filter(d => d.statut === 'EN_ATTENTE').length;
  const valides = departs.filter(d => d.statut === 'VALIDE').length;
  const refuses = departs.filter(d => d.statut === 'REFUSE').length;

  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') direction = 'desc';
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return <ArrowUpDown className="h-4 w-4 ml-1 text-gray-400" />;
    return sortConfig.direction === 'asc' ? <ChevronUp className="h-4 w-4 ml-1" /> : <ChevronDown className="h-4 w-4 ml-1" />;
  };

  const validateForm = () => {
    const errs = {};
    if (!form.employeId) errs.employeId = 'Champ obligatoire';
    if (!form.dateEffet) errs.dateEffet = 'Champ obligatoire';
    if (!form.motif.trim()) errs.motif = 'Champ obligatoire';
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    try {
      await createDepart({
        employeId: parseInt(form.employeId),
        type: form.type,
        datePreavis: form.datePreavis || null,
        dateEffet: form.dateEffet,
        motif: form.motif,
        entretienSortie: form.entretienSortie || null,
      });
      toast({ title: 'Départ créé' });
      setOpenForm(false);
      setForm({ employeId: '', type: 'DEMISSION', datePreavis: '', dateEffet: '', motif: '', entretienSortie: '' });
      setFormErrors({});
      loadData();
    } catch (error) {
      toast({ title: 'Erreur', description: error.response?.data?.message || 'Création impossible', variant: 'destructive' });
    }
  };

  const handleValiderRH = async (id) => {
    try {
      await validerRH(id);
      toast({ title: 'Avis RH enregistré' });
      loadData();
    } catch (error) {
      toast({ title: 'Erreur', description: error.response?.data?.message || 'Action impossible', variant: 'destructive' });
    }
  };

  const handleValiderAdmin = async (id) => {
    try {
      await validerAdmin(id);
      toast({ title: 'Avis Admin enregistré' });
      loadData();
    } catch (error) {
      toast({ title: 'Erreur', description: error.response?.data?.message || 'Action impossible', variant: 'destructive' });
    }
  };

  const handleRefuser = async (id) => {
    try {
      await refuserDepart(id);
      toast({ title: 'Demande refusée' });
      loadData();
    } catch (error) {
      toast({ title: 'Erreur', description: error.response?.data?.message || 'Impossible de refuser', variant: 'destructive' });
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteDepart(deleteId);
      toast({ title: 'Départ supprimé' });
      loadData();
      setOpenDeleteConfirm(false);
      setDeleteId(null);
    } catch (error) {
      toast({ title: 'Erreur', description: 'Impossible de supprimer', variant: 'destructive' });
    }
  };

  const resetFilters = () => {
    setSearch('');
    setFilterType('');
    setFilterStatut('');
  };

  if (loading) return <div className="p-8 text-center">Chargement...</div>;

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {enAttente >= 3 && (
        <div className="bg-amber-50 border border-amber-200 text-amber-700 px-4 py-3 rounded-lg flex items-center gap-2">
          <Clock className="h-5 w-5" />
          <span><strong>Attention :</strong> {enAttente} départs en attente de validation.</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestion des départs</h1>
          <p className="text-sm text-gray-500 mt-1">Démissions, retraites, licenciements</p>
        </div>
        <Dialog open={openForm} onOpenChange={setOpenForm}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus className="h-4 w-4" /> Initier un départ</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader><DialogTitle>Nouveau départ</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <Label>Employé</Label>
                <select
                  value={form.employeId}
                  onChange={(e) => setForm({ ...form, employeId: e.target.value })}
                  className={`w-full mt-1 border rounded p-2 bg-white ${formErrors.employeId ? 'border-red-500' : ''}`}
                >
                  <option value="">Sélectionner</option>
                  {employes.map(e => <option key={e.id} value={e.id}>{e.prenom} {e.nom}</option>)}
                </select>
                {formErrors.employeId && <p className="text-red-500 text-xs">{formErrors.employeId}</p>}
              </div>
              <div>
                <Label>Type</Label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="w-full mt-1 border rounded p-2 bg-white"
                >
                  {DEFAULT_TYPES.map(t => <option key={t} value={t}>{typeLabel[t]}</option>)}
                </select>
              </div>
              <div>
                <Label>Date de préavis</Label>
                <Input type="date" value={form.datePreavis} onChange={(e) => setForm({ ...form, datePreavis: e.target.value })} />
              </div>
              <div>
                <Label>Date de départ</Label>
                <Input type="date" value={form.dateEffet} onChange={(e) => setForm({ ...form, dateEffet: e.target.value })} className={formErrors.dateEffet ? 'border-red-500' : ''} />
                {formErrors.dateEffet && <p className="text-red-500 text-xs">{formErrors.dateEffet}</p>}
              </div>
              <div>
                <Label>Motif</Label>
                <Input value={form.motif} onChange={(e) => setForm({ ...form, motif: e.target.value })} className={formErrors.motif ? 'border-red-500' : ''} />
                {formErrors.motif && <p className="text-red-500 text-xs">{formErrors.motif}</p>}
              </div>
              <div>
                <Label>Entretien de sortie</Label>
                <Input value={form.entretienSortie} onChange={(e) => setForm({ ...form, entretienSortie: e.target.value })} />
              </div>
              <Button onClick={handleSubmit} className="w-full">Enregistrer</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-gray-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">Total départs</CardTitle>
            <UserMinus className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent><p className="text-2xl font-bold">{total}</p></CardContent>
        </Card>
        <Card className="border-l-4 border-l-yellow-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">En attente</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent><p className="text-2xl font-bold text-yellow-600">{enAttente}</p></CardContent>
        </Card>
        <Card className="border-l-4 border-l-green-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">Validés</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent><p className="text-2xl font-bold text-green-600">{valides}</p></CardContent>
        </Card>
        <Card className="border-l-4 border-l-red-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">Refusés</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent><p className="text-2xl font-bold text-red-600">{refuses}</p></CardContent>
        </Card>
      </div>

      <Card className="shadow-sm">
        <CardHeader><CardTitle className="text-sm">Répartition par type</CardTitle></CardHeader>
        <CardContent>
          {departs.length === 0 ? <p className="text-gray-500 text-sm">Aucune donnée</p> : (
            <div className="space-y-2">
              {DEFAULT_TYPES.map(type => {
                const count = departs.filter(d => d.type === type).length;
                if (count === 0) return null;
                const max = Math.max(...departs.map(d => departs.filter(x => x.type === d.type).length), 1);
                return (
                  <div key={type} className="flex items-center gap-2">
                    <span className="text-xs w-32 truncate">{typeLabel[type]}</span>
                    <div className="flex-1 bg-gray-200 h-4 rounded-full overflow-hidden">
                      <div className="bg-blue-500 h-full rounded-full" style={{ width: `${(count / max) * 100}%` }} />
                    </div>
                    <span className="text-xs font-medium w-6">{count}</span>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Demandes de départ</CardTitle>
          <Button variant="outline" size="sm" onClick={() => setOpenForm(true)}><Plus className="h-4 w-4 mr-1" /> Ajouter</Button>
        </CardHeader>
        <CardContent className="p-0">
          <div className="flex flex-wrap items-center gap-3 p-4 border-b">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
              <Input placeholder="Rechercher..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-8" />
            </div>
            <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="border rounded-md px-3 py-2 text-sm bg-white">
              <option value="">Tous les types</option>
              {DEFAULT_TYPES.map(t => <option key={t} value={t}>{typeLabel[t]}</option>)}
            </select>
            <select value={filterStatut} onChange={(e) => setFilterStatut(e.target.value)} className="border rounded-md px-3 py-2 text-sm bg-white">
              <option value="">Tous les statuts</option>
              <option value="EN_ATTENTE">En attente</option>
              <option value="VALIDE_RH">Validé RH</option>
              <option value="VALIDE_ADMIN">Validé Admin</option>
              <option value="VALIDE">Validé</option>
              <option value="REFUSE">Refusé</option>
            </select>
            <Button variant="ghost" size="sm" onClick={resetFilters}><X className="h-4 w-4 mr-1" /> Effacer</Button>
          </div>
          <div className="max-h-[55vh] overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead onClick={() => requestSort('employeId')} className="cursor-pointer hover:bg-gray-50">
                    Employé {getSortIcon('employeId')}
                  </TableHead>
                  <TableHead onClick={() => requestSort('type')} className="cursor-pointer hover:bg-gray-50">
                    Type {getSortIcon('type')}
                  </TableHead>
                  <TableHead onClick={() => requestSort('dateEffet')} className="cursor-pointer hover:bg-gray-50">
                    Date départ {getSortIcon('dateEffet')}
                  </TableHead>
                  <TableHead>Motif</TableHead>
                  <TableHead onClick={() => requestSort('statut')} className="cursor-pointer hover:bg-gray-50">
                    Statut {getSortIcon('statut')}
                  </TableHead>
                  <TableHead className="min-w-[350px]">Avis des validateurs</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="text-center text-gray-500 py-8">Aucun départ</TableCell></TableRow>
                ) : (
                  visible.map(d => {
                    const rhAvis = getRHAvis(d);
                    const adminAvis = getAdminAvis(d);
                    const showRHButtons = user?.role === 'RH' && !rhAAgi(d);
                    const showAdminButtons = user?.role === 'ADMIN' && !adminAAgi(d);

                    return (
                      <TableRow key={d.id} className="hover:bg-gray-50">
                        <TableCell className="font-medium cursor-pointer" onClick={() => { setSelectedItem(d); setOpenDetail(true); }}>
                          {getUserName(employes, d.employeId)}
                        </TableCell>
                        <TableCell>{typeLabel[d.type] || d.type}</TableCell>
                        <TableCell>{formatDate(d.dateEffet)}</TableCell>
                        <TableCell className="max-w-[200px] truncate">{d.motif}</TableCell>
                        <TableCell>
                          <Badge className={statutBadge(d.statut)}>
                            {d.statut ? d.statut.replace('_', ' ') : 'Inconnu'}
                          </Badge>
                          {d.statut === 'REFUSE' && (
                            <span className="ml-1 text-xs text-red-600">(par {getUserName(employes, d.refuseurId)})</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="space-y-2">
                            {/* Avis RH */}
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-medium text-gray-600">Avis RH :</span>
                              <span className={`text-xs ${rhAvis.className}`}>{rhAvis.label}</span>
                              {showRHButtons && (
                                <>
                                  <Button size="sm" variant="outline" onClick={() => handleValiderRH(d.id)}>
                                    <CheckCircle className="h-3 w-3 mr-1" /> Valider
                                  </Button>
                                  <Button size="sm" variant="destructive" onClick={() => handleRefuser(d.id)}>
                                    <XCircle className="h-3 w-3 mr-1" /> Refuser
                                  </Button>
                                </>
                              )}
                            </div>

                            {/* Avis Admin */}
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-medium text-gray-600">Avis Admin :</span>
                              <span className={`text-xs ${adminAvis.className}`}>{adminAvis.label}</span>
                              {showAdminButtons && (
                                <>
                                  <Button size="sm" variant="outline" onClick={() => handleValiderAdmin(d.id)}>
                                    <CheckCircle className="h-3 w-3 mr-1" /> Valider
                                  </Button>
                                  <Button size="sm" variant="destructive" onClick={() => handleRefuser(d.id)}>
                                    <XCircle className="h-3 w-3 mr-1" /> Refuser
                                  </Button>
                                </>
                              )}
                            </div>

                            {/* Actions complémentaires */}
                            <div className="flex items-center gap-1 mt-1 flex-wrap">
                              <Button variant="ghost" size="icon" onClick={() => { setSelectedItem(d); setOpenDetail(true); }}>
                                <Eye className="h-4 w-4" />
                              </Button>
                              {user?.role === 'ADMIN' && (
                                <Button variant="ghost" size="icon" onClick={() => { setDeleteId(d.id); setOpenDeleteConfirm(true); }}>
                                  <Trash2 className="h-4 w-4 text-red-500" />
                                </Button>
                              )}
                            </div>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={openDetail} onOpenChange={setOpenDetail}>
        <DialogContent>
          <DialogHeader><DialogTitle>Détail du départ</DialogTitle></DialogHeader>
          {selectedItem && (
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><Label>Employé</Label><p>{getUserName(employes, selectedItem.employeId)}</p></div>
              <div><Label>Type</Label><p>{typeLabel[selectedItem.type] || selectedItem.type}</p></div>
              <div><Label>Date préavis</Label><p>{formatDate(selectedItem.datePreavis)}</p></div>
              <div><Label>Date départ</Label><p>{formatDate(selectedItem.dateEffet)}</p></div>
              <div className="col-span-2"><Label>Motif</Label><p>{selectedItem.motif}</p></div>
              <div className="col-span-2"><Label>Entretien sortie</Label><p>{selectedItem.entretienSortie || '—'}</p></div>
              <div><Label>Avis RH</Label>
                {selectedItem.rhValidateurId ? (
                  selectedItem.refuseurId === selectedItem.rhValidateurId ? (
                    <span className="text-red-600">Refusé par {getUserName(employes, selectedItem.rhValidateurId)}</span>
                  ) : (
                    <span className="text-green-600">Validé par {getUserName(employes, selectedItem.rhValidateurId)}</span>
                  )
                ) : 'En attente'}
              </div>
              <div><Label>Avis Admin</Label>
                {selectedItem.adminValidateurId ? (
                  selectedItem.refuseurId === selectedItem.adminValidateurId ? (
                    <span className="text-red-600">Refusé par {getUserName(employes, selectedItem.adminValidateurId)}</span>
                  ) : (
                    <span className="text-green-600">Validé par {getUserName(employes, selectedItem.adminValidateurId)}</span>
                  )
                ) : 'En attente'}
              </div>
              <div><Label>Statut final</Label><Badge className={statutBadge(selectedItem.statut)}>{selectedItem.statut ? selectedItem.statut.replace('_', ' ') : 'Inconnu'}</Badge></div>
            </div>
          )}
        </DialogContent>
      </Dialog>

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
}