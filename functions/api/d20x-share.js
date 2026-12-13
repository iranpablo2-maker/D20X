// Immutable public homebrew snapshots. Only authenticated accounts may create them.
import {verifyFirebase} from './d20x-data.js';
const MAX=120000, LIMIT=500;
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
export async function onRequest({request,env}){
 if(!['GET','POST'].includes(request.method))return json({error:'Método não permitido.'},405);
 const db=env.D20X_D1;
 if(!db||typeof db.prepare!=='function')return json({error:'Serviço indisponível.'},503);
 if(request.method==='GET'){
  const code=new URL(request.url).searchParams.get('code');
  if(!validCode(code))return json({error:'Código inválido.'},400);
  try{
   const row=await db.prepare('SELECT payload FROM d20x_public_shares WHERE code=?').bind(code).first();
   return row?json({payload:row.payload}):json({error:'Compartilhamento não encontrado.'},404);
  }catch{return json({error:'Serviço indisponível.'},503);}
 }
 let uid;
 try{uid=await verifyFirebase(request,env);}catch{return json({error:'Entre na conta D20X.'},401);}
 let payload;
 try{payload=await readLimited(request);}catch{return json({error:'Pacote inválido.'},400);}
 if(payload===null)return json({error:'Pacote grande demais.'},413);
 if(!validPayload(payload))return json({error:'Pacote inválido.'},400);
 try{
  await db.prepare('CREATE TABLE IF NOT EXISTS d20x_public_shares (code TEXT PRIMARY KEY, owner_uid TEXT NOT NULL, payload TEXT NOT NULL, created_at INTEGER NOT NULL)').run();
  await db.prepare('CREATE INDEX IF NOT EXISTS d20x_public_shares_owner ON d20x_public_shares(owner_uid)').run();
  // Reuse identical snapshots by the same account, without exposing its identifier.
  const prior=await db.prepare('SELECT code FROM d20x_public_shares WHERE owner_uid=? AND payload=? LIMIT 1').bind(uid,payload).first();
  if(prior)return json({code:prior.code});
  for(let i=0;i<5;i++){
   const code=randomCode();
   const result=await db.prepare('INSERT OR IGNORE INTO d20x_public_shares (code,owner_uid,payload,created_at) SELECT ?,?,?,? WHERE (SELECT COUNT(*) FROM d20x_public_shares WHERE owner_uid=?) < ?').bind(code,uid,payload,Date.now(),uid,LIMIT).run();
   if(result.meta?.changes===1)return json({code},201);
   const count=await db.prepare('SELECT COUNT(*) AS total FROM d20x_public_shares WHERE owner_uid=?').bind(uid).first();
   if(count?.total>=LIMIT)return json({error:'Limite de compartilhamentos atingido.'},429);
  }
  return json({error:'Não foi possível gerar um código.'},503);
 }catch{return json({error:'Serviço indisponível.'},503);}
}
