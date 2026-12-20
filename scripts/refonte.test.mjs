import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {parseContactContext, buildContactDraft} from '../assets/contact-draft.mjs';
const root = new URL('../', import.meta.url);
const read = p => readFile(new URL(p, root), 'utf8');

test('Audit récursif : liens, ancres, métadonnées, images et sitemap du site', () => {
 const report=JSON.parse(execFileSync('python3',['scripts/audit-seo.py'],{cwd:fileURLToPath(root),encoding:'utf8'}));
 assert.equal(report.pages,33); assert.equal(report.status,'PASS'); assert.deepEqual(report.errors,[]);
});

test('Les 15 URL historiques du manifeste initial restent canoniques sans migration', async () => {
 const baseline=JSON.parse(await read('docs/URL-BASELINE-2026-11.json'));
 assert.equal(baseline.length,15);
 for(const {file,url} of baseline) assert.ok((await read(file)).includes(`rel="canonical" href="${url}"`),file);
});

test('Les origines sectorielles passent de la page au message serveur sans URL libre', async () => {
 for(const file of ['secteurs/nettoyage','secteurs/conciergeries','secteurs/services-a-domicile','secteurs/professionnels-liberaux','secteurs/independants']) {
  const page=await read(file+'.html');
  const href=page.match(/href="(\/contact\?besoin=appels&amp;origine=[^"]+)"/)[1].replaceAll('&amp;','&');
  const context=parseContactContext(new URL(href,'https://www.nexoslocal.fr').search);
  assert.ok(context.origin);
  assert.ok(buildContactDraft({...context,activity:'Entreprise de services'}).body.includes(file));
 }
 assert.equal(parseContactContext('?origine=https://example.com/private').origin,null);
});

test('Les redirections de domaine conservent le chemin et ne visent jamais un autre alias', async () => {
 const config=JSON.parse(await read('vercel.json'));
 assert.deepEqual(config.redirects.find(rule => rule.source === '/accompagnement'), {source:'/accompagnement', destination:'/la-methode', permanent:true});
 assert.equal(config.cleanUrls,true); assert.equal(config.trailingSlash,false);
 const hostRedirects = config.redirects.filter(rule => rule.has);
 assert.deepEqual(hostRedirects.map(r=>r.has[0].value).sort(),['nexoslocal.fr','nexosproduction.fr','www.nexosproduction.fr']);
 for(const rule of hostRedirects){assert.equal(rule.destination,'https://www.nexoslocal.fr/:path*');assert.equal(rule.permanent,true);}
});
