export type UserRole = "ADMIN" | "RH" | "MANAGER" | "EMPLOYE";

export interface User {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  password: string;
  role: "ADMIN" | "RH" | "MANAGER" | "EMPLOYE";
  managerId?: string | null;
  dateEmbauche: string;
  telephone?: string;
  dateNaissance?: string;
  poste?: string;
  cni?: string;
  adresse?: string;
}

export interface TypeConge {
  id: string;
  nom: string;
  joursAnnuels: number;
  deductible: boolean; // false = maladie ne déduit pas (optionnel)
}

export interface CategorieFrais {
  id: string;
  nom: string;
  plafond: number;
}

export interface SoldeConge {
  userId: string;
  typeCongeId: string;
  annee: number;
  soldeInitial: number;
  soldePris: number;
  soldeRestant: number;
}

export interface DemandeConge {
  id: string;
  userId: string;
  typeCongeId: string;
  dateDebut: string;
  dateFin: string;
  nbJours: number;
  motif: string;
  statut: "En attente" | "Validé manager" | "Validé RH" | "Validé" | "Refusé";
  createdAt: string;
}

export interface NoteFrais {
  id: string;
  userId: string;
  categorieId: string;
  montant: number;
  motif: string;
  justificatif: string;
  statut: "En attente" | "Validé manager" | "Validé RH" | "Remboursé" | "Refusé";
  dateRemboursement: string | null;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  message: string;
  type: "conge" | "frais" | "document" | "rappel";
  lue: boolean;
  createdAt: string;
}

export interface DocumentRH {
  id: string;
  userId: string | null; // null = global
  nom: string;
  type: "contrat" | "avenant" | "attestation" | "certificat" | "reglement";
  url: string;
  createdAt: string;
}

export interface JourFerie {
  date: string;
  libelle: string;
}

export interface Message {
  id: string;
  expediteurId: string;
  destinataireId: string;
  contenu: string;
  fichierNom?: string;
  fichierUrl?: string;
  type: "message" | "ordre" | "fichier";
  lu: boolean;
  createdAt: string;
}

export interface Groupe {
  id: string;
  nom: string;
  managerId: string;
  employeIds: string[];
  createdAt: string;
}

export interface WorkflowConfig {
  niveauxValidationConges: 1 | 2;
  niveauxValidationFrais: 1 | 2;
}

export interface Parametres {
  // 1. Informations générales
  nomEntreprise: string;
  logo: string;
  emailContact: string;
  adresse: string;
  siret: string;
  // 2. Workflow
  workflow: WorkflowConfig;
  seuilAutoValidationFrais: number;
  autoValidationConges: boolean;
  // 3. Jours fériés
  joursFeries: JourFerie[];
  // 4. (plafonds in categoriesFrais)
  // 5. Règles soldes
  acquisitionMensuelleCP: number;
  reportMaxCP: number;
  periodeReference: number; // mois de début (1=jan)
  // 6. Notifications
  emailsActifs: boolean;
  emailExpéditeur: string;
  smtpHost: string;
  evenementsNotifies: string[];
  // 7. Upload
  tailleMaxUploadMo: number;
  typesAutorises: string[];
  // 9. Apparence
  couleurPrincipale: "or" | "argent";
}

// ──────────── Recrutement ────────────
export interface OffreEmploi {
  id: string;
  titre: string;
  description: string;
  service: string;
  typeContrat: "CDI" | "CDD" | "Stage" | "Alternance" | "Freelance";
  datePublication: string;
  statut: "Ouverte" | "Fermée";
}

export type EtapeCandidat =
  | "Sourcing"
  | "Présélection"
  | "Entretien"
  | "Test"
  | "Évaluation"
  | "Accepté"
  | "Refusé";

export interface Candidat {
  id: string;
  offreId: string;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  cvUrl?: string;
  lettreUrl?: string;
  etape: EtapeCandidat;
  notes: string;
  dateEntretien?: string;
  scoreTest?: number;
  createdAt: string;
}

// ──────────── Mutations / Promotions ────────────
export type StatutMutation =
  | "En attente manager"
  | "Validé manager"
  | "Validé RH"
  | "Validé"
  | "Refusé";

export interface Mutation {
  id: string;
  userId: string;          // employé concerné
  initiateurId: string;    // qui a fait la demande
  type: "Mutation" | "Promotion";
  posteActuel: string;
  posteVise: string;
  departementVise?: string;
  motif: string;
  dateSouhaitee: string;
  impactSalarial?: number; // pour promotion
  statut: StatutMutation;
  createdAt: string;
}

// ──────────── Départements / Postes ────────────
export interface Departement {
  id: string;
  nom: string;
  description?: string;
}
export interface Poste {
  id: string;
  nom: string;
  departementId: string;
}

// ──────────── Users ────────────
export const users: User[] = [
  { id: "1", nom: "Dupont", prenom: "Marie", email: "admin@rh.com", password: "admin123", role: "ADMIN", managerId: null, dateEmbauche: "2018-01-15" },
  { id: "2", nom: "Faure", prenom: "Nicolas", email: "nicolas.faure@rh.com", password: "pass123", role: "ADMIN", managerId: null, dateEmbauche: "2019-06-01" },
  { id: "3", nom: "Leroy", prenom: "Thomas", email: "thomas.leroy@rh.com", password: "pass123", role: "RH", managerId: "1", dateEmbauche: "2020-01-10" },
  { id: "4", nom: "Garcia", prenom: "Isabelle", email: "isabelle.garcia@rh.com", password: "pass123", role: "RH", managerId: "1", dateEmbauche: "2020-09-15" },
  { id: "5", nom: "Martin", prenom: "Pierre", email: "pierre.martin@rh.com", password: "pass123", role: "MANAGER", managerId: "1", dateEmbauche: "2020-06-01" },
  { id: "6", nom: "Rousseau", prenom: "Claire", email: "claire.rousseau@rh.com", password: "pass123", role: "MANAGER", managerId: "1", dateEmbauche: "2021-03-01" },
  { id: "7", nom: "Bernard", prenom: "Sophie", email: "sophie.bernard@rh.com", password: "pass123", role: "EMPLOYE", managerId: "5", dateEmbauche: "2021-09-12" },
  { id: "8", nom: "Moreau", prenom: "Julie", email: "julie.moreau@rh.com", password: "pass123", role: "EMPLOYE", managerId: "5", dateEmbauche: "2022-03-20" },
  { id: "9", nom: "Petit", prenom: "Lucas", email: "lucas.petit@rh.com", password: "pass123", role: "EMPLOYE", managerId: "6", dateEmbauche: "2023-01-05" },
  { id: "10", nom: "Dubois", prenom: "Emma", email: "emma.dubois@rh.com", password: "pass123", role: "EMPLOYE", managerId: "6", dateEmbauche: "2023-06-15" },
];

// ──────────── Types de congé ────────────
export const typesConge: TypeConge[] = [
  { id: "tc1", nom: "Congés payés", joursAnnuels: 25, deductible: true },
  { id: "tc2", nom: "RTT", joursAnnuels: 12, deductible: true },
  { id: "tc3", nom: "Sans solde", joursAnnuels: 0, deductible: false },
  { id: "tc4", nom: "Maladie", joursAnnuels: 10, deductible: false },
];

// ──────────── Catégories de frais ────────────
export const categoriesFrais: CategorieFrais[] = [
  { id: "cf1", nom: "Restaurant", plafond: 20 },
  { id: "cf2", nom: "Carburant", plafond: 50 },
  { id: "cf3", nom: "Hébergement", plafond: 120 },
  { id: "cf4", nom: "Transport public", plafond: 100 },
];

// ──────────── Soldes de congés ────────────
export const initialSoldes: SoldeConge[] = users
  .filter((u) => u.role === "EMPLOYE" || u.role === "MANAGER" || u.role === "RH" || u.role === "ADMIN")
  .flatMap((u) =>
    typesConge.filter((t) => t.deductible).map((t) => ({
      userId: u.id,
      typeCongeId: t.id,
      annee: 2026,
      soldeInitial: t.joursAnnuels,
      soldePris: 0,
      soldeRestant: t.joursAnnuels,
    }))
  );

// ──────────── Demandes de congé (10+) ────────────
export const initialConges: DemandeConge[] = [
  { id: "c1", userId: "7", typeCongeId: "tc1", dateDebut: "2026-05-01", dateFin: "2026-05-10", nbJours: 8, motif: "Vacances familiales", statut: "Validé", createdAt: "2026-04-01" },
  { id: "c2", userId: "7", typeCongeId: "tc2", dateDebut: "2026-04-20", dateFin: "2026-04-21", nbJours: 2, motif: "RDV personnel", statut: "En attente", createdAt: "2026-04-10" },
  { id: "c3", userId: "5", typeCongeId: "tc4", dateDebut: "2026-03-15", dateFin: "2026-03-18", nbJours: 4, motif: "Grippe", statut: "Validé", createdAt: "2026-03-14" },
  { id: "c4", userId: "8", typeCongeId: "tc3", dateDebut: "2026-06-01", dateFin: "2026-06-05", nbJours: 5, motif: "Projet personnel", statut: "Refusé", createdAt: "2026-04-05" },
  { id: "c5", userId: "8", typeCongeId: "tc1", dateDebut: "2026-07-10", dateFin: "2026-07-20", nbJours: 9, motif: "Vacances été", statut: "En attente", createdAt: "2026-04-12" },
  { id: "c6", userId: "9", typeCongeId: "tc1", dateDebut: "2026-08-01", dateFin: "2026-08-14", nbJours: 10, motif: "Vacances août", statut: "Validé manager", createdAt: "2026-05-01" },
  { id: "c7", userId: "10", typeCongeId: "tc2", dateDebut: "2026-04-25", dateFin: "2026-04-25", nbJours: 1, motif: "RDV médical", statut: "Validé", createdAt: "2026-04-15" },
  { id: "c8", userId: "3", typeCongeId: "tc1", dateDebut: "2026-06-15", dateFin: "2026-06-20", nbJours: 4, motif: "Mariage ami", statut: "En attente", createdAt: "2026-05-10" },
  { id: "c9", userId: "5", typeCongeId: "tc1", dateDebut: "2026-09-01", dateFin: "2026-09-05", nbJours: 5, motif: "Rentrée enfants", statut: "Validé RH", createdAt: "2026-06-01" },
  { id: "c10", userId: "9", typeCongeId: "tc4", dateDebut: "2026-04-28", dateFin: "2026-04-30", nbJours: 3, motif: "Maladie", statut: "Validé", createdAt: "2026-04-28" },
  { id: "c11", userId: "1", typeCongeId: "tc1", dateDebut: "2026-12-23", dateFin: "2026-12-31", nbJours: 7, motif: "Fêtes de fin d'année", statut: "Validé", createdAt: "2026-10-01" },
];

// ──────────── Notes de frais (10+) ────────────
export const initialNotesFrais: NoteFrais[] = [
  { id: "n1", userId: "7", categorieId: "cf1", montant: 18.5, motif: "Déjeuner client", justificatif: "https://example.com/r1.pdf", statut: "Remboursé", dateRemboursement: "2026-03-20", createdAt: "2026-03-10" },
  { id: "n2", userId: "5", categorieId: "cf2", montant: 45, motif: "Déplacement Lyon", justificatif: "https://example.com/r2.pdf", statut: "En attente", dateRemboursement: null, createdAt: "2026-04-02" },
  { id: "n3", userId: "8", categorieId: "cf4", montant: 22, motif: "Métro siège", justificatif: "https://example.com/r3.pdf", statut: "En attente", dateRemboursement: null, createdAt: "2026-04-08" },
  { id: "n4", userId: "7", categorieId: "cf3", montant: 130, motif: "Hôtel séminaire", justificatif: "https://example.com/r4.pdf", statut: "Refusé", dateRemboursement: null, createdAt: "2026-03-25" },
  { id: "n5", userId: "9", categorieId: "cf1", montant: 15, motif: "Déjeuner équipe", justificatif: "https://example.com/r5.pdf", statut: "Validé manager", dateRemboursement: null, createdAt: "2026-04-15" },
  { id: "n6", userId: "10", categorieId: "cf2", montant: 60, motif: "Déplacement Marseille", justificatif: "https://example.com/r6.pdf", statut: "Validé RH", dateRemboursement: null, createdAt: "2026-04-18" },
  { id: "n7", userId: "5", categorieId: "cf3", montant: 95, motif: "Hôtel formation", justificatif: "https://example.com/r7.pdf", statut: "Remboursé", dateRemboursement: "2026-04-10", createdAt: "2026-04-01" },
  { id: "n8", userId: "3", categorieId: "cf4", montant: 35, motif: "Train Paris", justificatif: "https://example.com/r8.pdf", statut: "En attente", dateRemboursement: null, createdAt: "2026-04-20" },
  { id: "n9", userId: "8", categorieId: "cf1", montant: 25, motif: "Déjeuner prospect", justificatif: "https://example.com/r9.pdf", statut: "Validé manager", dateRemboursement: null, createdAt: "2026-04-22" },
  { id: "n10", userId: "9", categorieId: "cf2", montant: 40, motif: "Essence visite client", justificatif: "https://example.com/r10.pdf", statut: "En attente", dateRemboursement: null, createdAt: "2026-04-25" },
  { id: "n11", userId: "1", categorieId: "cf3", montant: 110, motif: "Séminaire direction", justificatif: "https://example.com/r11.pdf", statut: "Remboursé", dateRemboursement: "2026-03-15", createdAt: "2026-03-05" },
];

// ──────────── Notifications ────────────
export const initialNotifications: Notification[] = [
  { id: "notif1", userId: "5", message: "Nouvelle demande de congé de Sophie Bernard à valider", type: "conge", lue: false, createdAt: "2026-04-10" },
  { id: "notif2", userId: "7", message: "Votre congé du 01/05 au 10/05 a été validé", type: "conge", lue: false, createdAt: "2026-04-02" },
  { id: "notif3", userId: "3", message: "3 notes de frais en attente de validation RH", type: "frais", lue: false, createdAt: "2026-04-20" },
  { id: "notif4", userId: "9", message: "Votre contrat de travail expire dans 30 jours", type: "document", lue: false, createdAt: "2026-04-15" },
  { id: "notif5", userId: "8", message: "Votre solde de RTT est faible (2 jours restants)", type: "rappel", lue: true, createdAt: "2026-04-18" },
  { id: "notif6", userId: "1", message: "5 demandes de congé en attente de validation", type: "conge", lue: false, createdAt: "2026-04-12" },
  { id: "notif7", userId: "5", message: "Note de frais de Lucas Petit validée", type: "frais", lue: true, createdAt: "2026-04-16" },
];

// ──────────── Documents RH ────────────
export const initialDocuments: DocumentRH[] = [
  { id: "d1", userId: "7", nom: "Contrat de travail - Sophie Bernard", type: "contrat", url: "https://example.com/contrat_sophie.pdf", createdAt: "2021-09-12" },
  { id: "d2", userId: "8", nom: "Contrat de travail - Julie Moreau", type: "contrat", url: "https://example.com/contrat_julie.pdf", createdAt: "2022-03-20" },
  { id: "d3", userId: "7", nom: "Attestation de salaire - Sophie Bernard", type: "attestation", url: "https://example.com/att_sophie.pdf", createdAt: "2026-01-15" },
  { id: "d4", userId: null, nom: "Règlement intérieur 2026", type: "reglement", url: "https://example.com/reglement_2026.pdf", createdAt: "2026-01-01" },
  { id: "d5", userId: "9", nom: "Contrat CDD - Lucas Petit", type: "contrat", url: "https://example.com/contrat_lucas.pdf", createdAt: "2023-01-05" },
  { id: "d6", userId: "5", nom: "Avenant télétravail - Pierre Martin", type: "avenant", url: "https://example.com/avenant_pierre.pdf", createdAt: "2024-06-01" },
];

// ──────────── Jours fériés ────────────
export const initialJoursFeries: JourFerie[] = [
  { date: "2026-01-01", libelle: "Jour de l'an" },
  { date: "2026-04-06", libelle: "Lundi de Pâques" },
  { date: "2026-05-01", libelle: "Fête du travail" },
  { date: "2026-05-08", libelle: "Victoire 1945" },
  { date: "2026-05-14", libelle: "Ascension" },
  { date: "2026-05-25", libelle: "Lundi de Pentecôte" },
  { date: "2026-07-14", libelle: "Fête nationale" },
  { date: "2026-08-15", libelle: "Assomption" },
  { date: "2026-11-01", libelle: "Toussaint" },
  { date: "2026-11-11", libelle: "Armistice" },
  { date: "2026-12-25", libelle: "Noël" },
];

// ──────────── Messages (Manager ↔ Employé) ────────────
export const initialMessages: Message[] = [
  { id: "m1", expediteurId: "5", destinataireId: "7", contenu: "Bonjour Sophie, peux-tu me transmettre ton rapport hebdo avant vendredi ?", type: "ordre", lu: false, createdAt: "2026-04-18" },
  { id: "m2", expediteurId: "5", destinataireId: "8", contenu: "Bravo pour la présentation client !", type: "message", lu: true, createdAt: "2026-04-15" },
  { id: "m3", expediteurId: "6", destinataireId: "9", contenu: "Réunion équipe lundi 9h, merci de confirmer ta présence.", type: "ordre", lu: false, createdAt: "2026-04-19" },
  { id: "m4", expediteurId: "6", destinataireId: "10", contenu: "Voici le nouveau process à suivre.", fichierNom: "process_v2.pdf", fichierUrl: "https://example.com/process.pdf", type: "fichier", lu: false, createdAt: "2026-04-17" },
  { id: "m5", expediteurId: "7", destinataireId: "5", contenu: "Bien reçu, je m'en occupe.", type: "message", lu: true, createdAt: "2026-04-18" },
];

// ──────────── Groupes (RH) ────────────
// Un groupe = 1 manager + N employés. Le managerId de chaque employé est synchronisé
// automatiquement avec le manager du groupe (cf. mockApi.assignEmployeToGroupe).
export const initialGroupes: Groupe[] = [
  { id: "g1", nom: "Équipe Marketing", managerId: "5", employeIds: ["7", "8"], createdAt: "2024-01-15" },
  { id: "g2", nom: "Équipe Tech", managerId: "6", employeIds: ["9", "10"], createdAt: "2024-02-01" },
];

// ──────────── Paramètres ────────────
export const initialParametres: Parametres = {
  nomEntreprise: "MonEntreprise SAS",
  logo: "",
  emailContact: "contact@monentreprise.com",
  adresse: "12 rue de la Paix, 75002 Paris",
  siret: "123 456 789 00012",
  workflow: { niveauxValidationConges: 2, niveauxValidationFrais: 2 },
  seuilAutoValidationFrais: 30,
  autoValidationConges: false,
  joursFeries: initialJoursFeries,
  acquisitionMensuelleCP: 2.08,
  reportMaxCP: 5,
  periodeReference: 1,
  emailsActifs: true,
  emailExpéditeur: "rh@monentreprise.com",
  smtpHost: "smtp.monentreprise.com",
  evenementsNotifies: ["conge_demande", "conge_valide", "frais_demande", "frais_rembourse", "document_expire"],
  tailleMaxUploadMo: 10,
  typesAutorises: ["pdf", "jpg", "png", "docx", "xlsx"],
  couleurPrincipale: "or",
};

// ──────────── Départements / Postes ────────────
export const initialDepartements: Departement[] = [
  { id: "dep1", nom: "Direction", description: "Direction générale" },
  { id: "dep2", nom: "Marketing", description: "Communication & marketing digital" },
  { id: "dep3", nom: "Tech", description: "Développement & infrastructure" },
  { id: "dep4", nom: "Ressources Humaines", description: "Gestion du personnel" },
  { id: "dep5", nom: "Commercial", description: "Vente et relation client" },
];
export const initialPostes: Poste[] = [
  { id: "pos1", nom: "Directeur Général", departementId: "dep1" },
  { id: "pos2", nom: "Responsable Marketing", departementId: "dep2" },
  { id: "pos3", nom: "Chargé Marketing", departementId: "dep2" },
  { id: "pos4", nom: "Lead Developer", departementId: "dep3" },
  { id: "pos5", nom: "Développeur Full-stack", departementId: "dep3" },
  { id: "pos6", nom: "Responsable RH", departementId: "dep4" },
  { id: "pos7", nom: "Chargé RH", departementId: "dep4" },
  { id: "pos8", nom: "Commercial Senior", departementId: "dep5" },
];

// ──────────── Offres d'emploi ────────────
export const initialOffres: OffreEmploi[] = [
  { id: "off1", titre: "Développeur React Senior", description: "Rejoignez notre équipe Tech pour bâtir nos produits SaaS.", service: "Tech", typeContrat: "CDI", datePublication: "2026-03-15", statut: "Ouverte" },
  { id: "off2", titre: "Chargé(e) de Marketing Digital", description: "Pilotez nos campagnes d'acquisition multi-canaux.", service: "Marketing", typeContrat: "CDI", datePublication: "2026-04-01", statut: "Ouverte" },
  { id: "off3", titre: "Stagiaire Data Analyst", description: "Stage de 6 mois en analyse de données RH.", service: "RH", typeContrat: "Stage", datePublication: "2026-04-10", statut: "Ouverte" },
  { id: "off4", titre: "Commercial B2B", description: "Développez le portefeuille clients grands comptes.", service: "Commercial", typeContrat: "CDI", datePublication: "2026-02-20", statut: "Fermée" },
];

// ──────────── Candidats ────────────
export const initialCandidats: Candidat[] = [
  { id: "ca1", offreId: "off1", nom: "Lambert", prenom: "Hugo", email: "hugo.lambert@mail.com", telephone: "0612345678", cvUrl: "https://example.com/cv_hugo.pdf", etape: "Entretien", notes: "Profil très solide, 6 ans d'expérience React.", dateEntretien: "2026-04-25", createdAt: "2026-03-20" },
  { id: "ca2", offreId: "off1", nom: "Sanchez", prenom: "Léa", email: "lea.sanchez@mail.com", cvUrl: "https://example.com/cv_lea.pdf", etape: "Test", notes: "Bon test technique, à confirmer.", scoreTest: 16, createdAt: "2026-03-25" },
  { id: "ca3", offreId: "off2", nom: "Bertin", prenom: "Marc", email: "marc.bertin@mail.com", etape: "Présélection", notes: "Profil junior intéressant.", createdAt: "2026-04-05" },
  { id: "ca4", offreId: "off1", nom: "Nguyen", prenom: "An", email: "an.nguyen@mail.com", etape: "Sourcing", notes: "Sourcé via LinkedIn.", createdAt: "2026-04-12" },
  { id: "ca5", offreId: "off2", nom: "Roux", prenom: "Julie", email: "julie.roux@mail.com", etape: "Évaluation", notes: "Excellente expérience, attente décision.", scoreTest: 18, createdAt: "2026-04-02" },
  { id: "ca6", offreId: "off3", nom: "Diallo", prenom: "Aïssa", email: "aissa.diallo@mail.com", etape: "Accepté", notes: "Démarrage prévu en juin.", createdAt: "2026-04-15" },
  { id: "ca7", offreId: "off4", nom: "Costa", prenom: "Bruno", email: "bruno.costa@mail.com", etape: "Refusé", notes: "Profil trop junior pour le poste.", createdAt: "2026-03-01" },
];

// ──────────── Mutations / Promotions ────────────
export const initialMutations: Mutation[] = [
  { id: "mut1", userId: "7", initiateurId: "7", type: "Promotion", posteActuel: "Chargé Marketing", posteVise: "Responsable Marketing", motif: "3 ans d'ancienneté, résultats au-dessus des objectifs.", dateSouhaitee: "2026-07-01", impactSalarial: 350, statut: "Validé manager", createdAt: "2026-04-10" },
  { id: "mut2", userId: "9", initiateurId: "6", type: "Mutation", posteActuel: "Développeur Full-stack", posteVise: "Lead Developer", departementVise: "Tech", motif: "Renforcement du leadership tech.", dateSouhaitee: "2026-06-15", statut: "En attente manager", createdAt: "2026-04-18" },
  { id: "mut3", userId: "8", initiateurId: "8", type: "Mutation", posteActuel: "Chargé Marketing", posteVise: "Commercial Senior", departementVise: "Commercial", motif: "Souhait de réorientation.", dateSouhaitee: "2026-09-01", statut: "Validé RH", createdAt: "2026-03-28" },
  { id: "mut4", userId: "10", initiateurId: "10", type: "Promotion", posteActuel: "Développeur Full-stack", posteVise: "Lead Developer", motif: "Évolution naturelle.", dateSouhaitee: "2026-08-01", impactSalarial: 500, statut: "Validé", createdAt: "2026-02-15" },
];
