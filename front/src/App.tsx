import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/context/AuthContext";

import Login from "@/pages/Login";
import NotFound from "@/pages/NotFound";

// Layouts
import AdminLayout from "@/layouts/AdminLayout";
import RHLayout from "@/layouts/RHLayout";
import ManagerLayout from "@/layouts/ManagerLayout";
import EmployeLayout from "@/layouts/EmployeLayout";

// Admin pages
import AdminDashboard from "@/pages/admin/Dashboard";
import AdminEmployesList from "@/pages/admin/EmployesList";
import AdminCongesList from "@/pages/admin/CongesList";
import AdminNotesFraisList from "@/pages/admin/NotesFraisList";
import AdminSoldesConges from "@/pages/admin/SoldesConges";
import TypesConge from "@/pages/admin/TypesConge";
import CategoriesFrais from "@/pages/admin/CategoriesFrais";
import WorkflowParam from "@/pages/admin/WorkflowParam";
import AdminDocuments from "@/pages/admin/Documents";
import AdminParametres from "@/pages/admin/JourFeries";
import AdminProfile from "@/pages/admin/Profile";
import AdminOffresEmploi from "@/pages/admin/recrutement/OffresEmploi";
import AdminCandidats from "@/pages/admin/recrutement/Candidats";
import AdminMutations from "@/pages/admin/MutationsPromotions";
import AdminOrganigramme from "@/pages/admin/Organigramme";
import AdminSanteSecurite from "@/pages/admin/SanteSecurite";
import AdminDeparts from "@/pages/admin/Departs";
import AdminDepensesRH from "@/pages/admin/DepensesRH";
import AdminMessagerie from "@/pages/admin/Messagerie";
import AdminCalendrier from "@/pages/admin/Calendrier";
import AdminContrats from "@/pages/admin/Contrats";
import AdminPaieList from "@/pages/admin/PaieList";
import AdminGroupes from "@/pages/admin/groupe";

// RH pages
import RHDashboard from "@/pages/rh/Dashboard";
import RHEmployesList from "@/pages/rh/EmployesList";
import RHCongesList from "@/pages/rh/CongesList";
import RHNotesFraisList from "@/pages/rh/NotesFraisList";
import RHSoldesConges from "@/pages/rh/SoldesConges";
import RHDocuments from "@/pages/rh/Documents";
import RHProfile from "@/pages/rh/Profile";
import RHGroupes from "@/pages/rh/Groupes";
import RHOffresEmploi from "@/pages/rh/recrutement/OffresEmploi";
import RHCandidats from "@/pages/rh/recrutement/Candidats";
import RHMutations from "@/pages/rh/MutationsPromotions";
import RHOrganigramme from "@/pages/rh/Organigramme";
import RHPaie from "@/pages/rh/PaieList";
import RHContrats from "@/pages/rh/Contrats";
import RHMessagerie from "@/pages/rh/Messagerie";
import RHSanteSecurite from "@/pages/rh/SanteSecurite";
import RHDeparts from "@/pages/rh/Departs";
import RHCalendrierAbsences from "@/pages/rh/CalendrierAbsences";
import RHDDepensesRH from "@/pages/rh/DepensesRH";

// Manager pages
import ManagerDashboard from "@/pages/manager/Dashboard";
import ManagerCongesList from "@/pages/manager/CongesList";
import ManagerNotesFraisList from "@/pages/manager/NotesFraisList";
import ManagerSoldesConges from "@/pages/manager/SoldesConges";
import ManagerProfile from "@/pages/manager/Profile";
import ManagerMessagerie from "@/pages/manager/Messagerie";
import ManagerMutations from "@/pages/manager/MutationsPromotions";
import ManagerOrganigramme from "@/pages/manager/Organigramme";
import ManagerMonEquipe from "@/pages/manager/MonEquipe";
import ManagerDocuments from "@/pages/manager/Document"; // 👈 AJOUT

// Employe pages
import EmployeDashboard from "@/pages/employe/Dashboard";
import EmployeCongesList from "@/pages/employe/CongesList";
import EmployeNotesFraisList from "@/pages/employe/NotesFraisList";
import EmployeSoldeConge from "@/pages/employe/SoldeConge";
import EmployeDocuments from "@/pages/employe/Documents";
import EmployeProfile from "@/pages/employe/Profile";
import EmployeMessagerie from "@/pages/employe/Messagerie";
import EmployeMutations from "@/pages/employe/MutationsPromotions";
import EmployeOrganigramme from "@/pages/employe/Organigramme";

const queryClient = new QueryClient();

// Composant de protection des routes
const ProtectedRoute = ({ children, allowedRoles }: { children: JSX.Element; allowedRoles: string[] }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    switch (user.role) {
      case "ADMIN":
        return <Navigate to="/admin/dashboard" replace />;
      case "RH":
        return <Navigate to="/rh/dashboard" replace />;
      case "MANAGER":
        return <Navigate to="/manager/dashboard" replace />;
      default:
        return <Navigate to="/employe/dashboard" replace />;
    }
  }

  return children;
};

// Redirection à la racine
const RootRedirect = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  switch (user.role) {
    case "ADMIN":
      return <Navigate to="/admin/dashboard" replace />;
    case "RH":
      return <Navigate to="/rh/dashboard" replace />;
    case "MANAGER":
      return <Navigate to="/manager/dashboard" replace />;
    default:
      return <Navigate to="/employe/dashboard" replace />;
  }
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Routes publiques */}
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<RootRedirect />} />
            <Route path="/dashboard" element={<RootRedirect />} />

            {/* ========== ADMIN ROUTES ========== */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={["ADMIN"]}>
                  <AdminLayout title="Dashboard">
                    <AdminDashboard />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/employes"
              element={
                <ProtectedRoute allowedRoles={["ADMIN"]}>
                  <AdminLayout title="Employés">
                    <AdminEmployesList />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/conges"
              element={
                <ProtectedRoute allowedRoles={["ADMIN"]}>
                  <AdminLayout title="Congés">
                    <AdminCongesList />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/notes-frais"
              element={
                <ProtectedRoute allowedRoles={["ADMIN"]}>
                  <AdminLayout title="Notes de frais">
                    <AdminNotesFraisList />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/soldes"
              element={
                <ProtectedRoute allowedRoles={["ADMIN"]}>
                  <AdminLayout title="Soldes congés">
                    <AdminSoldesConges />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/types-conge"
              element={
                <ProtectedRoute allowedRoles={["ADMIN"]}>
                  <AdminLayout title="Types de congé">
                    <TypesConge />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/categories-frais"
              element={
                <ProtectedRoute allowedRoles={["ADMIN"]}>
                  <AdminLayout title="Catégories frais">
                    <CategoriesFrais />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/workflow"
              element={
                <ProtectedRoute allowedRoles={["ADMIN"]}>
                  <AdminLayout title="Workflow">
                    <WorkflowParam />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/documents"
              element={
                <ProtectedRoute allowedRoles={["ADMIN"]}>
                  <AdminLayout title="Documents">
                    <AdminDocuments />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/parametres"
              element={
                <ProtectedRoute allowedRoles={["ADMIN"]}>
                  <AdminLayout title="Paramètres">
                    <AdminParametres />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/profil"
              element={
                <ProtectedRoute allowedRoles={["ADMIN"]}>
                  <AdminLayout title="Profil">
                    <AdminProfile />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/recrutement/offres"
              element={
                <ProtectedRoute allowedRoles={["ADMIN"]}>
                  <AdminLayout title="Offres d'emploi">
                    <AdminOffresEmploi />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/recrutement/candidats"
              element={
                <ProtectedRoute allowedRoles={["ADMIN"]}>
                  <AdminLayout title="Candidats">
                    <AdminCandidats />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/mutations"
              element={
                <ProtectedRoute allowedRoles={["ADMIN"]}>
                  <AdminLayout title="Mutations & Promotions">
                    <AdminMutations />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/organigramme"
              element={
                <ProtectedRoute allowedRoles={["ADMIN"]}>
                  <AdminLayout title="Organigramme">
                    <AdminOrganigramme />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/sante-securite"
              element={
                <ProtectedRoute allowedRoles={["ADMIN"]}>
                  <AdminLayout title="Santé & Sécurité">
                    <AdminSanteSecurite />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/departs"
              element={
                <ProtectedRoute allowedRoles={["ADMIN"]}>
                  <AdminLayout title="Départs">
                    <AdminDeparts />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/depenses-rh"
              element={
                <ProtectedRoute allowedRoles={["ADMIN"]}>
                  <AdminLayout title="Dépenses RH">
                    <AdminDepensesRH />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/messagerie"
              element={
                <ProtectedRoute allowedRoles={["ADMIN"]}>
                  <AdminLayout title="Messagerie">
                    <AdminMessagerie />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/calendrier"
              element={
                <ProtectedRoute allowedRoles={["ADMIN"]}>
                  <AdminLayout title="Calendrier des congés">
                    <AdminCalendrier />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/contrats"
              element={
                <ProtectedRoute allowedRoles={["ADMIN"]}>
                  <AdminLayout title="Contrats">
                    <AdminContrats />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/paie"
              element={
                <ProtectedRoute allowedRoles={["ADMIN"]}>
                  <AdminLayout title="Paiement">
                    <AdminPaieList />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/groupes"
              element={
                <ProtectedRoute allowedRoles={["ADMIN"]}>
                  <AdminLayout title="Groupes">
                    <AdminGroupes />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />

            {/* ========== RH ROUTES ========== */}
            <Route
              path="/rh/dashboard"
              element={
                <ProtectedRoute allowedRoles={["RH"]}>
                  <RHLayout title="Dashboard">
                    <RHDashboard />
                  </RHLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/rh/employes"
              element={
                <ProtectedRoute allowedRoles={["RH"]}>
                  <RHLayout title="Employés">
                    <RHEmployesList />
                  </RHLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/rh/groupes"
              element={
                <ProtectedRoute allowedRoles={["RH"]}>
                  <RHLayout title="Groupes">
                    <RHGroupes />
                  </RHLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/rh/conges"
              element={
                <ProtectedRoute allowedRoles={["RH"]}>
                  <RHLayout title="Congés">
                    <RHCongesList />
                  </RHLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/rh/notes-frais"
              element={
                <ProtectedRoute allowedRoles={["RH"]}>
                  <RHLayout title="Notes de frais">
                    <RHNotesFraisList />
                  </RHLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/rh/soldes"
              element={
                <ProtectedRoute allowedRoles={["RH"]}>
                  <RHLayout title="Soldes congés">
                    <RHSoldesConges />
                  </RHLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/rh/documents"
              element={
                <ProtectedRoute allowedRoles={["RH"]}>
                  <RHLayout title="Documents">
                    <RHDocuments />
                  </RHLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/rh/profil"
              element={
                <ProtectedRoute allowedRoles={["RH"]}>
                  <RHLayout title="Profil">
                    <RHProfile />
                  </RHLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/rh/recrutement/offres"
              element={
                <ProtectedRoute allowedRoles={["RH"]}>
                  <RHLayout title="Offres d'emploi">
                    <RHOffresEmploi />
                  </RHLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/rh/recrutement/candidats"
              element={
                <ProtectedRoute allowedRoles={["RH"]}>
                  <RHLayout title="Candidats">
                    <RHCandidats />
                  </RHLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/rh/mutations"
              element={
                <ProtectedRoute allowedRoles={["RH"]}>
                  <RHLayout title="Mutations & Promotions">
                    <RHMutations />
                  </RHLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/rh/organigramme"
              element={
                <ProtectedRoute allowedRoles={["RH"]}>
                  <RHLayout title="Organigramme">
                    <RHOrganigramme />
                  </RHLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/rh/paie"
              element={
                <ProtectedRoute allowedRoles={["RH"]}>
                  <RHLayout title="Paie">
                    <RHPaie />
                  </RHLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/rh/contrats"
              element={
                <ProtectedRoute allowedRoles={["RH"]}>
                  <RHLayout title="Contrats">
                    <RHContrats />
                  </RHLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/rh/messagerie"
              element={
                <ProtectedRoute allowedRoles={["RH"]}>
                  <RHLayout title="Messagerie">
                    <RHMessagerie />
                  </RHLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/rh/sante-securite"
              element={
                <ProtectedRoute allowedRoles={["RH"]}>
                  <RHLayout title="Santé & Sécurité">
                    <RHSanteSecurite />
                  </RHLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/rh/departs"
              element={
                <ProtectedRoute allowedRoles={["RH"]}>
                  <RHLayout title="Départs">
                    <RHDeparts />
                  </RHLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/rh/calendrier-absences"
              element={
                <ProtectedRoute allowedRoles={["RH"]}>
                  <RHLayout title="Calendrier absences">
                    <RHCalendrierAbsences />
                  </RHLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/rh/depenses-rh"
              element={
                <ProtectedRoute allowedRoles={["RH"]}>
                  <RHLayout title="Dépenses RH">
                    <RHDDepensesRH />
                  </RHLayout>
                </ProtectedRoute>
              }
            />

            {/* ========== MANAGER ROUTES ========== */}
            <Route
              path="/manager/dashboard"
              element={
                <ProtectedRoute allowedRoles={["MANAGER"]}>
                  <ManagerLayout title="Dashboard">
                    <ManagerDashboard />
                  </ManagerLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/manager/conges"
              element={
                <ProtectedRoute allowedRoles={["MANAGER"]}>
                  <ManagerLayout title="Congés équipe">
                    <ManagerCongesList />
                  </ManagerLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/manager/notes-frais"
              element={
                <ProtectedRoute allowedRoles={["MANAGER"]}>
                  <ManagerLayout title="Notes de frais">
                    <ManagerNotesFraisList />
                  </ManagerLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/manager/soldes"
              element={
                <ProtectedRoute allowedRoles={["MANAGER"]}>
                  <ManagerLayout title="Soldes équipe">
                    <ManagerSoldesConges />
                  </ManagerLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/manager/messagerie"
              element={
                <ProtectedRoute allowedRoles={["MANAGER"]}>
                  <ManagerLayout title="Messagerie">
                    <ManagerMessagerie />
                  </ManagerLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/manager/profil"
              element={
                <ProtectedRoute allowedRoles={["MANAGER"]}>
                  <ManagerLayout title="Profil">
                    <ManagerProfile />
                  </ManagerLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/manager/mutations"
              element={
                <ProtectedRoute allowedRoles={["MANAGER"]}>
                  <ManagerLayout title="Mutations & Promotions">
                    <ManagerMutations />
                  </ManagerLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/manager/organigramme"
              element={
                <ProtectedRoute allowedRoles={["MANAGER"]}>
                  <ManagerLayout title="Organigramme">
                    <ManagerOrganigramme />
                  </ManagerLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/manager/mon-equipe"
              element={
                <ProtectedRoute allowedRoles={["MANAGER"]}>
                  <ManagerLayout title="Mon équipe">
                    <ManagerMonEquipe />
                  </ManagerLayout>
                </ProtectedRoute>
              }
            />
            {/* 👇 ROUTE AJOUTÉE POUR LES DOCUMENTS MANAGER */}
            <Route
              path="/manager/documents"
              element={
                <ProtectedRoute allowedRoles={["MANAGER"]}>
                  <ManagerLayout title="Mes documents">
                    <ManagerDocuments />
                  </ManagerLayout>
                </ProtectedRoute>
              }
            />

            {/* ========== EMPLOYE ROUTES ========== */}
            <Route
              path="/employe/dashboard"
              element={
                <ProtectedRoute allowedRoles={["EMPLOYE"]}>
                  <EmployeLayout title="Dashboard">
                    <EmployeDashboard />
                  </EmployeLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/employe/conges"
              element={
                <ProtectedRoute allowedRoles={["EMPLOYE"]}>
                  <EmployeLayout title="Mes congés">
                    <EmployeCongesList />
                  </EmployeLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/employe/notes-frais"
              element={
                <ProtectedRoute allowedRoles={["EMPLOYE"]}>
                  <EmployeLayout title="Mes notes de frais">
                    <EmployeNotesFraisList />
                  </EmployeLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/employe/solde"
              element={
                <ProtectedRoute allowedRoles={["EMPLOYE"]}>
                  <EmployeLayout title="Mon solde">
                    <EmployeSoldeConge />
                  </EmployeLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/employe/documents"
              element={
                <ProtectedRoute allowedRoles={["EMPLOYE"]}>
                  <EmployeLayout title="Mes documents">
                    <EmployeDocuments />
                  </EmployeLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/employe/messagerie"
              element={
                <ProtectedRoute allowedRoles={["EMPLOYE"]}>
                  <EmployeLayout title="Messagerie">
                    <EmployeMessagerie />
                  </EmployeLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/employe/profil"
              element={
                <ProtectedRoute allowedRoles={["EMPLOYE"]}>
                  <EmployeLayout title="Profil">
                    <EmployeProfile />
                  </EmployeLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/employe/mutations"
              element={
                <ProtectedRoute allowedRoles={["EMPLOYE"]}>
                  <EmployeLayout title="Mutations & Promotions">
                    <EmployeMutations />
                  </EmployeLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/employe/organigramme"
              element={
                <ProtectedRoute allowedRoles={["EMPLOYE"]}>
                  <EmployeLayout title="Organigramme">
                    <EmployeOrganigramme />
                  </EmployeLayout>
                </ProtectedRoute>
              }
            />

            {/* 404 Not Found */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;