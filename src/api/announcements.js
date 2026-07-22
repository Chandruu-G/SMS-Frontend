import api from './axios';

// Announcement operations
export const getAllAnnouncements = async () => {
  const response = await api.get('/announcements');
  return response.data;
};

export const createAnnouncement = async (announcementData) => {
  const response = await api.post('/announcements', announcementData);
  return response.data;
};

export const deleteAnnouncement = async (id) => {
  const response = await api.delete(`/announcements/${id}`);
  return response.data;
};

// Student operations
export const getStudentAnnouncements = async () => {
  const response = await api.get('/student/announcements');
  return response.data;
};
