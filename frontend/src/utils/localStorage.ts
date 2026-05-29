// Token storage helpers — A1 localStorage user store removed; only JWT token is kept
export const getToken = (): string | null => localStorage.getItem('vv_token');
export const setToken = (token: string): void => { localStorage.setItem('vv_token', token); };
export const clearToken = (): void => { localStorage.removeItem('vv_token'); };
