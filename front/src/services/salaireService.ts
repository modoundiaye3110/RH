import axiosInstance from './axiosInstance';

export interface Salaire {
  id: number;
  employeId: number;
  montant: number;
  dateDebut: string;
}

export const getSalaires = async (employeId: number): Promise<Salaire[]> => {
  const response = await axiosInstance.get(`/salaires/${employeId}`);
  return response.data;
};

export const ajouterSalaire = async (employeId: number, montant: number, dateDebut: string): Promise<Salaire> => {
  const response = await axiosInstance.post('/salaires', { employeId, montant, dateDebut });
  return response.data;
};