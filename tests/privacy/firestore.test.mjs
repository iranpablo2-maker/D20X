import { readFileSync } from 'node:fs';
import { after, before, test } from 'node:test';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp, collection, getDocs } from 'firebase/firestore';

const projectId = 'demo-d20x-privacy';
const cid = 'test-campaign';
const sid = 'a'.repeat(32);
const legacy = 'b'.repeat(32);
let env;
const db = uid => uid ? env.authenticatedContext(uid).firestore() : env.unauthenticatedContext().firestore();
const ref = (uid, path) => doc(db(uid), path);
before(async () => {
  // This suite refuses non-local emulator endpoints and uses only fictional test accounts.
  if (!/^127\.0\.0\.1:\d+$/.test(process.env.FIRESTORE_EMULATOR_HOST || '')) {
    throw new Error('Execute apenas com o emulador local do Firestore.');
  }
  env = await initializeTestEnvironment({projectId,firestore:{rules:readFileSync(new URL('../../firestore.rules', import.meta.url),'utf8')}});
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async context => {
    const d = context.firestore();
    for (const [path, data] of [
      ['campaigns/'+cid, {gmUid:'gm',name:'Teste'}],
      ['campaigns/'+cid+'/members/player', {uid:'player',name:'Jogador'}],
      ['campaigns/'+cid+'/privateSheets/hidden', {name:'Ficha de teste'}],
      ['campaigns/'+cid+'/masterNotes/private', {text:'Nota de teste'}],
      ['users/player/characters/old', {name:'Ficha antiga fictícia'}],
      ['sharedHomebrewOwners/'+sid, {ownerUid:'gm'}],
      ['sharedHomebrews/'+sid, {format:'nex-hb-share-v2',active:true,items:[{name:'Teste'}]}],
      ['sharedHomebrews/'+legacy, {format:'nex-hb-share-v1',active:true,ownerUid:'gm'}]
    ]) await setDoc(doc(d,path),data);
  });
});
after(async () => { if(env) await env.cleanup(); });
test('fichas e notas privadas: apenas mestre', async () => {
  for(const path of ['privateSheets/hidden','masterNotes/private']){
    const p='campaigns/'+cid+'/'+path;
    await assertSucceeds(getDoc(ref('gm',p)));
    for(const uid of ['player','outsider',null]) await assertFails(getDoc(ref(uid,p)));
  }
});
test('campanha: leitura limitada a participantes', async () => {
  const p='campaigns/'+cid;
  await assertSucceeds(getDoc(ref('gm',p)));
  await assertSucceeds(getDoc(ref('player',p)));
  await assertFails(getDoc(ref('outsider',p)));
  await assertFails(getDoc(ref(null,p)));
});
test('fichas legadas: titular pode ler, terceiros não', async () => {
  const p='users/player/characters/old';
  await assertSucceeds(getDoc(ref('player',p)));
  await assertFails(getDoc(ref('gm',p)));
  await assertFails(getDoc(ref(null,p)));
  await assertFails(setDoc(ref('player','users/player/characters/new'),{name:'Nova'}));
});
test('Homebrew: titularidade privada e V1 restrito', async () => {
  await assertSucceeds(getDoc(ref('gm','sharedHomebrewOwners/'+sid)));
  await assertFails(getDoc(ref('player','sharedHomebrewOwners/'+sid)));
  await assertFails(getDocs(collection(db('gm'),'sharedHomebrewOwners')));
  await assertSucceeds(getDoc(ref('gm','sharedHomebrews/'+legacy)));
  await assertFails(getDoc(ref('player','sharedHomebrews/'+legacy)));
});
test('Homebrew V2: exige login e titular pode revogar', async () => {
  const p='sharedHomebrews/'+sid;
  await assertSucceeds(getDoc(ref('player',p)));
  await assertFails(getDoc(ref(null,p)));
  await assertFails(updateDoc(ref('player',p),{active:false,updatedAt:serverTimestamp()}));
  await assertSucceeds(updateDoc(ref('gm',p),{active:false,updatedAt:serverTimestamp()}));
  await assertFails(getDoc(ref('player',p)));
  await assertSucceeds(getDoc(ref('gm',p)));
});
