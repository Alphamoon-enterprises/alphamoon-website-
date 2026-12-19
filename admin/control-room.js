const $=s=>document.querySelector(s);
const state={projects:[],deployments:[],activity:[],filter:"all",selected:null,connected:false};
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const dateText=v=>v?new Date(v).toLocaleString(undefined,{dateStyle:"medium",timeStyle:"short"}):"Not available";
$("#today").textContent=new Date().toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short",year:"numeric"});
function toast(m){const e=$("#toast");e.textContent=m;e.classList.add("show");setTimeout(()=>e.classList.remove("show"),2600)}
function render(){
 const q=$("#search").value.trim().toLowerCase();
 const sorted=[...state.projects].sort((a,b)=>new Date(b.latest_deployment?.created_on||b.created_on||0)-new Date(a.latest_deployment?.created_on||a.created_on||0));
 const filtered=sorted.filter(p=>{const d=p.latest_deployment||{},env=(d.environment||"").toLowerCase(),matches=(p.name||"").toLowerCase().includes(q)||(p.production_branch||"").toLowerCase().includes(q);return matches&&(state.filter==="all"||(state.filter==="production"?env==="production":env==="preview"))});
 $("#project-count").textContent=state.connected?state.projects.length:"—";
 $("#stat-projects").textContent=state.connected?state.projects.length:"—";
 $("#stat-production").textContent=state.connected?state.projects.filter(p=>p.latest_production).length:"—";
 $("#stat-preview").textContent=state.connected?state.projects.filter(p=>p.latest_preview).length:"—";
 $("#stat-attention").textContent=state.connected?state.deployments.filter(d=>/fail|cancel/i.test(d.status||"")).length:"—";
 if(state.connected){
  $("#account-name").textContent=state.account?.name||"Cloudflare account";
  $("#account-meta").textContent=(state.projects.length+" Pages projects · Account ID "+(state.account?.id||"available"));
  $("#last-fetched").textContent="Synced "+dateText(state.fetched_at);
  $("#activity-list").innerHTML=state.activity.length?state.activity.slice(0,8).map(a=>'<article class="activity-item"><span class="activity-marker '+(/fail|cancel/i.test(a.status||"")?"bad":"")+'"></span><div class="activity-main"><strong>'+esc(a.title)+'</strong><p>'+esc(a.detail||"Deployment update")+'</p><small>'+esc(a.branch||"branch unavailable")+' · '+esc(dateText(a.created_on))+'</small></div><span class="status-pill '+(/success/i.test(a.status||"")?"live":/fail|cancel/i.test(a.status||"")?"failed":"")+'">'+esc((a.status||"unknown").toUpperCase())+'</span></article>').join(""):'<div class="activity-empty">No recent deployment events were returned.</div>';
 }
 if(!state.connected){$("#project-grid").innerHTML='<div class="empty-state"><div class="empty-symbol">◫</div><strong>Cloudflare data unavailable</strong><p>Check the API token and account permissions.</p></div>';return;}
 $("#project-grid").innerHTML=filtered.length?filtered.map(p=>{
  const d=p.latest_deployment||{},status=(d.status||"no deployment").toLowerCase(),pill=/success/i.test(status)?"live":/fail|cancel/i.test(status)?"failed":d.environment==="preview"?"preview":"";
  const url=d.url||(p.domains||[]).map(x=>x.startsWith("http")?x:"https://"+x)[0]||(p.subdomain?"https://"+p.subdomain+".pages.dev":"");
  const branch=d.branch||p.production_branch||"—";
  return '<article class="project-card '+(state.selected===p.name?"selected":"")+'" data-project="'+esc(p.name)+'"><div class="project-card-head"><div><div class="project-name">'+esc(p.name)+'</div><div class="project-repo">'+esc(p.repo_name?(p.owner+"/"+p.repo_name):"Git source: "+(p.source_type||"not reported"))+'</div></div><span class="status-pill '+pill+'">'+esc(status.toUpperCase())+'</span></div>'+(url?'<a class="project-url" href="'+esc(url)+'" target="_blank" rel="noopener" onclick="event.stopPropagation()">↗ Open live page</a>':'<span class="project-url">No serving URL returned</span>')+'<div class="project-meta"><div><span class="meta-label">Production branch</span><span class="meta-value">'+esc(p.production_branch||"—")+'</span></div><div><span class="meta-label">Latest environment</span><span class="meta-value">'+esc(d.environment||"—")+'</span></div><div><span class="meta-label">Latest update</span><span class="meta-value">'+esc(dateText(d.created_on))+'</span></div><div><span class="meta-label">Commit</span><span class="meta-value">'+esc((d.commit_hash||"—").slice(0,8))+'</span></div></div><div class="card-foot"><span>'+esc((p.domains||[]).length)+' custom domain(s)</span><a href="#" data-open-project="'+esc(p.name)+'">Project details ↗</a></div></article>';
 }).join(""):'<div class="empty-state"><strong>No matching projects</strong><p>Try another search or filter.</p></div>';
 $("#deployment-rows").innerHTML=state.deployments.length?state.deployments.slice(0,30).map(d=>'<tr><td><strong>'+esc(d.project_name)+'</strong></td><td>'+esc(d.environment)+'</td><td><span class="status-pill '+(/success/i.test(d.status||"")?"live":/fail|cancel/i.test(d.status||"")?"failed":"")+'">'+esc((d.status||"UNKNOWN").toUpperCase())+'</span></td><td>'+esc(d.branch||"—")+' · '+esc((d.commit_hash||"").slice(0,8))+'</td><td>'+esc(dateText(d.created_on))+'</td><td>'+(d.url?'<a href="'+esc(d.url)+'" target="_blank" rel="noopener">Open ↗</a>':"—")+'</td></tr>').join(""):'<tr><td colspan="6" class="table-empty">No deployments returned.</td></tr>';
}
function showDetails(name){
 const p=state.projects.find(x=>x.name===name);if(!p)return;state.selected=name;const d=p.latest_deployment||{};
 const domains=(p.domains||[]).map(x=>'<a target="_blank" rel="noopener" href="'+esc(x.startsWith("http")?x:"https://"+x)+'">'+esc(x)+' ↗</a>').join("<br>")||"No custom domains";
 const history=(p.deployments||[]).slice(0,10).map(x=>'<div class="detail-deployment"><strong>'+esc(x.environment)+' · '+esc(x.status)+'</strong><small>'+esc(x.branch||"—")+' · '+esc(dateText(x.created_on))+'</small><small>'+esc(x.commit_message||x.commit_hash||"No commit details")+'</small>'+(x.url?'<a target="_blank" rel="noopener" href="'+esc(x.url)+'">Open deployment ↗</a>':"")+'</div>').join("")||"<p>No deployment history returned.</p>";
 $("#detail-panel").classList.add("open");
 $("#detail-panel").innerHTML='<div class="detail-top"><span class="eyebrow">PROJECT SNAPSHOT</span><button id="close-detail" aria-label="Close details">×</button></div><div class="detail-content"><h3>'+esc(p.name)+'</h3><div class="detail-block"><small>Live serving links</small><strong>'+(d.url?'<a target="_blank" rel="noopener" href="'+esc(d.url)+'">'+esc(d.url)+' ↗</a>':"No latest deployment URL")+'</strong>'+domains+'</div><div class="detail-block"><small>Git repository</small><strong>'+(p.repo_url?'<a target="_blank" rel="noopener" href="'+esc(p.repo_url)+'">'+esc(p.owner+"/"+p.repo_name)+' ↗</a>':esc(p.source_type||"Not reported"))+'</strong></div><div class="detail-block"><small>Serving branch</small><strong>'+esc(p.production_branch||"Not configured")+'</strong></div><div class="detail-block"><small>Latest deployment</small><strong>'+esc(d.environment||"—")+' / '+esc(d.status||"—")+'</strong><p>'+esc(dateText(d.created_on))+'</p></div><div class="detail-block"><small>Latest change / commit</small><strong>'+esc(d.commit_message||"No commit message returned")+'</strong><p>'+esc(d.commit_hash||"Commit hash unavailable")+'</p><p>Branch: '+esc(d.branch||"—")+'</p></div><div class="detail-block"><small>Change log / deployment activity</small>'+history+'</div></div><div class="detail-note"><span class="live-dot"></span> Live Cloudflare API data</div>';
 $("#close-detail").addEventListener("click",()=>$("#detail-panel").classList.remove("open"));render();
}
async function load(){
 const button=$("#refresh");button.disabled=true;button.innerHTML="↻ Loading";
 try{
  const response=await fetch("/api/admin/cloudflare",{headers:{Accept:"application/json"},cache:"no-store"});
  const data=await response.json();if(!response.ok)throw new Error(data.error||"Cloudflare connection unavailable");
  state.projects=data.projects||[];state.deployments=data.deployments||[];state.activity=data.activity||[];state.account=data.account||{};state.fetched_at=data.fetched_at;state.connected=true;
  $("#connection-notice").classList.add("hidden");render();toast("Live Cloudflare data refreshed");
 }catch(error){
  state.connected=false;render();$("#connection-notice").classList.remove("hidden");
  $("#connection-notice").innerHTML='<span class="notice-icon">!</span><div><strong>Cloudflare connection issue</strong><p>'+esc(error.message)+'</p></div><span class="notice-tag">ACTION</span>';toast(error.message);
 }finally{button.disabled=false;button.innerHTML='↻ <span>Refresh data</span>';}
}
$("#refresh").addEventListener("click",load);$("#search").addEventListener("input",render);
document.querySelectorAll(".filter").forEach(btn=>btn.addEventListener("click",()=>{document.querySelectorAll(".filter").forEach(x=>x.classList.remove("active"));btn.classList.add("active");state.filter=btn.dataset.filter;render()}));
$("#project-grid").addEventListener("click",e=>{const card=e.target.closest("[data-project]"),link=e.target.closest("[data-open-project]"),name=link?.dataset.openProject||card?.dataset.project;if(name){e.preventDefault();showDetails(name)}});
$("#mobile-menu").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
$("#close-detail")?.addEventListener("click",()=>$("#detail-panel").classList.remove("open"));
load();
