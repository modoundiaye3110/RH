import axiosInstance from './axiosInstance';

export interface Document {
  id: number;
  nom: string;
  type: string;
  url: string;
  cible: string;
  cibleId?: number;
  auteurId?: number;
  dateEnvoi: string;
}

// Fonction utilitaire pour parser la réponse
const parseResponse = (data: any): any => {
  // Si c'est déjà un objet ou un tableau, on le retourne
  if (data && typeof data === 'object') {
    return data;
  }
  // Si c'est une chaîne, on tente de la parser
  if (typeof data === 'string') {
    try {
      return JSON.parse(data);
    } catch {
      throw new Error('Réponse invalide du serveur');
    }
  }
  return data;
};

const getDocuments = async (): Promise<Document[]> => {
  const response = await axiosInstance.get('/documents');
  const data = parseResponse(response.data);
  return Array.isArray(data) ? data : [];
};

const getDocumentsRecus = async (): Promise<Document[]> => {
  const response = await axiosInstance.get('/documents/recus');
  const data = parseResponse(response.data);
  return Array.isArray(data) ? data : [];
};

const createDocument = async (nom: string, type: string, url: string): Promise<Document> => {
  const response = await axiosInstance.post('/documents', { nom, type, url });
  return parseResponse(response.data);
};

const envoyerATous = async (documentId: number): Promise<Document> => {
  const response = await axiosInstance.post(`/documents/envoyer-tous/${documentId}`);
  return parseResponse(response.data);
};

const envoyerAGroupe = async (documentId: number, groupeId: number): Promise<Document> => {
  const response = await axiosInstance.post(`/documents/envoyer-groupe/${documentId}/${groupeId}`);
  return parseResponse(response.data);
};

const envoyerAEmploye = async (documentId: number, employeId: number): Promise<Document> => {
  const response = await axiosInstance.post(`/documents/envoyer-employe/${documentId}/${employeId}`);
  return parseResponse(response.data);
};

const deleteDocument = async (id: number): Promise<void> => {
  await axiosInstance.delete(`/documents/${id}`);
};

export const documentService = {
  getDocuments,
  getDocumentsRecus,
  createDocument,
  envoyerATous,
  envoyerAGroupe,
  envoyerAEmploye,
  deleteDocument,
};