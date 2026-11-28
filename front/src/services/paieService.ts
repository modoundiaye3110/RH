import axiosInstance from './axiosInstance';

export interface FichePaie {
  id: number;
  employeId: number;
  employeNom: string;
  mois: number;
  annee: number;
  salaireBase: number;
  totalPrimes: number;
  totalDeductions: number;
  netAPayer: number;
  contenuPdf: string;
  dateGeneration: string;
}

// Générer une paie pour plusieurs mois
export const genererPaie = async (employeId: number, annee: number, mois: number[], contenuPdf: string): Promise<FichePaie> => {
  const response = await axiosInstance.post('/paie/generer', { employeId, annee, mois, contenuPdf });
  return response.data;
};

export const getHistoriquePaies = async (employeId: number): Promise<FichePaie[]> => {
  const response = await axiosInstance.get(`/paie/historique/${employeId}`);
  return response.data;
};

export const getFichePaie = async (id: number): Promise<FichePaie> => {
  const response = await axiosInstance.get(`/paie/fiche/${id}`);
  return response.data;
};

export const sontPayes = async (employeId: number, annee: number, mois: number[]): Promise<boolean> => {
  const response = await axiosInstance.post('/paie/sont-payes', { employeId, annee, mois });
  return response.data;
};

export const downloadPDF = (base64: string, nomFichier: string) => {
  const link = document.createElement('a');
  link.href = `data:application/pdf;base64,${base64}`;
  link.download = nomFichier;
  link.click();
};