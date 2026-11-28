// src/services/notificationService.ts
import axiosInstance from './axiosInstance';

export interface Notification {
  id: number;
  type: string;
  message: string;      // ← sera construit à partir de titre + contenu
  lu: boolean;
  createdAt: string;    // ← correspond à date du backend
  lien?: string;        // optionnel si vous voulez ajouter des liens
}

export const getNotifications = async (): Promise<Notification[]> => {
  const response = await axiosInstance.get('/notifications/mes-notifications');
  
  // 🔥 Transformation pour correspondre à l'interface frontend
  return response.data.map((n: any) => ({
    id: n.id,
    type: n.type || 'info',
    message: n.contenu || n.titre || 'Notification',
    lu: n.lu,
    createdAt: n.date,   // backend envoie "date"
    lien: n.lien || undefined,
  }));
};

export const marquerCommeLue = async (id: number): Promise<void> => {
  await axiosInstance.put(`/notifications/${id}/lu`);
};