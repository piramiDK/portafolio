import axios from 'axios';

// URL de la API
// En producción usará: https://api.techcodecraft.com/api
// En local puedes sobrescribirla desde el archivo .env con VITE_API_URL

const API_URL =
  import.meta.env.VITE_API_URL || 'https://api.techcodecraft.com/api';

export const api = axios.create({
  baseURL: API_URL,

  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

export async function sendContact(payload) {
  const { data } = await api.post('/contact', payload);
  return data;
}

export async function askTeca(question) {
  const { data } = await api.post('/teca/ask', { question });
  return data;
}
