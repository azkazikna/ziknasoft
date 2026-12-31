// Mengisi meta, data terstruktur, sitemap.xml, dan robots.txt untuk semua halaman Indonesia dan Inggris.
// Judul dan deskripsi dibaca dari tiap halaman. Domain dibaca dari "homepage" di package.json.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const MEREK = 'ZiknaSoft', PT = 'PT Laksana Digital Utama';

// kunci: [Indonesia, Inggris]. harga: [implementasi, langganan per bulan], harus sama dengan yang tertulis di halaman.
export const HALAMAN = {
  'index.html': { gambar: 'perusahaan', kunci: ['ziknasoft, laksana digital utama, pt laksana digital utama, software kawasan berikat, it inventory, software payroll, software accounting, software akuntansi', 'ziknasoft, laksana digital utama, bonded zone software indonesia, it inventory, payroll software, accounting software'] },
  'kawasan-berikat.html': { gambar: 'kawasan-berikat', harga: [50000000, 3000000], kunci: ['kawasan berikat, it inventory, it inventory kawasan berikat, software kawasan berikat, aplikasi kawasan berikat, ceisa 4.0, host to host ceisa, laporan mutasi bea cukai, tempat penimbunan berikat', 'bonded zone, it inventory, bonded zone software indonesia, ceisa 4.0, customs inventory reports'] },
  'accounting.html': { gambar: 'accounting', harga: [5000000, 500000], kunci: ['accounting, software accounting, software akuntansi, aplikasi akuntansi, aplikasi pembukuan, laporan keuangan, laporan ppn', 'accounting software indonesia, bookkeeping, financial statements, vat report'] },
  'payroll.html': { gambar: 'payroll', kunci: ['payroll, software payroll, aplikasi payroll, aplikasi penggajian, hitung lembur, slip gaji, bpjs, pph 21', 'payroll software indonesia, overtime calculation, payslip, bpjs, pph 21'] },
  'harga.html': { gambar: 'perusahaan', kunci: ['harga software kawasan berikat, harga it inventory, harga software accounting, biaya implementasi', 'bonded zone software price, it inventory price, accounting software price'] },
  'tentang.html': { gambar: 'perusahaan', kunci: ['laksana digital utama, pt laksana digital utama, ziknasoft, perusahaan software bogor', 'laksana digital utama, pt laksana digital utama, ziknasoft, software company bogor'] },
  'kontak.html': { gambar: 'perusahaan', kunci: ['kontak ziknasoft, laksana digital utama, demo it inventory, demo software payroll', 'contact ziknasoft, laksana digital utama, it inventory demo'] },
  'kebijakan-privasi.html': { gambar: 'perusahaan', kunci: ['kebijakan privasi ziknasoft, pelindungan data pribadi', 'ziknasoft privacy policy, personal data protection'] },
  'syarat-ketentuan.html': { gambar: 'perusahaan', kunci: ['syarat dan ketentuan ziknasoft', 'ziknasoft terms and conditions'] },
};

// "<" di dalam JSON-LD diganti supaya tidak bisa menutup tag script
const json = (d) => JSON.stringify(d).replace(/</g, '\\u003c');

export function blokSeo(html, file, en, situs) {
  const { gambar, harga, kunci } = HALAMAN[file];
  const judul = html.match(/<title>([^]*?)<\/title>/)[1], uraian = html.match(/name="description" content="([^"]*)"/)[1];
  const jalur = file === 'index.html' ? '' : file, id = `${situs}/${jalur}`, ing = `${situs}/en/${jalur}`, url = en ? ing : id;
  const img = `${situs}/gambar/bagikan/${gambar}.jpg`, naik = en ? '../' : '';
  const m = (k, v, t = 'name') => `<meta ${t}="${k}" content="${v}">`, og = (k, v) => m(`og:${k}`, v, 'property');
  const h = [
    m('keywords', kunci[+en]), m('author', PT), m('application-name', MEREK), m('apple-mobile-web-app-title', MEREK),
    m('robots', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'),
    `<link rel="icon" href="${naik}favicon.ico" sizes="48x48">`,
    `<link rel="icon" href="${naik}logo/ikon-512.png" type="image/png" sizes="512x512">`,
    `<link rel="apple-touch-icon" href="${naik}logo/ikon-180.png">`,
    og('type', 'website'), og('site_name', MEREK), og('title', judul), og('description', uraian),
    og('locale', en ? 'en_US' : 'id_ID'), og('locale:alternate', en ? 'id_ID' : 'en_US'),
    m('twitter:card', 'summary_large_image'), m('twitter:title', judul), m('twitter:description', uraian),
  ];
  if (!situs) return h.join('\n');

  const bahasa = en ? 'en' : 'id', beranda = en ? `${situs}/en/` : `${situs}/`;
  const perusahaan = { '@id': `${situs}/#perusahaan` };
  const graf = [
    {
      '@type': 'Organization', ...perusahaan, name: MEREK, legalName: PT, alternateName: ['Laksana Digital Utama', PT, 'Zikna Soft'], url: `${situs}/`,
      logo: `${situs}/logo/ikon-512.png`, image: `${situs}/gambar/bagikan/perusahaan.jpg`, email: 'laksanadigitalutama@gmail.com', telephone: '+6285144900141',
      address: { '@type': 'PostalAddress', addressLocality: 'Gunung Putri, Kabupaten Bogor', addressRegion: 'Jawa Barat', postalCode: '16962', addressCountry: 'ID' },
      contactPoint: { '@type': 'ContactPoint', contactType: 'sales', telephone: '+6285144900141', email: 'laksanadigitalutama@gmail.com', areaServed: 'ID', availableLanguage: ['id', 'en'] },
    },
    { '@type': 'WebSite', '@id': `${situs}/#situs`, name: MEREK, alternateName: ['Laksana Digital Utama', PT], url: `${situs}/`, inLanguage: ['id', 'en'], publisher: perusahaan },
    { '@type': file === 'tentang.html' ? 'AboutPage' : file === 'kontak.html' ? 'ContactPage' : 'WebPage', '@id': `${url}#halaman`, url, name: judul, description: uraian, inLanguage: bahasa, isPartOf: { '@id': `${situs}/#situs` }, about: perusahaan, primaryImageOfPage: img },
  ];
  if (jalur) graf.push({ '@type': 'BreadcrumbList', itemListElement: [[en ? 'Home' : 'Beranda', beranda], [judul.split(' | ')[0], url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) });
  const layanan = { name: `${MEREK} ${judul.split(' | ')[0]}`, description: uraian, image: img };
  if (harga) {
    const tawar = (name, price, lagi) => ({ '@type': 'Offer', name, url, price, priceCurrency: 'IDR', seller: perusahaan, priceSpecification: { '@type': 'UnitPriceSpecification', price, priceCurrency: 'IDR', valueAddedTaxIncluded: true, ...lagi } });
    graf.push({ '@type': 'Product', '@id': `${url}#produk`, ...layanan, brand: { '@type': 'Brand', name: MEREK }, offers: [tawar(en ? 'Implementation, paid once' : 'Implementasi, dibayar sekali', harga[0]), tawar(en ? 'Monthly subscription' : 'Langganan per bulan', harga[1], { billingDuration: 'P1M' })] });
  } else if (file === 'payroll.html') graf.push({ '@type': 'Service', '@id': `${url}#layanan`, ...layanan, serviceType: 'Payroll software', provider: perusahaan, areaServed: 'ID' });

  return [
    ...h, m('twitter:image', img), og('url', url), og('image', img), og('image:type', 'image/jpeg'), og('image:width', 1200), og('image:height', 630), og('image:alt', judul),
    `<link rel="canonical" href="${url}">`,
    ...[['id', id], ['en', ing], ['x-default', id]].map(([l, u]) => `<link rel="alternate" hreflang="${l}" href="${u}">`),
    `<script type="application/ld+json">${json({ '@context': 'https://schema.org', '@graph': graf })}</script>`,
  ].join('\n');
}

export const buang = (html) => html.replace(/<!-- SEO otomatis[^]*?<!-- \/SEO -->\n/, '');
export const pasang = (html, file, en, situs) => {
  const bersih = buang(html);
  return bersih.replace(/(<meta name="description"[^>]*>\n)/, (d) => `${d}<!-- SEO otomatis dari src/seo.js, jangan diubah di sini -->\n${blokSeo(bersih, file, en, situs)}\n<!-- /SEO -->\n`);
};

export function petaSitus(situs) {
  const u = (f, en) => `${situs}/${en ? 'en/' : ''}${f === 'index.html' ? '' : f}`;
  const isi = Object.keys(HALAMAN).flatMap((f) => [false, true].map((en) => `<url><loc>${u(f, en)}</loc>${[['id', false], ['en', true], ['x-default', false]].map(([l, e]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${u(f, e)}"/>`).join('')}</url>`));
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${isi.join('\n')}\n</urlset>\n`;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const situs = (JSON.parse(fs.readFileSync('package.json', 'utf8')).homepage ?? '').replace(/\/+$/, '');
  if (situs && !/^https:\/\/[^/\s]+$/.test(situs)) throw new Error(`"homepage" di package.json harus seperti https://www.contoh.co.id, sekarang: ${situs}`);
  for (const f of Object.keys(HALAMAN)) for (const [jalur, en] of [[f, false], [`en/${f}`, true]]) fs.writeFileSync(jalur, pasang(fs.readFileSync(jalur, 'utf8'), f, en, situs));
  fs.writeFileSync('robots.txt', `User-agent: *\nAllow: /\n${situs ? `\nSitemap: ${situs}/sitemap.xml\n` : ''}`);
  if (situs) fs.writeFileSync('sitemap.xml', petaSitus(situs));
  else { fs.rmSync('sitemap.xml', { force: true }); console.warn('PERINGATAN: isi "homepage" di package.json dengan domain situs. Tanpa itu canonical, hreflang, gambar pratinjau, data terstruktur, dan sitemap.xml belum dibuat.'); }
  console.log(`Meta SEO dipasang di ${Object.keys(HALAMAN).length * 2} halaman`);
}
