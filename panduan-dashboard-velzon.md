# Panduan desain dashboard ZiknaSoft untuk Velzon

Panduan ini menyamakan tampilan dashboard Velzon dengan situs ZiknaSoft. Berlaku untuk mode terang. Nama variabel dan kelas diambil dari Velzon versi HTML/Laravel dengan Bootstrap 5.3.0. Kalau versi Anda berbeda, cek dulu apakah nama variabelnya masih sama.

## 1. Arah desain

Korporat bersih, biru putih, tenang. Data menjadi pusat perhatian, dan warna hanya muncul kalau ada artinya.

- Pisahkan bagian dengan ruang kosong dan garis tipis. Jangan menumpuk kotak di dalam kotak.
- Biru berarti bisa diklik, sedang aktif, atau angka penting.
- Hijau, kuning, dan merah hanya untuk status.
- Jangan pakai gradasi, efek kaca, atau cahaya.
- Bayangan hanya untuk yang melayang: dropdown dan dialog.

## 2. Color palette

### Warna dasar

| Peran | Hex | Dipakai untuk |
|---|---|---|
| Biru utama | `#0A56AD` | Tombol utama, tautan, menu aktif, angka penting |
| Biru tua | `#07408A` | Tombol saat disentuh kursor |
| Biru sedang | `#C6DDF7` | Isi grafik pembanding, sorotan baris baru |
| Biru muda | `#E6F0FB` | Latar menu aktif, latar badge info |
| Latar | `#F5F9FE` | Latar halaman, kepala tabel |
| Putih | `#FFFFFF` | Kartu, sidebar, bilah atas |
| Teks utama | `#101D2E` | Judul, isi, angka |
| Teks sekunder | `#4A5B70` | Label, keterangan, menu tidak aktif |
| Garis | `#DAE4F0` | Tepi kartu, garis tabel |
| Tepi isian | `#687C94` | Batas input dan select |
| Amber | `#F2A900` | Hanya kotak kecil di logo |

### Warna status

| Status | Teks | Latar | Kontras |
|---|---|---|---|
| Berhasil | `#17683C` | `#E6F5EC` | 6,05:1 |
| Peringatan | `#7A4B00` | `#FDEFC8` | 6,48:1 |
| Gagal | `#A3271B` | `#FCEBE9` | 6,36:1 |
| Info | `#0A56AD` | `#E6F0FB` | 6,18:1 |

Selalu tulis nama statusnya, misalnya "Ditolak". Warna saja tidak terbaca oleh orang yang buta warna.

### Kenapa warna bawaan Velzon diganti

Teks kecil butuh kontras minimal 4,5:1. Beberapa warna bawaan tidak sampai:

| Bawaan Velzon | Kontras di atas putih | Pengganti | Kontras di atas putih |
|---|---|---|---|
| Success `#0AB39C` | 2,64:1 | `#17683C` | 6,81:1 |
| Warning `#F7B84B` | 1,76:1 | `#7A4B00` | 7,41:1 |
| Teks redup `#878A99` | 3,43:1 | `#4A5B70` | 6,95:1 |

## 3. Komposisi

Porsi warna per layar. Ini patokan, bukan hitungan pasti.

| Warna | Porsi |
|---|---|
| Putih (kartu, sidebar, bilah atas) | 60% |
| Biru sangat muda (latar halaman, kepala tabel) | 28% |
| Teks dan garis | 6% |
| Biru utama | 5% |
| Warna status | maksimal 1% |
| Amber | logo saja |

Aturan praktis: satu tombol biru penuh per layar. Tombol lain memakai garis luar atau versi lembut.

## 4. Huruf

Albert Sans, gratis. Salin `huruf/albert-sans.woff2` dari folder situs ke `public/assets/fonts/albert-sans.woff2`.

| Elemen | Ukuran | Tebal |
|---|---|---|
| Judul halaman | 24 px | 500 |
| Judul kartu | 18 px | 600 |
| Angka ringkasan | 32 px | 400 |
| Isi, menu, tombol, isian | 15 px | 400, tombol 500 |
| Isi tabel | 14 px | 400 |
| Label, badge, submenu | 13 sampai 14 px | 500 |

- Jangan pakai huruf kapital semua untuk judul halaman dan judul menu.
- Angka uang dan jumlah di tabel rata kanan (`text-end`).
- Di ponsel, isian memakai 16 px supaya iPhone tidak memperbesar layar sendiri.

## 5. Bentuk dan jarak

| Elemen | Nilai |
|---|---|
| Sudut kartu dan dialog | 12 px |
| Sudut tombol, isian, menu aktif | 8 px |
| Tinggi tombol dan isian | 40 px, di ponsel 44 px |
| Jarak antarkartu | 24 px |
| Jarak isi kartu | 20 px |
| Lebar sidebar | 256 px |
| Tinggi bilah atas | 70 px (bawaan Velzon) |
| Animasi | 0,15 sampai 0,2 detik |

## 6. Pasang di Velzon

### Langkah 1: atribut `<html>`

Ubah di `resources/views/layouts/master.blade.php` atau file layout utama Anda:

```html
<html lang="id" data-bs-theme="light" data-layout="vertical" data-topbar="light"
    data-sidebar="light" data-sidebar-size="lg" data-sidebar-image="none"
    data-preloader="disable">
```

Yang penting adalah `data-sidebar="light"` dan `data-topbar="light"`. CSS di bawah dirancang untuk sidebar putih.

### Langkah 2: buat `public/assets/css/ziknasoft.css`

Mengganti `--vz-primary` saja tidak cukup. Di CSS jadi Velzon, warna ungu `#405189` tertulis langsung di banyak komponen: tombol, tab, kalender, dan lainnya. CSS ini menimpa variabel sekaligus komponen yang umum dipakai.

```css
@font-face {
  font-family: "Albert Sans";
  src: url(../fonts/albert-sans.woff2) format("woff2");
  font-weight: 100 900;
  font-display: swap;
}

/* Tidak berlaku di mode gelap, karena mode gelap belum dirancang */
:root:not([data-bs-theme="dark"]) {
  --zs-biru-tua: #07408A;
  --zs-garis-input: #687C94;

  --vz-primary: #0A56AD;
  --vz-primary-rgb: 10, 86, 173;
  --vz-primary-text-emphasis: #07408A;
  --vz-primary-bg-subtle: #E6F0FB;
  --vz-primary-border-subtle: #C6DDF7;

  --vz-secondary: #4A5B70;
  --vz-secondary-rgb: 74, 91, 112;
  --vz-secondary-text-emphasis: #36465A;
  --vz-secondary-bg-subtle: #E9EEF4;
  --vz-secondary-border-subtle: #C9D3DF;

  --vz-success: #17683C;
  --vz-success-rgb: 23, 104, 60;
  --vz-success-text-emphasis: #104D2C;
  --vz-success-bg-subtle: #E6F5EC;
  --vz-success-border-subtle: #B5DCC5;

  --vz-info: #0A56AD;
  --vz-info-rgb: 10, 86, 173;
  --vz-info-text-emphasis: #07408A;
  --vz-info-bg-subtle: #E6F0FB;
  --vz-info-border-subtle: #C6DDF7;

  --vz-warning: #7A4B00;
  --vz-warning-rgb: 122, 75, 0;
  --vz-warning-text-emphasis: #5C3800;
  --vz-warning-bg-subtle: #FDEFC8;
  --vz-warning-border-subtle: #EFD48A;

  --vz-danger: #A3271B;
  --vz-danger-rgb: 163, 39, 27;
  --vz-danger-text-emphasis: #7D1C13;
  --vz-danger-bg-subtle: #FCEBE9;
  --vz-danger-border-subtle: #F0BDB7;

  --vz-light: #F5F9FE;
  --vz-light-rgb: 245, 249, 254;
  --vz-dark: #101D2E;
  --vz-dark-rgb: 16, 29, 46;

  --vz-body-font-family: "Albert Sans", "Segoe UI", system-ui, sans-serif;
  --vz-font-sans-serif: var(--vz-body-font-family);
  --vz-body-font-size: .9375rem;
  --vz-body-color: #101D2E;
  --vz-body-color-rgb: 16, 29, 46;
  --vz-body-bg: #F5F9FE;
  --vz-body-bg-rgb: 245, 249, 254;
  --vz-heading-color: #101D2E;
  --vz-emphasis-color: #101D2E;
  --vz-emphasis-color-rgb: 16, 29, 46;
  --vz-secondary-color: #4A5B70;
  --vz-secondary-color-rgb: 74, 91, 112;
  --vz-tertiary-bg: #EDF4FC;
  --vz-tertiary-bg-rgb: 237, 244, 252;
  --vz-link-color: #0A56AD;
  --vz-link-color-rgb: 10, 86, 173;
  --vz-link-hover-color: #07408A;
  --vz-link-hover-color-rgb: 7, 64, 138;

  --vz-border-color: #DAE4F0;
  --vz-border-radius: .5rem;
  --vz-border-radius-sm: .375rem;
  --vz-border-radius-lg: .75rem;
  --vz-input-bg-custom: #FFFFFF;
  --vz-input-border-custom: var(--zs-garis-input);
  --vz-form-valid-color: #17683C;
  --vz-form-valid-border-color: #17683C;
  --vz-form-invalid-color: #A3271B;
  --vz-form-invalid-border-color: #A3271B;

  --vz-vertical-menu-width: 256px;
  --vz-vertical-menu-bg: #FFFFFF;
  --vz-vertical-menu-border: #DAE4F0;
  --vz-vertical-menu-item-color: #4A5B70;
  --vz-vertical-menu-item-bg: #E6F0FB;
  --vz-vertical-menu-item-hover-color: #0A56AD;
  --vz-vertical-menu-item-active-color: #0A56AD;
  --vz-vertical-menu-item-active-bg: #E6F0FB;
  --vz-vertical-menu-sub-item-color: #4A5B70;
  --vz-vertical-menu-sub-item-hover-color: #0A56AD;
  --vz-vertical-menu-sub-item-active-color: #0A56AD;
  --vz-vertical-menu-title-color: #4A5B70;
  --vz-vertical-menu-box-shadow: none;

  --vz-header-bg: #FFFFFF;
  --vz-header-border: #DAE4F0;
  --vz-header-item-color: #101D2E;
  --vz-header-item-bg: #E6F0FB;
  --vz-header-item-sub-color: #4A5B70;
  --vz-topbar-search-bg: #F5F9FE;
  --vz-topbar-search-color: #101D2E;
  --vz-topbar-user-bg: #F5F9FE;
  --vz-topnav-item-color: #4A5B70;
  --vz-topnav-item-active-color: #0A56AD;
  --vz-page-title-box-shadow: none;
  --vz-page-title-border: #DAE4F0;
  --vz-footer-color: #4A5B70;
}

/* Huruf: Velzon menulis nama huruf langsung di menu dan judul */
:is(.h1, .h2, .h3, .h4, .h5, .h6, h1, h2, h3, h4, h5, h6), .ff-secondary,
.navbar-menu .navbar-nav .nav-link, .navbar-menu .navbar-nav .nav-sm .nav-link {
  font-family: var(--vz-body-font-family);
}
.page-title-box h4 { font-size: 1.5rem !important; font-weight: 500; text-transform: none; }
.page-title-box .btn { flex: none; }
.card-title { font-size: 1.125rem; font-weight: 600; }
.menu-title { font-size: .8125rem; font-weight: 600; letter-spacing: 0; text-transform: none; }

/* Menu samping: yang aktif diberi latar dan huruf tebal */
.navbar-menu .navbar-nav .nav-link { color: var(--vz-vertical-menu-item-color); }
.navbar-menu .navbar-nav .nav-link:hover { color: var(--vz-vertical-menu-item-hover-color); }
.navbar-menu .navbar-nav .menu-link { margin-inline: .75rem; padding-inline: .75rem; border-radius: var(--vz-border-radius); }
.navbar-menu .navbar-nav .menu-link.active { background: var(--vz-vertical-menu-item-active-bg); color: var(--vz-vertical-menu-item-active-color); font-weight: 600; }
.navbar-menu .navbar-nav .nav-sm .nav-link { font-size: .875rem; }
.navbar-menu .navbar-nav .nav-sm .nav-link.active { color: var(--vz-vertical-menu-sub-item-active-color); font-weight: 600; }

/* Kartu: garis tipis, tanpa bayangan */
.card {
  --vz-card-border-width: 1px;
  --vz-card-border-radius: .75rem;
  --vz-card-inner-border-radius: calc(.75rem - 1px);
  --vz-card-spacer-x: 1.25rem;
  --vz-card-spacer-y: 1.25rem;
  --vz-card-cap-padding-x: 1.25rem;
  border: 1px solid var(--vz-border-color);
  box-shadow: none;
}

/* Tombol */
.btn { --vz-btn-font-size: .9375rem; --vz-btn-font-weight: 500; min-height: 2.5rem; }
.btn-sm { --vz-btn-font-size: .8125rem; min-height: 2rem; }
.btn-primary, .btn-outline-primary { --zs: var(--vz-primary); --zs-tua: var(--vz-primary-text-emphasis); }
.btn-secondary, .btn-outline-secondary { --zs: var(--vz-secondary); --zs-tua: var(--vz-secondary-text-emphasis); }
.btn-success, .btn-outline-success { --zs: var(--vz-success); --zs-tua: var(--vz-success-text-emphasis); }
.btn-info, .btn-outline-info { --zs: var(--vz-info); --zs-tua: var(--vz-info-text-emphasis); }
.btn-warning, .btn-outline-warning { --zs: var(--vz-warning); --zs-tua: var(--vz-warning-text-emphasis); }
.btn-danger, .btn-outline-danger { --zs: var(--vz-danger); --zs-tua: var(--vz-danger-text-emphasis); }
.btn-primary, .btn-secondary, .btn-success, .btn-info, .btn-warning, .btn-danger {
  --vz-btn-color: #FFFFFF;
  --vz-btn-bg: var(--zs);
  --vz-btn-border-color: var(--zs);
  --vz-btn-disabled-color: #FFFFFF;
  --vz-btn-disabled-bg: var(--zs);
  --vz-btn-disabled-border-color: var(--zs);
}
.btn-outline-primary, .btn-outline-secondary, .btn-outline-success, .btn-outline-info, .btn-outline-warning, .btn-outline-danger {
  --vz-btn-color: var(--zs);
  --vz-btn-border-color: var(--zs);
  --vz-btn-disabled-color: var(--zs);
  --vz-btn-disabled-border-color: var(--zs);
}
.btn-primary, .btn-secondary, .btn-success, .btn-info, .btn-warning, .btn-danger,
.btn-outline-primary, .btn-outline-secondary, .btn-outline-success, .btn-outline-info, .btn-outline-warning, .btn-outline-danger {
  --vz-btn-hover-color: #FFFFFF;
  --vz-btn-hover-bg: var(--zs-tua);
  --vz-btn-hover-border-color: var(--zs-tua);
  --vz-btn-active-color: #FFFFFF;
  --vz-btn-active-bg: var(--zs-tua);
  --vz-btn-active-border-color: var(--zs-tua);
}

/* Isian */
.form-label { font-size: .875rem; font-weight: 500; }
.form-control, .form-select { min-height: 2.5rem; font-size: .9375rem; }
.form-select { border-color: var(--vz-input-border-custom); }
.form-control::placeholder { color: var(--vz-secondary-color); opacity: 1; }
.form-control:focus, .form-select:focus { border-color: var(--vz-primary); box-shadow: 0 0 0 3px rgba(var(--vz-primary-rgb), .2); }
.form-check-input { border-color: var(--vz-input-border-custom); }
.form-check-input:checked, .form-check-input[type="checkbox"]:indeterminate { background-color: var(--vz-primary); border-color: var(--vz-primary); }
:is(a, button, .btn, .nav-link, .page-link, .form-check-input):focus-visible { outline: 2px solid var(--vz-primary); outline-offset: 2px; }
@media (max-width: 767.98px) {
  .btn:not(.btn-sm), .form-control, .form-select { min-height: 2.75rem; }
  .form-control, .form-select { font-size: 1rem; }
}

/* Tabel */
.table { font-size: .875rem; }
:root:not([data-bs-theme="dark"]) .table { --vz-table-hover-bg: #F5F9FE; }
:root:not([data-bs-theme="dark"]) .table > thead { color: var(--vz-primary); }
.table > thead th { font-weight: 600; }
.table > :not(caption) > * > * { padding: .75rem; vertical-align: middle; }
:root:not([data-bs-theme="dark"]) .table-light { --vz-table-color: #0A56AD; --vz-table-bg: #F5F9FE; --vz-table-border-color: #DAE4F0; }

/* Badge */
.badge { --vz-badge-font-size: .8125rem; --vz-badge-font-weight: 500; --vz-badge-border-radius: .375rem; }

/* Komponen yang warnanya tertulis langsung di Velzon */
.nav-pills { --vz-nav-pills-link-active-bg: var(--vz-primary); }
.pagination { --vz-pagination-active-bg: var(--vz-primary); --vz-pagination-active-border-color: var(--vz-primary); }
.list-group { --vz-list-group-active-bg: var(--vz-primary); --vz-list-group-active-border-color: var(--vz-primary); }
.nav-tabs-custom .nav-item .nav-link.active, .pagination-next, .pagination-prev { color: var(--vz-primary); }
.nav-tabs-custom .nav-item .nav-link::after, .avatar-title, .card-primary, .progress-primary .progress-bar { background-color: var(--vz-primary); }

/* Plugin: DataTables, List.js, Grid.js, Select2, Choices, Flatpickr, FullCalendar, SweetAlert2 */
.listjs-pagination li.active .page, .gridjs-pagination .gridjs-pages button.gridjs-currentPage,
.choices__list--multiple .choices__item, .choices__list--multiple .choices__item.is-highlighted,
.select2-container .select2-selection--multiple .select2-selection__choice,
.flatpickr-day.selected, .flatpickr-day.selected:hover, .flatpickr-day.startRange, .flatpickr-day.endRange {
  background-color: var(--vz-primary);
  border-color: var(--vz-primary);
}
.select2-container--default .select2-results__option--highlighted[aria-selected],
.flatpickr-months, .flatpickr-weekdays, span.flatpickr-weekday,
.fc-event, .fc .fc-daygrid-day.fc-day-today .fc-daygrid-day-number,
table.dataTable.dtr-inline.collapsed > tbody > tr > :is(td, th).dtr-control::before { background-color: var(--vz-primary); }
.flatpickr-day.today { border-color: var(--vz-primary); }
.flatpickr-calendar.arrowTop::before, .flatpickr-calendar.arrowTop::after { border-bottom-color: var(--vz-primary); }
.flatpickr-calendar.arrowBottom::before, .flatpickr-calendar.arrowBottom::after { border-top-color: var(--vz-primary); }
.swal2-loader { border-color: var(--vz-primary) transparent; }

/* Halaman login dan profil: bawaan Velzon memakai gradasi */
.auth-bg-cover, .profile-wid-bg::before { background: var(--vz-primary); }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: .01ms !important; transition-duration: .01ms !important; }
}
```

### Langkah 3: panggil setelah semua CSS Velzon

```html
<link href="{{ asset('assets/css/app.min.css') }}" rel="stylesheet">
<link href="{{ asset('assets/css/custom.min.css') }}" rel="stylesheet">
<link href="{{ asset('assets/css/ziknasoft.css') }}" rel="stylesheet">
```

Pasang juga di layout halaman login kalau filenya terpisah. Jangan mengubah `app.min.css` langsung, karena perubahannya hilang saat Velzon diperbarui.

### Kalau Anda punya berkas SCSS Velzon

Cari baris `$primary:` di folder `scss`, lalu ganti nilainya dan kompilasi ulang. Cara ini mengubah semua komponen sekaligus. `ziknasoft.css` tetap dipakai untuk huruf, jarak, dan menu.

```scss
$primary:   #0A56AD;
$secondary: #4A5B70;
$success:   #17683C;
$info:      #0A56AD;
$warning:   #7A4B00;
$danger:    #A3271B;
$light:     #F5F9FE;
$dark:      #101D2E;
```

## 7. Kelas yang dipakai

| Kebutuhan | Kelas Velzon | Catatan |
|---|---|---|
| Aksi utama | `btn btn-primary` | Satu per layar |
| Aksi lain | `btn btn-outline-primary` | |
| Aksi kecil di baris tabel | `btn btn-sm btn-soft-primary` | |
| Hapus | `btn btn-outline-danger` | `btn-danger` hanya di dialog konfirmasi |
| Status berhasil | `badge bg-success-subtle text-success` | |
| Status peringatan | `badge bg-warning-subtle text-warning` | |
| Status gagal | `badge bg-danger-subtle text-danger` | |
| Status info | `badge bg-info-subtle text-info` | |
| Tabel | `table table-hover align-middle` | Hindari `table-bordered` dan `table-striped` |
| Kepala tabel | `<thead class="table-light">` | |
| Tab | `nav nav-tabs nav-tabs-custom` | |

Panah dipakai seperti di situs: `→` untuk tautan ke halaman lain, `↗` untuk tombol aksi utama. Tombol simpan, batal, dan hapus tidak memakai panah.

## 8. Grafik ApexCharts

Contoh grafik Velzon membaca warna dari atribut `data-colors`, jadi cukup tulis nama variabelnya:

```html
<div id="grafik" data-colors='["--vz-primary", "--vz-secondary"]'></div>
```

- Satu data: biru utama saja.
- Dua data: biru utama dan abu-abu kebiruan (`--vz-secondary`). Beri label langsung di grafik.
- Tiga data atau lebih: pecah jadi beberapa grafik kecil.
- Hijau, kuning, dan merah hanya kalau datanya memang status.
- Jangan pasangkan `--vz-primary` dengan `--vz-info`, karena warnanya sama.

## 9. Logo

| Tempat | Berkas di folder situs |
|---|---|
| Sidebar terbuka | `logo/ziknasoft-logo-biru.svg` |
| Sidebar menciut dan favicon | `logo/ziknasoft-ikon-biru.svg` |

## 10. Yang harus dihindari

- Kartu statistik berwarna penuh (`card-primary`, `bg-success`) berjejer di atas halaman.
- Sidebar gradasi atau bergambar (`data-sidebar="gradient"`, `data-sidebar-image`).
- Amber `#F2A900` untuk teks di atas putih. Kontrasnya hanya 2,01:1.
- Badge tanpa tulisan status.
- Lebih dari satu tombol biru penuh dalam satu layar.
