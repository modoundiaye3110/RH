// src/services/messageService.ts
import axiosInstance from './axiosInstance';

export interface Message {
  id: number;
  expediteurId: number;
  destinataireId: number;
  contenu: string;
  type: string; // "message" | "ordre" | "fichier"
  fichierNom?: string;
  fichierUrl?: string;
  lu: boolean;
  createdAt: string;
}

export const getConversation = async (autreId: number): Promise<Message[]> => {
  const response = await axiosInstance.get(`/messages/conversation/${autreId}`);
  return response.data;
};

export const envoyerMessage = async (
  destinataireId: number,
  contenu: string,
  type: string = 'message',
  fichierNom?: string,
  fichierUrl?: string
): Promise<Message> => {
  const payload = {
    destinataireId,
    contenu,
    type,
    fichierNom: fichierNom || null,
    fichierUrl: fichierUrl || null,
  };
  const response = await axiosInstance.post('/messages', payload);
  return response.data;
};

export const getNonLus = async (): Promise<number> => {
  const response = await axiosInstance.get('/messages/nonlus');
  return response.data;
};

export const getNonLusParContact = async (): Promise<Record<number, number>> => {
  const response = await axiosInstance.get('/messages/non-lus-par-contact');
  return response.data;
};

export const marquerTousCommeLus = async (expediteurId: number): Promise<void> => {
  await axiosInstance.put(`/messages/lus/${expediteurId}`);
};

// 🔥 Upload d'un fichier (pour les pièces jointes)
export const uploadFichier = async (file: File): Promise<string> => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await axiosInstance.post('/upload/fichier', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data; // retourne l'URL, ex: "/uploads/uuid.pdf"
};