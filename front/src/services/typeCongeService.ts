import axiosInstance from './axiosInstance';

export interface TypeConge {
  id: number;
  nom: string;
  deductible: boolean;
  couleur?: string;
}

export const getTypesConge = async (): Promise<TypeConge[]> => {
  const response = await axiosInstance.get('/types-conge');
  return Array.isArray(response.data) ? response.data : [];
};