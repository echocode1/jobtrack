const KEY = 'jobtrack.token';
export function getToken(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}
export function setToken(token: string): void {
  try {
    window.localStorage.setItem(KEY, token);
  } catch {
    /* session lasts until close */
  }
}
export function clearToken(): void {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* unavailable */
  }
}
