import api from './axios';

export const loginApi = async (credentials) => {
  const response = await api.post('/auth/login', credentials);
  return response.data;
};

export const registerApi = async (registrationData) => {
  const response = await api.post('/auth/register', registrationData);
  return response.data;
};

export const getPendingUsers = async () => {
  const response = await api.get('/admin/users/pending');
  return response.data;
};

export const approveUser = async (userId) => {
  const response = await api.put(`/admin/users/${userId}/approve`);
  return response.data;
};

export const rejectUser = async (userId) => {
  const response = await api.delete(`/admin/users/${userId}/reject`);
  return response.data;
};

