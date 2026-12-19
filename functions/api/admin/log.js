const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff"}});
const allowedTypes=new Set(["workspace","client_error","task","approval","deployment_note","system"]);
function identity(request){return request.headers.get("Cf-Access-Authenticated-User-Email")||""}
export async function onRequest({request,env}){
 if(!env.CONTROL_ROOM_DB)return json({error:"CONTROL_ROOM_DB D1 binding is not configured."},503);
 // This endpoint must be protected by a Cloudflare Access application covering /admin/* and /api/admin/*.
 const actor=identity(request);
 if(!actor)return json({error:"Cloudflare Access authentication required."},401);
 if(request.method==="GET"){
  const url=new URL(request.url),limit=Math.min(100,Math.max(1,Number(url.searchParams.get("limit"))||50));
  try{const {results=[]}=await env.CONTROL_ROOM_DB.prepare("SELECT id,event_type,title,message,actor_email,metadata_json,created_at FROM control_room_events ORDER BY id DESC LIMIT ?").bind(limit).all();
   return json({events:results.map(x=>({...x,metadata:JSON.parse(x.metadata_json||"{}")}))});
  }catch(e){return json({error:"Unable to read event log."},500)}
 }
 if(request.method==="POST"){
  let body;try{body=await request.json()}catch(_){return json({error:"Invalid JSON body."},400)}
  const event_type=String(body.event_type||"workspace").slice(0,40);
  if(!allowedTypes.has(event_type))return json({error:"Unsupported event type."},400);
  const title=String(body.title||"Workspace event").trim().slice(0,120);
  const message=String(body.message||"").slice(0,1000);
  const metadata=JSON.stringify(body.metadata&&typeof body.metadata==="object"?body.metadata:{}).slice(0,3000);
  try{const result=await env.CONTROL_ROOM_DB.prepare("INSERT INTO control_room_events(event_type,title,message,actor_email,metadata_json) VALUES(?,?,?,?,?)").bind(event_type,title,message,actor,metadata).run();
   return json({ok:true,id:result.meta?.last_row_id||null},201);
  }catch(e){return json({error:"Unable to write event log."},500)}
 }
 return json({error:"Method not allowed."},405);
}
