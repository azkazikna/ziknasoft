// Tiga maket bernuansa studio terang, satu untuk tiap aplikasi. Dipakai pembuka beranda dan gambar di folder gambar/.
// Amber hanya untuk hal yang sedang dilacak: satu peti, satu karyawan, satu transaksi.
import {
  BoxGeometry, CanvasTexture, CapsuleGeometry, CylinderGeometry, DirectionalLight, Group, InstancedMesh, Mesh, MeshStandardMaterial,
  NeutralToneMapping, Object3D, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, ShadowMaterial, SphereGeometry, SRGBColorSpace,
  TorusGeometry, Vector3, WebGLRenderer,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export const JARAK_MAKET = 110;

export function buatDunia(kanvas, opsi) {
  const perender = new WebGLRenderer({ canvas: kanvas, antialias: true, alpha: true, ...opsi });
  perender.outputColorSpace = SRGBColorSpace;
  perender.toneMapping = NeutralToneMapping;
  perender.shadowMap.enabled = true;

  const adegan = new Scene();
  const kamera = new PerspectiveCamera(28, 1, 4, 500);
  adegan.environment = new PMREMGenerator(perender).fromScene(new RoomEnvironment(), 0.04).texture;
  adegan.environmentIntensity = 0.62;
  const matahari = new DirectionalLight('#FFFAF2', 2.2);
  matahari.castShadow = true;
  matahari.shadow.mapSize.set(2048, 2048);
  Object.assign(matahari.shadow.camera, { left: -15, right: 15, top: 13, bottom: -13, near: 1, far: 50 });
  matahari.shadow.normalBias = 0.04;
  matahari.shadow.radius = 3;
  adegan.add(matahari, matahari.target);
  const lantai = new Mesh(new PlaneGeometry(400, 400), new ShadowMaterial({ color: '#0F4C4A', opacity: 0.2 }));
  lantai.rotation.x = -Math.PI / 2;
  lantai.position.y = -0.6;
  lantai.receiveShadow = true;
  adegan.add(lantai);

  const bahan = (color, lain) => new MeshStandardMaterial({ color, roughness: 0.6, metalness: 0, ...lain });
  const M = {
    alas: bahan('#EFF5F3'), putih: bahan('#FFFFFF'), kabut: bahan('#D5E3DF'), muda: bahan('#8FBFB6'),
    petrol: bahan('#1B6E69'), tua: bahan('#0F4C4A'), amber: bahan('#F5AE08', { roughness: 0.45 }),
  };
  const pasang = (induk, geo, m, [x, y, z]) => {
    const o = new Mesh(geo, m);
    o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = true;
    induk.add(o);
    return o;
  };
  // Titik kotak dan tabung diukur dari dasarnya
  const kotak = (induk, m, [w, h, d], [x, y, z], r = 0.05) =>
    pasang(induk, r ? new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2)) : new BoxGeometry(w, h, d), m, [x, y + h / 2, z]);
  const tabung = (induk, m, jari, h, [x, y, z]) => pasang(induk, new CylinderGeometry(jari, jari, h, 48), m, [x, y + h / 2, z]);
  const bantu = new Object3D();
  const banyak = (induk, geo, mat, titik) => {
    const o = new InstancedMesh(geo, mat, titik.length);
    titik.forEach(([x, y, z, ry = 0], i) => {
      bantu.position.set(x, y, z); bantu.rotation.set(0, ry, 0); bantu.scale.setScalar(1); bantu.updateMatrix();
      o.setMatrixAt(i, bantu.matrix);
    });
    o.castShadow = o.receiveShadow = true;
    induk.add(o);
    return o;
  };
  const maket = (i) => {
    const g = new Group();
    g.position.x = i * JARAK_MAKET;
    kotak(g, M.alas, [19, 0.6, 14], [0, -0.6, 0], 0.28);
    adegan.add(g);
    return g;
  };

  const pabrik = buatPabrik(maket(0));
  const kantor = buatPayroll(maket(1));
  const buku = buatAccounting(maket(2));

  /* Pabrik kawasan berikat. Jalurnya berbentuk Z, sama seperti logo. */
  function buatPabrik(induk) {
    const SUDUT = [[-6.6, -4], [6, -4], [-6, 4], [6.6, 4]].map(([x, z]) => new Vector3(x, 0, z));
    const ruas = SUDUT.slice(1).map((b, i) => ({ a: SUDUT[i], b, p: b.distanceTo(SUDUT[i]) }));
    const PANJANG = ruas.reduce((n, r) => n + r.p, 0);
    const [r1, r2] = ruas.map((r) => r.p);
    const T = 0.42; // tinggi permukaan jalur
    const diJalur = (d, hasil) => {
      d = Math.min(Math.max(d, 0), PANJANG - 1e-4);
      for (const r of ruas) { if (d <= r.p) return hasil.lerpVectors(r.a, r.b, d / r.p); d -= r.p; }
      return hasil.copy(SUDUT[3]);
    };
    const rol = [];
    for (const { a, b, p } of ruas) {
      const ry = -Math.atan2(b.z - a.z, b.x - a.x);
      const g = new Group();
      g.position.copy(a).lerp(b, 0.5); g.rotation.y = ry;
      kotak(g, M.petrol, [p + 1.3, T, 1.3], [0, 0, 0], 0.08);
      induk.add(g);
      for (let s = 0.2; s < p; s += 0.42) { const t = a.clone().lerp(b, s / p); rol.push([t.x, T + 0.005, t.z, ry]); }
    }
    banyak(induk, new BoxGeometry(0.1, 0.03, 1), M.muda, rol).castShadow = false;
    for (const s of [SUDUT[1], SUDUT[2]]) { tabung(induk, M.petrol, 1.02, T + 0.02, [s.x, 0, s.z]); tabung(induk, M.muda, 0.8, T + 0.035, [s.x, 0, s.z]); }

    // Pagar: batas kawasan berikat
    const tiang = [];
    for (let x = -9; x <= 9; x += 1.5) tiang.push([x, 0.3, -6.5], [x, 0.3, 6.5]);
    for (let z = -5; z <= 5; z += 1.5) { if (Math.abs(z + 4) > 1.2) tiang.push([-9, 0.3, z]); if (Math.abs(z - 4) > 1.2) tiang.push([9, 0.3, z]); }
    banyak(induk, new BoxGeometry(0.08, 0.6, 0.08), M.muda, tiang);
    for (const z of [-6.5, 6.5]) kotak(induk, M.muda, [18, 0.05, 0.05], [0, 0.5, z], 0);
    kotak(induk, M.muda, [0.05, 0.05, 9], [-9, 0.5, 2], 0);
    kotak(induk, M.muda, [0.05, 0.05, 9], [9, 0.5, -2], 0);

    const kontainer = (x, y, z, m) => {
      kotak(induk, m, [2.6, 1.05, 1.1], [x, y, z], 0.04);
      for (let i = -1.1; i <= 1.1; i += 0.22) kotak(induk, m, [0.07, 0.85, 1.16], [x + i, y + 0.1, z], 0);
    };
    const gerbang = (x, z) => {
      for (const s of [-1, 1]) kotak(induk, M.putih, [0.28, 2.1, 0.28], [x, 0, z + s * 1.05]);
      kotak(induk, M.putih, [0.36, 0.34, 2.5], [x, 2.05, z]);
      kotak(induk, M.tua, [0.4, 0.1, 1.5], [x, 2.16, z], 0.02);
    };
    const peti = [];
    const rak = (x, z, kolom, tingkat) => {
      for (let k = 0; k <= kolom; k++) for (const s of [-0.4, 0.4]) kotak(induk, M.tua, [0.08, tingkat * 0.85 + 0.15, 0.08], [x + k * 1.2, 0, z + s], 0);
      for (let t = 0; t < tingkat; t++) {
        kotak(induk, M.petrol, [kolom * 1.2, 0.07, 0.95], [x + kolom * 0.6, 0.12 + t * 0.85, z], 0);
        for (let k = 0; k < kolom; k++) for (const s of [-0.28, 0.28]) if ((k * 5 + t * 3 + (s > 0)) % 7) peti.push([x + 0.6 + k * 1.2 + s, 0.44 + t * 0.85, z]);
      }
    };
    gerbang(-5.2, -4);
    kontainer(-7.2, 0, -1.3, M.petrol); kontainer(-7.2, 1.07, -1.3, M.muda); kontainer(-7.2, 0, 0.2, M.kabut);
    rak(-1.4, -5.75, 5, 3);
    const mesin = new Group();
    mesin.rotation.y = -Math.atan2(8, -12);
    for (const s of [-1, 1]) kotak(mesin, M.tua, [3, 1.9, 0.5], [0, 0, s * 1.05], 0.1);
    kotak(mesin, M.putih, [3.2, 0.5, 2.8], [0, 1.75, 0], 0.14);
    kotak(mesin, M.tua, [1.5, 0.12, 1.5], [0, 2.22, 0], 0.03);
    const piston = kotak(mesin, M.muda, [0.8, 0.9, 0.8], [0, 2.2, 0], 0.08);
    for (const s of [-1, 1]) kotak(mesin, M.putih, [0.3, 1.5, 0.3], [s * 1.15, 2.2, -0.75], 0.1);
    induk.add(mesin);
    rak(-0.6, 2.05, 4, 2);
    gerbang(5.2, 4);
    kontainer(7.2, 0, 1.4, M.kabut); kontainer(7.2, 1.07, 1.4, M.petrol); kontainer(7.2, 0, -0.1, M.muda); kontainer(7.2, 0, -1.6, M.petrol);
    banyak(induk, new RoundedBoxGeometry(0.46, 0.5, 0.6, 2, 0.04), M.kabut, peti);

    const lain = new InstancedMesh(new RoundedBoxGeometry(0.72, 0.6, 0.72, 2, 0.06), M.putih, Math.floor(PANJANG / 2.35) - 1);
    const pita = new InstancedMesh(new BoxGeometry(0.735, 0.615, 0.16), M.muda, lain.count);
    lain.castShadow = pita.castShadow = true;
    lain.frustumCulled = pita.frustumCulled = false;
    const utama = new Mesh(new RoundedBoxGeometry(0.98, 0.86, 0.98, 3, 0.08), M.amber);
    utama.castShadow = true;
    // Label dokumen di sisi peti amber
    const lk = Object.assign(document.createElement('canvas'), { width: 128, height: 96 });
    const c = lk.getContext('2d');
    c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, 128, 96); c.fillStyle = '#12211F';
    [6, 3, 9, 4, 6, 10, 3, 7, 4, 8].reduce((x, w) => { c.fillRect(x, 14, w, 44); return x + w + 5; }, 14);
    c.fillRect(14, 70, 70, 8);
    const tekstur = new CanvasTexture(lk);
    tekstur.colorSpace = SRGBColorSpace;
    const tempel = new Mesh(new BoxGeometry(0.5, 0.38, 0.02), bahan('#FFFFFF', { map: tekstur }));
    tempel.position.set(0, 0.02, 0.49);
    utama.add(tempel);
    induk.add(lain, pita, utama);

    const titik = new Vector3();
    return {
      utama,
      STASIUN: [1.4, 8.6, r1 + r2 / 2 + 2.6, r1 + r2 + 7.6, PANJANG - 1.4],
      gerak(t, d = (6 + t * 0.95) % PANJANG) {
        const letak = (o, jarak, tinggi, tepi) => {
          diJalur(jarak, titik);
          const s = Math.max(Math.min(jarak / tepi, (PANJANG - jarak) / tepi, 1), 0.001);
          o.position.set(titik.x, T + 0.01 + (tinggi / 2) * s, titik.z);
          o.rotation.set(0, jarak > r1 && jarak < r1 + r2 ? mesin.rotation.y : 0, 0);
          o.scale.setScalar(s);
        };
        letak(utama, d, 0.86, 0.8);
        for (let n = 0; n < lain.count; n++) {
          letak(bantu, (d + (n + 1) * (PANJANG / (lain.count + 1))) % PANJANG, 0.6, 0.4);
          bantu.updateMatrix();
          lain.setMatrixAt(n, bantu.matrix); pita.setMatrixAt(n, bantu.matrix);
        }
        lain.instanceMatrix.needsUpdate = pita.instanceMatrix.needsUpdate = true;
        piston.position.y = 2.75 + Math.sin(t * 2.4) * 0.22;
      },
    };
  }

  /* Payroll: karyawan melewati mesin absensi, kalender kerja dan slip gaji di sekitarnya */
  function buatPayroll(induk) {
    kotak(induk, M.petrol, [17.4, 0.12, 2.6], [0, 0, 1], 0.05);
    // Mesin absensi
    for (const z of [-0.75, 2.75]) kotak(induk, M.putih, [1.5, 1.5, 0.55], [-1.2, 0.1, z], 0.16);
    kotak(induk, M.tua, [0.16, 1.5, 0.16], [-1.2, 1.5, -0.75], 0.05);
    const layar = new Group();
    layar.position.set(-1.2, 3, -0.75); layar.rotation.set(-0.25, 0.35, 0);
    kotak(layar, M.tua, [1.7, 1.15, 0.16], [0, 0, 0], 0.07);
    kotak(layar, M.muda, [1.45, 0.9, 0.04], [0, 0.125, 0.08], 0.02);
    kotak(layar, M.putih, [0.9, 0.12, 0.03], [-0.15, 0.66, 0.11], 0.01);
    kotak(layar, M.putih, [0.6, 0.12, 0.03], [-0.3, 0.42, 0.11], 0.01);
    induk.add(layar);

    // Jam dinding
    const jam = new Group();
    jam.position.set(-5.9, 3.1, -4);
    pasang(jam, new CylinderGeometry(2, 2, 0.35, 64), M.putih, [0, 0, 0]).rotation.x = Math.PI / 2;
    pasang(jam, new TorusGeometry(2, 0.17, 20, 72), M.tua, [0, 0, 0.1]);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const o = kotak(jam, M.tua, [0.09, i % 3 ? 0.16 : 0.34, 0.05], [0, 0, 0], 0);
      o.position.set(Math.sin(a) * 1.55, Math.cos(a) * 1.55, 0.2); o.rotation.z = -a;
    }
    const jarum = [[1.25, 0.11, M.tua], [0.85, 0.15, M.petrol]].map(([p, l, m], i) => {
      const g = new Group();
      kotak(g, m, [l, p, 0.06], [0, -0.12, 0], 0.02); g.position.z = 0.25 + i * 0.05; jam.add(g);
      return g;
    });
    induk.add(jam);
    kotak(induk, M.tua, [0.3, 1.2, 0.3], [-5.9, 0, -4], 0.05);
    kotak(induk, M.tua, [2.2, 0.16, 1.2], [-5.9, 0, -4], 0.06);

    // Kalender kerja: akhir pekan lebih gelap, satu hari lembur berwarna amber
    kotak(induk, M.putih, [8.6, 5.6, 0.35], [3.6, 0, -4.4], 0.16);
    kotak(induk, M.tua, [8.6, 0.8, 0.42], [3.6, 5, -4.4], 0.16);
    for (let b = 0; b < 4; b++) {
      for (let h = 0; h < 7; h++) {
        kotak(induk, b === 1 && h === 3 ? M.amber : h > 4 ? M.muda : M.kabut, [0.92, 0.86, 0.12], [0.36 + h * 1.08, 3.75 - b * 1.06, -4.18], 0.06);
      }
    }
    // Slip gaji
    const slip = (x, z, ry, tebal = 0.06) => {
      const g = new Group();
      g.position.set(x, 0, z); g.rotation.y = ry;
      kotak(g, M.putih, [2, tebal, 2.6], [0, 0, 0], 0.03);
      const y = tebal;
      kotak(g, M.tua, [0.9, 0.02, 0.18], [-0.35, y, -0.95], 0);
      for (let i = 0; i < 4; i++) { kotak(g, M.muda, [0.8, 0.02, 0.09], [-0.4, y, -0.5 + i * 0.32], 0); kotak(g, M.muda, [0.42, 0.02, 0.09], [0.59, y, -0.5 + i * 0.32], 0); }
      kotak(g, M.petrol, [1.6, 0.02, 0.2], [0, y, 0.95], 0);
      induk.add(g);
    };
    slip(3, 4.7, 0.12); slip(5.6, 4.6, -0.08); slip(-4.6, 4.7, 0.06, 0.7);

    // Karyawan
    const JUMLAH = 7, RENTANG = 16.8;
    const orang = Array.from({ length: JUMLAH }, (_, i) => {
      const g = new Group();
      const m = i === 2 ? M.amber : [M.putih, M.tua, M.muda][i % 3];
      pasang(g, new CapsuleGeometry(0.42, 0.72, 8, 28), m, [0, 0.9, 0]);
      pasang(g, new SphereGeometry(0.36, 32, 24), m, [0, 2.05, 0]);
      induk.add(g);
      return g;
    });
    return {
      gerak(t) {
        orang.forEach((o, i) => {
          const x = (i * (RENTANG / JUMLAH) + 3.4 + t * 0.7) % RENTANG;
          const s = Math.max(Math.min(x / 0.6, (RENTANG - x) / 0.6, 1), 0.001);
          o.position.set(x - RENTANG / 2, 0.12 + Math.abs(Math.sin(t * 3 + i)) * 0.05, 1);
          o.scale.setScalar(s);
        });
        jarum[0].rotation.z = -t * 0.35 - 0.9;
        jarum[1].rotation.z = -t * 0.35 / 12 + 1.9;
      },
    };
  }

  /* Accounting: timbangan debit dan kredit, buku besar, dan binder arsip */
  function buatAccounting(induk) {
    tabung(induk, M.tua, 1.7, 0.3, [0, 0, -0.6]);
    tabung(induk, M.petrol, 1.2, 0.25, [0, 0.3, -0.6]);
    tabung(induk, M.tua, 0.2, 5.6, [0, 0.5, -0.6]);
    pasang(induk, new SphereGeometry(0.36, 32, 24), M.tua, [0, 6.2, -0.6]);
    const lengan = new Group();
    lengan.position.set(0, 5.7, -0.6);
    kotak(lengan, M.petrol, [8.4, 0.26, 0.26], [0, -0.13, 0], 0.1);
    induk.add(lengan);
    const piring = [-1, 1].map((s) => {
      const g = new Group();
      for (const [x, z] of [[-0.62, 0.36], [0.62, 0.36], [0, -0.72]]) {
        const o = pasang(g, new CylinderGeometry(0.025, 0.025, 2.75, 8), M.tua, [x, -1.3, z]);
        o.rotation.set(-z * 0.52, 0, x * 0.52);
      }
      tabung(g, M.putih, 1.6, 0.16, [0, -2.75, 0]);
      pasang(g, new TorusGeometry(1.6, 0.08, 14, 64), M.tua, [0, -2.6, 0]).rotation.x = Math.PI / 2;
      // Dua sisi berisi jumlah kotak yang sama: debit selalu sama dengan kredit
      kotak(g, M.amber, [0.86, 0.86, 0.86], [-0.5, -2.59, 0.3], 0.07);
      kotak(g, s < 0 ? M.petrol : M.muda, [0.86, 0.86, 0.86], [0.5, -2.59, 0.2], 0.07);
      kotak(g, s < 0 ? M.muda : M.petrol, [0.86, 0.86, 0.86], [0.05, -1.73, 0.2], 0.07);
      induk.add(g);
      return [g, s];
    });
    // Binder arsip per bulan
    [M.tua, M.petrol, M.muda, M.tua, M.kabut, M.petrol].forEach((m, i) => {
      const x = -8 + i * 0.86;
      kotak(induk, m, [0.76, 3.1, 2.3], [x, 0, -4.9], 0.08);
      kotak(induk, M.putih, [0.46, 0.95, 0.04], [x, 1.6, -3.75], 0.02);
    });
    // Saldo per bulan
    [1.1, 1.7, 1.4, 2.3, 2.9, 3.7].forEach((h, i) => kotak(induk, i === 5 ? M.tua : i % 2 ? M.muda : M.petrol, [0.72, h, 0.72], [3.7 + i * 0.95, 0, -4.9], 0.07));
    // Buku besar terbuka
    const buku = new Group();
    buku.position.set(-3.7, 0, 4.2); buku.rotation.y = 0.12;
    kotak(buku, M.tua, [5.6, 0.12, 3.7], [0, 0, 0], 0.05);
    for (const s of [-1, 1]) {
      kotak(buku, M.putih, [2.6, 0.26, 3.4], [s * 1.33, 0.12, 0], 0.06);
      for (let i = 0; i < 6; i++) { kotak(buku, M.muda, [1.1, 0.02, 0.09], [s * 1.33 - 0.45, 0.38, -1.15 + i * 0.44], 0); kotak(buku, M.muda, [0.6, 0.02, 0.09], [s * 1.33 + 0.7, 0.38, -1.15 + i * 0.44], 0); }
      kotak(buku, M.petrol, [2, 0.02, 0.14], [s * 1.33, 0.38, 1.42], 0);
    }
    induk.add(buku);
    // Tumpukan koin
    [[4, 7], [5.3, 4], [6.5, 9]].forEach(([x, n]) => { for (let i = 0; i < n; i++) tabung(induk, i % 2 ? M.kabut : M.muda, 0.5, 0.15, [x + (i % 3) * 0.02, i * 0.16, 4.2]); });
    return {
      gerak(t) {
        const a = Math.sin(t * 0.9) * 0.02;
        lengan.rotation.z = a;
        for (const [g, s] of piring) g.position.set(s * 4.05 * Math.cos(a), 5.65 + s * 4.05 * Math.sin(a), -0.6);
      },
    };
  }

  const arah = new Vector3();
  return {
    perender, adegan, kamera, pabrik,
    gerak(t, d) { pabrik.gerak(t, d); kantor.gerak(t); buku.gerak(t); },
    bidik(pusat, jauh, putar, naik) {
      arah.set(Math.sin(putar) * Math.cos(naik), Math.sin(naik), Math.cos(putar) * Math.cos(naik));
      kamera.position.copy(pusat).addScaledVector(arah, jauh);
      kamera.lookAt(pusat);
      matahari.target.position.set(pusat.x, 0, pusat.z);
      matahari.position.set(pusat.x - 9, 17, pusat.z + 9);
    },
  };
}
