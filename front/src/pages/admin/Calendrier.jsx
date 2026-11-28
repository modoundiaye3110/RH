import { useEffect, useState, useRef } from "react";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import CongesCalendar from "@/components/CongesCalendar";
import { getUsers } from "@/services/userService";
import { getAllConges } from "@/services/congeService";
import { getTypesConge } from "@/services/typeCongeService";
import { getAccidents, getMaladies, getVisites } from "@/services/santeSecuriteService";
import { getDeparts } from "@/services/departService";
import { getJoursFeries } from "@/services/joursFeriesService";
import { useToast } from "@/hooks/use-toast";

const COLOR_MAP = {
  CONGE: "#4CAF50",
  MALADIE: "#FF9800",
  VISITE_MEDICALE: "#2196F3",
  ACCIDENT: "#F44336",
  DEPART: "#9C27B0",
  FERIE: "#FF5722",
};

const Calendrier = () => {
  const { toast } = useToast();

  const [users, setUsers] = useState([]);
  const [types, setTypes] = useState([]);
  const [events, setEvents] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [hasUnseen, setHasUnseen] = useState(false);
  const [openNotif, setOpenNotif] = useState(false);
  const [loading, setLoading] = useState(true);
  const prevNotifRef = useRef([]);

  const loadData = async () => {
    setLoading(true);
    try {
      const currentYear = new Date().getFullYear();

      const [
        usersData,
        typesData,
        congesData,
        accidentsData,
        maladiesData,
        visitesData,
        departsData,
        feriesData,
      ] = await Promise.all([
        getUsers(),
        getTypesConge(),
        getAllConges(),
        getAccidents(),
        getMaladies(),
        getVisites(),
        getDeparts(),
        getJoursFeries(currentYear),
      ]);

      setUsers(usersData);
      setTypes(typesData);

      // Construction des événements unifiés (incluant les jours fériés)
      const unifiedEvents = [];

      // 1. Congés validés
      congesData
        .filter((c) => c.statut?.toUpperCase() === "VALIDE" || c.statut?.toUpperCase() === "VALIDÉ")
        .forEach((c) => {
          const emp = usersData.find((u) => u.id === c.userId);
          const type = typesData.find((t) => t.id === c.typeCongeId);
          unifiedEvents.push({
            id: `conge-${c.id}`,
            type: "CONGE",
            dateDebut: c.dateDebut,
            dateFin: c.dateFin,
            titre: emp
              ? `${emp.prenom} ${emp.nom} - ${type?.nom || "Congé"}`
              : `Congé #${c.id}`,
            couleur: COLOR_MAP.CONGE,
          });
        });

      // 2. Maladies
      maladiesData.forEach((m) => {
        unifiedEvents.push({
          id: `maladie-${m.id}`,
          type: "MALADIE",
          dateDebut: m.dateDebut,
          dateFin: m.dateFin || m.dateDebut,
          titre: `${m.employePrenom} ${m.employeNom} - Maladie`,
          couleur: COLOR_MAP.MALADIE,
        });
      });

      // 3. Visites médicales
      visitesData.forEach((v) => {
        unifiedEvents.push({
          id: `visite-${v.id}`,
          type: "VISITE_MEDICALE",
          dateDebut: v.dateVisite,
          dateFin: v.dateVisite,
          titre: `${v.employePrenom} ${v.employeNom} - Visite médicale (${v.type})`,
          couleur: COLOR_MAP.VISITE_MEDICALE,
        });
      });

      // 4. Accidents du travail
      accidentsData.forEach((a) => {
        unifiedEvents.push({
          id: `accident-${a.id}`,
          type: "ACCIDENT",
          dateDebut: a.date,
          dateFin: a.date,
          titre: `${a.employePrenom} ${a.employeNom} - Accident (${a.gravite})`,
          couleur: COLOR_MAP.ACCIDENT,
        });
      });

      // 5. Départs
      departsData.forEach((d) => {
        const emp = usersData.find((u) => u.id === d.employeId);
        unifiedEvents.push({
          id: `depart-${d.id}`,
          type: "DEPART",
          dateDebut: d.dateEffet,
          dateFin: d.dateEffet,
          titre: emp
            ? `${emp.prenom} ${emp.nom} - Départ (${d.type})`
            : `Départ #${d.id}`,
          couleur: COLOR_MAP.DEPART,
        });
      });

      // 6. Jours fériés (déjà inclus ici)
      feriesData.forEach((f) => {
        unifiedEvents.push({
          id: `ferie-${f.date}`,
          type: "FERIE",
          dateDebut: f.date,
          dateFin: f.date,
          titre: f.libelle,
          couleur: COLOR_MAP.FERIE,
        });
      });

      setEvents(unifiedEvents);
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de charger les données du calendrier",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Notifications
  useEffect(() => {
    if (loading) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const threeDaysLater = new Date(today);
    threeDaysLater.setDate(today.getDate() + 3);
    const notifs = [];

    events.forEach((e) => {
      const endDate = new Date(e.dateFin);
      if (endDate >= today && endDate <= threeDaysLater) {
        notifs.push({
          id: e.id,
          titre: e.titre,
          date: e.dateFin,
        });
      }
    });

    const prevIds = prevNotifRef.current.map((n) => n.id);
    const newIds = notifs.map((n) => n.id);
    const hasNew = newIds.length > 0 && !newIds.every((id) => prevIds.includes(id));

    setNotifications(notifs);
    if (hasNew) {
      setHasUnseen(true);
    }
    prevNotifRef.current = notifs;
  }, [events, loading]);

  const handleOpenChange = (open) => {
    setOpenNotif(open);
    if (open) {
      setHasUnseen(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[200px] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">📅 Calendrier global</h1>
          <p className="text-muted-foreground text-sm">
            Congés, maladies, accidents, visites médicales, départs et jours fériés
          </p>
        </div>
        <Dialog open={openNotif} onOpenChange={handleOpenChange}>
          <DialogTrigger asChild>
            <Button variant="outline" className="relative gap-2">
              <Bell className="h-5 w-5" />
              Alertes
              {hasUnseen && notifications.length > 0 && (
                <Badge className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 text-xs bg-red-500 text-white">
                  {notifications.length}
                </Badge>
              )}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>🔔 Événements dans les 3 jours</DialogTitle>
            </DialogHeader>
            {notifications.length === 0 ? (
              <p className="text-muted-foreground">Aucune alerte imminente.</p>
            ) : (
              <ul className="space-y-3">
                {notifications.map((n) => (
                  <li key={n.id} className="border-b pb-2 text-sm">
                    <strong>{n.titre}</strong>
                    <br />
                    <span className="text-muted-foreground text-xs">
                      📅 {new Date(n.date).toLocaleDateString("fr-FR")}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Vue calendrier (mois / année)</CardTitle>
        </CardHeader>
        <CardContent>
          <CongesCalendar
            conges={[]}
            feries={[]} // ✅ Correction : plus de doublon
            types={types}
            users={users}
            additionalEvents={events.map((e) => ({
              id: e.id,
              titre: e.titre,
              dateDebut: e.dateDebut,
              dateFin: e.dateFin,
              type: e.type.toLowerCase(),
            }))}
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default Calendrier;