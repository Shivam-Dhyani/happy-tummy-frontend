import axios from "axios";
import { demoRequest } from "./demoApi";

const baseURL = window.location.hostname === "dev-happy-tummy-app.netlify.app" ? "https://dev-happy-tummy-backend.onrender.com/api" : import.meta.env.VITE_REACT_APP_API_URL || "https://happy-tummy-backend.onrender.com/api";
const axiosInstance = axios.create({ baseURL, timeout: 45000 });
let workspace = null;
let accessToken = null;
let controller = new AbortController();
export const setWorkspace = (mode, token = null) => {
  controller.abort();
  controller = new AbortController();
  workspace = mode;
  accessToken = token;
};
export async function loginWorkspace(credentials) {
  const response = await axiosInstance.post("/auth/login", credentials);
  return response.data;
}
export async function registerWorkspace(credentials) { return (await axiosInstance.post("/auth/register", credentials)).data; }
export async function changeWorkspacePassword(credentials) { return (await request("post", "/auth/change-password", credentials)).data; }
export async function logoutWorkspace() { return request("post", "/auth/logout"); }
const request = (method, url, data, params) => {
  if (workspace === "demo") return demoRequest(method.toUpperCase(), url, data);
  if (workspace !== "live" || !accessToken) return Promise.reject(new Error("Sign in first."));
  return axiosInstance.request({ method, url, data, params, signal: controller.signal, headers: { Authorization: `Bearer ${accessToken}` } }).catch(error => {
    if (error.response?.status === 401) window.dispatchEvent(new Event("ht-session-expired"));
    throw error;
  });
};
export default {
  get: (url, params) => request("get", url, undefined, params),
  post: (url, data) => request("post", url, data),
  put: (url, data) => request("put", url, data),
  delete: (url) => request("delete", url),
};
