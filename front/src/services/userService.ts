// src/services/userService.ts
import axiosInstance from './axiosInstance';

export interface User {
  id: number;
  email: string;
  nom: string;
  prenom: string;
  role: string;
  roleLibelle?: string;
  telephone?: string;
  poste?: string;
  cni?: string;
  adresse?: string;
  service?: string;
  dateEmbauche?: string;
  managerId?: number | null;
  soldeCongeActuel?: number;
  photoUrl?: string; // ✅ Ajout
  password?: string;
}

// Fonction utilitaire de normalisation
const normalizeUser = (u: any): User => {
  return {
    ...u,
    role: u.roleLibelle || u.role,
    roleLibelle: u.roleLibelle || u.role,
    photoUrl: u.photoUrl || undefined,
  };
};

export const getUsers = async (): Promise<User[]> => {
  const response = await axiosInstance.get('/utilisateurs');
  const users = response.data;
  if (Array.isArray(users)) {
    return users.map(normalizeUser);
  }
  return [];
};

// 🔥 Récupérer les utilisateurs pour l'organigramme (accessible à tous)
export const getUsersForOrganigramme = async (): Promise<User[]> => {
  const response = await axiosInstance.get('/utilisateurs/organigramme');
  const users = response.data;
  if (Array.isArray(users)) {
    return users.map(normalizeUser);
  }
  return [];
};

export const createUser = async (userData: Omit<User, 'id'>): Promise<User> => {
  const payload = { ...userData };
  delete payload.roleLibelle;
  delete payload.photoUrl; // L'URL de la photo est définie après upload, pas à la création
  const response = await axiosInstance.post('/utilisateurs', payload);
  return normalizeUser(response.data);
};

export const updateUser = async (id: number, userData: Partial<User>): Promise<User> => {
  // Nettoyer les champs virtuels avant envoi
  const payload = { ...userData };
  delete payload.roleLibelle; // Le backend attend un objet User, pas de rôleLibelle
  // Si photoUrl est null ou undefined, on peut l'envoyer tel quel
  const response = await axiosInstance.put(`/utilisateurs/${id}`, payload);
  return normalizeUser(response.data);
};

export const deleteUser = async (id: number): Promise<void> => {
  await axiosInstance.delete(`/utilisateurs/${id}`);
};