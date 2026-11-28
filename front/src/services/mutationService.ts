// src/services/mutationService.ts
import axiosInstance from './axiosInstance';

export interface DemandeMutation {
  id: number;
  employeId: number;
  employeNom: string;
  employePrenom: string;
  initiateurId: number;
  initiateurNom: string;
  initiateurPrenom: string;
  type: string;
  nouveauPoste: string;
  nouveauService?: string;
  nouveauSalaire?: number;
  motif: string;
  statut: string;
  dateDemande: string;
  dateValidationRH?: string;
  dateValidationAdmin?: string;
  rhValidateurId?: number;
  adminValidateurId?: number;
}

// Récupérer les mutations selon le rôle
export const getMutations = async (role: string): Promise<DemandeMutation[]> => {
  let endpoint = '';
  if (role === 'ADMIN' || role === 'RH') {
    endpoint = '/mutations/toutes';
  } else if (role === 'MANAGER' || role === 'EMPLOYE') {
    endpoint = '/mutations/initiees';
  } else {
    throw new Error('Rôle non reconnu');
  }
  const response = await axiosInstance.get(endpoint);
  return response.data;
};

export const createMutation = async (data: any): Promise<DemandeMutation> => {
  const response = await axiosInstance.post('/mutations', data);
  return response.data;
};

export const validerParRH = async (id: number, commentaire?: string): Promise<DemandeMutation> => {
  const response = await axiosInstance.put(`/mutations/${id}/valider-rh`, { commentaire: commentaire || '' });
  return response.data;
};

export const validerParAdmin = async (id: number, commentaire?: string): Promise<DemandeMutation> => {
  const response = await axiosInstance.put(`/mutations/${id}/valider-admin`, { commentaire: commentaire || '' });
  return response.data;
};

export const refuserMutation = async (id: number, commentaire?: string): Promise<DemandeMutation> => {
  const response = await axiosInstance.put(`/mutations/${id}/refuser`, { commentaire: commentaire || '' });
  return response.data;
};