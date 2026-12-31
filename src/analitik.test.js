import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ID_GA4, jenisKlik, pilihanBerlaku } from './analitik.js';

test('Measurement ID kosong atau berbentuk G-XXXXXXXXXX', () => assert.match(ID_GA4, /^(G-[A-Z0-9]+)?$/));

test('klik kontak dikenali, tautan lain tidak', () => {
  assert.equal(jenisKlik('https://wa.me/628123?text=Halo'), 'klik_whatsapp');
  assert.equal(jenisKlik('mailto:a@contoh.test'), 'klik_email');
  assert.equal(jenisKlik('tel:+628123'), 'klik_telepon');
  assert.equal(jenisKlik('https://contoh.test/harga.html'), undefined);
});

test('tolak berlaku 30 hari, terima seterusnya', () => {
  const hari = 24 * 60 * 60 * 1000, kini = 100 * hari;
  assert.equal(pilihanBerlaku(`tolak ${kini - 29 * hari}`, kini), 'tolak');
  assert.equal(pilihanBerlaku(`tolak ${kini - 30 * hari}`, kini), undefined);
  assert.equal(pilihanBerlaku('terima 0', kini), 'terima');
  for (const x of [null, '', 'tolak', 'lain 1']) assert.equal(pilihanBerlaku(x, kini), undefined);
});

test('kebijakan privasi punya teks untuk analitik mati dan hidup, yang hidup tersembunyi', () => {
  for (const f of ['kebijakan-privasi.html', 'en/kebijakan-privasi.html']) {
    const h = fs.readFileSync(f, 'utf8');
    assert.equal(h.match(/data-analitik="mati">/g)?.length, 1, f);
    assert.equal(h.match(/data-analitik="hidup" hidden>/g)?.length, h.match(/data-analitik="hidup"/g)?.length, f);
    assert.ok(h.includes('data-analitik="hidup"') && h.includes('Google Analytics'), f);
  }
});
