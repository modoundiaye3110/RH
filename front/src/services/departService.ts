import axiosInstance from './axiosInstance';

export interface Depart {
  id: number;
  employeId: number;
  employeNom?: string;
  employePrenom?: string;
  type: string;
  datePreavis?: string;
  dateEffet: string;
  motif: string;
  entretienSortie?: string;
  statut: string; // EN_ATTENTE, VALIDE_RH, VALIDE_ADMIN, VALIDE, REFUSE
  commentaireValidation?: string;
  dateValidationRH?: string;
  dateValidationAdmin?: string;
  rhValidateurId?: number;
  adminValidateurId?: number;
  refuseurId?: number;
}

export const getDeparts = async (): Promise<Depart[]> => {
  const response = await axiosInstance.get('/departs');
  if (Array.isArray(response.data)) return response.data;
  if (response.data.content && Array.isArray(response.data.content)) return response.data.content;
  return [];
};

export const createDepart = async (data: any): Promise<Depart> => {
  const response = await axiosInstance.post('/departs', data);
  return response.data;
};

export const validerRH = async (id: number, commentaire?: string): Promise<Depart> => {
  const response = await axiosInstance.put(`/departs/${id}/valider-rh`, { commentaire: commentaire || '' });
  return response.data;
};

export const validerAdmin = async (id: number, commentaire?: string): Promise<Depart> => {
  const response = await axiosInstance.put(`/departs/${id}/valider-admin`, { commentaire: commentaire || '' });
  return response.data;
};

export const refuserDepart = async (id: number, commentaire?: string): Promise<Depart> => {
  const response = await axiosInstance.put(`/departs/${id}/refuser`, { commentaire: commentaire || '' });
  return response.data;
};

export const deleteDepart = async (id: number): Promise<void> => {
  await axiosInstance.delete(`/departs/${id}`);
};