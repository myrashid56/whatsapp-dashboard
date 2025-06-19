export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

export function getStoredToken(): string | null {
  return localStorage.getItem("auth_token");
}

export function setStoredToken(token: string): void {
  localStorage.setItem("auth_token", token);
}

export function removeStoredToken(): void {
  localStorage.removeItem("auth_token");
}

export function isTokenValid(token: string): boolean {
  return !!token && token.length > 0;
}