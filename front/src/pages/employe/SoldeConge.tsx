import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { getMesSoldes, SoldeConge } from "@/services/soldeCongeService";
import { getTypesConge, TypeConge } from "@/services/typeCongeService";
import { useToast } from "@/hooks/use-toast";

const EmployeSoldeConge = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [soldes, setSoldes] = useState<SoldeConge[]>([]);
  const [types, setTypes] = useState<TypeConge[]>([]);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      try {
        const [s, t] = await Promise.all([
          getMesSoldes(),
          getTypesConge(),
        ]);
        setSoldes(Array.isArray(s) ? s : []);
        setTypes(Array.isArray(t) ? t : []);
      } catch (error) {
        toast({
          title: "Erreur",
          description: "Impossible de charger vos soldes",
          variant: "destructive",
        });
      }
    };
    load();
  }, [user, toast]);

  const getTypeName = (id: number) => {
    const type = types.find((t) => t.id === id);
    return type?.nom || String(id);
  };

  return (
    <div className="page-container">
      <h1 className="mb-6 font-heading text-2xl font-bold text-foreground">
        Mon solde de congés
      </h1>
      <div className="grid gap-4 sm:grid-cols-2">
        {soldes.length === 0 ? (
          <p className="text-muted-foreground col-span-2 text-center py-8">
            Aucun solde disponible.
          </p>
        ) : (
          soldes.map((s, i) => {
            const pourcentage = s.soldeInitial > 0
              ? Math.min(100, (s.soldeRestant / s.soldeInitial) * 100)
              : 0;
            return (
              <div
                key={i}
                className="stat-card bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl p-4 border"
              >
                <p className="text-sm font-medium text-foreground">
                  {getTypeName(s.typeCongeId)}
                </p>
                <div className="mt-2 flex items-end gap-2">
                  <p className="font-heading text-4xl font-bold text-primary">
                    {s.soldeRestant}
                  </p>
                  <p className="mb-1 text-sm text-muted-foreground">
                    / {s.soldeInitial} jours
                  </p>
                </div>
                <div className="mt-3 h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${pourcentage}%` }}
                  />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {s.soldePris} jours pris
                </p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default EmployeSoldeConge;