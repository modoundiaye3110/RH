import { useEffect, useMemo, useState } from "react";
import { getUsersForOrganigramme, User } from "@/services/userService";
import { getGroupesForOrganigramme, Groupe } from "@/services/groupeService";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Mail, Crown, Users as UsersIcon, ChevronDown, ChevronRight } from "lucide-react";

const initials = (u: User) => `${u.prenom[0]}${u.nom[0]}`.toUpperCase();

const PersonCard = ({ u, role, onClick }: { u: User; role: string; onClick: () => void }) => (
  <Card onClick={onClick} className="cursor-pointer hover:shadow-lg hover:border-primary/40 transition-all min-w-[180px]">
    <CardContent className="p-3 flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/70 text-primary-foreground font-bold text-sm shrink-0">
        {initials(u)}
      </div>
      <div className="min-w-0">
        <p className="text-sm font-semibold truncate">{u.prenom} {u.nom}</p>
        <p className="text-[10px] text-muted-foreground truncate">{role}</p>
      </div>
    </CardContent>
  </Card>
);

const Organigramme = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [groupes, setGroupes] = useState<Groupe[]>([]);
  const [selected, setSelected] = useState<User | null>(null);
  const [openGroups, setOpenGroups] = useState<Record<number, boolean>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 🔥 Utilisation des endpoints dédiés à l'organigramme (accessibles à tous)
        const [usersData, groupesData] = await Promise.all([
          getUsersForOrganigramme(),
          getGroupesForOrganigramme(),
        ]);
        console.log("Utilisateurs reçus:", usersData);
        console.log("Groupes reçus:", groupesData);
        setUsers(usersData);
        setGroupes(groupesData);
        const init: Record<number, boolean> = {};
        groupesData.forEach((g) => (init[g.id] = true));
        setOpenGroups(init);
      } catch (error) {
        console.error("Erreur chargement organigramme", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const getUserRole = (u: User) => (u.role || u.roleLibelle || "").toUpperCase();
  
  const admins = useMemo(() => users.filter((u) => getUserRole(u) === "ADMIN"), [users]);
  const rhs = useMemo(() => users.filter((u) => getUserRole(u) === "RH"), [users]);

  const findUser = (id: number | null | undefined) => {
    if (!id) return null;
    return users.find((u) => u.id === id);
  };

  if (loading) return <div className="p-4 text-center">Chargement de l'organigramme...</div>;

  return (
    <div className="p-4 sm:p-6 space-y-8">
      <div>
        <h2 className="font-heading text-2xl font-bold text-foreground">Organigramme</h2>
        <p className="text-sm text-muted-foreground">Vue hiérarchique de l'organisation</p>
      </div>

      {/* Direction */}
      <section className="space-y-3">
        <div className="flex items-center gap-2"><Crown className="h-4 w-4 text-primary" /><h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Direction</h3></div>
        <div className="flex flex-wrap gap-3">
          {admins.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucun administrateur</p>
          ) : (
            admins.map((a) => <PersonCard key={a.id} u={a} role="ADMIN" onClick={() => setSelected(a)} />)
          )}
        </div>
      </section>

      {/* RH */}
      <section className="space-y-3">
        <div className="flex items-center gap-2"><UsersIcon className="h-4 w-4 text-primary" /><h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Ressources Humaines</h3></div>
        <div className="flex flex-wrap gap-3">
          {rhs.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucun responsable RH</p>
          ) : (
            rhs.map((r) => <PersonCard key={r.id} u={r} role="RH" onClick={() => setSelected(r)} />)
          )}
        </div>
      </section>

      {/* Groupes */}
      <section className="space-y-4">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Équipes opérationnelles</h3>
        <div className="grid gap-4 md:grid-cols-2">
          {groupes.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucun groupe créé.</p>
          ) : (
            groupes.map((g) => {
              const manager = findUser(g.managerId);
              const membres = (g.employeIds || []).map(findUser).filter((u): u is User => u !== null);
              const isOpen = openGroups[g.id];
              return (
                <Card key={g.id} className="overflow-hidden">
                  <button
                    onClick={() => setOpenGroups({ ...openGroups, [g.id]: !isOpen })}
                    className="w-full flex items-center justify-between p-3 bg-muted/40 hover:bg-muted transition-colors text-left"
                  >
                    <div className="flex items-center gap-2">
                      {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                      <span className="font-semibold text-sm">{g.nom}</span>
                      <Badge variant="secondary" className="text-[10px]">{membres.length} membre(s)</Badge>
                    </div>
                  </button>
                  {isOpen && (
                    <CardContent className="p-4 space-y-4">
                      {manager && (
                        <div>
                          <p className="text-[10px] uppercase font-semibold text-muted-foreground mb-2">Manager</p>
                          <PersonCard u={manager} role="MANAGER" onClick={() => setSelected(manager)} />
                        </div>
                      )}
                      {membres.length > 0 && (
                        <div>
                          <p className="text-[10px] uppercase font-semibold text-muted-foreground mb-2">Membres</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-4 border-l-2 border-primary/30">
                            {membres.map((e) => <PersonCard key={e.id} u={e} role="EMPLOYE" onClick={() => setSelected(e)} />)}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  )}
                </Card>
              );
            })
          )}
        </div>
      </section>

      {/* Modal Détails */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setSelected(null)}>
          <Card className="w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/70 text-primary-foreground font-bold text-xl">
                  {initials(selected)}
                </div>
                <div>
                  <h3 className="font-heading text-lg font-bold">{selected.prenom} {selected.nom}</h3>
                  <Badge>{getUserRole(selected)}</Badge>
                </div>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2"><Mail className="h-4 w-4 text-muted-foreground" /><span>{selected.email}</span></div>
                <div className="text-muted-foreground">Embauché le {new Date(selected.dateEmbauche).toLocaleDateString("fr-FR")}</div>
                {selected.managerId && (
                  <div className="text-muted-foreground">
                    Manager : {(() => { const m = findUser(selected.managerId); return m ? `${m.prenom} ${m.nom}` : "—"; })()}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default Organigramme;