import {
  users, initialConges, initialNotesFrais, initialSoldes,
  initialNotifications, initialDocuments, initialParametres,
  typesConge, categoriesFrais, initialMessages, initialGroupes,
  initialOffres, initialCandidats, initialMutations,
  initialDepartements, initialPostes,
  type User, type DemandeConge, type NoteFrais, type SoldeConge,
  type Notification, type DocumentRH, type TypeConge, type CategorieFrais,
  type Parametres, type JourFerie, type Message, type Groupe,
  type OffreEmploi, type Candidat, type Mutation, type EtapeCandidat,
  type Departement, type Poste,
} from "@/data/mockData";

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms));

function getStore<T>(key: string, fallback: T): T {
  const s = localStorage.getItem(key);
  return s ? JSON.parse(s) : fallback;
}
function setStore<T>(key: string, data: T) {
  localStorage.setItem(key, JSON.stringify(data));
}

export const mockApi = {
  // ─── Auth ───
  login: async (email: string, password: string): Promise<User | null> => {
    await delay();
    return users.find((u) => u.email === email && u.password === password) || null;
  },
  getCurrentUser: async (userId: string): Promise<User | null> => {
    await delay();
    const all = getStore<User[]>("employees", users);
    return all.find((u) => u.id === userId) || null;
  },

  // ─── Employés CRUD ───
  getEmployes: async (): Promise<User[]> => { await delay(); return getStore("employees", users); },
  addEmploye: async (emp: Omit<User, "id">): Promise<User> => {
    await delay();
    const all = getStore("employees", users);
    const n: User = { ...emp, id: "u" + Date.now() };
    all.push(n); setStore("employees", all); return n;
  },
  updateEmploye: async (id: string, data: Partial<User>): Promise<User | null> => {
    await delay();
    const all = getStore("employees", users);
    const idx = all.findIndex((u: User) => u.id === id);
    if (idx < 0) return null;
    all[idx] = { ...all[idx], ...data }; setStore("employees", all); return all[idx];
  },
  deleteEmploye: async (id: string): Promise<boolean> => {
    await delay();
    let all = getStore("employees", users);
    all = all.filter((u: User) => u.id !== id); setStore("employees", all); return true;
  },

  // ─── Congés CRUD ───
  getConges: async (): Promise<DemandeConge[]> => { await delay(); return getStore("conges", initialConges); },
  addConge: async (c: Omit<DemandeConge, "id" | "createdAt" | "statut">): Promise<DemandeConge> => {
    await delay();
    const all = getStore("conges", initialConges);
    const n: DemandeConge = { ...c, id: "c" + Date.now(), statut: "En attente", createdAt: new Date().toISOString().split("T")[0] };
    all.push(n); setStore("conges", all); return n;
  },
  updateCongeStatut: async (id: string, statut: DemandeConge["statut"]): Promise<DemandeConge | null> => {
    await delay();
    const all = getStore("conges", initialConges);
    const idx = all.findIndex((c: DemandeConge) => c.id === id);
    if (idx < 0) return null;
    all[idx].statut = statut; setStore("conges", all); return all[idx];
  },

  // ─── Notes de frais CRUD ───
  getNotesFrais: async (): Promise<NoteFrais[]> => { await delay(); return getStore("notesFrais", initialNotesFrais); },
  addNoteFrais: async (n: Omit<NoteFrais, "id" | "createdAt" | "statut" | "dateRemboursement">): Promise<NoteFrais> => {
    await delay();
    const all = getStore("notesFrais", initialNotesFrais);
    const nf: NoteFrais = { ...n, id: "n" + Date.now(), statut: "En attente", dateRemboursement: null, createdAt: new Date().toISOString().split("T")[0] };
    all.push(nf); setStore("notesFrais", all); return nf;
  },
  updateNoteFraisStatut: async (id: string, statut: NoteFrais["statut"]): Promise<NoteFrais | null> => {
    await delay();
    const all = getStore("notesFrais", initialNotesFrais);
    const idx = all.findIndex((n: NoteFrais) => n.id === id);
    if (idx < 0) return null;
    all[idx].statut = statut;
    if (statut === "Remboursé") all[idx].dateRemboursement = new Date().toISOString().split("T")[0];
    setStore("notesFrais", all); return all[idx];
  },

  // ─── Soldes ───
  getSoldes: async (): Promise<SoldeConge[]> => { await delay(); return getStore("soldes", initialSoldes); },
  updateSolde: async (userId: string, typeCongeId: string, joursPris: number): Promise<SoldeConge | null> => {
    await delay();
    const all = getStore("soldes", initialSoldes);
    const s = all.find((s: SoldeConge) => s.userId === userId && s.typeCongeId === typeCongeId && s.annee === 2026);
    if (!s) return null;
    s.soldePris += joursPris;
    s.soldeRestant = s.soldeInitial - s.soldePris;
    setStore("soldes", all); return s;
  },
  adjustSolde: async (userId: string, typeCongeId: string, ajustement: number): Promise<SoldeConge | null> => {
    await delay();
    const all = getStore("soldes", initialSoldes);
    const s = all.find((s: SoldeConge) => s.userId === userId && s.typeCongeId === typeCongeId && s.annee === 2026);
    if (!s) return null;
    s.soldeInitial += ajustement;
    s.soldeRestant = s.soldeInitial - s.soldePris;
    setStore("soldes", all); return s;
  },

  // ─── Types de congé CRUD ───
  getTypesConge: async (): Promise<TypeConge[]> => { await delay(); return getStore("typesConge", typesConge); },
  addTypeConge: async (t: Omit<TypeConge, "id">): Promise<TypeConge> => {
    await delay();
    const all = getStore("typesConge", typesConge);
    const n = { ...t, id: "tc" + Date.now() }; all.push(n); setStore("typesConge", all); return n;
  },
  deleteTypeConge: async (id: string): Promise<boolean> => {
    await delay();
    let all = getStore("typesConge", typesConge);
    all = all.filter((t: TypeConge) => t.id !== id); setStore("typesConge", all); return true;
  },

  // ─── Catégories de frais CRUD ───
  getCategoriesFrais: async (): Promise<CategorieFrais[]> => { await delay(); return getStore("categoriesFrais", categoriesFrais); },
  addCategorieFrais: async (c: Omit<CategorieFrais, "id">): Promise<CategorieFrais> => {
    await delay();
    const all = getStore("categoriesFrais", categoriesFrais);
    const n = { ...c, id: "cf" + Date.now() }; all.push(n); setStore("categoriesFrais", all); return n;
  },
  updateCategorieFrais: async (id: string, data: Partial<CategorieFrais>): Promise<CategorieFrais | null> => {
    await delay();
    const all = getStore("categoriesFrais", categoriesFrais);
    const idx = all.findIndex((c: CategorieFrais) => c.id === id);
    if (idx < 0) return null;
    all[idx] = { ...all[idx], ...data }; setStore("categoriesFrais", all); return all[idx];
  },
  deleteCategorieFrais: async (id: string): Promise<boolean> => {
    await delay();
    let all = getStore("categoriesFrais", categoriesFrais);
    all = all.filter((c: CategorieFrais) => c.id !== id); setStore("categoriesFrais", all); return true;
  },

  // ─── Notifications ───
  getNotifications: async (userId: string): Promise<Notification[]> => {
    await delay();
    const all = getStore("notifications", initialNotifications);
    return all.filter((n: Notification) => n.userId === userId);
  },
  getAllNotifications: async (): Promise<Notification[]> => { await delay(); return getStore("notifications", initialNotifications); },
  markNotificationRead: async (id: string): Promise<void> => {
    await delay();
    const all = getStore("notifications", initialNotifications);
    const n = all.find((n: Notification) => n.id === id);
    if (n) { n.lue = true; setStore("notifications", all); }
  },
  sendNotification: async (userId: string, message: string, type: Notification["type"] = "conge"): Promise<Notification> => {
    await delay();
    const all = getStore("notifications", initialNotifications);
    const n: Notification = { id: "notif" + Date.now(), userId, message, type, lue: false, createdAt: new Date().toISOString().split("T")[0] };
    all.push(n); setStore("notifications", all); return n;
  },

  // ─── Documents ───
  getDocuments: async (userId?: string): Promise<DocumentRH[]> => {
    await delay();
    const all = getStore("documents", initialDocuments);
    if (!userId) return all;
    return all.filter((d: DocumentRH) => d.userId === userId || d.userId === null);
  },
  addDocument: async (doc: Omit<DocumentRH, "id" | "createdAt">): Promise<DocumentRH> => {
    await delay();
    const all = getStore("documents", initialDocuments);
    const n: DocumentRH = { ...doc, id: "d" + Date.now(), createdAt: new Date().toISOString().split("T")[0] };
    all.push(n); setStore("documents", all); return n;
  },
  deleteDocument: async (id: string): Promise<boolean> => {
    await delay();
    let all = getStore("documents", initialDocuments);
    all = all.filter((d: DocumentRH) => d.id !== id); setStore("documents", all); return true;
  },

  // ─── Paramètres ───
  getParametres: async (): Promise<Parametres> => { await delay(); return getStore("parametres", initialParametres); },
  updateParametres: async (p: Partial<Parametres>): Promise<Parametres> => {
    await delay();
    const current = getStore("parametres", initialParametres);
    const updated = { ...current, ...p };
    setStore("parametres", updated); return updated;
  },

  // ─── Jours fériés ───
  getJoursFeries: async (): Promise<JourFerie[]> => {
    await delay();
    const p = getStore("parametres", initialParametres);
    return p.joursFeries;
  },
  setJoursFeries: async (liste: JourFerie[]): Promise<void> => {
    await delay();
    const p = getStore("parametres", initialParametres);
    p.joursFeries = liste;
    setStore("parametres", p);
  },

  // ─── Export / Import ───
  exportAllData: async (): Promise<string> => {
    await delay();
    const data: Record<string, unknown> = {};
    const keys = ["employees", "conges", "notesFrais", "soldes", "typesConge", "categoriesFrais", "notifications", "documents", "parametres"];
    keys.forEach((k) => { const v = localStorage.getItem(k); if (v) data[k] = JSON.parse(v); });
    return JSON.stringify(data, null, 2);
  },
  importAllData: async (json: string): Promise<boolean> => {
    await delay();
    try {
      const data = JSON.parse(json) as Record<string, unknown>;
      Object.entries(data).forEach(([k, v]) => localStorage.setItem(k, JSON.stringify(v)));
      return true;
    } catch { return false; }
  },

  // ─── Messagerie (Manager ↔ Employé) ───
  getMessages: async (userId: string): Promise<Message[]> => {
    await delay();
    const all = getStore<Message[]>("messages", initialMessages);
    return all
      .filter((m) => m.expediteurId === userId || m.destinataireId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  getConversation: async (userA: string, userB: string): Promise<Message[]> => {
    await delay();
    const all = getStore<Message[]>("messages", initialMessages);
    return all
      .filter((m) =>
        (m.expediteurId === userA && m.destinataireId === userB) ||
        (m.expediteurId === userB && m.destinataireId === userA)
      )
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  },
  sendMessage: async (msg: Omit<Message, "id" | "createdAt" | "lu">): Promise<Message> => {
    await delay();
    const all = getStore<Message[]>("messages", initialMessages);
    const n: Message = { ...msg, id: "m" + Date.now(), lu: false, createdAt: new Date().toISOString().split("T")[0] };
    all.push(n); setStore("messages", all); return n;
  },
  markMessageRead: async (id: string): Promise<void> => {
    await delay();
    const all = getStore<Message[]>("messages", initialMessages);
    const m = all.find((m) => m.id === id);
    if (m) { m.lu = true; setStore("messages", all); }
  },
  countUnreadMessages: async (userId: string): Promise<number> => {
    await delay(50);
    const all = getStore<Message[]>("messages", initialMessages);
    return all.filter((m) => m.destinataireId === userId && !m.lu).length;
  },

  // ─── Affectation Manager (RH/Admin) ───
  updateEmployeManager: async (employeId: string, managerId: string | null): Promise<User | null> => {
    await delay();
    const all = getStore<User[]>("employees", users);
    const idx = all.findIndex((u) => u.id === employeId);
    if (idx < 0) return null;
    all[idx].managerId = managerId;
    setStore("employees", all);
    return all[idx];
  },

  // ─── Groupes (RH) ───
  getGroupes: async (): Promise<Groupe[]> => {
    await delay();
    return getStore<Groupe[]>("groupes", initialGroupes);
  },
  addGroupe: async (g: Omit<Groupe, "id" | "createdAt">): Promise<Groupe> => {
    await delay();
    const all = getStore<Groupe[]>("groupes", initialGroupes);
    // un employé ne peut être que dans un seul groupe : on le retire des autres
    all.forEach((grp) => { grp.employeIds = grp.employeIds.filter((id) => !g.employeIds.includes(id)); });
    const n: Groupe = { ...g, id: "g" + Date.now(), createdAt: new Date().toISOString().split("T")[0] };
    all.push(n);
    setStore("groupes", all);
    // sync managerId sur les employés du groupe
    const emps = getStore<User[]>("employees", users);
    g.employeIds.forEach((eid) => { const e = emps.find((u) => u.id === eid); if (e) e.managerId = g.managerId; });
    setStore("employees", emps);
    return n;
  },
  updateGroupe: async (id: string, data: Partial<Omit<Groupe, "id" | "createdAt">>): Promise<Groupe | null> => {
    await delay();
    const all = getStore<Groupe[]>("groupes", initialGroupes);
    const idx = all.findIndex((g) => g.id === id);
    if (idx < 0) return null;
    // si on change la liste d'employés, retirer ceux-ci des autres groupes
    if (data.employeIds) {
      all.forEach((grp) => {
        if (grp.id !== id) grp.employeIds = grp.employeIds.filter((eid) => !data.employeIds!.includes(eid));
      });
    }
    all[idx] = { ...all[idx], ...data };
    setStore("groupes", all);
    // sync managerId des employés
    const emps = getStore<User[]>("employees", users);
    const finalManager = all[idx].managerId;
    all[idx].employeIds.forEach((eid) => { const e = emps.find((u) => u.id === eid); if (e) e.managerId = finalManager; });
    setStore("employees", emps);
    return all[idx];
  },
  deleteGroupe: async (id: string): Promise<boolean> => {
    await delay();
    let all = getStore<Groupe[]>("groupes", initialGroupes);
    const grp = all.find((g) => g.id === id);
    all = all.filter((g) => g.id !== id);
    setStore("groupes", all);
    // les employés perdent leur manager
    if (grp) {
      const emps = getStore<User[]>("employees", users);
      grp.employeIds.forEach((eid) => { const e = emps.find((u) => u.id === eid); if (e) e.managerId = null; });
      setStore("employees", emps);
    }
    return true;
  },
  assignEmployeToGroupe: async (employeId: string, groupeId: string | null): Promise<void> => {
    await delay();
    const all = getStore<Groupe[]>("groupes", initialGroupes);
    // retirer de tous les groupes
    all.forEach((g) => { g.employeIds = g.employeIds.filter((id) => id !== employeId); });
    let newManagerId: string | null = null;
    if (groupeId) {
      const target = all.find((g) => g.id === groupeId);
      if (target) { target.employeIds.push(employeId); newManagerId = target.managerId; }
    }
    setStore("groupes", all);
    // sync managerId
    const emps = getStore<User[]>("employees", users);
    const e = emps.find((u) => u.id === employeId);
    if (e) { e.managerId = newManagerId; setStore("employees", emps); }
  },
};

// ───────────────────────────────────────────────
// Phase 1 — Recrutement, Mutations, Organigramme
// ───────────────────────────────────────────────
const phase1Api = {
  // ─── Départements ───
  getDepartements: async (): Promise<Departement[]> => { await delay(); return getStore("departements", initialDepartements); },
  addDepartement: async (d: Omit<Departement, "id">): Promise<Departement> => {
    await delay();
    const all = getStore<Departement[]>("departements", initialDepartements);
    const n = { ...d, id: "dep" + Date.now() }; all.push(n); setStore("departements", all); return n;
  },
  deleteDepartement: async (id: string): Promise<boolean> => {
    await delay();
    let all = getStore<Departement[]>("departements", initialDepartements);
    all = all.filter((d) => d.id !== id); setStore("departements", all); return true;
  },

  // ─── Postes ───
  getPostes: async (): Promise<Poste[]> => { await delay(); return getStore("postes", initialPostes); },
  addPoste: async (p: Omit<Poste, "id">): Promise<Poste> => {
    await delay();
    const all = getStore<Poste[]>("postes", initialPostes);
    const n = { ...p, id: "pos" + Date.now() }; all.push(n); setStore("postes", all); return n;
  },
  deletePoste: async (id: string): Promise<boolean> => {
    await delay();
    let all = getStore<Poste[]>("postes", initialPostes);
    all = all.filter((p) => p.id !== id); setStore("postes", all); return true;
  },

  // ─── Offres d'emploi ───
  getOffres: async (): Promise<OffreEmploi[]> => { await delay(); return getStore("offres", initialOffres); },
  addOffre: async (o: Omit<OffreEmploi, "id">): Promise<OffreEmploi> => {
    await delay();
    const all = getStore<OffreEmploi[]>("offres", initialOffres);
    const n = { ...o, id: "off" + Date.now() }; all.push(n); setStore("offres", all); return n;
  },
  updateOffre: async (id: string, data: Partial<OffreEmploi>): Promise<OffreEmploi | null> => {
    await delay();
    const all = getStore<OffreEmploi[]>("offres", initialOffres);
    const idx = all.findIndex((o) => o.id === id);
    if (idx < 0) return null;
    all[idx] = { ...all[idx], ...data }; setStore("offres", all); return all[idx];
  },
  deleteOffre: async (id: string): Promise<boolean> => {
    await delay();
    let all = getStore<OffreEmploi[]>("offres", initialOffres);
    all = all.filter((o) => o.id !== id); setStore("offres", all); return true;
  },

  // ─── Candidats ───
  getCandidats: async (offreId?: string): Promise<Candidat[]> => {
    await delay();
    const all = getStore<Candidat[]>("candidats", initialCandidats);
    return offreId ? all.filter((c) => c.offreId === offreId) : all;
  },
  addCandidat: async (c: Omit<Candidat, "id" | "createdAt">): Promise<Candidat> => {
    await delay();
    const all = getStore<Candidat[]>("candidats", initialCandidats);
    const n: Candidat = { ...c, id: "ca" + Date.now(), createdAt: new Date().toISOString().split("T")[0] };
    all.push(n); setStore("candidats", all); return n;
  },
  updateCandidat: async (id: string, data: Partial<Candidat>): Promise<Candidat | null> => {
    await delay();
    const all = getStore<Candidat[]>("candidats", initialCandidats);
    const idx = all.findIndex((c) => c.id === id);
    if (idx < 0) return null;
    all[idx] = { ...all[idx], ...data }; setStore("candidats", all); return all[idx];
  },
  updateCandidatEtape: async (id: string, etape: EtapeCandidat): Promise<Candidat | null> => {
    await delay();
    const all = getStore<Candidat[]>("candidats", initialCandidats);
    const idx = all.findIndex((c) => c.id === id);
    if (idx < 0) return null;
    all[idx].etape = etape; setStore("candidats", all); return all[idx];
  },
  deleteCandidat: async (id: string): Promise<boolean> => {
    await delay();
    let all = getStore<Candidat[]>("candidats", initialCandidats);
    all = all.filter((c) => c.id !== id); setStore("candidats", all); return true;
  },

  // ─── Mutations / Promotions ───
  getMutations: async (): Promise<Mutation[]> => { await delay(); return getStore("mutations", initialMutations); },
  addMutation: async (m: Omit<Mutation, "id" | "createdAt" | "statut">): Promise<Mutation> => {
    await delay();
    const all = getStore<Mutation[]>("mutations", initialMutations);
    const n: Mutation = { ...m, id: "mut" + Date.now(), statut: "En attente manager", createdAt: new Date().toISOString().split("T")[0] };
    all.push(n); setStore("mutations", all); return n;
  },
  updateMutationStatut: async (id: string, statut: Mutation["statut"]): Promise<Mutation | null> => {
    await delay();
    const all = getStore<Mutation[]>("mutations", initialMutations);
    const idx = all.findIndex((m) => m.id === id);
    if (idx < 0) return null;
    all[idx].statut = statut; setStore("mutations", all); return all[idx];
  },
  deleteMutation: async (id: string): Promise<boolean> => {
    await delay();
    let all = getStore<Mutation[]>("mutations", initialMutations);
    all = all.filter((m) => m.id !== id); setStore("mutations", all); return true;
  },
};
Object.assign(mockApi, phase1Api);

// Re-export typé pour que TypeScript voie les nouvelles méthodes.
export type MockApi = typeof mockApi & typeof phase1Api;
export const api = mockApi as MockApi;
