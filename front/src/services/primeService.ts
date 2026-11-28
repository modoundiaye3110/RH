import axiosInstance from './axiosInstance';

export interface Prime {
  id: number;
  employeId: number;
  montant: number;
  motif: string;
  date: string;
}

export const getPrimes = async (employeId: number): Promise<Prime[]> => {
  const response = await axiosInstance.get(`/primes/${employeId}`);
  return response.data;
};

export const ajouterPrime = async (data: Omit<Prime, 'id'>): Promise<Prime> => {
  const response = await axiosInstance.post('/primes', data);
  return response.data;
};

export const modifierPrime = async (id: number, data: Partial<Prime>): Promise<Prime> => {
  const response = await axiosInstance.put(`/primes/${id}`, data);
  return response.data;
};

export const supprimerPrime = async (id: number): Promise<void> => {
  await axiosInstance.delete(`/primes/${id}`);
};