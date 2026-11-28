import axiosInstance from './axiosInstance';

export interface Deduction {
  id: number;
  employeId: number;
  montant: number;
  motif: string;
  date: string;
}

export const getDeductions = async (employeId: number): Promise<Deduction[]> => {
  const response = await axiosInstance.get(`/deductions/${employeId}`);
  return response.data;
};

export const ajouterDeduction = async (data: Omit<Deduction, 'id'>): Promise<Deduction> => {
  const response = await axiosInstance.post('/deductions', data);
  return response.data;
};

export const modifierDeduction = async (id: number, data: Partial<Deduction>): Promise<Deduction> => {
  const response = await axiosInstance.put(`/deductions/${id}`, data);
  return response.data;
};

export const supprimerDeduction = async (id: number): Promise<void> => {
  await axiosInstance.delete(`/deductions/${id}`);
};