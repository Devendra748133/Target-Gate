// Shared helpers used by all pages.
const API = "";
const getToken = () => localStorage.getItem("tgate_token");
const saveSession = data => { localStorage.setItem("tgate_token",data.token); localStorage.setItem("tgate_username",data.username); };
async function api(url, options={}) {
  const headers={"Content-Type":"application/json",...(options.headers||{})};
  if(getToken()) headers.Authorization="Bearer "+getToken();
  const response=await fetch(API+url,{...options,headers});
  const data=await response.json().catch(()=>({}));
  if(!response.ok) throw new Error(data.error||"Request failed");
  return data;
}
function logout(){localStorage.removeItem("tgate_token");localStorage.removeItem("tgate_username");location.href="/";}
function header(){const name=localStorage.getItem("tgate_username");document.querySelectorAll("[data-login-link]").forEach(a=>{a.textContent=name?"Profile":"Login";a.href=name?"/dashboard.html":"/login.html";});}
document.addEventListener("DOMContentLoaded",header);
const esc = s => String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
