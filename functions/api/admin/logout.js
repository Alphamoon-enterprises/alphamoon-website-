import { json, sameOrigin } from "./_auth.js";
export async function onRequestPost({request}) {
 if(!sameOrigin(request))return json({error:"Invalid request origin."},403);
 return json({ok:true},200,{"set-cookie":"am_admin_session=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0"});
}
