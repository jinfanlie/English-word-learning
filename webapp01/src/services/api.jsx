import axios from 'axios';

const API = axios.create({ baseURL: 'http://localhost:8080/api' });

export const getRandomWords = (type, count) => 
  API.get(`/random-words?type=${type}&count=${count}`);

export const getVocabWords = (type, count) => 
  API.get(`/vocab-words?type=${type}&count=${count}`);

export const updateAudio = (id, file) => {
  const formData = new FormData();
  formData.append('file', file);
  return API.post(`/update-audio/${id}`, formData);
};

export const manageVocab = (action, wordIds) => 
  API.post('/manage-vocab', { action, wordIds });