import { request } from '../utils/api';

export const listConversations = () =>
  request('/chat/conversations').then((data) => data.conversations);

export const createConversation = (category) =>
  request('/chat/conversations', { method: 'POST', body: { category } }).then(
    (data) => data.conversation
  );

export const getConversation = (id) => request(`/chat/conversations/${id}`);

export const deleteConversation = (id) =>
  request(`/chat/conversations/${id}`, { method: 'DELETE' });

export const sendMessage = (id, content) =>
  request(`/chat/conversations/${id}/messages`, { method: 'POST', body: { content } });

export const rateMessage = (id, rating, feedback = '') =>
  request(`/chat/messages/${id}/rating`, {
    method: 'PATCH',
    body: { rating, feedback }
  }).then((data) => data.message);
