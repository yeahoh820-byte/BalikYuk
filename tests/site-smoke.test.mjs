import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicPages = [
  'index.html',
  'catalog-demo.html',
  'tentang-kami.html',
  'kebijakan-privasi.html',
  'syarat-ketentuan.html',
  'disclosure-affiliate.html',
  'kontak.html',
  'mitra.html'
];

function read(file) {
  return fs.readFileSync(path.join(root, file), 'utf8');
}

test('all expected public pages exist and declare Indonesian language', () => {
  for (const file of publicPages) {
    assert.ok(fs.existsSync(path.join(root, file)), `Missing public page: ${file}`);
    assert.match(read(file), /<html[^>]+lang=["']id["']/i, `${file} should declare lang="id"`);
    assert.match(read(file), /<title>[^<]+<\/title>/i, `${file} should have a title`);
  }
});

test('local page and asset links resolve inside the repository', () => {
  for (const file of publicPages) {
    const html = read(file);
    for (const match of html.matchAll(/\b(?:href|src)=["']([^"'#]+)["']/gi)) {
      const target = match[1].trim();
      // Ignore runtime template placeholders; only literal source links can be checked here.
      if (target.includes('${') || /^(?:https?:|mailto:|tel:|data:|javascript:|\/\/)/i.test(target)) continue;
      const pathname = decodeURIComponent(target.split(/[?#]/, 1)[0]);
      if (!pathname || pathname.startsWith('#')) continue;
      const resolved = path.resolve(root, path.dirname(file), pathname);
      assert.ok(resolved.startsWith(root + path.sep) || resolved === root, `Unsafe local path in ${file}: ${target}`);
      assert.ok(fs.existsSync(resolved), `Broken local link in ${file}: ${target}`);
    }
  }
});

test('classic inline JavaScript parses without syntax errors', () => {
  for (const file of ['index.html', 'catalog-demo.html']) {
    const html = read(file);
    for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
      const attrs = match[1];
      const source = match[2].trim();
      if (!source || /\bsrc\s*=|\btype\s*=\s*["'](?:module|application\/json|importmap)/i.test(attrs)) continue;
      assert.doesNotThrow(() => new Function(source), `Inline script syntax error in ${file}`);
    }
  }
});

test('catalog demo keeps cashback calculation commission-based and safely handles missing commission', () => {
  const html = read('catalog-demo.html');
  assert.match(html, /cashbackRate\s*=\s*0\.30/);
  assert.match(html, /p\.commission\s*\*\s*cashbackRate/);
  assert.match(html, /Cashback belum tersedia/);
  assert.match(html, /belum tervalidasi/i);
  assert.doesNotMatch(html, /cashback\s*[:=]\s*\(?\s*p\.price\s*\*\s*0\.0[13]/i);
});

test('partner page clearly labels marketplace integrations as not yet active', () => {
  const html = read('mitra.html');
  assert.match(html, /prototipe dengan data ilustratif/i);
  assert.match(html, /Tidak ada katalog live/i);
  assert.match(html, /persetujuan partner/i);
});

test('sitemap and crawler instructions use the intended public hostname', () => {
  const sitemap = read('sitemap.xml');
  const robots = read('robots.txt');
  assert.match(sitemap, /https:\/\/fixkembalian\.pages\.dev\//);
  assert.match(robots, /Sitemap:\s*https:\/\/fixkembalian\.pages\.dev\/sitemap\.xml/);
});
