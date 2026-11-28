// src/services/congeService.ts
import axiosInstance from './axiosInstance';

export interface DemandeConge {
  id: number;
  userId: number;
  employeNom: string;
  employePrenom: string;
  typeCongeId: number;
  typeCongeNom: string;
  dateDebut: string;
  dateFin: string;
  nbJours?: number;
  motif?: string;
  statut: string;
  dateCreation?: string;
}

export const getAllConges = async (): Promise<DemandeConge[]> => {
  const response = await axiosInstance.get('/conges');
  return Array.isArray(response.data) ? response.data : [];
};

export const getMesDemandes = async (): Promise<DemandeConge[]> => {
  const response = await axiosInstance.get('/conges/mes-demandes');
  return Array.isArray(response.data) ? response.data : [];
};

export const getCongesPourManager = async (): Promise<DemandeConge[]> => {
  const response = await axiosInstance.get('/conges/a-traiter/manager');
  return Array.isArray(response.data) ? response.data : [];
};

export const getCongesPourRH = async (): Promise<DemandeConge[]> => {
  const response = await axiosInstance.get('/conges/a-traiter/rh');
  return Array.isArray(response.data) ? response.data : [];
};

// 🔥 Version corrigée : userId est retiré, nbJours est optionnel
export const createDemandeConge = async (data: {
  typeCongeId: number;
  dateDebut: string;
  dateFin: string;
  motif?: string;
}): Promise<DemandeConge> => {
  const response = await axiosInstance.post('/conges', data);
  return response.data;
};

export const validerManagerConge = async (id: number, commentaire?: string): Promise<DemandeConge> => {
  const response = await axiosInstance.put(`/conges/${id}/valider-manager`, { commentaire: commentaire || '' });
  return response.data;
};

export const validerConge = async (id: number, commentaire?: string): Promise<DemandeConge> => {
  const response = await axiosInstance.put(`/conges/${id}/valider-rh`, { commentaire: commentaire || '' });
  return response.data;
};

export const refuserConge = async (id: number, commentaire?: string): Promise<DemandeConge> => {
  const response = await axiosInstance.put(`/conges/${id}/refuser`, { commentaire: commentaire || '' });
  return response.data;
};