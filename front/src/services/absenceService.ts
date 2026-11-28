import axiosInstance from './axiosInstance';

export interface AbsenceDTO {
  id: number;
  employeId: number;
  employeNom: string;
  employePrenom: string;
  date: string;
  motif: string;
  justifiee: boolean;
  impactPaie: boolean;
}

export const getAbsences = async (): Promise<AbsenceDTO[]> => {
  const response = await axiosInstance.get('/absences');
  return response.data;
};

export const getAbsencesByEmploye = async (employeId: number): Promise<AbsenceDTO[]> => {
  const response = await axiosInstance.get(`/absences/employe/${employeId}`);
  return response.data;
};

export const getAbsencesByEmployeAndPeriod = async (employeId: number, debut: string, fin: string): Promise<AbsenceDTO[]> => {
  const response = await axiosInstance.get(`/absences/employe/${employeId}/periode?debut=${debut}&fin=${fin}`);
  return response.data;
};

export const getAbsenceById = async (id: number): Promise<AbsenceDTO> => {
  const response = await axiosInstance.get(`/absences/${id}`);
  return response.data;
};

export const createAbsence = async (data: Omit<AbsenceDTO, 'id' | 'employeNom' | 'employePrenom'>): Promise<AbsenceDTO> => {
  const response = await axiosInstance.post('/absences', data);
  return response.data;
};

export const updateAbsence = async (id: number, data: Omit<AbsenceDTO, 'id' | 'employeNom' | 'employePrenom'>): Promise<AbsenceDTO> => {
  const response = await axiosInstance.put(`/absences/${id}`, data);
  return response.data;
};

export const deleteAbsence = async (id: number): Promise<void> => {
  await axiosInstance.delete(`/absences/${id}`);
};