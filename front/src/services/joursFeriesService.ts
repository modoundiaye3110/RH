// src/services/joursFeriesService.ts
import axiosInstance from './axiosInstance';

export interface JourFerie {
  id: number;
  date: string;    // format YYYY-MM-DD
  libelle: string;
}

export const getJoursFeries = async (annee: number): Promise<JourFerie[]> => {
  const response = await axiosInstance.get(`/jours-feries?annee=${annee}`);
  return response.data;
};

export const isFerie = async (date: string): Promise<boolean> => {
  const response = await axiosInstance.get(`/jours-feries/check/${date}`);
  return response.data;
};

export const ajouterJourFerie = async (date: string, libelle: string): Promise<JourFerie> => {
  const response = await axiosInstance.post(
    `/jours-feries?date=${date}&libelle=${encodeURIComponent(libelle)}`
  );
  return response.data;
};

export const supprimerJourFerie = async (id: number): Promise<void> => {
  await axiosInstance.delete(`/jours-feries/${id}`);
};