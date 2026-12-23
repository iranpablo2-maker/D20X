// Temporary one-time shares. The payload is removed after confirmation or expires in 10 minutes.
import {verifyFirebase} from './d20x-data.js';
const MAX=1500000, LIMIT=100, TTL=10*60*1000;
const validCode=code=>typeof code==='string'&&/^[A-Za-z0-9_-]{8}$/.test(code);
const validPayload=payload=>typeof payload==='string'&&payload.length<=MAX&&/^[gz]\.[A-Za-z0-9_-]+$/.test(payload);
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}});
const randomCode=()=>btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(6)))).replace(/\+/g,'-').replace(/\//g,'_');
async function readLimited(request){
 const reader=request.body?.getReader();if(!reader)return '';
 const decoder=new TextDecoder('utf-8',{fatal:true});let size=0,body='';
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX){await reader.cancel();return null;}body+=decoder.decode(value,{stream:true});}return body+decoder.decode();}
 finally{reader.releaseLock();}
}
async function prepare(db){
 await db.prepare('CREATE TABLE IF NOT EXISTS d20x_public_shares (code TEXT PRIMARY KEY, owner_uid TEXT NOT NULL, payload TEXT NOT NULL, created_at INTEGER NOT NULL, expires_at INTEGER)').run();
 try{await db.prepare('ALTER TABLE d20x_public_shares ADD COLUMN expires_at INTEGER').run();}catch{}
 const now=Date.now();
 await db.prepare('DELETE FROM d20x_public_shares WHERE expires_at IS NULL OR expires_at<=?').bind(now).run();
 return now;
}
export async function onRequest({request,env}){
 if(!['GET','POST','DELETE'].includes(request.method))return json({error:'Método não permitido.'},405);
 const db=env.D20X_D1;
 if(!db||typeof db.prepare!=='function')return json({error:'Serviço indisponível.'},503);
 const params=new URL(request.url).searchParams,code=params.get('code');
 try{
  if(request.method==='GET'&&params.get('status')==='1'){
   if(!validCode(code))return json({error:'Código inválido.'},400);
   const now=Date.now();
   const row=await db.prepare('SELECT expires_at FROM d20x_public_shares WHERE code=? AND expires_at>?').bind(code,now).first();
   return json({active:!!row,now});
  }
  const now=await prepare(db);
  if(request.method==='GET'){
   if(!validCode(code))return json({error:'Código inválido.'},400);
   const row=await db.prepare('SELECT payload,expires_at FROM d20x_public_shares WHERE code=? AND expires_at>?').bind(code,now).first();
   return row?json({payload:row.payload,expiresAt:Number(row.expires_at)}):json({error:'Este compartilhamento expirou ou já foi confirmado.'},404);
  }
  if(request.method==='DELETE'){
   if(!validCode(code))return json({error:'Código inválido.'},400);
   const result=await db.prepare('DELETE FROM d20x_public_shares WHERE code=? AND expires_at>?').bind(code,now).run();
   return result.meta?.changes===1?json({confirmed:true}):json({error:'Este compartilhamento expirou ou já foi confirmado.'},404);
  }
  let uid;
  try{uid=await verifyFirebase(request,env);}catch{return json({error:'Entre na conta D20X.'},401);}
  let payload;
  try{payload=await readLimited(request);}catch{return json({error:'Pacote inválido.'},400);}
  if(payload===null)return json({error:'Pacote grande demais.'},413);
  if(!validPayload(payload))return json({error:'Pacote inválido.'},400);
  const expiresAt=now+TTL;
  for(let i=0;i<5;i++){
   const newCode=randomCode();
   const result=await db.prepare('INSERT OR IGNORE INTO d20x_public_shares (code,owner_uid,payload,created_at,expires_at) SELECT ?,?,?,?,? WHERE (SELECT COUNT(*) FROM d20x_public_shares WHERE owner_uid=? AND expires_at>?) < ?').bind(newCode,uid,payload,now,expiresAt,uid,now,LIMIT).run();
   if(result.meta?.changes===1)return json({code:newCode,expiresAt},201);
   const count=await db.prepare('SELECT COUNT(*) AS total FROM d20x_public_shares WHERE owner_uid=? AND expires_at>?').bind(uid,now).first();
   if(count?.total>=LIMIT)return json({error:'Limite de compartilhamentos temporários atingido.'},429);
  }
  return json({error:'Não foi possível gerar um código.'},503);
 }catch{return json({error:'Serviço indisponível.'},503);}
}
