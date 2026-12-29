// Pembuka beranda: satu kanvas, kamera berpindah ke maket aplikasi yang sedang dipilih.
import { Vector3 } from 'three';
import { buatDunia, JARAK_MAKET } from './dunia.js';

const pembuka = document.querySelector('.pembuka');
const kanvas = pembuka?.querySelector('canvas');
if (kanvas) {
  try { mulai(); } catch { pembuka.classList.add('tanpa-3d'); }
}

function mulai() {
  const { perender, adegan, kamera, gerak, bidik } = buatDunia(kanvas);
  const tenang = matchMedia('(prefers-reduced-motion: reduce)');
  const pusat = new Vector3(), penunjuk = { x: 0, y: 0, hx: 0, hy: 0 };
  let lebar = 0, tinggi = 0, waktu = 0, x = 0, terlihat = true, kotor = true;

  function ukur() {
    lebar = kanvas.clientWidth; tinggi = kanvas.clientHeight;
    perender.setPixelRatio(Math.min(devicePixelRatio, lebar < 640 ? 1.5 : 1.75));
    perender.setSize(lebar, tinggi, false);
    kotor = true;
  }
  const campur = (a, b, t) => a + (b - a) * t;

  function gambar(dt) {
    const dijeda = pembuka.classList.contains('dijeda');
    const tujuan = Number(pembuka.dataset.slide ?? 0);
    x = tenang.matches ? tujuan : campur(x, tujuan, 1 - Math.exp(-dt * 4.5));
    if (Math.abs(x - tujuan) < 0.0005) x = tujuan;
    if (!dijeda) waktu += dt;
    gerak(waktu);
    penunjuk.x = campur(penunjuk.x, penunjuk.hx, 1 - Math.exp(-dt * 4));
    penunjuk.y = campur(penunjuk.y, penunjuk.hy, 1 - Math.exp(-dt * 4));

    // Layar lebar: maket di kanan teks. Layar sempit: maket di bawah teks.
    const luas = lebar >= 832;
    const bidang = (luas ? 0.56 : 1.04) * lebar;
    const fokal = tinggi / 2 / Math.tan((kamera.fov * Math.PI) / 360);
    const jauh = Math.max((23 * fokal) / bidang, (18 * fokal) / (tinggi * (luas ? 0.86 : 0.5)));
    pusat.set(x * JARAK_MAKET, campur(0.6, 1.6, Math.min(x, 1)), 0);
    bidik(pusat, jauh, 0.42 + penunjuk.x * 0.08, campur(0.72, 0.5, Math.min(x, 1)) + penunjuk.y * 0.04);
    const fx = luas ? 0.715 : 0.5, fy = luas ? 0.47 : 0.7;
    kamera.aspect = lebar / tinggi;
    kamera.setViewOffset(lebar, tinggi, (0.5 - fx) * lebar, (0.5 - fy) * tinggi, lebar, tinggi);
    kamera.updateMatrixWorld();
    perender.render(adegan, kamera);
    kotor = x !== tujuan || Math.abs(penunjuk.x - penunjuk.hx) + Math.abs(penunjuk.y - penunjuk.hy) > 0.002;
  }

  let lalu = 0;
  function putaran(t) {
    const dt = Math.min((t - lalu) / 1000, 0.05);
    lalu = t;
    if (terlihat && (!pembuka.classList.contains('dijeda') || kotor)) gambar(dt);
    requestAnimationFrame(putaran);
  }
  new ResizeObserver(ukur).observe(kanvas);
  new IntersectionObserver(([e]) => { terlihat = e.isIntersecting; kotor = true; }).observe(pembuka);
  pembuka.addEventListener('pilih', () => { kotor = true; });
  if (matchMedia('(hover: hover)').matches) {
    pembuka.addEventListener('pointermove', (e) => {
      if (tenang.matches || pembuka.classList.contains('dijeda')) return;
      penunjuk.hx = (e.clientX / innerWidth) * 2 - 1; penunjuk.hy = (e.clientY / innerHeight) * 2 - 1;
    });
  }
  kanvas.addEventListener('webglcontextlost', () => { pembuka.classList.remove('siap-3d'); pembuka.classList.add('tanpa-3d'); });

  ukur(); gambar(0);
  pembuka.classList.add('siap-3d');
  requestAnimationFrame((t) => { lalu = t; putaran(t); });
}
