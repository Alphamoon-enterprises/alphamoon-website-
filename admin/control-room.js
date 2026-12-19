const $=s=>document.querySelector(s);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const state={projects:[],layout:"classic",theme:"light",selected:""};
const fmt=v=>v?new Date(v).toLocaleString(undefined,{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}):"—";
const link=(url,label)=>url?'<a href="'+esc(url.startsWith("http")?url:"https://"+url)+'" target="_blank" rel="noopener" onclick="event.stopPropagation()">'+esc(label||url)+' ↗</a>':'<span class="none">Not available</span>';
function productionUrl(p){const domain=(p.domains||[])[0]||p.subdomain&&p.subdomain+".pages.dev";return domain?(domain.startsWith("http")?domain:"https://"+domain):p.latest_production?.url||""}
function render(){
 const cutoff=Date.now()-24*60*60*1000;
 const recent=state.projects.filter(p=>p.latest_deployment?.created_on&&new Date(p.latest_deployment.created_on).getTime()>=cutoff).sort((a,b)=>new Date(b.latest_deployment.created_on)-new Date(a.latest_deployment.created_on));
 $("#project-count").textContent=state.projects.length;$("#recent-count").textContent=recent.length;$("#production-count").textContent=state.projects.filter(p=>p.latest_production).length;
 const selector=$("#project-select"),prev=selector.value;selector.innerHTML='<option value="">All recent projects</option>'+recent.map(p=>'<option value="'+esc(p.name)+'">'+esc(p.name)+'</option>').join("");selector.value=recent.some(p=>p.name===prev)?prev:"";
 const selected=selector.value;const shown=selected?recent.filter(p=>p.name===selected):recent;
 $("#empty-note").hidden=shown.length>0;
 $("#project-grid").innerHTML=shown.map(p=>{
  const d=p.latest_deployment||{},prod=productionUrl(p),preview=p.latest_preview?.url||"",repo=p.repo_url,branch=d.branch||p.production_branch||"—",build=(d.commit_hash||"").slice(0,8)||"—";
  return '<a class="project-card" href="'+esc(prod||"#")+'" '+(prod?'target="_blank" rel="noopener"':'')+'><div class="card-head"><strong class="project-name">'+esc(p.name)+'</strong><span class="updated">'+esc(fmt(d.created_on))+'</span></div><div class="card-links"><div class="link-block"><span>PRODUCTION</span>'+link(prod,prod||"No production URL")+'</div><div class="link-block"><span>PREVIEW</span>'+link(preview,preview||"No preview build")+'</div></div><div class="card-meta"><div><span class="meta-label">ENVIRONMENT</span><span class="meta-value">'+esc(d.environment||"—")+'</span></div><div><span class="meta-label">BRANCH</span><span class="meta-value">'+esc(branch)+'</span></div><div><span class="meta-label">BUILD / COMMIT</span><span class="meta-value">'+esc(build)+'</span></div></div><div class="build-line">GIT SOURCE · <b>'+ (repo?link(repo,(p.owner||"")+"/"+(p.repo_name||"Repository")):esc(p.source_type||"Not reported"))+'</b></div></a>';
 }).join("");
 $("#synced").textContent=fmt(state.fetched_at);
}
async function load(){
 $("#refresh").disabled=true;$("#connection").textContent="Syncing";$("#connection").classList.remove("ok");
 try{const r=await fetch("/api/admin/cloudflare",{headers:{Accept:"application/json"},cache:"no-store"});const data=await r.json();if(!r.ok)throw new Error(data.error||"Cloudflare API request failed");state.projects=data.projects||[];state.account=data.account||{};state.fetched_at=data.fetched_at;$("#account-name").textContent=state.account.name||"Cloudflare account";$("#account-meta").textContent="Account ID · "+(state.account.id||"available");$("#connection").innerHTML="<i></i> Connected";$("#connection").classList.add("ok");render();}
 catch(e){$("#connection").textContent="Connection issue";$("#project-grid").innerHTML='<div class="loading">'+esc(e.message)+'</div>';}
 finally{$("#refresh").disabled=false;}
}
function applyPrefs(){const shell=$("#shell");shell.classList.toggle("modern",state.layout==="modern");shell.classList.toggle("night",state.theme==="dark");document.querySelectorAll("[data-layout]").forEach(b=>b.classList.toggle("active",b.dataset.layout===state.layout));document.querySelectorAll("[data-theme]").forEach(b=>b.classList.toggle("active",b.dataset.theme===state.theme));}
function openSettings(open){$("#settings-panel").classList.toggle("open",open);$("#settings-panel").setAttribute("aria-hidden",String(!open));$("#settings-backdrop").hidden=!open;}
$("#settings-open").addEventListener("click",()=>openSettings(true));$("#settings-close").addEventListener("click",()=>openSettings(false));$("#settings-backdrop").addEventListener("click",()=>openSettings(false));
document.querySelectorAll("[data-layout]").forEach(b=>b.addEventListener("click",()=>{state.layout=b.dataset.layout;localStorage.setItem("am-layout",state.layout);applyPrefs();}));
document.querySelectorAll("[data-theme]").forEach(b=>b.addEventListener("click",()=>{state.theme=b.dataset.theme;localStorage.setItem("am-theme",state.theme);applyPrefs();}));
state.layout=localStorage.getItem("am-layout")||"classic";state.theme=localStorage.getItem("am-theme")||"light";applyPrefs();
$("#project-select").addEventListener("change",render);$("#refresh").addEventListener("click",load);
function toggleCopilot(open){$("#copilot").classList.toggle("open",open);$("#copilot").setAttribute("aria-hidden",String(!open));}
$("#copilot-launcher").addEventListener("click",()=>toggleCopilot(true));$("#copilot-close").addEventListener("click",()=>toggleCopilot(false));
function addMessage(text,who){const el=document.createElement("div");el.className=who==="user"?"user-message":"assistant-message";el.textContent=text;$("#chat-body").appendChild(el);$("#chat-body").scrollTop=$("#chat-body").scrollHeight;}
function copilotAnswer(q){const s=q.toLowerCase(),recent=state.projects.filter(p=>p.latest_deployment?.created_on&&Date.now()-new Date(p.latest_deployment.created_on).getTime()<86400000).sort((a,b)=>new Date(b.latest_deployment.created_on)-new Date(a.latest_deployment.created_on));if(!state.projects.length)return "I haven't received the project data yet. Try refreshing the Control Room.";if(s.includes("24")||s.includes("recent")||s.includes("changed"))return recent.length? "Projects updated in the last 24 hours: "+recent.map(p=>p.name+" ("+fmt(p.latest_deployment.created_on)+")").join("; ")+".":"No projects have a recorded deployment update in the last 24 hours.";if(s.includes("live")||s.includes("production")||s.includes("link"))return state.projects.map(p=>p.name+": "+(productionUrl(p)||"no production URL returned")).join("\n");if(s.includes("branch")||s.includes("git"))return state.projects.map(p=>p.name+": "+(p.latest_deployment?.branch||p.production_branch||"branch unavailable")+" · "+(p.repo_url||"repository unavailable")).join("\n");if(s.includes("deployment")||s.includes("build"))return recent.slice(0,5).map(p=>p.name+": "+(p.latest_deployment?.status||"unknown")+" · "+(p.latest_deployment?.commit_hash||"commit unavailable").slice(0,8)+" · "+fmt(p.latest_deployment?.created_on)).join("\n")||"No recent deployments found.";return "I can currently answer from the live Cloudflare project snapshot: recent changes, production links, preview links, Git repositories, branches and deployment commits. A secured AI connection is still to be configured for open-ended questions.";}
function sendChat(q){if(!q.trim())return;addMessage(q,"user");addMessage(copilotAnswer(q),"assistant");}
$("#chat-form").addEventListener("submit",e=>{e.preventDefault();sendChat($("#chat-input").value);$("#chat-input").value="";});
document.querySelectorAll("[data-prompt]").forEach(b=>b.addEventListener("click",()=>sendChat(b.dataset.prompt)));
load();