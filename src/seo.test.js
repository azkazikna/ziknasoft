import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { HALAMAN, pasang, buang, petaSitus } from './seo.js';

const S = 'https://contoh.test';
const baca = (f, en) => fs.readFileSync(en ? `en/${f}` : f, 'utf8');
const semua = Object.keys(HALAMAN).flatMap((f) => [[f, false], [f, true]]);

test('semua halaman di folder utama punya data SEO', () => {
  assert.deepEqual(fs.readdirSync('.').filter((f) => f.endsWith('.html')).sort(), Object.keys(HALAMAN).sort());
});

test('meta lengkap, JSON-LD sah, dan hreflang saling menunjuk', () => {
  for (const [f, en] of semua) {
    const h = pasang(baca(f, en), f, en, S), url = `${S}/${en ? 'en/' : ''}${f === 'index.html' ? '' : f}`;
    assert.equal(pasang(h, f, en, S), h, 'dipasang dua kali hasilnya sama');
    assert.ok(h.includes(`<link rel="canonical" href="${url}">`) && h.includes(`hreflang="${en ? 'en' : 'id'}" href="${url}"`));
    const graf = JSON.parse(h.match(/ld\+json">([^]*?)<\/script>/)[1])['@graph'];
    assert.equal(graf[0].legalName, 'PT Laksana Digital Utama');
    const j = h.match(/<title>(.*?)<\/title>/)[1], d = h.match(/name="description" content="([^"]*)"/)[1];
    assert.ok(j.length <= 65, `${f} judul ${j.length}`);
    assert.ok(d.length >= 70 && d.length <= 165, `${f} en=${en} deskripsi ${d.length}`);
  }
});

test('judul dan deskripsi tidak ada yang kembar', () => {
  for (const pola of [/<title>(.*?)<\/title>/, /name="description" content="([^"]*)"/]) {
    const isi = semua.map(([f, en]) => baca(f, en).match(pola)[1]);
    assert.equal(new Set(isi).size, isi.length);
  }
});

test('harga di data terstruktur sama dengan yang terlihat di halaman', () => {
  for (const [f, en] of semua) for (const n of HALAMAN[f].harga ?? []) {
    const badan = buang(baca(f, en)).split('<body')[1];
    assert.ok(badan.includes(`Rp${n.toLocaleString(en ? 'en-US' : 'id-ID')}`), `${f} en=${en} ${n}`);
  }
});

test('harga di beranda sama dengan harga tiap aplikasi', () => {
  for (const en of [false, true]) for (const n of [...HALAMAN['kawasan-berikat.html'].harga, ...HALAMAN['accounting.html'].harga]) {
    assert.ok(baca('index.html', en).includes(`<dd>Rp${n.toLocaleString(en ? 'en-US' : 'id-ID')}`), `en=${en} ${n}`);
  }
});

test('sitemap memuat 18 alamat', () => assert.equal(petaSitus(S).match(/<loc>/g).length, 18));
