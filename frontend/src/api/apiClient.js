import { io } from 'socket.io-client';

const SOCKET_URL = 'http://localhost:5000';

export const socket = io(SOCKET_URL, {
  transports: ['websocket', 'polling'],
  reconnectionAttempts: 10,
  autoConnect: true
});

export const apiRequest = async (endpoint, method = 'GET', data = null, token = null) => {
  const headers = { 'Content-Type': 'application/json' };
  const storedToken = token || localStorage.getItem('kisan_token');
  if (storedToken) headers['Authorization'] = `Bearer ${storedToken}`;

  const options = { method, headers };
  if (data && ['POST', 'PUT', 'PATCH'].includes(method)) {
    options.body = JSON.stringify(data);
  }
  const response = await fetch(`http://localhost:5000/api${endpoint}`, options);
  return await response.json();
};
