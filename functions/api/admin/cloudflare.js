const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff"}});
async function cfGet(path,token){const r=await fetch("https://api.cloudflare.com/client/v4"+path,{headers:{Authorization:"Bearer "+token,Accept:"application/json"}});const b=await r.json().catch(()=>({}));if(!r.ok||b.success===false)throw new Error(b.errors?.[0]?.message||"Cloudflare API request failed ("+r.status+")");return b.result}
function shapeDeployment(projectName,d){const meta=d.deployment_trigger?.metadata||{},stage=d.latest_stage||{};return {project_name:projectName,id:d.id,environment:d.environment||"unknown",status:stage.status||d.status||"unknown",created_on:d.created_on||null,url:d.url?(d.url.startsWith("http")?d.url:"https://"+d.url):"",branch:meta.branch||null,commit_hash:meta.commit_hash||null,commit_message:meta.commit_message||null}}
export async function onRequestGet({env}){
 if(!env.CF_API_TOKEN)return json({error:"Missing CF_API_TOKEN. Add the existing read-only token as a Pages Secret."},503);
 try{
  let accountId=env.CF_ACCOUNT_ID||"",account=null;
  if(!accountId){const accounts=await cfGet("/accounts",env.CF_API_TOKEN);if(!accounts?.length)return json({error:"No Cloudflare account is visible to this API token."},403);if(accounts.length>1)return json({error:"Multiple accounts are visible. Add CF_ACCOUNT_ID to select the Alphamoon account."},409);accountId=accounts[0].id;account=accounts[0]}
  else{try{const accounts=await cfGet("/accounts",env.CF_API_TOKEN);account=(accounts||[]).find(a=>a.id===accountId)||null}catch(_){}}
  const projects=await cfGet("/accounts/"+accountId+"/pages/projects",env.CF_API_TOKEN);
  const shaped=await Promise.all((projects||[]).map(async project=>{
   let deployments=[],deploymentError=null;try{deployments=await cfGet("/accounts/"+accountId+"/pages/projects/"+encodeURIComponent(project.name)+"/deployments?per_page=20",env.CF_API_TOKEN)}catch(e){deploymentError=e.message||"Deployment list request failed"}
   const items=(deployments||[]).map(d=>shapeDeployment(project.name,d)).sort((a,b)=>new Date(b.created_on||0)-new Date(a.created_on||0));
   const source=project.source||{},config=source.config||{};
   return {name:project.name,subdomain:project.subdomain||null,production_branch:project.production_branch||null,domains:project.domains||[],created_on:project.created_on||null,source_type:source.type||null,repo_name:config.repo_name||null,owner:config.owner||null,repo_url:config.repo_name&&config.owner?"https://github.com/"+config.owner+"/"+config.repo_name:null,latest_deployment:items[0]||null,latest_production:items.find(d=>d.environment==="production")||null,latest_preview:items.find(d=>d.environment==="preview")||null,deployments:items,deployment_error:deploymentError};
  }));
  const warnings=shaped.filter(p=>p.deployment_error).map(p=>p.name+": deployment history unavailable — "+p.deployment_error);const allDeployments=shaped.flatMap(p=>p.deployments).sort((a,b)=>new Date(b.created_on||0)-new Date(a.created_on||0));
  const activity=allDeployments.slice(0,30).map(d=>({type:"deployment",title:d.project_name+" · "+d.environment,detail:d.commit_message||((d.branch||"Unknown branch")+" · "+(d.commit_hash||"").slice(0,8)),status:d.status,created_on:d.created_on,url:d.url,branch:d.branch,project_name:d.project_name}));
  return json({account:{id:accountId,name:account?.name||"Cloudflare account",type:account?.type||null},fetched_at:new Date().toISOString(),projects:shaped,deployments:allDeployments,activity,warnings});
 }catch(error){return json({error:error.message||"Unable to retrieve Cloudflare Pages data."},502)}
}