import axiosInstance from './axiosInstance';

export interface EvenementCalendrier {
  id: number;
  type: 'CONGE' | 'ACCIDENT' | 'DEPART' | 'FERIE';
  dateDebut: string;
  dateFin: string;
  titre: string;
  couleur: string;
}

export const getEvenements = async (debut: string, fin: string): Promise<EvenementCalendrier[]> => {
  const response = await axiosInstance.get(`/calendrier/evenements?debut=${debut}&fin=${fin}`);
  return response.data;
};