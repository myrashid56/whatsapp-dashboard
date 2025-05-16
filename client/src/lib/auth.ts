import { apiRequest } from "./queryClient";
import { User } from "./types";

export async function login(email: string, password: string): Promise<User> {
  const response = await apiRequest("POST", "/api/auth/login", { email, password });
  const user = await response.json();
  return user;
}

export async function register(name: string, email: string, password: string): Promise<User> {
  const response = await apiRequest("POST", "/api/auth/register", { name, email, password });
  const user = await response.json();
  return user;
}

export async function logout(): Promise<void> {
  await apiRequest("POST", "/api/auth/logout", {});
}

export async function getCurrentUser(): Promise<User | null> {
  try {
    const response = await fetch("/api/auth/me", {
      credentials: "include",
    });
    
    if (!response.ok) {
      if (response.status === 401) {
        return null;
      }
      throw new Error("Failed to fetch current user");
    }
    
    const user = await response.json();
    return user;
  } catch (error) {
    console.error("Error fetching current user:", error);
    return null;
  }
}

export async function forgotPassword(email: string): Promise<void> {
  await apiRequest("POST", "/api/auth/forgot-password", { email });
}

export async function resetPassword(token: string, password: string): Promise<void> {
  await apiRequest("POST", "/api/auth/reset-password", { token, password });
}
