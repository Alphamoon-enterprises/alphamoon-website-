const $=s=>document.querySelector(s);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const state={projects:[],selected:""};
const fmt=v=>v?new Date(v).toLocaleString(undefined,{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}):"—";
const href=v=>{if(!v)return "";return v.startsWith("http")?v:"https://"+v};
const link=(url,label)=>url?'<a href="'+esc(href(url))+'" target="_blank" rel="noopener">'+esc(label||url)+' ↗</a>':'<span>Not available</span>';
function prodDomain(p){const custom=(p.domains||[])[0];return custom|| (p.subdomain?p.subdomain+".pages.dev":"");}
function sourceText(p){const d=p.latest_deployment||{};return {repo:p.repo_url,repoLabel:p.owner&&p.repo_name?p.owner+"/"+p.repo_name:"Git repository not reported",branch:d.branch||p.production_branch||"Branch unavailable"}}
function render(){
 const projects=[...state.projects].sort((a,b)=>new Date(b.latest_deployment?.created_on||b.created_on||0)-new Date(a.latest_deployment?.created_on||a.created_on||0));
 $("#project-count").textContent=projects.length;
 $("#production-count").textContent=projects.filter(p=>p.latest_production).length;
 $("#preview-count").textContent=projects.filter(p=>p.latest_preview).length;
 const select=$("#project-select"),current=state.selected;
 select.innerHTML='<option value="">All projects</option>'+projects.map(p=>'<option value="'+esc(p.name)+'">'+esc(p.name)+'</option>').join("");
 select.value=current;
 $("#project-rows").innerHTML=projects.length?projects.map(p=>{
  const prod=p.latest_production,prev=p.latest_preview,src=sourceText(p),latest=p.latest_deployment||{};
  const prodUrl=prodDomain(p),previewUrl=prev?.url;
  const prodState=prod?'<span class="env">PRODUCTION</span>':'<span class="env missing">NO DEPLOYMENT</span>';
  const prevState=prev?'<span class="env preview">PREVIEW</span>':'<span class="env missing">NO PREVIEW</span>';
  return '<tr data-name="'+esc(p.name)+'" class="'+(current===p.name?"selected":"")+'"><td><strong>'+esc(p.name)+'</strong><small>'+esc(p.source_type||"Cloudflare Pages")+'</small></td><td>'+prodState+'<small>'+link(prodUrl,prodUrl||"No live domain")+'</small></td><td>'+prevState+'<small>'+link(previewUrl,previewUrl||"No preview deployment")+'</small></td><td><strong>'+esc(fmt(latest.created_on))+'</strong><small>'+esc(latest.commit_message||latest.commit_hash?.slice(0,8)||"No commit details")+'</small></td><td>'+link(src.repo,src.repoLabel)+'<small>Branch: '+esc(src.branch)+'</small></td></tr>';
 }).join(""):'<tr><td colspan="5">No Pages projects returned.</td></tr>';
 const p=projects.find(x=>x.name===current);
 $("#selected-name").textContent=p?p.name:"All projects";
 $("#selected-status").textContent=p?(p.latest_deployment?.status||"No deployment"):"Select a project for its deployment details";
 if(!p){$("#selected-domains").innerHTML="Choose a project above to inspect its domains.";$("#selected-deployments").innerHTML="Production and preview deployment links will appear here.";$("#selected-repo").innerHTML="GitHub repository and branch details will appear here.";$("#selected-change").innerHTML="The most recent commit and deployment details will appear here.";return;}
 const prod=p.latest_production,prev=p.latest_preview,latest=p.latest_deployment||{},src=sourceText(p);
 const domains=[...(p.domains||[])];if(p.subdomain)domains.push(p.subdomain+".pages.dev");
 $("#selected-domains").innerHTML=domains.length?[...new Set(domains)].map(d=>link(d,d)).join("<br>"):"No domains returned by Cloudflare.";
 $("#selected-deployments").innerHTML='<p>Production · '+esc(prod?.status||"Not deployed")+'</p>'+link(prodDomain(p),"Open production site")+'<p>Preview · '+esc(prev?.status||"No preview")+'</p>'+link(prev?.url,"Open latest preview")+(prod?.url?'<p>Production deployment build</p>'+link(prod.url,"Open deployment-specific URL"):"");
 $("#selected-repo").innerHTML=link(src.repo,src.repoLabel)+'<p>Production branch: '+esc(p.production_branch||"Not reported")+'</p><p>Latest deployment branch: '+esc(latest.branch||"Not reported")+'</p>';
 $("#selected-change").innerHTML='<strong>'+esc(latest.commit_message||"Commit message unavailable")+'</strong><p>'+esc(latest.commit_hash||"Commit hash unavailable")+'</p><p>'+esc(fmt(latest.created_on))+' · '+esc(latest.environment||"—")+' · '+esc(latest.status||"—")+'</p>';
}
async function load(){
 $("#refresh").disabled=true;$("#connection").textContent="Syncing";$("#connection").classList.remove("ok");$("#error").textContent="";
 try{
  const r=await fetch("/api/admin/cloudflare",{headers:{Accept:"application/json"},cache:"no-store"});const data=await r.json();if(!r.ok)throw new Error(data.error||"Cloudflare API request failed");
  state.projects=data.projects||[];state.account=data.account||{};state.fetched=data.fetched_at;
  $("#account-name").textContent=state.account.name||"Cloudflare account";
  $("#account-meta").textContent="Account ID · "+(state.account.id||"available");
  $("#synced").textContent=fmt(state.fetched);
  $("#connection").innerHTML="<i></i> Connected";$("#connection").classList.add("ok");
  render();
 }catch(e){$("#connection").textContent="Connection issue";$("#error").textContent=e.message;$("#project-rows").innerHTML='<tr><td colspan="5">'+esc(e.message)+'</td></tr>';}
 finally{$("#refresh").disabled=false;}
}
$("#project-select").addEventListener("change",e=>{state.selected=e.target.value;render();});
$("#project-rows").addEventListener("click",e=>{const row=e.target.closest("tr[data-name]");if(row){state.selected=row.dataset.name;render();}});
$("#refresh").addEventListener("click",load);
load();