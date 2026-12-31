import Lenis from 'lenis';
import { INGGRIS, jurnal, lembur } from './hitung.js';
import { catat, pasangAnalitik } from './analitik.js';

const $ = (s, i = document) => i.querySelector(s);
const $$ = (s, i = document) => [...i.querySelectorAll(s)];
const akar = document.documentElement;
const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
const inggris = akar.lang === 'en';
const angka = (n) => n.toLocaleString(inggris ? 'en-US' : 'id-ID');
const pilihBahasa = (id, en) => inggris ? en : id;
const nama = (teks) => inggris ? INGGRIS[teks] : teks;

pasangAnalitik(pilihBahasa);

if (!tenang) new Lenis({ autoRaf: true, anchors: true, lerp: 0.12 });

/* Kepala halaman dan menu */
const kepala = $('.kepala'), tombolMenu = $('.buka-menu'), menu = $('.menu');
const grup = $('.grup'), tombolGrup = $('button', grup);
const lebar = matchMedia('(min-width: 62rem)'), bisaSorot = matchMedia('(hover: hover) and (min-width: 62rem)');
const menuTerbuka = () => menu.classList.contains('terbuka');
const grupTerbuka = () => tombolGrup.getAttribute('aria-expanded') === 'true';
const aturGrup = (buka) => tombolGrup.setAttribute('aria-expanded', buka);
function aturMenu(buka) {
  menu.classList.toggle('terbuka', buka);
  tombolMenu.setAttribute('aria-expanded', buka);
  /* Selama menu menutupi layar, isi di belakangnya tidak bisa difokus */
  for (const el of $$('.lewati, .izin, .logo, main, footer')) el.inert = buka;
  if (!buka) aturGrup(false);
}
tombolMenu.addEventListener('click', () => aturMenu(!menuTerbuka()));
lebar.addEventListener('change', () => aturMenu(false));
grup.addEventListener('pointerenter', () => { if (bisaSorot.matches) aturGrup(true); });
grup.addEventListener('pointerleave', () => { if (bisaSorot.matches) aturGrup(false); });
/* Dengan tetikus dropdown sudah terbuka karena disorot, jadi klik tidak menutupnya */
tombolGrup.addEventListener('click', (e) => aturGrup(!grupTerbuka() || (e.detail > 0 && bisaSorot.matches)));
grup.addEventListener('focusout', (e) => { if (lebar.matches && e.relatedTarget && !grup.contains(e.relatedTarget)) aturGrup(false); });
document.addEventListener('click', (e) => { if (lebar.matches && !grup.contains(e.target)) aturGrup(false); });
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (menuTerbuka()) { aturMenu(false); tombolMenu.focus(); }
  else if (grupTerbuka()) { if (grup.contains(document.activeElement)) tombolGrup.focus(); aturGrup(false); }
});
kepala.addEventListener('focusin', () => kepala.classList.remove('sembunyi'));

/* Ganti bahasa membuka bagian halaman yang sedang dibaca, bukan dari atas lagi */
$('.bahasa').addEventListener('click', (e) => {
  const a = e.currentTarget;
  a.href = a.href.split(/[?#]/)[0] + location.search + (menuBagian ? bagianAktif?.hash ?? '' : location.hash);
});

const tahap = $('.tahap');
const menuBagian = $('.menu-bagian .wadah'), tautBagian = $$('.menu-bagian a');
const berdaftar = !!$('.berdaftar');
let bagianAktif;
/* Saat melompat antarbagian, kepala halaman tetap sembunyi supaya tidak menutup judul tujuan, dan tautan yang diklik tetap aktif */
let melompat = null;
menuBagian?.addEventListener('click', (e) => { melompat = e.target.closest('a'); });
for (const e of ['wheel', 'touchmove', 'keydown', 'pointerdown']) addEventListener(e, () => { melompat = null; }, { passive: true });
let yLalu = scrollY;
function saatGulir() {
  const y = scrollY;
  kepala.classList.toggle('di-atas', y < 24);
  if (Math.abs(y - yLalu) > 6) {
    kepala.classList.toggle('sembunyi', (melompat || y > yLalu) && y > 240 && !menuTerbuka() && !kepala.contains(document.activeElement));
    yLalu = y;
  }
  if (menuBagian) {
    const bawah = innerHeight + y >= akar.scrollHeight - 2;
    /* Bagian di halaman berdaftar pendek-pendek, jadi batasnya dekat tepi atas */
    const batas = berdaftar ? 128 : innerHeight * 0.35;
    const ini = melompat ?? tautBagian.findLast((a) => bawah || $(a.hash).getBoundingClientRect().top < batas)
      ?? (berdaftar ? tautBagian[0] : undefined);
    if (ini !== bagianAktif) {
      bagianAktif?.removeAttribute('aria-current');
      ini?.setAttribute('aria-current', 'true');
      if (ini) menuBagian.scrollTo({ left: ini.offsetLeft - menuBagian.clientWidth / 2 + ini.offsetWidth / 2 });
      bagianAktif = ini;
    }
  }
  if (tahap) {
    const r = tahap.getBoundingClientRect();
    const maju = tenang ? 1 : Math.min(Math.max((innerHeight * 0.8 - r.top) / Math.max(r.height, innerHeight * 0.4), 0), 1);
    tahap.style.setProperty('--maju', maju);
    $$('li', tahap).forEach((l, i, semua) => l.classList.toggle('lewat', maju > 0 && maju >= i / semua.length));
  }
}
addEventListener('scroll', saatGulir, { passive: true });
addEventListener('resize', saatGulir);
saatGulir();

/* Bagian di bawah layar pertama muncul sekali saat tercapai */
if (!tenang) {
  const pengamat = new IntersectionObserver((isi) => {
    for (const e of isi) if (e.isIntersecting) { e.target.classList.remove('tunggu'); pengamat.unobserve(e.target); }
  }, { rootMargin: '0px 0px -12% 0px' });
  for (const el of $$('[data-muncul]')) {
    if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('tunggu'); pengamat.observe(el); }
  }
}

/* Pembuka: slide berganti saat garis penandanya penuh. Diam kalau pengunjung mengurangi gerak. */
const pembuka = $('.pembuka');
if (pembuka) {
  pembuka.classList.toggle('dijeda', tenang);
  pembuka.addEventListener('pilih', (e) => { pembuka.dataset.slide = e.detail; });
  pembuka.addEventListener('animationend', (e) => {
    if (e.animationName !== 'isi-bilah') return;
    const tab = $$('[role="tab"]', pembuka);
    tab[(tab.indexOf(e.target) + 1) % tab.length].click();
  });
}

/* Logo klien: daftarnya digandakan supaya putarannya tidak terlihat putus */
const klien = $('.klien');
if (klien && !tenang) {
  const salinan = klien.firstElementChild.cloneNode(true);
  salinan.setAttribute('aria-hidden', 'true');
  klien.append(salinan);
  klien.classList.add('jalan');
}

/* Alur barang: satu tahap terbuka */
const alur = $$('.alur > li');
const bukaTahap = (ini) => alur.forEach((l) => {
  l.classList.toggle('terbuka', l === ini);
  $('button', l).setAttribute('aria-expanded', l === ini);
  $('.rinci', l).hidden = l !== ini;
});
alur.forEach((l) => l.addEventListener('click', () => bukaTahap(l)));
if (alur.length) bukaTahap(alur[0]);

/* Tab aplikasi */
for (const daftar of $$('[role="tablist"]')) {
  const tab = $$('[role="tab"]', daftar);
  const pilih = (t, fokus) => {
    for (const x of tab) {
      const ya = x === t;
      x.setAttribute('aria-selected', ya);
      x.tabIndex = ya ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !ya;
    }
    daftar.dispatchEvent(new CustomEvent('pilih', { bubbles: true, detail: tab.indexOf(t) }));
    if (fokus) t.focus();
  };
  daftar.addEventListener('click', (e) => { const t = e.target.closest('[role="tab"]'); if (t) pilih(t); });
  daftar.addEventListener('keydown', (e) => {
    const i = tab.indexOf(document.activeElement);
    const ke = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tab.length - 1 }[e.key];
    if (ke === undefined || i < 0) return;
    e.preventDefault();
    pilih(tab[(ke + tab.length) % tab.length], true);
  });
  pilih(tab[0]);
}

/* Angka berjalan ke nilai baru supaya perubahan terlihat */
const berjalan = new WeakMap();
function ubahAngka(el, ke) {
  const dari = Number(el.dataset.nilai ?? ke);
  el.dataset.nilai = ke;
  cancelAnimationFrame(berjalan.get(el));
  if (tenang || dari === ke) { el.textContent = angka(ke); return; }
  const mulai = performance.now();
  const maju = (t) => {
    const p = Math.min(Math.max((t - mulai) / 450, 0), 1);
    el.textContent = angka(Math.round(dari + (ke - dari) * (1 - (1 - p) ** 3)));
    if (p < 1) berjalan.set(el, requestAnimationFrame(maju));
  };
  maju(mulai);
}
const sel = (teks, kelas) => Object.assign(document.createElement('td'), { textContent: teks, className: kelas ?? '' });
const bacaRupiah = (el) => Number(el.value.replace(/\D/g, '').slice(0, 13));
function rapikanRupiah(el) {
  el.addEventListener('change', () => { const n = bacaRupiah(el); if (n) el.value = angka(n); });
}

/* Simulasi lembur */
for (const sim of $$('[data-sim="lembur"]')) {
  const upah = $('[name="upah"]', sim), jam = $('[name="jam"]', sim), salah = $('.pesan-salah', sim);
  const tulis = () => {
    const n = bacaRupiah(upah);
    upah.setAttribute('aria-invalid', !n);
    salah.textContent = n ? '' : pilihBahasa('Isi upah sebulan dengan angka lebih dari 0.', 'Enter a monthly wage greater than 0.');
    const h = lembur(n, Number(jam.value));
    $('output', sim).textContent = `${jam.value} ${pilihBahasa('jam', jam.value === '1' ? 'hour' : 'hours')}`;
    ubahAngka($('[data-total]', sim), h.total);
    ubahAngka($('[data-sejam]', sim), h.sejam);
    $('tbody', sim).replaceChildren(...[1, 2, 3, 4].map((j) => {
      const r = h.rincian[j - 1], tr = document.createElement('tr');
      tr.append(sel(`${pilihBahasa('Jam ke-', 'Hour ')}${j}`), sel(r ? `${angka(r.kali)} x ${pilihBahasa('upah sejam', 'hourly wage')}` : pilihBahasa('Tidak lembur', 'No overtime')), sel(angka(r?.nilai ?? 0), 'angka'));
      if (!r) tr.className = 'mati';
      return tr;
    }));
  };
  sim.addEventListener('input', tulis);
  rapikanRupiah(upah);
  tulis();
}

/* Simulasi jurnal */
for (const sim of $$('[data-sim="jurnal"]')) {
  const nilai = $('[name="nilai"]', sim), salah = $('.pesan-salah', sim);
  const tulis = () => {
    const n = bacaRupiah(nilai);
    nilai.setAttribute('aria-invalid', !n);
    salah.textContent = n ? '' : pilihBahasa('Isi nilai transaksi dengan angka lebih dari 0.', 'Enter an amount greater than 0.');
    const baris = jurnal($('[data-jenis]:checked', sim).value, n, $('[name="ppn"]', sim).checked);
    $('tbody', sim).replaceChildren(...baris.map(([akun, d, k]) => {
      const tr = document.createElement('tr');
      tr.append(sel(nama(akun)), sel(d ? angka(d) : '', 'angka'), sel(k ? angka(k) : '', 'angka'));
      return tr;
    }));
    const jumlah = baris.reduce((s, b) => s + b[1], 0);
    for (const t of $$('[data-jumlah]', sim)) ubahAngka(t, jumlah);
  };
  sim.addEventListener('input', tulis);
  rapikanRupiah(nilai);
  tulis();
}

/* Formulir demo */
const form = $('#form-demo');
const diminta = new URLSearchParams(location.search).get('aplikasi');
for (const o of form?.elements.aplikasi.options ?? []) if (o.value === diminta) o.selected = true;
form?.addEventListener('submit', (e) => {
  e.preventDefault();
  const status = $('.status', form);
  status.textContent = '';
  let pertamaSalah;
  for (const kolom of $$('[required]', form)) {
    const salah = !kolom.value.trim();
    kolom.setAttribute('aria-invalid', salah);
    document.getElementById(kolom.getAttribute('aria-describedby')).textContent = salah ? kolom.dataset.salah : '';
    if (salah) pertamaSalah ??= kolom;
  }
  if (pertamaSalah) return pertamaSalah.focus();

  const nomor = form.dataset.wa.replace(/\D/g, '');
  if (!nomor) {
    status.textContent = pilihBahasa('Pesan belum terkirim: nomor WhatsApp ZiknaSoft belum diisi di kontak.html.', 'Message not sent: the ZiknaSoft WhatsApp number is missing from kontak.html.');
    return;
  }
  const d = new FormData(form);
  const pesan = [
    pilihBahasa('Halo ZiknaSoft, saya ingin menjadwalkan demo.', 'Hello ZiknaSoft, I would like to book a demo.'),
    `${pilihBahasa('Nama', 'Name')}: ${d.get('nama')}`,
    `${pilihBahasa('Perusahaan', 'Company')}: ${d.get('perusahaan')}`,
    `${pilihBahasa('Aplikasi', 'Application')}: ${d.get('aplikasi')}`,
    d.get('catatan') && `${pilihBahasa('Catatan', 'Notes')}: ${d.get('catatan')}`,
  ].filter(Boolean).join('\n');
  catat('kirim_formulir_demo');
  location.href = `https://wa.me/${nomor}?text=${encodeURIComponent(pesan)}`;
});
