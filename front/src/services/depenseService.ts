import axiosInstance from './axiosInstance';

export const getDepenses = async () => {
  const response = await axiosInstance.get('/depenses-rh');
  if (Array.isArray(response.data)) return response.data;
  if (response.data.content && Array.isArray(response.data.content)) return response.data.content;
  return [];
};

export const createDepense = async (data) => {
  const response = await axiosInstance.post('/depenses-rh', data);
  return response.data;
};

export const deleteDepense = async (id) => {
  await axiosInstance.delete(`/depenses-rh/${id}`);
};