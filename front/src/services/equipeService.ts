import axiosInstance from './axiosInstance';

export interface EmployeDTO {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  adresse?: string;
  cni?: string;
  poste?: string;
  service?: string;
  dateEmbauche: string;
  roleLibelle?: string;
  managerId?: number | null;
  soldeCongeActuel?: number;
}

export const getMyTeam = async (): Promise<EmployeDTO[]> => {
  const response = await axiosInstance.get('/utilisateurs/me/equipe');
  return Array.isArray(response.data) ? response.data : [];
};

export const getMyTeamFromGroups = async (): Promise<EmployeDTO[]> => {
  const response = await axiosInstance.get('/utilisateurs/me/equipe-groupes');
  return Array.isArray(response.data) ? response.data : [];
};