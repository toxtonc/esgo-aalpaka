import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api',
});

export const sendMessage = async (text, companyContext = {}) => {
  try {
    const response = await api.post('/chat/', {
      question: text,
      company_context: companyContext
    });
    return response.data.answer;
  } catch (error) {
    console.error("Errore chiamando l'API Chat:", error);
    return "Spiacente, c'è stato un problema nel contattare l'assistente IA.";
  }
};

export const uploadFiles = async (files) => {
  const formData = new FormData();
  Array.from(files).forEach(f => {
    formData.append('file', f); // Reverting back to 'file' to avoid 422 Unprocessable Entity
  });
  formData.append('doc_type', 'generic');
  
  try {
    const response = await api.post('/documents/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  } catch (error) {
    console.error("Errore upload:", error);
    throw error;
  }
};

export const deleteFile = async (filename) => {
  try {
    const response = await api.delete(`/documents/${filename}`);
    return response.data;
  } catch (error) {
    console.error("Errore eliminazione file:", error);
    throw error;
  }
};

export const fillExcel = async (filename, data) => {
  try {
    const response = await api.post('/documents/fill', {
      filename: filename,
      data: data
    });
    return response.data;
  } catch (error) {
    console.error("Errore compilazione Excel:", error);
    throw error;
  }
};

export const autoFillExcel = async (filename, companyContext) => {
  try {
    const response = await api.post('/documents/auto-fill', {
      filename: filename,
      company_context: companyContext || 'Nessun contesto fornito.'
    });
    return response.data;
  } catch (error) {
    console.error("Errore autocompilazione Excel:", error);
    throw error;
  }
};

export default api;
