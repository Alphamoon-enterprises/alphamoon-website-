const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store, private", "x-content-type-options": "nosniff" }
});
const decode = value => Uint8Array.from(atob(value.replace(/-/g,"+").replace(/_/g,"/").padEnd(Math.ceil(value.length/4)*4,"=")), c => c.charCodeAt(0));
async function verifyAccess(request, env) {
  const assertion = request.headers.get("cf-access-jwt-assertion");
  if (!assertion || !env.CF_ACCESS_TEAM_DOMAIN || !env.CF_ACCESS_AUD) return false;
  const parts = assertion.split(".");
  if (parts.length !== 3) return false;
  try {
    const header = JSON.parse(new TextDecoder().decode(decode(parts[0])));
    const payload = JSON.parse(new TextDecoder().decode(decode(parts[1])));
    if (header.alg !== "RS256" || !header.kid || payload.exp < Math.floor(Date.now()/1000)) return false;
    const team = env.CF_ACCESS_TEAM_DOMAIN.replace(/^https?:\/\//,"").replace(/\/$/,"");
    const certResponse = await fetch(`https://${team}/cdn-cgi/access/certs`);
    if (!certResponse.ok) return false;
    const certs = await certResponse.json();
    const jwk = (certs.keys || []).find(key => key.kid === header.kid);
    if (!jwk) return false;
    const key = await crypto.subtle.importKey("jwk", jwk, { name:"RSASSA-PKCS1-v1_5", hash:"SHA-256" }, false, ["verify"]);
    const valid = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, decode(parts[2]), new TextEncoder().encode(parts[0]+"."+parts[1]));
    const issuer = "https://"+team;
    const audiences = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
    return valid && payload.iss === issuer && audiences.includes(env.CF_ACCESS_AUD);
  } catch (_) { return false; }
}
async function cfGet(path, token) {
  const response = await fetch("https://api.cloudflare.com/client/v4"+path, { headers: { Authorization:"Bearer "+token, Accept:"application/json" } });
  const body = await response.json().catch(()=>({}));
  if (!response.ok || body.success === false) throw new Error(body.errors?.[0]?.message || "Cloudflare API request failed ("+response.status+")");
  return body.result;
}
function shapeDeployment(projectName, d) {
  const trigger = d.deployment_trigger || {};
  const meta = trigger.metadata || {};
  const stage = d.latest_stage || {};
  const url = d.url ? "https://"+d.url.replace(/^https?:\/\//,"") : "";
  return { project_name:projectName, id:d.id, environment:d.environment||"unknown", status:stage.status||d.status||"unknown", created_on:d.created_on||null, url, branch:meta.branch||d.deployment_trigger?.branch||null, commit_hash:meta.commit_hash||null, commit_message:meta.commit_message||null };
}
export async function onRequestGet({ request, env }) {
  if (!(await verifyAccess(request, env))) return json({ error:"Authentication required. Sign in through the protected Cloudflare Access application." }, 401);
  if (!env.CF_API_TOKEN || !env.CF_ACCOUNT_ID) return json({ error:"Server setup incomplete: add CF_API_TOKEN and CF_ACCOUNT_ID as Pages secrets." }, 503);
  try {
    const projects = await cfGet(`/accounts/${env.CF_ACCOUNT_ID}/pages/projects`, env.CF_API_TOKEN);
    const shaped = await Promise.all((projects||[]).map(async project => {
      let deployments = [];
      try {
        deployments = await cfGet(`/accounts/${env.CF_ACCOUNT_ID}/pages/projects/${encodeURIComponent(project.name)}/deployments?per_page=10`, env.CF_API_TOKEN);
      } catch (_) {}
      const items = (deployments||[]).map(d=>shapeDeployment(project.name,d));
      const latest = items.slice().sort((a,b)=>new Date(b.created_on||0)-new Date(a.created_on||0))[0] || null;
      return { name:project.name, production_branch:project.production_branch||null, domains:project.domains||[], created_on:project.created_on||null, latest_deployment:latest, deployments:items };
    }));
    const allDeployments = shaped.flatMap(p=>p.deployments).sort((a,b)=>new Date(b.created_on||0)-new Date(a.created_on||0));
    return json({ account:"Alphamoon", fetched_at:new Date().toISOString(), projects:shaped, deployments:allDeployments });
  } catch (error) {
    return json({ error:error.message||"Unable to retrieve Cloudflare Pages data." }, 502);
  }
}