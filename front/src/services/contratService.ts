// src/services/contratService.ts
import axiosInstance from './axiosInstance';

export const getContrats = async () => {
  const response = await axiosInstance.get('/contrats');
  return response.data;
};

export const getDocuments = async (id) => {
  const response = await axiosInstance.get(`/contrats/${id}/documents`);
  return response.data;
};

export const createContrat = async (data) => {
  const response = await axiosInstance.post('/contrats', data);
  return response.data;
};

export const renewContrat = async (id, data) => {
  const response = await axiosInstance.put(`/contrats/${id}/renouveler`, data);
  return response.data;
};

export const terminateContrat = async (id, data) => {
  const response = await axiosInstance.put(`/contrats/${id}/resilier`, data);
  return response.data;
};

export const deleteContrat = async (id) => {
  await axiosInstance.delete(`/contrats/${id}`);
};