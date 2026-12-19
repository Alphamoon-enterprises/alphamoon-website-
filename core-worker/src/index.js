const JSON_HEADERS={"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff"};
const json=(data,status=200,extra={})=>new Response(JSON.stringify(data),{status,headers:{...JSON_HEADERS,...extra}});
const TABLES={records:"core_records",crew:"core_crew",suggestions:"core_suggestions",tasks:"core_tasks",clients:"core_clients"};
const ALLOWED_METHODS=["GET","POST","PATCH","DELETE","OPTIONS"];
function parseJson(value,fallback){try{return JSON.parse(value||"")}catch{return fallback}}
function corsHeaders(origin,allowed){if(!origin||!allowed.includes(origin))return {};return {"access-control-allow-origin":origin,"access-control-allow-credentials":"true","access-control-allow-methods":"GET,POST,PATCH,DELETE,OPTIONS","access-control-allow-headers":"content-type,authorization","access-control-max-age":"86400","vary":"Origin"}}
async function verifyAccessJwt(token,env){
 const team=String(env.ACCESS_TEAM_DOMAIN||"").replace(/^https?:\/\//,"").replace(/\/$/,"");const aud=String(env.ACCESS_AUD||"");if(!team||!aud)throw new Error("Access team domain and application audience are not configured");
 const parts=token.split(".");if(parts.length!==3)throw new Error("Invalid Access token");
 const decode=s=>Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0));
 const header=parseJson(new TextDecoder().decode(decode(parts[0])),{}),claims=parseJson(new TextDecoder().decode(decode(parts[1])),{});
 if(header.alg!=="RS256"||typeof claims.exp!=="number"||claims.exp*1000<Date.now())throw new Error("Expired or unsupported Access token");
 if(claims.iss!==`https://${team}`||!Array.isArray(claims.aud)||!claims.aud.includes(aud))throw new Error("Access token issuer or audience mismatch");
 const response=await fetch(`https://${team}/cdn-cgi/access/certs`);if(!response.ok)throw new Error("Unable to retrieve Access signing keys");
 const keys=await response.json();const jwk=keys.keys?.find(k=>k.kid===header.kid&&k.kty==="RSA");if(!jwk)throw new Error("Access signing key not found");
 const key=await crypto.subtle.importKey("jwk",jwk,{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["verify"]);
 const valid=await crypto.subtle.verify("RSASSA-PKCS1-v1_5",key,decode(parts[2]),new TextEncoder().encode(parts[0]+"."+parts[1]));if(!valid)throw new Error("Invalid Access token signature");
 return {email:String(claims.email||"").toLowerCase(),claims};
}
function responseOrigin(request,env){const origin=request.headers.get("Origin")||"";const allowed=parseJson(env.ALLOWED_ORIGINS,[]);return {origin,allowed,headers:corsHeaders(origin,allowed)}}
export default {async fetch(request,env){
 const {origin,allowed,headers}=responseOrigin(request,env);if(origin&&!allowed.includes(origin))return json({error:"Origin is not allowed."},403);
 if(request.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(!ALLOWED_METHODS.includes(request.method))return json({error:"Method not allowed."},405,headers);
 if(!env.ALPHAMOON_DB)return json({error:"ALPHAMOON_DB D1 binding is missing."},503,headers);
 let token=request.headers.get("Cf-Access-Jwt-Assertion")||request.headers.get("Authorization")?.replace(/^Bearer\s+/i,"");
 if(!token){const cookie=request.headers.get("Cookie")||"";token=cookie.match(/CF_Authorization=([^;]+)/)?.[1]||""}
 let identity;try{identity=await verifyAccessJwt(token,env)}catch(e){return json({error:"Authentication required.",detail:e.message},401,headers)}
 if(!identity.email)return json({error:"Authenticated email is missing."},401,headers);
 const roles=parseJson(env.USER_ROLES,{});const role=roles[identity.email]||"member";const url=new URL(request.url);const match=url.pathname.match(/^\/v1\/(records|crew|suggestions|tasks|clients)$/);if(!match)return json({error:"Not found."},404,headers);
 const kind=match[1],table=TABLES[kind];const admin=role==="admin";
 try{
  if(request.method==="GET"){
   const limit=Math.min(200,Math.max(1,Number(url.searchParams.get("limit"))||100));const {results=[]}=await env.ALPHAMOON_DB.prepare(`SELECT * FROM ${table} ORDER BY id DESC LIMIT ?`).bind(limit).all();return json({items:results.reverse(),user:{email:identity.email,role}},200,headers);
  }
  if(request.method==="POST"){
   const body=await request.json();const title=String(body.title||"").trim(),message=String(body.message||"").trim();
   if(kind==="records"){if(!message||message.length>1000)return json({error:"Message must be 1–1000 characters."},400,headers);const r=await env.ALPHAMOON_DB.prepare("INSERT INTO core_records(message,author_email) VALUES(?,?)").bind(message,identity.email).run();return json({ok:true,id:r.meta?.last_row_id},201,headers)}
   if(kind==="suggestions"){if(!title||title.length>120)return json({error:"Title must be 1–120 characters."},400,headers);const description=String(body.description||"").slice(0,2000);const r=await env.ALPHAMOON_DB.prepare("INSERT INTO core_suggestions(title,description,author_email,status) VALUES(?,?,?,'pending')").bind(title,description,identity.email).run();return json({ok:true,id:r.meta?.last_row_id},201,headers)}
   if(kind==="clients"||kind==="crew"){if(!admin)return json({error:"Administrator permission required."},403,headers);if(!title||title.length>120)return json({error:"Name is required."},400,headers);const r=await env.ALPHAMOON_DB.prepare(`INSERT INTO ${table}(name,details,created_by) VALUES(?,?,?)`).bind(title,String(body.details||"").slice(0,1000),identity.email).run();return json({ok:true,id:r.meta?.last_row_id},201,headers)}
   return json({error:"Tasks are created only after unanimous approval of a suggestion."},403,headers);
  }
  if(request.method==="PATCH"&&kind==="suggestions"){
   const body=await request.json(),id=Number(body.id),decision=String(body.decision||"");if(!Number.isInteger(id)||!["approve","reject"].includes(decision))return json({error:"Invalid suggestion decision."},400,headers);
   const suggestion=await env.ALPHAMOON_DB.prepare("SELECT id,status FROM core_suggestions WHERE id=?").bind(id).first();if(!suggestion)return json({error:"Suggestion not found."},404,headers);if(suggestion.status!=="pending")return json({error:"Suggestion is no longer pending."},409,headers);
   await env.ALPHAMOON_DB.prepare("INSERT INTO core_suggestion_votes(suggestion_id,actor_email,decision) VALUES(?,?,?) ON CONFLICT(suggestion_id,actor_email) DO UPDATE SET decision=excluded.decision,created_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')").bind(id,identity.email,decision).run();
   const members=Object.keys(roles);const {results:votes=[]}=await env.ALPHAMOON_DB.prepare("SELECT actor_email,decision FROM core_suggestion_votes WHERE suggestion_id=?").bind(id).all();const byUser=new Map(votes.map(v=>[v.actor_email,v.decision]));const unanimous=members.length>0&&members.every(email=>byUser.get(email)==="approve");
   if(decision==="reject")await env.ALPHAMOON_DB.prepare("UPDATE core_suggestions SET status='rejected' WHERE id=?").bind(id).run();
   else if(unanimous){const s=await env.ALPHAMOON_DB.prepare("SELECT title,description,author_email FROM core_suggestions WHERE id=?").bind(id).first();const task=await env.ALPHAMOON_DB.prepare("INSERT INTO core_tasks(title,description,source_suggestion_id,status,created_by) VALUES(?,?,?,'todo',?)").bind(s.title,s.description,id,identity.email).run();await env.ALPHAMOON_DB.prepare("UPDATE core_suggestions SET status='approved' WHERE id=?").bind(id).run();return json({ok:true,unanimous:true,task_id:task.meta?.last_row_id},200,headers)}
   return json({ok:true,unanimous:false,votes:votes.length,required:members.length},200,headers);
  }
  return json({error:"Method not allowed for this resource."},405,headers)
 }catch(e){return json({error:"Shared data operation failed.",detail:e.message},500,headers)}
}};
