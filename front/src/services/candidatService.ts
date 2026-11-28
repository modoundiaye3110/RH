import axiosInstance from './axiosInstance';

export type EtapeCandidature = 'SOURCING' | 'PRESELECTION' | 'ENTRETIEN' | 'TEST' | 'EVALUATION' | 'ACCEPTE' | 'REFUSE';

export interface Candidat {
  id: number;
  offreId: number;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  cvUrl?: string;
  etape: EtapeCandidature;
  notes?: string;
  dateCandidature: string; // ISO
}

export interface OffreEmploi {
  id: number;
  titre: string;
}

export const getCandidats = async (): Promise<Candidat[]> => {
  const response = await axiosInstance.get('/candidats');
  return response.data;
};

export const getCandidatById = async (id: number): Promise<Candidat> => {
  const response = await axiosInstance.get(`/candidats/${id}`);
  return response.data;
};

export const createCandidat = async (candidat: Omit<Candidat, 'id' | 'dateCandidature'>): Promise<Candidat> => {
  const response = await axiosInstance.post('/candidats', candidat);
  return response.data;
};

export const updateCandidat = async (id: number, candidat: Omit<Candidat, 'id' | 'dateCandidature'>): Promise<Candidat> => {
  const response = await axiosInstance.put(`/candidats/${id}`, candidat);
  return response.data;
};

export const updateEtape = async (id: number, etape: EtapeCandidature): Promise<Candidat> => {
  const response = await axiosInstance.put(`/candidats/${id}/etape?etape=${etape}`);
  return response.data;
};

export const deleteCandidat = async (id: number): Promise<void> => {
  await axiosInstance.delete(`/candidats/${id}`);
};