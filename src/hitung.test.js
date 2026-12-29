import test from 'node:test';
import assert from 'node:assert/strict';
import { INGGRIS, jurnal, lembur } from './hitung.js';

test('lembur 3 jam dari upah Rp5.190.000 adalah Rp165.000', () => {
  const h = lembur(5190000, 3);
  assert.equal(h.sejam, 30000);
  assert.deepEqual(h.rincian.map((r) => r.nilai), [45000, 60000, 60000]);
  assert.equal(h.total, 165000);
});
test('jurnal selalu seimbang', () => {
  for (const jenis of ['beli', 'jual']) for (const ppn of [true, false]) for (const n of [1, 99, 12345677]) {
    const b = jurnal(jenis, n, ppn);
    assert.equal(b.reduce((s, r) => s + r[1], 0), b.reduce((s, r) => s + r[2], 0));
  }
});
test('semua nama akun punya terjemahan Inggris', () => {
  const nama = ['beli', 'jual'].flatMap((j) => jurnal(j, 100, true).map((b) => b[0]));
  for (const n of nama) assert.ok(INGGRIS[n], n);
});
