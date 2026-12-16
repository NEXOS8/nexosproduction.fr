import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createContactHandler } from '../lib/contact.mjs';
function request(overrides={}) {
  return {method:'POST', headers:{origin:'https://www.nexoslocal.fr','content-type':'application/json','x-vercel-forwarded-for':randomUUID()},body:{activity:'Rénovation',email:'prospect@example.com',requestId:randomUUID(),details:'Mon projet'}, ...overrides};
}
async function call(handler, req) {
  const res={setHeader(){},status(n){this.code=n;return this;},json(body){this.body=body;return this;}};
  await handler(req,res);return res;
}
test('Acceptation SMTP, destinataire fixe et dédoublonnage',async()=>{
  let sent=[];
  const handler=createContactHandler({configured:()=>true,send:async mail=>{sent.push(mail);return {accepted:['contact@nexoslocal.fr']};}});
  const req=request(); req.body.to='attacker@example.com';
  req.body.origin='autodiagnostic';
  req.body.discoverySource='google-resultats';
  const first=await call(handler,req); const repeat=await call(handler,req);
  assert.equal(first.code,200);assert.deepEqual(first.body,repeat.body);assert.equal(sent.length,1);
  assert.equal(sent[0].to,'contact@nexoslocal.fr');assert.equal(sent[0].replyTo,'prospect@example.com');
  assert.match(sent[0].text,/Mon projet/);
  assert.match(sent[0].text,/Origine du parcours : Auto-diagnostic acquisition/);
  assert.match(sent[0].text,/Source déclarée : Résultats Google \(hors annonces\)/);
  assert.doesNotMatch(JSON.stringify(first.body),/google|autodiagnostic/i);
  const oldClient = await call(handler,request());
  assert.equal(oldClient.code,200);
  assert.doesNotMatch(sent[1].text,/Source déclarée/);
});
test('Échec SMTP, rejet destinataire et configuration absente ne confirment jamais un envoi',async()=>{
  for(const options of [
    {configured:()=>false,send:()=>{throw Error();}},
    {configured:()=>true,send:async()=>{throw Error('secret password');}},
    {configured:()=>true,send:async()=>({accepted:[]})},
  ]){
    const result=await call(createContactHandler(options),request());
    assert.ok(result.code>=500);assert.equal(result.body.ok,false);assert.doesNotMatch(JSON.stringify(result.body),/secret password/);
  }
});
test('Validation et protection contre les requêtes abusives',async()=>{
  let sends=0;
  const handler=createContactHandler({configured:()=>true,send:async()=>{sends++;return {accepted:['contact@nexoslocal.fr']};}});
  for(const req of [request({method:'GET'}),request({headers:{origin:'https://evil.example','content-type':'application/json'}}),request({body:'{'}),request({body:[]})]) assert.ok((await call(handler,req)).code>=400);
  for(const patch of [{email:'x@example.com\r\nBcc: bad@example.com'},{activity:''},{details:'x'.repeat(1501)},{company_url:'spam'}, {name:{}}]){
    const req=request();Object.assign(req.body,patch);assert.ok((await call(handler,req)).code>=400);
  }
  assert.equal(sends,0);
  const req=request();
  for(let i=0;i<5;i++){req.body.requestId=randomUUID();assert.equal((await call(handler,req)).code,200);}
  req.body.requestId=randomUUID();assert.equal((await call(handler,req)).code,429);
});
