import { verifySession, json } from "./_auth.js";
export async function onRequestGet({request,env}) {
 return verifySession(request,env)?json({authenticated:true}):json({authenticated:false},401);
}
