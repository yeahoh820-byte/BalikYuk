import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

test('catalog is a native member app page with SPA navigation', () => {
  assert.match(html, /<section class="app-page hidden" id="page-catalog"/);
  assert.match(html, /<button class="nav-item" data-page="catalog" onclick="showDashboardPage\('catalog'\)">/);
  assert.match(html, /const allowed = \["home","catalog","products","history","wallet","admin"\]/);
  assert.match(html, /const allowedPages = \["home","catalog","products","history","wallet"\]/);
  assert.doesNotMatch(html, /<button class="nav-item" onclick="window\.location\.href='\.\/catalog-demo\.html'">/);
});

test('catalog styles are isolated from the rest of the application', () => {
  const start = html.indexOf('<style id="catalog-page-styles">');
  assert.notEqual(start, -1);
  const end = html.indexOf('</style>', start);
  assert.notEqual(end, -1);
  const css = html.slice(start, end);
  assert.doesNotMatch(css, /(?:^|})\s*(?:body|html|:root|\*)\s*\{/);
  assert.match(css, /#page-catalog\s+\.wrap/);
});

test('catalog markup has no duplicate IDs with the rest of the app', () => {
  const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map(([, id]) => id);
  assert.equal(new Set(ids).size, ids.length, 'Every HTML id must be unique');
  for (const id of ['searchForm', 'query', 'sort', 'category', 'subcategory', 'market', 'products', 'detail', 'offers', 'back']) {
    assert.ok(ids.includes(id), 'Missing catalog element: ' + id);
  }
});

test('catalog script is isolated in an IIFE and inline scripts remain parseable', () => {
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  const inlineScripts = scripts.filter(([, attrs, source]) =>
    source.trim() && !/\bsrc\s*=|\btype\s*=\s*["'](?:module|application\/json|importmap)/i.test(attrs)
  );
  assert.ok(inlineScripts.length > 0);
  for (const [, , source] of inlineScripts) {
    assert.doesNotThrow(() => new Function(source));
  }
  assert.match(html, /<script>\s*\(\(\) => \{\s*"use strict";\s*'use strict';[\s\S]*?syncSubcategories\(\);[\s\S]*?window\.loadOwnerWorkspace=loadOwnerWorkspace;[\s\S]*?\}\)\(\);\s*<\/script>/);
});

test('service worker cache version is bumped for the integrated catalog', () => {
  assert.match(sw, /fixkembalian-v33/);
});


test('signup does not report success when Supabase returns an empty identity list', () => {
  assert.match(html, /Array\.isArray\(signupUser\.identities\) && signupUser\.identities\.length === 0/);
  assert.match(html, /Jika pendaftaran dapat diproses, instruksi verifikasi akan dikirim/);
  assert.doesNotMatch(html, /Pendaftaran berhasil! Silakan verifikasi email\.[\s\S]{0,180}identities/);
});

test('catalog supports marketplace shortcuts and keeps their filters scoped to the catalog page', () => {
  assert.match(html, /class="market-shortcuts"/);
  assert.match(html, /data-market-filter="Shopee"/);
  assert.match(html, /data-market-filter="Tokopedia"/);
  assert.match(html, /data-market-filter="Lazada"/);
  assert.match(html, /data-market-filter="TikTok Shop"/);
  assert.match(html, /el\('page-catalog'\)\.querySelectorAll\('\[data-market-filter\]'\)/);
  assert.match(html, /el\('market'\)\.value=b\.dataset\.marketFilter/);
});

test('catalog favorites can be saved and filtered without changing cashback calculations', () => {
  assert.match(html, /const favorites=new Set\(\(\(\)=>\{try\{const saved=JSON\.parse\(localStorage\.getItem\('fk-catalog-favorites'/);
  assert.match(html, /favorite\.addEventListener\('click'/);
  assert.match(html, /localStorage\.setItem\('fk-catalog-favorites'/);
  assert.match(html, /favoritesOnly\|\|favorites\.has\(p\.id\)/);
  assert.match(html, /id="favoritesToggle"/);
  assert.match(html, /id="favoriteCount"/);
});

test('pasted marketplace URLs are not falsely treated as live product results', () => {
  assert.match(html, /Fitur baca link marketplace belum aktif di versi demo ini/);
  assert.match(html, /id="searchFeedback" aria-live="polite"/);
});

test('catalog cards retain a two-column layout on small screens', () => {
  assert.match(html, /#page-catalog \.grid\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\);gap:9px\}/);
});


test('catalog communicates 30% of validated affiliate commission without implying 30% of product price', () => {
  assert.match(html, /30% dari komisi affiliate/);
  assert.match(html, /30% komisi affiliate balik ke kamu/);
  assert.match(html, /30% dari komisi affiliate yang benar-benar diterima FixKembalian/);
  assert.match(html, /Ini bukan 30% dari harga barang/);
  assert.match(html, /BAGIAN CASHBACK UNTUK KAMU/);
  assert.doesNotMatch(html, /Sekitar 1–2%|Kisaran 1–2%|1,2–1,8%/);
  assert.doesNotMatch(html, /estimatedCashback|formatRatio|effectivePrice|Harga efektif terendah|Estimasi cashback tertinggi|Simulasi harga efektif/);
});
