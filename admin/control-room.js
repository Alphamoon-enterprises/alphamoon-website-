const $ = (selector) => document.querySelector(selector);
const state = { projects: [], deployments: [], filter: "all", selected: null, connected: false };
const esc = (value = "") => String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
const dateText = value => value ? new Date(value).toLocaleString(undefined,{dateStyle:"medium",timeStyle:"short"}) : "Not available";
$("#today").textContent = new Date().toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short",year:"numeric"});
function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2600)}
function render(){
 const query=$("#search").value.trim().toLowerCase();
 const filtered=state.projects.filter(p=>{
  const matches=(p.name||"").toLowerCase().includes(query)||(p.production_branch||"").toLowerCase().includes(query);
  const latest=p.latest_deployment||{};
  const env=(latest.environment||"").toLowerCase();
  const filterMatch=state.filter==="all"||(state.filter==="production"?env==="production":env==="preview");
  return matches&&filterMatch;
 });
 $("#project-count").textContent=state.connected?state.projects.length:"—";
 $("#stat-projects").textContent=state.connected?state.projects.length:"—";
 $("#stat-production").textContent=state.connected?state.projects.filter(p=>p.latest_deployment?.environment==="production").length:"—";
 $("#stat-preview").textContent=state.connected?state.projects.filter(p=>p.latest_deployment?.environment==="preview").length:"—";
 $("#stat-attention").textContent=state.connected?state.deployments.filter(d=>["failure","failed","canceled","cancelled"].includes((d.status||"").toLowerCase())).length:"—";
 if(!state.connected){$("#project-grid").innerHTML='<div class="empty-state"><div class="empty-symbol">◫</div><strong>Waiting for Cloudflare</strong><p>Your Pages projects will appear here once the secure API connection is configured. This screen does not invent deployment status.</p></div>';return;}
 if(!filtered.length){$("#project-grid").innerHTML='<div class="empty-state"><div class="empty-symbol">⌕</div><strong>No matching projects</strong><p>Try a different search or filter.</p></div>';}
 else $("#project-grid").innerHTML=filtered.map(p=>{
  const d=p.latest_deployment||{}, env=(d.environment||"").toLowerCase(), status=(d.status||"unknown").toLowerCase();
  const pill=status.includes("success")?"live":status.includes("fail")?"failed":env==="preview"?"preview":"";
  const url=d.url||p.domains?.[0]||"No domain connected";
  return `<article class="project-card ${state.selected===p.name?"selected":""}" data-project="${esc(p.name)}"><div class="project-card-head"><div><div class="project-name">${esc(p.name)}</div><div class="project-repo">${esc(p.production_branch||"Production branch not set")}</div></div><span class="status-pill ${pill}">${esc(status.toUpperCase())}</span></div><a class="project-url" href="${url.startsWith("http")?esc(url):"https://"+esc(url)}" target="_blank" rel="noopener" onclick="event.stopPropagation()">↗ ${esc(url)}</a><div class="project-meta"><div><span class="meta-label">Environment</span><span class="meta-value">${esc(d.environment||"No deployment")}</span></div><div><span class="meta-label">Latest deploy</span><span class="meta-value">${esc(dateText(d.created_on))}</span></div><div><span class="meta-label">Branch</span><span class="meta-value">${esc(d.branch||"—")}</span></div><div><span class="meta-label">Commit</span><span class="meta-value">${esc((d.commit_hash||"—").slice(0,8))}</span></div></div><div class="card-foot"><span>${esc((p.domains||[]).length)} domain(s)</span><a href="#" data-open-project="${esc(p.name)}">View details ↗</a></div></article>`;
 }).join("");
 $("#deployment-rows").innerHTML=state.deployments.length?state.deployments.slice(0,18).map(d=>`<tr><td><strong>${esc(d.project_name)}</strong></td><td>${esc(d.environment||"—")}</td><td><span class="status-pill ${(d.status||"").toLowerCase().includes("success")?"live":(d.status||"").toLowerCase().includes("fail")?"failed":""}">${esc((d.status||"UNKNOWN").toUpperCase())}</span></td><td>${esc(d.branch||"—")} · ${esc((d.commit_hash||"").slice(0,8))}</td><td>${esc(dateText(d.created_on))}</td><td><a href="${d.url?.startsWith("http")?esc(d.url):"https://"+esc(d.url||"")}" target="_blank" rel="noopener">Open ↗</a></td></tr>`).join(""):'<tr><td colspan="6" class="table-empty">No deployments returned by Cloudflare.</td></tr>';
}
function showDetails(name){
 const p=state.projects.find(x=>x.name===name);if(!p)return;state.selected=name;
 const d=p.latest_deployment||{};
 $("#detail-panel").classList.add("open");
 $("#detail-panel").innerHTML=`<div class="detail-top"><span class="eyebrow">PROJECT SNAPSHOT</span><button id="close-detail" aria-label="Close details">×</button></div><div class="detail-content"><h3>${esc(p.name)}</h3><a class="detail-url" href="${d.url?.startsWith("http")?esc(d.url):"https://"+esc(d.url||"")}" target="_blank" rel="noopener">${esc(d.url||"No deployment URL")} ↗</a><div class="detail-block"><small>Production branch</small><strong>${esc(p.production_branch||"Not configured")}</strong></div><div class="detail-block"><small>Domains</small><strong>${esc((p.domains||[]).join(" · ")||"No custom domains")}</strong></div><div class="detail-block"><small>Latest deployment</small><strong>${esc(d.environment||"—")} / ${esc(d.status||"—")}</strong></div><div class="detail-block"><small>Commit</small><strong>${esc(d.commit_hash||"Not available")}</strong><p>${esc(d.commit_message||"No commit message returned")}</p></div><div class="detail-block"><small>Last updated</small><strong>${esc(dateText(d.created_on))}</strong></div><div class="detail-block"><small>Recent deployments</small>${(p.deployments||[]).slice(0,5).map(x=>`<div class="detail-deployment"><strong>${esc(x.environment)} · ${esc(x.status)}</strong><small>${esc(x.branch||"—")} · ${esc(dateText(x.created_on))}</small></div>`).join("")||"<p>No deployment history returned.</p>"}</div></div><div class="detail-note"><span class="live-dot"></span> Live Cloudflare account data</div>`;
 $("#close-detail").addEventListener("click",()=>$("#detail-panel").classList.remove("open"));
 render();
}
async function load(){
 const button=$("#refresh");button.disabled=true;button.textContent="↻ Loading";
 try{
  const response=await fetch("/api/admin/cloudflare",{headers:{Accept:"application/json"},cache:"no-store"});
  const data=await response.json();
  if(!response.ok)throw new Error(data.error||"Cloudflare connection unavailable");
  state.projects=data.projects||[];state.deployments=data.deployments||[];state.connected=true;
  $("#connection-notice").classList.add("hidden");
  render();toast("Cloudflare data refreshed");
 }catch(error){
  state.connected=false;render();
  $("#connection-notice").innerHTML='<span class="notice-icon">!</span><div><strong>Connection not ready</strong><p>'+esc(error.message)+' — check the setup guide and Cloudflare Access configuration.</p></div><span class="notice-tag">ACTION</span>';
  toast(error.message);
 }finally{button.disabled=false;button.innerHTML='↻ <span>Refresh data</span>';}
}
$("#refresh").addEventListener("click",load);
$("#search").addEventListener("input",render);
document.querySelectorAll(".filter").forEach(btn=>btn.addEventListener("click",()=>{document.querySelectorAll(".filter").forEach(x=>x.classList.remove("active"));btn.classList.add("active");state.filter=btn.dataset.filter;render()}));
$("#project-grid").addEventListener("click",e=>{const card=e.target.closest("[data-project]");const link=e.target.closest("[data-open-project]");const name=link?.dataset.openProject||card?.dataset.project;if(name){e.preventDefault();showDetails(name)}});
$("#mobile-menu").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
$("#close-detail")?.addEventListener("click",()=>$("#detail-panel").classList.remove("open"));

const loginScreen=$("#login-screen"),appShell=$("#app-shell"),loginForm=$("#login-form"),loginError=$("#login-error"),loginButton=$("#login-submit");
async function checkSession(){
 try{const r=await fetch("/api/admin/session",{credentials:"same-origin",cache:"no-store"});if(r.ok){loginScreen.classList.add("is-hidden");appShell.classList.remove("is-hidden");load();}else{loginScreen.classList.remove("is-hidden");appShell.classList.add("is-hidden");}}catch(_){loginScreen.classList.remove("is-hidden");}
}
loginForm.addEventListener("submit",async e=>{
 e.preventDefault();loginError.textContent="";loginButton.disabled=true;loginButton.textContent="Signing in…";
 try{
  const response=await fetch("/api/admin/login",{method:"POST",credentials:"same-origin",headers:{"content-type":"application/json"},body:JSON.stringify({username:$("#admin-username").value,password:$("#admin-password").value})});
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(data.error||"Unable to sign in.");
  $("#admin-password").value="";loginScreen.classList.add("is-hidden");appShell.classList.remove("is-hidden");load();
 }catch(error){loginError.textContent=error.message;$("#admin-password").value="";}
 finally{loginButton.disabled=false;loginButton.innerHTML='Sign in <span>↗</span>';}
});
$("#logout-button").addEventListener("click",async()=>{
 await fetch("/api/admin/logout",{method:"POST",credentials:"same-origin"});
 appShell.classList.add("is-hidden");loginScreen.classList.remove("is-hidden");state.connected=false;state.projects=[];state.deployments=[];
});
checkSession();
