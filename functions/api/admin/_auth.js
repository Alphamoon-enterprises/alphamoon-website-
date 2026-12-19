const b64u = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const fromB64u = value => Uint8Array.from(atob(value.replace(/-/g,"+").replace(/_/g,"/").padEnd(Math.ceil(value.length/4)*4,"=")),c=>c.charCodeAt(0));
const enc = value => new TextEncoder().encode(value);
async function sign(value, secret) {
  const key=await crypto.subtle.importKey("raw",enc(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  return b64u(await crypto.subtle.sign("HMAC",key,enc(value)));
}
export async function makeSession(username, secret) {
  const payload=b64u(enc(JSON.stringify({sub:username,exp:Date.now()+8*60*60*1000,nonce:crypto.randomUUID()})));
  return payload+"."+await sign(payload,secret);
}
export async function verifySession(request, env) {
  if(!env.ADMIN_SESSION_SECRET)return false;
  const cookie=request.headers.get("Cookie")||"";
  const match=cookie.match(/(?:^|;\\s*)am_admin_session=([^;]+)/);
  if(!match)return false;
  const [payload,signature,...rest]=match[1].split(".");
  if(!payload||!signature||rest.length)return false;
  try{
    const expected=await sign(payload,env.ADMIN_SESSION_SECRET);
    if(expected.length!==signature.length)return false;
    let diff=0;for(let i=0;i<expected.length;i++)diff|=expected.charCodeAt(i)^signature.charCodeAt(i);
    if(diff)return false;
    const data=JSON.parse(new TextDecoder().decode(fromB64u(payload)));
    return !!data.sub&&data.exp>Date.now();
  }catch(_){return false;}
}
export function json(data,status=200,headers={}) {
 return new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff",...headers}});
}
export function sameOrigin(request) {
 const origin=request.headers.get("Origin");
 return !!origin&&origin===new URL(request.url).origin;
}
export async function secureEqual(a,b) {
 const [x,y]=await Promise.all([crypto.subtle.digest("SHA-256",enc(a)),crypto.subtle.digest("SHA-256",enc(b))]);
 const A=new Uint8Array(x),B=new Uint8Array(y);let diff=0;for(let i=0;i<A.length;i++)diff|=A[i]^B[i];return diff===0;
}
