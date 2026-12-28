import axios from "axios";
import { demoRequest } from "./demoApi";

// The Netlify same-origin proxy forwards to the correct Render environment.
// The signed session cookie is HttpOnly, Secure and never exposed to JavaScript.
const axiosInstance = axios.create({baseURL:"/api",timeout:45000,withCredentials:true,headers:{"X-HT-Client":"browser"}});
export const sessionMarker="ht-live-session-v2";
let workspace=null;
let controller=new AbortController();
export const hasSavedSession=()=>{try{return !!localStorage.getItem(sessionMarker);}catch{return false;}};
export const setWorkspace=(mode,{preserveMarker=false}={})=>{
  controller.abort();controller=new AbortController();workspace=mode;
  try {if(!preserveMarker){if(mode==="live")localStorage.setItem(sessionMarker,crypto.randomUUID());else localStorage.removeItem(sessionMarker);}}catch {/* storage unavailable */}
};
export async function loginWorkspace(credentials){return (await axiosInstance.post("/auth/login",credentials)).data;}
export async function registerWorkspace(credentials){return (await axiosInstance.post("/auth/register",credentials)).data;}
export async function acceptInvitation(credentials){return (await axiosInstance.post("/auth/accept-invitation",credentials)).data;}
export async function restoreWorkspace(signal){return (await axiosInstance.get("/auth/session",{signal})).data;}
export async function changeWorkspacePassword(credentials){return (await request("post","/auth/change-password",credentials)).data;}
export async function logoutWorkspace(){return axiosInstance.post("/auth/logout",{});}
const request=(method,url,data,params)=>{
  if(workspace==="demo")return demoRequest(method.toUpperCase(),url,data);
  if(workspace!=="live")return Promise.reject(new Error("Sign in first."));
  const currentController=controller;
  return axiosInstance.request({method,url,data,params,signal:currentController.signal}).catch(error=>{
    if(currentController===controller&&error.response?.status===401)window.dispatchEvent(new Event("ht-session-expired"));
    if(currentController===controller&&error.response?.data?.code==="PASSWORD_CHANGE_REQUIRED")window.dispatchEvent(new Event("ht-password-required"));
    throw error;
  });
};
export default {get:(url,params)=>request("get",url,undefined,params),post:(url,data)=>request("post",url,data),put:(url,data)=>request("put",url,data),delete:url=>request("delete",url)};
