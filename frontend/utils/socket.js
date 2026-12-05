import { io } from 'socket.io-client';
import { getToken } from './auth';

let socket = null;

export function getSocket() {
  if (socket) return socket;
  socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000', {
    auth: { token: getToken() },
    transports: ['websocket', 'polling']
  });
  return socket;
}

export function resetSocket() {
  if (!socket) return;
  socket.disconnect();
  socket = null;
}
