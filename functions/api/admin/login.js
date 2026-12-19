import { makeSession, json, sameOrigin, secureEqual } from "./_auth.js";
export async function onRequestPost({request,env}) {
 if(!sameOrigin(request))return json({error:"Invalid request origin."},403);
 if(!env.ADMIN_USERNAME||!env.ADMIN_PASSWORD||!env.ADMIN_SESSION_SECRET)return json({error:"Admin authentication secrets are not configured."},503);
 let body;try{body=await request.json()}catch(_){return json({error:"Invalid request."},400)}
 const username=String(body.username||"").trim(),password=String(body.password||"");
 const [userOK,passOK]=await Promise.all([secureEqual(username,env.ADMIN_USERNAME),secureEqual(password,env.ADMIN_PASSWORD)]);
 if(!userOK||!passOK)return json({error:"Username or password is incorrect."},401);
 const token=await makeSession(username,env.ADMIN_SESSION_SECRET);
 return json({ok:true},{status:200,headers:{"set-cookie":`am_admin_session=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=28800`}}.headers);
}
