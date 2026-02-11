import apiClient, { setAuthToken, clearAuth } from "./apiClient";

export async function register({ email, password }) {
  const response = await apiClient.post("/auth/register", { email, password });
  const token = response.data?.token;
  setAuthToken(token);
  return token;
}

export async function login({ email, password }) {
  const response = await apiClient.post("/auth/login", { email, password });
  const token = response.data?.token;
  setAuthToken(token);
  return token;
}

export function logout() {
  clearAuth();
}

