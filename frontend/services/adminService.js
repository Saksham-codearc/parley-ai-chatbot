import { request } from '../utils/api';

export const getAnalytics = () => request('/admin/analytics');
