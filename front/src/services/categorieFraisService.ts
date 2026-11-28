import axiosInstance from './axiosInstance';

export interface CategorieFrais {
  id: number;
  nom: string;
  plafond: number;
  description?: string;
}

export const getCategoriesFrais = async (): Promise<CategorieFrais[]> => {
  const response = await axiosInstance.get('/categories-frais');
  return Array.isArray(response.data) ? response.data : [];
};