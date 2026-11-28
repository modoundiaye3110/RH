// src/services/authService.ts
import axiosInstance from './axiosInstance';

export interface LoginResponse {
  token: string;
  userId: number;
  role: string;
}

export const login = async (credentials: { email: string; password: string }): Promise<LoginResponse> => {
  const response = await axiosInstance.post('/auth/login', credentials);
  return response.data;
};

// 🔥 Changement de mot de passe avec validation
export const changePassword = async (data: { currentPassword: string; newPassword: string }): Promise<void> => {
  // Validation côté frontend avant d'envoyer la requête
  if (!data.currentPassword || data.currentPassword.trim() === '') {
    throw new Error('Le mot de passe actuel est requis');
  }
  if (!data.newPassword || data.newPassword.length < 6) {
    throw new Error('Le nouveau mot de passe doit comporter au moins 6 caractères');
  }
  await axiosInstance.post('/auth/change-password', data);
};