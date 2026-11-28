// src/services/groupeService.ts
import axiosInstance from './axiosInstance';

export interface Groupe {
  id: number;
  nom: string;
  managerId: number;
  employeIds: number[];
  createdAt?: string;
}

export interface GroupePayload {
  nom: string;
  managerId: number;
  employeIds: number[];
}

export const getGroupes = async (): Promise<Groupe[]> => {
  const response = await axiosInstance.get('/groupes');
  if (Array.isArray(response.data)) return response.data;
  if (response.data.content && Array.isArray(response.data.content)) return response.data.content;
  if (response.data.items && Array.isArray(response.data.items)) return response.data.items;
  console.warn("Format inattendu pour /groupes", response.data);
  return [];
};

export const getGroupesForOrganigramme = async (): Promise<Groupe[]> => {
  const response = await axiosInstance.get('/groupes/organigramme');
  if (Array.isArray(response.data)) return response.data;
  if (response.data.content && Array.isArray(response.data.content)) return response.data.content;
  if (response.data.items && Array.isArray(response.data.items)) return response.data.items;
  console.warn("Format inattendu pour /groupes/organigramme", response.data);
  return [];
};

export const getGroupesByManager = async (managerId: number): Promise<Groupe[]> => {
  const response = await axiosInstance.get(`/groupes/manager/${managerId}`);
  return response.data;
};

export const getGroupeById = async (id: number): Promise<Groupe> => {
  const response = await axiosInstance.get(`/groupes/${id}`);
  return response.data;
};

export const createGroupe = async (data: GroupePayload): Promise<Groupe> => {
  const response = await axiosInstance.post('/groupes', data);
  return response.data;
};

export const updateGroupe = async (id: number, data: GroupePayload): Promise<Groupe> => {
  const response = await axiosInstance.put(`/groupes/${id}`, data);
  return response.data;
};

export const deleteGroupe = async (id: number): Promise<void> => {
  await axiosInstance.delete(`/groupes/${id}`);
};