import api from './axios';

export const getTeacherProfile = async () => {
  const response = await api.get('/teacher/profile');
  return response.data;
};

export const getTeacherDashboard = async () => {
  const response = await api.get('/teacher/dashboard');
  return response.data;
};

export const getDepartmentStudents = async (page = 0, size = 10) => {
  const response = await api.get(`/teacher/students?page=${page}&size=${size}`);
  return response.data;
};

export const getDepartmentAssessments = async () => {
  const response = await api.get('/teacher/assessments');
  return response.data;
};

export const createAssessment = async (assessmentData) => {
  const response = await api.post('/teacher/assessments', assessmentData);
  return response.data;
};

export const getAssessmentScores = async (assessmentId) => {
  const response = await api.get(`/teacher/assessments/${assessmentId}/scores`);
  return response.data;
};

export const gradeStudentAssessment = async (assessmentId, gradeData) => {
  const response = await api.post(`/teacher/assessments/${assessmentId}/grade`, gradeData);
  return response.data;
};

export const getDepartmentLeaveRequests = async () => {
  const response = await api.get('/teacher/leave');
  return response.data;
};

export const updateDepartmentLeaveStatus = async (id, status) => {
  const response = await api.patch(`/teacher/leave/${id}/status`, { status });
  return response.data;
};

// --- STUDENT ASSESSMENT API ---
export const getStudentDepartmentAssessments = async () => {
  const response = await api.get('/student/assessments');
  return response.data;
};

export const getMyAssessmentScores = async () => {
  const response = await api.get('/student/assessments/scores');
  return response.data;
};

export const submitStudentAssessment = async (assessmentId, submissionData) => {
  const response = await api.post(`/student/assessments/${assessmentId}/submit`, submissionData);
  return response.data;
};
