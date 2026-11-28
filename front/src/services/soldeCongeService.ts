import axiosInstance from './axiosInstance';

export interface SoldeConge {
  id?: number;
  employeId: number;
  employeNom?: string;
  employePrenom?: string;
  typeCongeId: number;
  typeCongeNom?: string;
  annee: number;
  soldeInitial: number;
  soldePris: number;
  soldeRestant: number;
}

export const getAllSoldes = async (): Promise<SoldeConge[]> => {
  const response = await axiosInstance.get('/soldes-conge');
  return Array.isArray(response.data) ? response.data : [];
};

export const getMesSoldes = async (): Promise<SoldeConge[]> => {
  const response = await axiosInstance.get('/soldes-conge/me');
  return Array.isArray(response.data) ? response.data : [];
};

// 🔥 NOUVEAU : Récupérer les soldes de l'équipe du manager
export const getSoldesEquipe = async (): Promise<SoldeConge[]> => {
  const response = await axiosInstance.get('/soldes-conge/equipe');
  return Array.isArray(response.data) ? response.data : [];
};

export const ajusterSolde = async (employeId: number, typeCongeId: number, ajustement: number): Promise<SoldeConge> => {
  const response = await axiosInstance.post('/soldes-conge/ajuster', {
    userId: employeId,
    typeCongeId,
    ajustement,
  });
  return response.data;
};