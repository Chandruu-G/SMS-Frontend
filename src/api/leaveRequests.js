import api from './axios';

// Student operations
export const submitLeaveRequest = async (leaveData) => {
  const response = await api.post('/student/leave', leaveData);
  return response.data;
};

export const getMyLeaveRequests = async () => {
  const response = await api.get('/student/leave');
  return response.data;
};

export const deleteLeaveRequest = async (id) => {
  const response = await api.delete(`/student/leave/${id}`);
  return response.data;
};

// Admin operations
export const getAllLeaveRequests = async () => {
  const response = await api.get('/admin/leave');
  return response.data;
};

export const updateLeaveStatus = async (id, status) => {
  const response = await api.patch(`/admin/leave/${id}/status`, { status });
  return response.data;
};
