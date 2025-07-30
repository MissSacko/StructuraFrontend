import { apiRequest } from "./queryClient";

export interface UploadResponse {
  dic?: string;
  ts?: string;
}

export async function uploadFiles(dicFile?: File, tsFile?: File): Promise<UploadResponse> {
  const formData = new FormData();
  
  if (dicFile) {
    formData.append('dic', dicFile);
  }
  
  if (tsFile) {
    formData.append('ts', tsFile);
  }
  
  const response = await fetch('/api/upload', {
    method: 'POST',
    body: formData,
    credentials: 'include'
  });
  
  if (!response.ok) {
    throw new Error(`Upload failed: ${response.statusText}`);
  }
  
  return response.json();
}

export async function parseDescription(description: string) {
  const response = await apiRequest('POST', '/api/ai/parse-description', { description });
  return response.json();
}

export async function downloadReport(reportId: string) {
  const response = await fetch(`/api/reports/${reportId}/download`, {
    credentials: 'include'
  });
  
  if (!response.ok) {
    throw new Error(`Download failed: ${response.statusText}`);
  }
  
  return response;
}
