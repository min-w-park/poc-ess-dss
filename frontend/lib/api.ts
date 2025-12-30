import axios from 'axios';
import { AnalysisRequest, AnalysisResult } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const uploadCSV = async (file: File): Promise<{ file_path: string }> => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post('/api/analysis/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data;
};

export const runAnalysis = async (request: AnalysisRequest): Promise<AnalysisResult> => {
  const response = await api.post('/api/analysis/run', request);
  return response.data;
};

export const getAnalysis = async (id: string): Promise<AnalysisResult> => {
  const response = await api.get(`/api/analysis/${id}`);
  return response.data;
};

export const healthCheck = async (): Promise<{ status: string }> => {
  const response = await api.get('/health');
  return response.data;
};
