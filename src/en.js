// Membuat en/*.html dari halaman Indonesia di folder utama. Terjemahannya ada di en.json.
// Berhenti kalau ada teks yang belum diterjemahkan, supaya halaman Inggris tidak bercampur bahasa.
import fs from 'node:fs';
import { buang } from './seo.js';

const kamus = JSON.parse(fs.readFileSync('src/en.json', 'utf8'));
const belum = new Set(), terpakai = new Set();

function terjemah(asli) {
  const teks = asli.replace(/\s+/g, ' ').trim();
  if (Object.hasOwn(kamus, teks)) { terpakai.add(teks); return asli.replace(/\S[^]*\S|\S/, () => kamus[teks]); }
  if (/[a-z]{2}/.test(teks.replace(/&\w+;/g, ''))) belum.add(teks);
  return asli.replace(/\d{1,3}(\.\d{3})+/g, (n) => n.replaceAll('.', ',')).replace(/(\d),(\d MB)/, '$1.$2');
}

const halaman = fs.readdirSync('.').filter((f) => f.endsWith('.html'));
const hasil = halaman.map((f) => buang(fs.readFileSync(f, 'utf8'))
  .replace(/<!--[^]*?-->\s*/g, '')
  .replace(/<a class="bahasa"[^]*?<\/a>/, `<a class="bahasa" href="../${f}" hreflang="id" aria-label="EN, switch to Indonesian">EN <img src="gambar/bendera-en.svg" alt="" width="18" height="18"></a>`)
  .replace('<html lang="id">', '<html lang="en">')
  .replace(/(<script[^>]*)?>([^<>]+)(?=<)/g, (semua, skrip, t) => skrip ? semua : '>' + terjemah(t))
  .replace(/( (?:alt|aria-label|data-salah|data-l|value(?=="[\d.]+"))="|name="description" content=")([^"]+)/g, (_, a, t) => a + terjemah(t))
  .replace(/((?:href|src)="|[ ,]?srcset="|w, )(?=(?:style\.css|js|logo|gambar|huruf|aturan|dokumen)\b)/g, '$1../')
  .replace('<!doctype html>', `<!doctype html>\n<!-- Dibuat otomatis dari ../${f}. Ubah halaman itu dan src/en.json, lalu jalankan: npm run build -->`));

if (belum.size) {
  console.error(`Belum diterjemahkan di src/en.json (${belum.size}):\n${JSON.stringify([...belum], null, 1)}`);
  process.exit(1);
}
const sisa = Object.keys(kamus).filter((k) => !terpakai.has(k));
if (sisa.length) console.warn(`Tidak terpakai lagi di src/en.json: ${JSON.stringify(sisa, null, 1)}`);
fs.mkdirSync('en', { recursive: true });
halaman.forEach((f, i) => fs.writeFileSync(`en/${f}`, hasil[i]));
console.log(`${halaman.length} halaman Inggris dibuat di en/`);
