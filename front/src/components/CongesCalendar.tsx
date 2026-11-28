import { useState, useMemo } from "react";
import { ChevronLeft, ChevronRight, CalendarDays, CalendarRange } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { DemandeConge, JourFerie, TypeConge, User } from "@/data/mockData";

// 🔥 Couleurs récupérées de ton code
const TYPE_COLORS = {
  conge: "bg-primary/80 text-primary-foreground",
  absence: "bg-orange-500/80 text-white",
  depart: "bg-red-500/80 text-white",
  ferie: "bg-destructive/30 border border-destructive/40 text-destructive",
  maladie: "bg-orange-500/80 text-white",     // orange comme absence
  accident: "bg-red-500/80 text-white",       // rouge comme depart
  visite_medicale: "bg-blue-400/80 text-white", // bleu
};

const fmt = (d: Date) => d.toISOString().split("T")[0];
const months = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Aoû", "Sep", "Oct", "Nov", "Déc"];

interface AdditionalEvent {
  id: string;
  titre: string;
  dateDebut: string;
  dateFin: string;
  type: "absence" | "depart" | "conge" | "maladie" | "accident" | "visite_medicale" | "ferie";
}

interface CongesCalendarProps {
  conges?: DemandeConge[];
  feries?: JourFerie[];
  types?: TypeConge[];
  users?: User[];
  additionalEvents?: AdditionalEvent[];
}

const CongesCalendar = ({ conges = [], feries = [], types = [], users = [], additionalEvents = [] }: CongesCalendarProps) => {
  const [view, setView] = useState<"month" | "year">("month");
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    d.setDate(1);
    return d;
  });
  const [expandedDays, setExpandedDays] = useState<Set<string>>(new Set());

  const year = cursor.getFullYear();
  const month = cursor.getMonth();

  const userName = (id: string) => {
    const u = users.find((u) => u.id === id);
    return u ? `${u.prenom} ${u.nom}` : id;
  };
  const typeName = (id: string) => types.find((t) => t.id === id)?.nom || id;

  const getEventsForDay = (date: Date) => {
    if (!date) return [];
    const ds = fmt(date);
    const congesValides = conges.filter((c) => c.statut?.startsWith("Validé"));
    const congesJour = congesValides.filter((c) => ds >= c.dateDebut && ds <= c.dateFin).map((c) => ({
      id: c.id,
      titre: `${userName(c.userId)} – ${typeName(c.typeCongeId)}`,
      type: "conge" as const,
      couleur: TYPE_COLORS.conge,
    }));
    const ferie = feries.find((f) => f.date === ds);
    const ferieEvent = ferie ? [{ id: `ferie-${ds}`, titre: ferie.libelle, type: "ferie" as const, couleur: TYPE_COLORS.ferie }] : [];
    const extras = additionalEvents.filter((e) => ds >= e.dateDebut && ds <= e.dateFin).map((e) => ({
      id: e.id,
      titre: e.titre,
      type: e.type,
      couleur: TYPE_COLORS[e.type] || "bg-gray-500/80 text-white",
    }));
    return [...congesJour, ...ferieEvent, ...extras];
  };

  const monthDays = useMemo(() => {
    const first = new Date(year, month, 1);
    const last = new Date(year, month + 1, 0);
    const startWeekday = (first.getDay() + 6) % 7;
    const days: (Date | null)[] = Array.from({ length: startWeekday }, () => null);
    for (let d = 1; d <= last.getDate(); d++) days.push(new Date(year, month, d));
    while (days.length % 7 !== 0) days.push(null);
    return days;
  }, [year, month]);

  const yearStats = useMemo(() => {
    const stats = Array(12).fill().map(() => ({ conges: 0, absences: 0, departs: 0, feries: 0, maladies: 0, accidents: 0, visites: 0 }));

    conges.forEach((c) => {
      if (c.statut?.startsWith("Validé")) {
        const debut = new Date(c.dateDebut);
        const fin = new Date(c.dateFin);
        for (let m = debut.getMonth(); m <= fin.getMonth(); m++) stats[m].conges++;
      }
    });

    feries.forEach((f) => {
      const d = new Date(f.date);
      if (d.getFullYear() === year) stats[d.getMonth()].feries++;
    });

    additionalEvents.forEach((e) => {
      const debut = new Date(e.dateDebut);
      const fin = new Date(e.dateFin);
      for (let m = debut.getMonth(); m <= fin.getMonth(); m++) {
        if (e.type === "conge") stats[m].conges++;
        else if (e.type === "absence") stats[m].absences++;
        else if (e.type === "depart") stats[m].departs++;
        else if (e.type === "maladie") stats[m].maladies++;
        else if (e.type === "accident") stats[m].accidents++;
        else if (e.type === "visite_medicale") stats[m].visites++;
        else if (e.type === "ferie") stats[m].feries++;
      }
    });

    return stats;
  }, [year, conges, feries, additionalEvents]);

  const navigate = (delta: number) => {
    if (view === "month") setCursor(new Date(year, month + delta, 1));
    else setCursor(new Date(year + delta, 0, 1));
  };

  const toggleDay = (dateKey: string) => {
    setExpandedDays((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(dateKey)) newSet.delete(dateKey);
      else newSet.add(dateKey);
      return newSet;
    });
  };

  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
      <div className="mb-4 flex items-center justify-between flex-wrap gap-2">
        <div className="flex gap-1">
          <Button variant="outline" size="sm" onClick={() => setView("month")} className={view === "month" ? "bg-accent" : ""}>
            <CalendarDays className="h-4 w-4 mr-1" /> Mois
          </Button>
          <Button variant="outline" size="sm" onClick={() => setView("year")} className={view === "year" ? "bg-accent" : ""}>
            <CalendarRange className="h-4 w-4 mr-1" /> Année
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}><ChevronLeft className="h-4 w-4" /></Button>
          <h3 className="font-heading text-lg font-semibold capitalize">
            {view === "month" ? cursor.toLocaleDateString("fr-FR", { month: "long", year: "numeric" }) : year}
          </h3>
          <Button variant="ghost" size="icon" onClick={() => navigate(1)}><ChevronRight className="h-4 w-4" /></Button>
        </div>
      </div>

      {view === "month" ? (
        <>
          <div className="mb-1 grid grid-cols-7 gap-1 text-center text-xs font-semibold text-muted-foreground">
            {["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"].map((d) => <div key={d} className="py-1">{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {monthDays.map((day, idx) => {
              if (!day) return <div key={idx} className="min-h-[80px] rounded-md bg-muted/20" />;
              const events = getEventsForDay(day);
              const isWeekend = day.getDay() === 0 || day.getDay() === 6;
              const isFerie = events.some((e) => e.type === "ferie");
              const dayKey = fmt(day);
              const isExpanded = expandedDays.has(dayKey);
              const visibleEvents = isExpanded ? events : events.slice(0, 3);
              const hasMore = events.length > 3;

              return (
                <div
                  key={idx}
                  className={`relative min-h-[80px] rounded-md border p-1 text-left text-[11px] transition-colors ${
                    isFerie ? "border-destructive/40 bg-destructive/5" :
                    isWeekend ? "border-border bg-muted/30" : "border-border bg-background"
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between">
                    <span className="font-semibold text-foreground">{day.getDate()}</span>
                    {hasMore && !isExpanded && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-5 w-5 p-0 text-xs text-muted-foreground hover:bg-accent"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleDay(dayKey);
                        }}
                      >
                        +{events.length - 3}
                      </Button>
                    )}
                    {isExpanded && hasMore && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-5 w-5 p-0 text-xs text-muted-foreground hover:bg-accent"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleDay(dayKey);
                        }}
                      >
                        −
                      </Button>
                    )}
                  </div>
                  <div className="space-y-0.5 mt-0.5 max-h-[100px] overflow-y-auto">
                    {visibleEvents.map((ev) => (
                      <div key={ev.id} className={`truncate rounded px-1 py-[1px] text-[9px] ${ev.couleur}`} title={ev.titre}>
                        {ev.titre}
                      </div>
                    ))}
                    {events.length === 0 && <div className="text-[9px] text-muted-foreground/50">—</div>}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {months.map((m, idx) => {
            const s = yearStats[idx];
            return (
              <div key={m} className="border rounded-md p-2 text-center">
                <div className="font-semibold text-sm">{m}</div>
                <div className="text-xs text-muted-foreground mt-1 space-y-0.5">
                  {s.conges > 0 && <div>🏖️ {s.conges} congé(s)</div>}
                  {s.maladies > 0 && <div>💊 {s.maladies} maladie(s)</div>}
                  {s.accidents > 0 && <div>⚠️ {s.accidents} accident(s)</div>}
                  {s.visites > 0 && <div>🏥 {s.visites} visite(s)</div>}
                  {s.absences > 0 && <div>🤒 {s.absences} absence(s)</div>}
                  {s.departs > 0 && <div>🚪 {s.departs} départ(s)</div>}
                  {s.feries > 0 && <div>📅 {s.feries} férié(s)</div>}
                  {s.conges === 0 && s.maladies === 0 && s.accidents === 0 && s.visites === 0 && s.absences === 0 && s.departs === 0 && s.feries === 0 && (
                    <div className="text-muted-foreground/50">—</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-3 text-[11px] text-muted-foreground">
        <div className="flex items-center gap-1.5"><span className="inline-block h-3 w-3 rounded bg-primary/80" /> Congé</div>
        <div className="flex items-center gap-1.5"><span className="inline-block h-3 w-3 rounded bg-orange-500/80" /> Absence</div>
        <div className="flex items-center gap-1.5"><span className="inline-block h-3 w-3 rounded bg-red-500/80" /> Départ</div>
        <div className="flex items-center gap-1.5"><span className="inline-block h-3 w-3 rounded bg-destructive/30 border border-destructive/40" /> Jour férié</div>
        <div className="flex items-center gap-1.5"><span className="inline-block h-3 w-3 rounded bg-orange-500/80" /> Maladie</div>
        <div className="flex items-center gap-1.5"><span className="inline-block h-3 w-3 rounded bg-red-500/80" /> Accident</div>
        <div className="flex items-center gap-1.5"><span className="inline-block h-3 w-3 rounded bg-blue-400/80" /> Visite médicale</div>
      </div>
    </div>
  );
};

export default CongesCalendar;