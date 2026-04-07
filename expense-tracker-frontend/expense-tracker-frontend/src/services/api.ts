import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3000/api",
});

// Add JWT token to request headers
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Transform responses to extract data field
api.interceptors.response.use((response) => {
  // If response has success and data fields, extract data
  if (response.data && response.data.success && response.data.data !== undefined) {
    return {
      ...response,
      data: response.data.data,
    };
  }
  // If response is already in expected format with success field only
  if (response.data && response.data.success && response.data.data === undefined) {
    return response; // Return as is (for delete/update messages)
  }
  return response;
}, (error) => {
  // If 401, clear token and redirect to login
  if (error.response?.status === 401) {
    localStorage.removeItem("token");
    window.location.href = "/";
  }
  return Promise.reject(error);
});

export default api;