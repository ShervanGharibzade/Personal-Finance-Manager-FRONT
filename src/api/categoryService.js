import apiClient from "./apiClient";

export async function getCategories(type) {
  const params = {};
  if (type) {
    params.type = type;
  }
  const response = await apiClient.get("/categories", { params });
  return response.data;
}

export async function createCategory({ name, type }) {
  const response = await apiClient.post("/categories", { name, type });
  return response.data;
}

