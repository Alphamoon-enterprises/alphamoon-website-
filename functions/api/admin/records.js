const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff"}});
function actor(request){return (request.headers.get("Cf-Access-Authenticated-User-Email")||"").trim().toLowerCase()}
export async function onRequest({request,env}){
 if(!env.CONTROL_ROOM_DB)return json({error:"CONTROL_ROOM_DB D1 binding is not configured."},503);
 const email=actor(request);if(!email)return json({error:"Cloudflare Access authentication required."},401);
 if(request.method==="GET"){
  const limit=Math.min(200,Math.max(1,Number(new URL(request.url).searchParams.get("limit"))||100));
  try{const {results=[]}=await env.CONTROL_ROOM_DB.prepare("SELECT id,message,actor_email,created_at FROM control_room_records ORDER BY id DESC LIMIT ?").bind(limit).all();return json({records:results.reverse()})}
  catch(e){return json({error:"Unable to read workspace records."},500)}
 }
 if(request.method==="POST"){
  let body;try{body=await request.json()}catch(e){return json({error:"Invalid JSON body."},400)}
  const message=String(body.message||"").trim();if(!message)return json({error:"A record message is required."},400);if(message.length>1000)return json({error:"Record is too long (1000 characters maximum)."},400);
  try{const result=await env.CONTROL_ROOM_DB.prepare("INSERT INTO control_room_records(message,actor_email) VALUES(?,?)").bind(message,email).run();return json({ok:true,id:result.meta?.last_row_id||null,actor_email:email},201)}
  catch(e){return json({error:"Unable to save workspace record."},500)}
 }
 return json({error:"Method not allowed."},405);
}