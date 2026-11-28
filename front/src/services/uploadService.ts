// src/services/uploadService.ts
import axiosInstance from './axiosInstance';

export const uploadService = {
  async uploadFile(file: File): Promise<string> {
    // Validation du fichier
    if (!file) {
      throw new Error('Aucun fichier sélectionné');
    }

    // Taille max : 10 Mo
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      throw new Error(`Le fichier est trop volumineux (max 10 Mo)`);
    }

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await axiosInstance.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 30000, // 30 secondes pour les gros fichiers
      });

      // Vérification de la réponse
      if (response.data && typeof response.data === 'object' && response.data.url) {
        return response.data.url;
      } else {
        // Fallback : si la réponse n'est pas au format attendu
        console.warn('Réponse inattendue du serveur :', response.data);
        throw new Error('Format de réponse inattendu');
      }
    } catch (error) {
      console.error('Erreur uploadService:', error);
      throw error; // propage l'erreur pour que le composant la gère
    }
  },
};