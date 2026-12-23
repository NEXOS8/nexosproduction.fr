import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseContactContext, resolveContactOrigin } from '../assets/contact-draft.mjs';

const root = new URL('../', import.meta.url);
const origin = 'https://www.nexoslocal.fr';
const read = path => readFile(new URL(path, root), 'utf8');
const fromHead = path => execFileSync('git', ['show', `HEAD:${path}`], {
  cwd: fileURLToPath(root), encoding: 'utf8',
});
const htmlFiles = [...(await readdir(root)).filter(name => name.endsWith('.html')), ...(await readdir(new URL('secteurs/', root))).filter(n => n.endsWith('.html')).map(n => 'secteurs/' + n), ...(await readdir(new URL('ressources/', root))).filter(n => n.endsWith('.html')).map(n => 'ressources/' + n)].sort();
const sources = new Map(await Promise.all(htmlFiles.map(async name => [name, await read(name)])));

function attributes(tag) {
  return Object.fromEntries([...tag.matchAll(/\b([\w:-]+)\s*=\s*(["'])(.*?)\2/gs)]
    .map(([, name, , value]) => [name.toLowerCase(), value.replaceAll('&amp;', '&')]));
}

function canonical(source) {
  const links = [...source.matchAll(/<link\b[^>]*>/gi)]
    .map(([tag]) => attributes(tag)).filter(link => link.rel?.toLowerCase() === 'canonical');
  assert.equal(links.length, 1, 'Une seule URL canonique est attendue');
  return links[0].href;
}

function sitemapEntries(source) {
  const entries = [...source.matchAll(/<url\b[^>]*>([\s\S]*?)<\/url>/g)].map(([, content]) => {
    const location = content.match(/<loc>([^<]+)<\/loc>/)?.[1];
    const modified = content.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];
    assert.ok(location && modified, 'Chaque URL possède une localisation et une date');
    return [location, modified];
  });
  const map = new Map(entries);
  assert.equal(map.size, entries.length, 'Aucune URL ne doit être dupliquée dans le sitemap');
  return map;
}

test('Toutes les pages ne chargent aucune balise Google directement, avant le consentement', () => {
  assert.equal(htmlFiles.length, 33);
  const advertising = /googletagmanager\.com|googleadservices\.com|doubleclick\.net|google-analytics\.com|\bGTM-[A-Z0-9]+\b|\bAW-\d+\b|\bgtag\s*\(|\bdataLayer\b|Google\s+Tag\s+Manager|Google\s+(?:Ads|tag)\b/i;
  for (const [file, source] of sources) {
    const blocks = [...source.matchAll(/<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script>|<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi)];
    for (const [block] of blocks) {
      if (/^<script\b/i.test(block) && attributes(block).type === 'application/ld+json') continue;
      assert.doesNotMatch(block, advertising, file);
    }
  }
});

test('Toutes les pages proposent le même chargement publicitaire conditionnel et un choix modifiable', async () => {
  for (const [file, source] of sources) {
    const scripts = [...source.matchAll(/<script\b[^>]*>/gi)].map(([tag]) => attributes(tag));
    const consent = scripts.filter(script => script.src?.startsWith('/assets/google-consent.js'));
    assert.equal(consent.length, 1, file);
    assert.equal(consent[0].src, '/assets/google-consent.js?v=20261216-1', file);
    assert.match(source, /<script\b[^>]*\bdefer\b[^>]*google-consent\.js/, file);
    assert.match(source, /<link\b[^>]*href="\/assets\/google-consent\.css\?v=20261028-2"/, file);
    assert.match(source, /<footer\b[\s\S]*<button\b[^>]*data-consent-settings[^>]*>Gérer les cookies<\/button>/, file);
    assert.doesNotMatch(source, /https:\/\/fonts\.(?:googleapis|gstatic)\.com/, file);
    assert.match(source, /href="\/assets\/dm-sans\.css\?v=20261029-1"/, file);
  }
  assert.match(sources.get('confidentialite.html'), /id="publicite"/);
  assert.doesNotMatch(sources.get('confidentialite.html'), /balises Google Ads et Google Tag Manager ont été retirées/);
  assert.match(await read('assets/google-consent.js'), /AW-18542587032/);
});

test('Le script partagé est chargé une fois en module avec sa nouvelle version sur toutes les pages', () => {
  for (const [file, source] of sources) {
    const scripts = [...source.matchAll(/<script\b[^>]*>/gi)].map(([tag]) => attributes(tag));
    const shared = scripts.filter(script => script.src && new URL(script.src, origin).pathname === '/assets/site.js');
    assert.equal(shared.length, 1, file);
    assert.equal(shared[0].type, 'module', file);
    assert.equal(shared[0].src, file === 'contact.html' ? '/assets/site.js?v=contact-direct-1' : '/assets/site.js?v=20261216-2', file);
  }
});

test('Les saisies sont transmises uniquement au serveur du site', async () => {
  const script = await read('assets/site.js');
  assert.match(script, /fetch\('\/api\/contact'/);
  assert.doesNotMatch(script, /localStorage|sessionStorage|innerHTML/);
  assert.match(script, /gtag_report_conversion\?\.\(undefined, result.receipt\)/);
});

test('Les quatre pages sources utilisent uniquement leur origine autorisée dans les CTA contextualisés', () => {
  const expectedOrigins = new Map([
    ['index.html', 'accueil'],
    ['artisans-batiment.html', 'offre-artisans'],
    ['obtenir-plus-demandes-devis-artisan.html', 'guide-devis'],
    ['referencement-local.html', 'referencement-local'],
  ]);
  for (const [file, expectedOrigin] of expectedOrigins) {
    const links = [...sources.get(file).matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)]
      .map(([, tag, content]) => ({ href: attributes(tag).href, label: content.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim() }))
      .filter(link => link.href).map(link => ({ ...link, url: new URL(link.href, origin) }))
      .filter(link => link.url.origin === origin && link.url.pathname === '/contact');
    const contextual = links.filter(link => link.url.searchParams.has('origine'));
    assert.ok(contextual.length > 0, `CTA contextualisé absent : ${file}`);
    for (const { url } of contextual) {
      assert.deepEqual(url.searchParams.getAll('origine'), [expectedOrigin], file);
      assert.equal(parseContactContext(url.search).origin, expectedOrigin, file);
    }
    if (file === 'index.html') {
      assert.match(sources.get(file), /id="developper-clientele"/);
      const growthLinks = contextual.filter(link => link.label === 'Demander un rendez-vous');
      assert.ok(growthLinks.length >= 2, 'Le CTA principal est proposé en haut et en bas de page');
      assert.deepEqual(parseContactContext(growthLinks[0].url.search), { need: 'appels', origin: expectedOrigin });
      assert.doesNotMatch(sources.get(file), /besoin=artisans|Artisan du bâtiment : par quelle priorité commencer/);
    } else {
      const diagnosticLinks = links.filter(link => link.url.searchParams.get('besoin') === 'artisans');
      assert.ok(diagnosticLinks.length > 0, `CTA mini-diagnostic absent : ${file}`);
      for (const { url } of diagnosticLinks) {
        assert.deepEqual(parseContactContext(url.search), { need: 'artisans', origin: expectedOrigin }, file);
      }
    }
    assert.equal(resolveContactOrigin(expectedOrigin), expectedOrigin);
  }
  for (const value of [undefined, '', 'inconnue', 'constructor', '__proto__', 'https://example.org/?email=prive']) {
    assert.equal(resolveContactOrigin(value), null);
  }
});

test('Les canoniques sont conservées, sauf l’ancienne adresse redirigée vers La méthode', async () => {
  const previousFiles = execFileSync('git', ['ls-tree', '--name-only', 'HEAD'], {
    cwd: fileURLToPath(root), encoding: 'utf8',
  }).trim().split('\n').filter(name => name.endsWith('.html')).sort();
  for (const file of previousFiles) assert.ok(htmlFiles.includes(file === 'accompagnement.html' ? 'la-methode.html' : file), file);
  for (const [file, source] of sources) {
    const expected = origin + (file === 'index.html' ? '/' : '/' + file.slice(0, -5));
    if (previousFiles.includes(file)) assert.equal(canonical(source), canonical(fromHead(file)), file);
    assert.equal(canonical(source), expected, file);
  }
  const currentSitemap = sitemapEntries(await read('sitemap.xml'));
  const previousSitemap = sitemapEntries(fromHead('sitemap.xml'));
  for (const url of previousSitemap.keys()) assert.ok(currentSitemap.has(url === origin + '/accompagnement' ? origin + '/la-methode' : url), url);
});

test('Le sitemap date chaque URL et inclut les nouvelles pages', async () => {
  const current = sitemapEntries(await read('sitemap.xml'));
  assert.equal(current.size, htmlFiles.length);
  for (const [url, date] of current) assert.match(date, /^\d{4}-\d{2}-\d{2}$/, url);
  for (const path of ['/ressources/diagnostic-acquisition', '/ressources/trouver-clients-plombier-chauffagiste', '/secteurs/plombiers-chauffagistes']) {
    assert.ok(current.has(origin + path), path);
  }
});
