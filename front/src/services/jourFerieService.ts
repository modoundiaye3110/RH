import axiosInstance from './axiosInstance';

export interface JourFerie {
  id: number;
  date: string;     // format YYYY-MM-DD
  libelle: string;
}

export const getJoursFeries = async (annee?: number): Promise<JourFerie[]> => {
  const params = annee ? { annee } : {};
  const response = await axiosInstance.get('/jours-feries', { params });
  return response.data;
};