import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicPages = [
  'index.html',
  'catalog-demo.html',
  'generate-link.html',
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

test('Generate Link demo validates supported marketplace URLs without claiming affiliate generation', () => {
  const html = read('generate-link.html');
  assert.match(html, /Periksa tautan produk/);
  assert.match(html, /const providers=/);
  for (const host of ['shopee.co.id','tokopedia.com','lazada.co.id','tiktok.com','blibli.com']) assert.ok(html.includes(host), 'missing supported host '+host);
  assert.match(html, /function detectMarketplace\(value\)/);
  assert.match(html, /Pembuatan affiliate link belum aktif/);
  assert.match(html, /bukan link affiliate FixKembalian/);
  assert.match(html, /Jangan masukkan password, kode OTP/);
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

test('security test and operational runbook are present and scoped to isolated development', () => {
  const securityTest = read('supabase/tests/security_rpc_authorization.test.sql');
  const runbook = read('docs/database-baseline-and-security-testing.md');
  const audit = read('docs/security-readiness-audit.md');
  const providerConfig = read('docs/affiliate-provider-configuration.md');
  assert.match(securityTest, /select plan\(16\)/i);
  for (const fn of [
    'admin_create_affiliate_commission',
    'admin_review_affiliate_commission',
    'admin_update_affiliate_link',
    'approve_product_submission',
    'reject_product_submission',
    'process_withdrawal'
  ]) assert.ok(securityTest.includes(fn), `Missing RPC authorization assertion: ${fn}`);
  assert.match(securityTest, /anon cannot execute is_admin/i);
  assert.match(securityTest, /set local role authenticated/i);
  assert.match(runbook, /only in an isolated Supabase development database/i);
  assert.match(runbook, /has \*\*not\*\* been executed against the live database/i);
    assert.match(audit, /owner has now explicitly confirmed.*11393331057/i);
  assert.match(providerConfig, /Owner confirmation:.*11393331057/);
  assert.match(providerConfig, /fail closed/i);
  assert.match(providerConfig, /append-only provider-configuration audit/i);
  assert.match(providerConfig, /not applied to Supabase/i);
});


test('comparison detail distinguishes lowest listing price from estimated effective item price', () => {
  const html = read('catalog-demo.html');
  assert.match(html, /Harga listing terendah/);
  assert.match(html, /Harga efektif terendah/);
  assert.match(html, /belum termasuk ongkir/i);
  assert.match(html, /p\.price-cashbackFor\(p\)/);
  assert.match(html, /cashback berasal dari estimasi komisi affiliate/i);
});

test('financial ledger gap analysis documents idempotency, reversals, and wallet reconciliation', () => {
  const audit = read('docs/financial-ledger-gap-analysis.md');
  assert.match(audit, /not idempotent at the database level/i);
  assert.match(audit, /partner reversals/i);
  assert.match(audit, /wallet balance.*ledger/i);
  assert.match(audit, /no live migration/i);
});


test('catalog supports listing-price and estimated effective-price sorting', () => {
  const html = read('catalog-demo.html');
  assert.match(html, /value="price">Harga barang termurah/);
  assert.match(html, /value="effective">Harga efektif terendah/);
  assert.match(html, /const effectivePrice=p=>/);
  assert.match(html, /sort==='effective'/);
  assert.match(html, /if\(pa===null\)return 1/);
});


test('catalog compares only exact normalized product model and variant identity', () => {
  const html = read('catalog-demo.html');
  assert.match(html, /const identityFor=p=>/);
  assert.match(html, /p\.identity\.brand&&p\.identity\.model&&p\.identity\.variant/);
  assert.match(html, /Object\.entries\(p\.identity\.attributes\)\.map/);
  assert.match(html, /const sameVariant=\(a,b\)=>/);
  assert.match(html, /products\.filter\(p=>sameVariant\(p,selected\)\)/);
  assert.match(html, /identityConfidence:'verified'/);
  assert.match(html, /p\.identityConfidence==='verified'/);
  assert.match(html, /Varian cocok:/);
  assert.match(html, /Identitas model atau varian belum cukup lengkap/);
});


test('catalog freshness labels never invent timestamps for illustrative offers', () => {
  const html = read('catalog-demo.html');
  assert.match(html, /sourceType:'illustrative',observedAt:null,expiresAt:null/);
  assert.match(html, /const freshnessFor=p=>/);
  assert.match(html, /Data ilustrasi · bukan harga live/);
  assert.match(html, /Waktu pembaruan tidak tersedia/);
  assert.match(html, /Date\.parse\(p\.observedAt\)/);
  assert.match(html, /Date\.now\(\)-observed/);
  assert.match(html, /Data kedaluwarsa/);
  assert.match(html, /body\.append\(meta,name,variant,freshness,price,cb,btn\)/);
  assert.match(html, /left\.append\(title,badges,variant,freshness,price\)/);
});

test('marketplace data contract requires source-provided freshness metadata', () => {
  const contract = read('docs/marketplace-data-contract.md');
  assert.match(contract, /observed_at.*expires_at.*source_type/i);
  assert.match(contract, /source-provided ISO 8601 timestamp/i);
  assert.match(contract, /observed_at=null/i);
  assert.match(contract, /Data ilustrasi · bukan harga live/);
  assert.doesNotMatch(contract, /\\\\n/);
});


test('catalog demo spans major shopping categories with category filters', () => {
  const html = read('catalog-demo.html');
  for (const category of ['electronics','fashion','footwear','automotive','home','beauty','sports','baby','daily']) {
    assert.match(html, new RegExp('value="' + category + '"'));
  }
  for (const group of ['shirt-oversize','jeans-straight','sneaker-basic','helmet-half','phone-holder-motor','raincoat-set','rice-cooker','storage-box','sunscreen-spf50','yoga-mat','dumbbell-2kg','baby-bottle','diaper-bag','coffee-beans','tumbler-steel']) {
    assert.ok(html.includes("group:'" + group + "'"), 'missing demo group ' + group);
  }
  assert.match(html, /data-category="fashion"/);
  assert.match(html, /data-category="automotive"/);
  assert.match(html, /id="subcategory" aria-label="Filter subkategori"/);
  assert.match(html, /const subcategoryLabels=/);
  assert.match(html, /const subcategoryByGroup=/);
  assert.match(html, /function syncSubcategories\(\)/);
  assert.match(html, /el\('category'\)\.addEventListener\('change',\(\)=>\{syncSubcategories\(\);render\(\);\}\)/);
  assert.match(html, /el\('subcategory'\)\.addEventListener\('change',render\)/);
  assert.match(html, /syncSubcategories\(\);\s*render\(\);/);
  assert.match(html, /p\.category===el\('category'\)\.value/);
  assert.match(html, /p\.subcategory===el\('subcategory'\)\.value/);
  assert.match(html, /p\.subcategoryLabel/);
  assert.match(html, /categoryNames/);
  assert.match(html, /sourceType:'illustrative'/);
});
