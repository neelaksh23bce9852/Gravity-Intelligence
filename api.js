import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

api.interceptors.response.use(
  response => response,
  error => {
    console.error('API Error:', error);
    if (error.code === 'ECONNREFUSED') {
      throw new Error('Backend server is not running. Please start the backend first.');
    }
    throw error;
  }
);

export const predictRisk = async (studentData) => {
  try {
    console.log('API: Sending prediction request:', studentData);
    const response = await api.post('/predict-risk', studentData);
    console.log('API: Prediction response:', response.data);
    return response.data;
  } catch (error) {
    console.error('API: Prediction error:', error);
    if (error.code === 'ECONNREFUSED') {
      throw new Error('Backend server is not running. Please start the backend first.');
    }
    throw error;
  }
};

export const getStudents = async () => {
  const response = await api.get('/students');
  return response.data;
};

export const getStudent = async (studentId) => {
  const response = await api.get(`/student/${studentId}`);
  return response.data;
};

export const deleteStudent = async (studentId) => {
  const response = await api.delete(`/student/${studentId}`);
  return response.data;
};

export const getPredictions = async () => {
  const response = await api.get('/predictions');
  return response.data;
};

export const getStats = async () => {
  const response = await api.get('/institutional-analytics');
  return response.data;
};

export const trainModel = async () => {
  const response = await api.post('/train-model');
  return response.data;
};

export const uploadDataset = async (file) => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post('/upload-dataset', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const getInstitutionalAnalytics = async () => {
  const response = await api.get('/institutional-analytics');
  return response.data;
};

export const getHighRiskStudents = async (limit = 50) => {
  const response = await api.get(`/high-risk-students?limit=${limit}`);
  return response.data;
};

export const downloadAnalyzedDataset = async () => {
  const response = await api.get('/download-analyzed-dataset', {
    responseType: 'blob',
  });
  return response;
};

export default api;
