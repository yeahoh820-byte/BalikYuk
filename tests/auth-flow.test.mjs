import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

function between(startMarker, endMarker) {
  const start = html.indexOf(startMarker);
  assert.notEqual(start, -1, 'Missing source marker: ' + startMarker);
  const end = html.indexOf(endMarker, start);
  assert.notEqual(end, -1, 'Missing source end marker: ' + endMarker);
  return html.slice(start, end).trim();
}

test('inline application script parses', () => {
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  const inlineScripts = scripts.filter(([, attrs, source]) =>
    source.trim() && !/\bsrc\s*=|\btype\s*=\s*["'](?:module|application\/json|importmap)/i.test(attrs)
  );
  assert.ok(inlineScripts.length > 0, 'Expected an inline application script');
  for (const [, , source] of inlineScripts) {
    assert.doesNotThrow(() => new Function(source));
  }
});

test('recovery URL detection recognizes query and hash recovery markers only', () => {
  const source = between('function hasRecoveryUrlIndicator()', '\n\nlet recoveryMode');
  const check = (search, hash = '') => new Function('window', source + '; return hasRecoveryUrlIndicator();')({
    location: { search, hash }
  });
  assert.equal(check('?reset-password=1'), true);
  assert.equal(check('?type=recovery'), true);
  assert.equal(check('', '#access_token=abc&type=recovery'), true);
  assert.equal(check('?next=home', '#access_token=abc&type=signup'), false);
  assert.equal(check(''), false);
});

test('password visibility control toggles input type, accessible label, and icons', () => {
  const source = between('function toggleLoginPassword()', '\n\nconst loginPasswordToggle');
  const input = { type: 'password' };
  const attrs = {};
  const makeIcon = () => ({
    hidden: false,
    classList: {
      toggle(_name, force) { this.owner.hidden = force; },
      owner: null
    }
  });
  const eye = makeIcon();
  const eyeOff = makeIcon();
  eye.classList.owner = eye;
  eyeOff.classList.owner = eyeOff;
  const button = {
    title: '',
    setAttribute(name, value) { attrs[name] = value; },
    querySelector(selector) {
      return selector === '.eye-icon' ? eye : selector === '.eye-off-icon' ? eyeOff : null;
    }
  };
  const toggle = new Function('el', source + '; return toggleLoginPassword;')(
    id => id === 'password' ? input : id === 'toggleLoginPassword' ? button : null
  );

  toggle();
  assert.equal(input.type, 'text');
  assert.equal(attrs['aria-pressed'], 'true');
  assert.equal(attrs['aria-label'], 'Sembunyikan password');
  assert.equal(button.title, 'Sembunyikan password');
  assert.equal(eye.hidden, false);
  assert.equal(eyeOff.hidden, true);

  toggle();
  assert.equal(input.type, 'password');
  assert.equal(attrs['aria-pressed'], 'false');
  assert.equal(attrs['aria-label'], 'Tampilkan password');
  assert.equal(eye.hidden, true);
  assert.equal(eyeOff.hidden, false);
});

test('recovery event and URL recovery mode take priority over dashboard loading', () => {
  assert.match(html, /if \(event === "PASSWORD_RECOVERY"\) \{\s*recoveryMode = true;\s*showPasswordReset\(\);/);
  assert.match(html, /if \(recoveryMode \|\| hasRecoveryUrlIndicator\(\)\) \{\s*showPasswordReset\(\);\s*\} else if \(data\.session\?\.user\)/);
  assert.match(html, /resetPasswordForEmail\(email, \{\s*redirectTo: window\.location\.origin \+ window\.location\.pathname \+ "\?reset-password=1"/);
});

test('PWA cache version is bumped for the authentication fix', () => {
  assert.match(sw, /fixkembalian-v33/);
});


test('new-password and confirmation fields have independent visibility toggles', () => {
  assert.match(html, /id="toggleNewPassword"/);
  assert.match(html, /id="toggleConfirmPassword"/);
  assert.match(html, /function toggleRecoveryPassword\(inputId, buttonId\)/);
  assert.match(html, /\["newPassword", "toggleNewPassword"\]/);
  assert.match(html, /\["confirmPassword", "toggleConfirmPassword"\]/);
  assert.match(html, /#resetPanel \.reset-password-field/);
});

test('PWA cache version is bumped for reset password visibility controls', () => {
  assert.match(sw, /fixkembalian-v33/);
});


test('recovery screen is forced before first paint to prevent dashboard flash', () => {
  assert.match(html, /document\.documentElement\.dataset\.recoveryMode = "true"/);
  assert.match(html, /html\[data-recovery-mode="true"\] #dashboard[\s\S]*?#resetPanel\{display:block!important\}/);
  assert.match(html, /delete document\.documentElement\.dataset\.recoveryMode/);
});


test('login invalid credentials use a neutral Indonesian message', () => {
  assert.match(html, /error\?\.code === "invalid_credentials"/);
  assert.match(html, /error\?\.message === "Invalid login credentials"/);
  assert.match(html, /Email atau password salah\. Periksa kembali data login lu, lalu coba lagi\./);
  assert.match(html, /if \(mode === "login" && \(/);
});

test('signup asks for a nickname instead of a full legal name', () => {
  assert.match(html, /<label for="name">Nama panggilan<\/label>/);
  assert.match(html, /id="name" placeholder="Mau dipanggil apa\?" autocomplete="nickname"/);
  assert.match(html, /Isi nama panggilan dulu ya\./);
  assert.doesNotMatch(html, /Nama lengkap/);
});


test('global notifications auto-dismiss and cancel stale dismissal timers', () => {
  assert.match(html, /let messageDismissTimer = null/);
  assert.match(html, /messageDismissTimer = window\.setTimeout\(/);
  assert.match(html, /\}, 6000\)/);
  assert.match(html, /if \(messageDismissTimer\) window\.clearTimeout\(messageDismissTimer\)/);
  assert.match(html, /function clearMessage\(\) \{\s*if \(messageDismissTimer\)/);
  assert.match(sw, /fixkembalian-v45/);
});

test('admin member and Sub ID selection feedback uses the auto-dismissing global notice', () => {
  assert.match(html, /function selectSubmissionForReconciliation\(submissionId\)[\s\S]*?message\("Anggota dan Sub ID terpilih\. Isi identitas pesanan serta komisi aktual dari laporan Shopee\."\)/);
  assert.match(html, /let messageDismissTimer = null[\s\S]*?messageDismissTimer = window\.setTimeout\([\s\S]*?\}, 6000\)/);
});
