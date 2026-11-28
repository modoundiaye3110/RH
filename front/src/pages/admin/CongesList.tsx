import { useEffect, useState, useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import { getAllConges, DemandeConge } from "@/services/congeService";
import { getTypesConge, TypeConge } from "@/services/typeCongeService";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Eye, Search, XCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const statusVariant = (s: string) => {
  if (s === "VALIDE" || s === "VALIDÉ") return "default";
  if (s === "REFUSE" || s === "REFUSÉ") return "destructive";
  return "secondary";
};

const statusLabel = (s: string) => {
  const map: Record<string, string> = {
    EN_ATTENTE: "En attente",
    VALIDE_MANAGER: "Validé manager",
    VALIDE: "Validé",
    REFUSE: "Refusé",
  };
  return map[s] || s;
};

const AdminCongesList = () => {
  const { toast } = useToast();
  const [conges, setConges] = useState<DemandeConge[]>([]);
  const [types, setTypes] = useState<TypeConge[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");

  // État pour le dialogue de détails
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedConge, setSelectedConge] = useState<DemandeConge | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [typesData, congesData] = await Promise.all([
        getTypesConge(),
        getAllConges(), // admin voit tout
      ]);
      setTypes(Array.isArray(typesData) ? typesData : []);
      setConges(Array.isArray(congesData) ? congesData : []);
    } catch (error) {
      toast({ title: "Erreur", description: "Impossible de charger les demandes", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredConges = useMemo(() => {
    if (!Array.isArray(conges)) return [];
    let result = conges;
    if (search.trim()) {
      const lower = search.toLowerCase();
      result = result.filter((c) =>
        `${c.employePrenom} ${c.employeNom}`.toLowerCase().includes(lower)
      );
    }
    if (filterType !== "all") {
      result = result.filter((c) => c.typeCongeId === Number(filterType));
    }
    if (filterStatus !== "all") {
      result = result.filter((c) => c.statut === filterStatus);
    }
    if (dateDebut) result = result.filter((c) => c.dateDebut >= dateDebut);
    if (dateFin) result = result.filter((c) => c.dateFin <= dateFin);
    return result;
  }, [conges, search, filterType, filterStatus, dateDebut, dateFin]);

  const resetFilters = () => {
    setSearch("");
    setFilterType("all");
    setFilterStatus("all");
    setDateDebut("");
    setDateFin("");
  };

  const openDetails = (conge: DemandeConge) => {
    setSelectedConge(conge);
    setDetailOpen(true);
  };

  if (loading) return <div className="p-4 text-center">Chargement...</div>;

  return (
    <div className="page-container space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Demandes de congé (Admin)
          </h1>
          <p className="text-sm text-muted-foreground">
            {filteredConges.length} / {conges.length} demande(s) affichée(s)
          </p>
        </div>
        <div className="flex gap-2 text-sm">
          <Badge variant="secondary" className="px-3 py-1">
            En attente : {conges.filter((c) => c.statut === "EN_ATTENTE" || c.statut === "VALIDE_MANAGER").length}
          </Badge>
          <Badge variant="default" className="px-3 py-1">
            Validées : {conges.filter((c) => c.statut === "VALIDE").length}
          </Badge>
          <Badge variant="destructive" className="px-3 py-1">
            Refusées : {conges.filter((c) => c.statut === "REFUSE").length}
          </Badge>
        </div>
      </div>

      {/* Filtres */}
      <div className="rounded-lg border border-border bg-card p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Employé (nom, prénom)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8"
            />
          </div>
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger><SelectValue placeholder="Type de congé" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous types</SelectItem>
              {types.map((t) => <SelectItem key={t.id} value={String(t.id)}>{t.nom}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger><SelectValue placeholder="Statut" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous statuts</SelectItem>
              <SelectItem value="EN_ATTENTE">En attente</SelectItem>
              <SelectItem value="VALIDE_MANAGER">Validé manager</SelectItem>
              <SelectItem value="VALIDE">Validé</SelectItem>
              <SelectItem value="REFUSE">Refusé</SelectItem>
            </SelectContent>
          </Select>
          <Input type="date" value={dateDebut} onChange={(e) => setDateDebut(e.target.value)} placeholder="Début ≥" />
          <Input type="date" value={dateFin} onChange={(e) => setDateFin(e.target.value)} placeholder="Fin ≤" />
        </div>
        <div className="flex justify-end">
          <Button variant="ghost" size="sm" onClick={resetFilters} className="gap-1">
            <XCircle className="h-4 w-4" /> Réinitialiser
          </Button>
        </div>
      </div>

      {/* Tableau */}
      <div className="table-container">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Employé</th>
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Type</th>
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Début</th>
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Fin</th>
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Jours</th>
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Motif</th>
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Statut</th>
                <th className="px-4 py-3 text-right font-semibold text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredConges.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                    Aucune demande ne correspond aux filtres.
                  </td>
                </tr>
              ) : (
                filteredConges.map((c) => (
                  <tr key={c.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-medium text-foreground">
                      {c.employePrenom} {c.employeNom}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{c.typeCongeNom}</td>
                    <td className="px-4 py-3 text-muted-foreground">{c.dateDebut}</td>
                    <td className="px-4 py-3 text-muted-foreground">{c.dateFin}</td>
                    <td className="px-4 py-3 text-muted-foreground">{c.nbJours || "—"}</td>
                    <td className="px-4 py-3 text-muted-foreground">{c.motif || "—"}</td>
                    <td className="px-4 py-3">
                      <Badge variant={statusVariant(c.statut)}>{statusLabel(c.statut)}</Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-primary"
                        onClick={() => openDetails(c)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dialogue Détails */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Détails de la demande de congé</DialogTitle></DialogHeader>
          {selectedConge && (
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="font-semibold">Employé :</span> {selectedConge.employePrenom} {selectedConge.employeNom}</div>
              <div><span className="font-semibold">Type :</span> {selectedConge.typeCongeNom}</div>
              <div><span className="font-semibold">Date début :</span> {selectedConge.dateDebut}</div>
              <div><span className="font-semibold">Date fin :</span> {selectedConge.dateFin}</div>
              <div><span className="font-semibold">Nombre de jours :</span> {selectedConge.nbJours || "—"}</div>
              <div><span className="font-semibold">Motif :</span> {selectedConge.motif || "—"}</div>
              <div><span className="font-semibold">Statut :</span> {statusLabel(selectedConge.statut)}</div>
              <div><span className="font-semibold">Date création :</span> {selectedConge.dateCreation || "—"}</div>
              {selectedConge.dateValidationManager && (
                <div><span className="font-semibold">Validé manager le :</span> {selectedConge.dateValidationManager}</div>
              )}
              {selectedConge.dateValidationRH && (
                <div><span className="font-semibold">Validé RH le :</span> {selectedConge.dateValidationRH}</div>
              )}
              {selectedConge.commentaireValidation && (
                <div className="col-span-2"><span className="font-semibold">Commentaire :</span> {selectedConge.commentaireValidation}</div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminCongesList;