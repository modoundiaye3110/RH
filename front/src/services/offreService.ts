import axiosInstance from './axiosInstance';

export interface OffreEmploi {
  id: number;
  titre: string;
  description: string;
  service: string;
  typeContrat: string; // CDI, CDD, Stage, Alternance, Freelance
  datePublication: string; // format ISO (yyyy-MM-dd)
  statut: 'Ouverte' | 'Fermée';
}

// Récupérer toutes les offres (public)
export const getOffres = async (): Promise<OffreEmploi[]> => {
  const response = await axiosInstance.get('/offres-emploi');
  return response.data;
};

// Récupérer une offre par ID (public)
export const getOffreById = async (id: number): Promise<OffreEmploi> => {
  const response = await axiosInstance.get(`/offres-emploi/${id}`);
  return response.data;
};

// Créer une offre (Admin/RH)
export const createOffre = async (offre: Omit<OffreEmploi, 'id'>): Promise<OffreEmploi> => {
  const response = await axiosInstance.post('/offres-emploi', offre);
  return response.data;
};

// Mettre à jour une offre (Admin/RH)
export const updateOffre = async (id: number, offre: Omit<OffreEmploi, 'id'>): Promise<OffreEmploi> => {
  const response = await axiosInstance.put(`/offres-emploi/${id}`, offre);
  return response.data;
};

// Supprimer une offre (Admin/RH)
export const deleteOffre = async (id: number): Promise<void> => {
  await axiosInstance.delete(`/offres-emploi/${id}`);
};