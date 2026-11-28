import { useEffect, useState, useMemo } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, Users, CalendarDays, Briefcase } from 'lucide-react';
import { getMyTeamFromGroups } from '@/services/equipeService';
import { useToast } from '@/hooks/use-toast';

export default function MonEquipe() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterDepartement, setFilterDepartement] = useState('all');

  const loadTeam = async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const data = await getMyTeamFromGroups();
      setTeam(data);
    } catch (error) {
      toast({
        title: 'Erreur',
        description: 'Impossible de charger votre équipe',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTeam();
  }, [user?.id]);

  const filteredTeam = useMemo(() => {
    let result = team;
    if (search) {
      const term = search.toLowerCase();
      result = result.filter(emp =>
        `${emp.nom} ${emp.prenom}`.toLowerCase().includes(term) ||
        emp.email.toLowerCase().includes(term)
      );
    }
    if (filterDepartement !== 'all') {
      result = result.filter(emp => emp.service === filterDepartement);
    }
    return result;
  }, [team, search, filterDepartement]);

  const departements = [...new Set(team.map(emp => emp.service).filter(Boolean))];
  const totalSolde = team.reduce((acc, emp) => acc + (emp.soldeCongeActuel || 0), 0);
  const nbEmployes = team.length;

  const initials = (nom, prenom) => (nom?.[0] + prenom?.[0]).toUpperCase();

  if (loading) {
    return (
      <div className="flex min-h-[200px] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="page-container space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h1 className="font-heading text-2xl font-bold text-foreground">Mon équipe</h1>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 h-9 w-64"
            />
          </div>
          <select
            value={filterDepartement}
            onChange={(e) => setFilterDepartement(e.target.value)}
            className="border rounded-md px-2 py-1 text-sm h-9"
          >
            <option value="all">Tous départements</option>
            {departements.map(dept => <option key={dept} value={dept}>{dept}</option>)}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Effectif</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              {nbEmployes} employé(s)
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total congés restants</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-primary" />
              {totalSolde} jours
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Départements</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-primary" />
              {departements.length}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employé</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Poste</TableHead>
                  <TableHead>Département</TableHead>
                  <TableHead>Date d'embauche</TableHead>
                  <TableHead>Solde congés</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTeam.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      Aucun membre dans votre équipe.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredTeam.map(emp => {
                    const solde = emp.soldeCongeActuel ?? 0;
                    return (
                      <TableRow key={emp.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Avatar className="h-8 w-8">
                              <AvatarFallback>{initials(emp.nom, emp.prenom)}</AvatarFallback>
                            </Avatar>
                            <span className="font-medium">{emp.nom} {emp.prenom}</span>
                          </div>
                        </TableCell>
                        <TableCell>{emp.email}</TableCell>
                        <TableCell>{emp.poste || '—'}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{emp.service || '—'}</Badge>
                        </TableCell>
                        <TableCell>{emp.dateEmbauche ? new Date(emp.dateEmbauche).toLocaleDateString('fr-FR') : '—'}</TableCell>
                        <TableCell>
                          <Badge variant={solde <= 5 ? "destructive" : "default"}>
                            {solde} j
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
          <div className="text-xs text-muted-foreground text-right py-2 px-4 border-t">
            {filteredTeam.length} / {nbEmployes} employé(s) affiché(s)
          </div>
        </CardContent>
      </Card>
    </div>
  );
}