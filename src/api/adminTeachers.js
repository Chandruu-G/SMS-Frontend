import api from './axios';

export const getTeachers = async () => {
  const response = await api.get('/admin/teachers');
  return response.data;
};

export const createTeacher = async (teacherData) => {
  const response = await api.post('/admin/teachers', teacherData);
  return response.data;
};

export const updateTeacher = async (id, teacherData) => {
  const response = await api.put(`/admin/teachers/${id}`, teacherData);
  return response.data;
};

export const deleteTeacher = async (id) => {
  const response = await api.delete(`/admin/teachers/${id}`);
  return response.data;
};
