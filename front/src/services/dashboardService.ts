import axiosInstance from './axiosInstance';

export interface DashboardAdminData {
  effectifTotal: number;
  congesEnAttente: number;
  notesARembourser: number;
  prochainFerie?: { date: string; libelle: string } | null;
  dernieresDemandes?: Array<{
    id: number;
    employe?: { id: number; nom: string; prenom: string };
    typeConge?: { id: number; nom: string };
    dateDebut: string;
    dateFin: string;
    statut: string;
  }>;
}

export const getAdminDashboardStats = async (): Promise<DashboardAdminData> => {
  const response = await axiosInstance.get('/dashboard/admin');
  return response.data;
};