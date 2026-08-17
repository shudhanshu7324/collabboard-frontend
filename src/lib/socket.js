import { io } from 'socket.io-client';
import { useTaskStore } from '@/features/tasks/store';

let socket = null;
let currentBoardId = null;

function refetchCurrentBoard() {
  if (currentBoardId) {
    useTaskStore.getState().fetchTasks(currentBoardId);
  }
}

export function getSocket() {
  return socket;
}

export function connectSocket(token) {
  disconnectSocket();
  if (!token) return null;

  const url = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000';
  socket = io(url, { auth: { token } });

  socket.on('connect', () => {
    if (currentBoardId) socket.emit('join:board', currentBoardId);
  });

  socket.on('task:created', refetchCurrentBoard);
  socket.on('task:updated', refetchCurrentBoard);
  socket.on('task:moved', refetchCurrentBoard);
  socket.on('task:deleted', refetchCurrentBoard);

  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
  }
}

export function joinBoard(boardId) {
  currentBoardId = boardId;
  if (socket && boardId) socket.emit('join:board', boardId);
}

export function leaveBoard(boardId) {
  if (socket && boardId) socket.emit('leave:board', boardId);
  if (currentBoardId === boardId) currentBoardId = null;
}
