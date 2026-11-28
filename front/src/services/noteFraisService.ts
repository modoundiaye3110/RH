import axiosInstance from './axiosInstance';

export interface NoteFrais {
  id: number;
  userId: number;
  employeNom: string;
  employePrenom: string;
  categorieId: number;
  categorieNom: string;
  montant: number;
  motif: string;
  statut: string; // EN_ATTENTE, VALIDE_MANAGER, REMBOURSE, REFUSE
  createdAt?: string;
  dateRemboursement?: string;
}

export const getAllNotesFrais = async (): Promise<NoteFrais[]> => {
  const response = await axiosInstance.get('/notes-frais');
  return Array.isArray(response.data) ? response.data : [];
};

export const getMesNotes = async (): Promise<NoteFrais[]> => {
  const response = await axiosInstance.get('/notes-frais/mes-notes');
  return Array.isArray(response.data) ? response.data : [];
};

export const getNotesPourManager = async (): Promise<NoteFrais[]> => {
  const response = await axiosInstance.get('/notes-frais/a-traiter/manager');
  return Array.isArray(response.data) ? response.data : [];
};

export const getNotesPourRH = async (): Promise<NoteFrais[]> => {
  const response = await axiosInstance.get('/notes-frais/a-traiter/rh');
  return Array.isArray(response.data) ? response.data : [];
};

export const createNoteFrais = async (data: {
  userId: number;
  categorieId: number;
  montant: number;
  motif: string;
  justificatif: string;
}): Promise<NoteFrais> => {
  const response = await axiosInstance.post('/notes-frais', data);
  return response.data;
};

export const validerManagerNote = async (id: number, commentaire?: string): Promise<NoteFrais> => {
  const response = await axiosInstance.put(`/notes-frais/${id}/valider-manager`, { commentaire: commentaire || '' });
  return response.data;
};

export const rembourserNote = async (id: number): Promise<NoteFrais> => {
  const response = await axiosInstance.put(`/notes-frais/${id}/rembourser`);
  return response.data;
};

export const refuserNote = async (id: number, commentaire?: string): Promise<NoteFrais> => {
  const response = await axiosInstance.put(`/notes-frais/${id}/refuser`, { commentaire: commentaire || '' });
  return response.data;
};