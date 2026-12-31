// Google Analytics 4 dan pop up persetujuannya.
// Isi dengan Measurement ID dari GA4, misalnya 'G-AB12CD34EF', lalu jalankan: npm run build
// Selama kosong, pop up, GA4, dan teks analitik di kebijakan privasi tidak aktif.
// Saat mengisinya, ubah juga "Berlaku sejak" di kebijakan-privasi.html dan tambahkan terjemahannya di src/en.json.
export const ID_GA4 = 'G-0HX6SM7KEH';

const KUNCI = 'ziknasoft-analitik';
const KLIK = [[/^https:\/\/wa\.me\//, 'klik_whatsapp'], [/^mailto:/, 'klik_email'], [/^tel:/, 'klik_telepon']];
export const jenisKlik = (href) => KLIK.find(([pola]) => pola.test(href))?.[1];

/* Setelah "Tolak", pop up baru bertanya lagi 30 hari kemudian. "Terima" berlaku sampai diubah pengunjung. */
const JEDA_TOLAK = 30 * 24 * 60 * 60 * 1000;
export function pilihanBerlaku(tersimpan, kini) {
  const [pilihan, waktu] = (tersimpan ?? '').split(' ');
  if (pilihan === 'terima' || (pilihan === 'tolak' && kini - waktu < JEDA_TOLAK)) return pilihan;
}

let izin = null, dimuat = false;
function gtag() { dataLayer.push(arguments); }

/* Tidak mengirim apa pun sebelum pengunjung menekan "Terima" */
export function catat(peristiwa, data) { if (izin === 'terima') gtag('event', peristiwa, data); }

function terapkan(pilihan) {
  izin = pilihan;
  window[`ga-disable-${ID_GA4}`] = pilihan !== 'terima';
  if (pilihan === 'tolak') {
    for (const [nama] of document.cookie.matchAll(/\b_ga\w*(?==)/g)) document.cookie = `${nama}=; max-age=0; path=/`;
  }
  if (pilihan !== 'terima' || dimuat) return;
  dimuat = true;
  window.dataLayer = [];
  gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  gtag('js', new Date());
  /* cookie_domain none: cookie hanya di host ini, jadi bisa dihapus saat persetujuan ditarik */
  gtag('config', ID_GA4, { cookie_domain: 'none', allow_google_signals: false });
  document.head.append(Object.assign(document.createElement('script'), { async: true, src: `https://www.googletagmanager.com/gtag/js?id=${ID_GA4}` }));
}

export function pasangAnalitik(pilihBahasa) {
  if (!ID_GA4) return;
  for (const el of document.querySelectorAll('[data-analitik]')) el.hidden = el.dataset.analitik === 'mati';

  const popup = document.createElement('section');
  popup.className = 'izin';
  popup.hidden = true;
  popup.tabIndex = -1;
  popup.setAttribute('aria-label', pilihBahasa('Persetujuan cookie', 'Cookie consent'));
  popup.innerHTML = `<p>${pilihBahasa(
    'Boleh kami memakai cookie Google Analytics untuk menghitung kunjungan dan klik tombol? Isi formulir Anda tidak ikut dikirim.',
    'May we use Google Analytics cookies to count visits and button clicks? What you type in the form is not sent.',
  )} <a href="kebijakan-privasi.html#cookie-dan-pelacak">${pilihBahasa('Kebijakan privasi', 'Privacy policy')}</a></p>
  <div><button class="tombol garis" type="button" value="tolak">${pilihBahasa('Tolak', 'Decline')}</button><button class="tombol garis" type="button" value="terima">${pilihBahasa('Terima', 'Accept')}</button></div>`;
  document.querySelector('.lewati').after(popup);

  const atur = Object.assign(document.createElement('button'), { type: 'button', textContent: pilihBahasa('Pengaturan cookie', 'Cookie settings') });
  const butir = document.createElement('li');
  butir.append(atur);
  document.querySelector('.kaki .bawah ul').append(butir);
  let dariKaki = false;
  atur.addEventListener('click', () => { dariKaki = true; popup.hidden = false; popup.focus(); });

  popup.addEventListener('click', (e) => {
    const pilihan = e.target.closest('button')?.value;
    if (!pilihan) return;
    /* Penyimpanan bisa diblokir browser. Pilihannya tetap berlaku di halaman ini. */
    try { localStorage.setItem(KUNCI, `${pilihan} ${Date.now()}`); } catch {}
    popup.hidden = true;
    if (dariKaki) atur.focus();
    terapkan(pilihan);
  });

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]'), jenis = a && jenisKlik(a.href);
    if (jenis) catat(jenis, { link_text: a.textContent.trim() });
  });

  let pilihan;
  try { pilihan = pilihanBerlaku(localStorage.getItem(KUNCI), Date.now()); } catch {}
  if (pilihan) terapkan(pilihan);
  else popup.hidden = false;
}
