import axiosInstance from './axiosInstance';

// ============ DTOs ============
export interface AccidentDTO {
  id: number;
  employeId: number;
  employeNom: string;
  employePrenom: string;
  date: string;
  description: string;
  lieu: string;
  gravite: 'BENIN' | 'GRAVE' | 'CRITIQUE';
}

export interface MaladieDTO {
  id: number;
  employeId: number;
  employeNom: string;
  employePrenom: string;
  dateDebut: string;
  dateFin: string | null;
  motif: string;
  commentaire: string;
}

export interface VisiteMedicaleDTO {
  id: number;
  employeId: number;
  employeNom: string;
  employePrenom: string;
  dateVisite: string;
  type: string;
  commentaire: string;
  fichierUrl?: string;
}

// ============ ACCIDENTS ============
export const getAccidents = async (): Promise<AccidentDTO[]> => {
  const response = await axiosInstance.get('/accidents');
  return response.data;
};

export const getAccidentsByEmploye = async (employeId: number): Promise<AccidentDTO[]> => {
  const response = await axiosInstance.get(`/accidents/employe/${employeId}`);
  return response.data;
};

export const getAccidentById = async (id: number): Promise<AccidentDTO> => {
  const response = await axiosInstance.get(`/accidents/${id}`);
  return response.data;
};

export const createAccident = async (data: Omit<AccidentDTO, 'id' | 'employeNom' | 'employePrenom'>): Promise<AccidentDTO> => {
  const response = await axiosInstance.post('/accidents', data);
  return response.data;
};

export const updateAccident = async (id: number, data: Omit<AccidentDTO, 'id' | 'employeNom' | 'employePrenom'>): Promise<AccidentDTO> => {
  const response = await axiosInstance.put(`/accidents/${id}`, data);
  return response.data;
};

export const deleteAccident = async (id: number): Promise<void> => {
  await axiosInstance.delete(`/accidents/${id}`);
};

// ============ MALADIES ============
export const getMaladies = async (): Promise<MaladieDTO[]> => {
  const response = await axiosInstance.get('/maladies');
  return response.data;
};

export const getMaladiesByEmploye = async (employeId: number): Promise<MaladieDTO[]> => {
  const response = await axiosInstance.get(`/maladies/employe/${employeId}`);
  return response.data;
};

export const getMaladieById = async (id: number): Promise<MaladieDTO> => {
  const response = await axiosInstance.get(`/maladies/${id}`);
  return response.data;
};

export const createMaladie = async (data: Omit<MaladieDTO, 'id' | 'employeNom' | 'employePrenom'>): Promise<MaladieDTO> => {
  const response = await axiosInstance.post('/maladies', data);
  return response.data;
};

export const updateMaladie = async (id: number, data: Omit<MaladieDTO, 'id' | 'employeNom' | 'employePrenom'>): Promise<MaladieDTO> => {
  const response = await axiosInstance.put(`/maladies/${id}`, data);
  return response.data;
};

export const deleteMaladie = async (id: number): Promise<void> => {
  await axiosInstance.delete(`/maladies/${id}`);
};

// ============ VISITES MÉDICALES ============
export const getVisites = async (): Promise<VisiteMedicaleDTO[]> => {
  const response = await axiosInstance.get('/visites-medicales');
  return response.data;
};

export const getVisitesByEmploye = async (employeId: number): Promise<VisiteMedicaleDTO[]> => {
  const response = await axiosInstance.get(`/visites-medicales/employe/${employeId}`);
  return response.data;
};

export const getVisiteById = async (id: number): Promise<VisiteMedicaleDTO> => {
  const response = await axiosInstance.get(`/visites-medicales/${id}`);
  return response.data;
};

export const createVisite = async (data: Omit<VisiteMedicaleDTO, 'id' | 'employeNom' | 'employePrenom'>): Promise<VisiteMedicaleDTO> => {
  const response = await axiosInstance.post('/visites-medicales', data);
  return response.data;
};

export const updateVisite = async (id: number, data: Omit<VisiteMedicaleDTO, 'id' | 'employeNom' | 'employePrenom'>): Promise<VisiteMedicaleDTO> => {
  const response = await axiosInstance.put(`/visites-medicales/${id}`, data);
  return response.data;
};

export const deleteVisite = async (id: number): Promise<void> => {
  await axiosInstance.delete(`/visites-medicales/${id}`);
};