// PP 35 Tahun 2021 pasal 31 dan 32: jam pertama 1,5 kali, jam berikutnya 2 kali, upah sejam 1/173 upah sebulan.
export function lembur(upahSebulan, jam) {
  const sejam = upahSebulan / 173;
  const rincian = Array.from({ length: jam }, (_, i) => ({ jam: i + 1, kali: i ? 2 : 1.5, nilai: Math.round(sejam * (i ? 2 : 1.5)) }));
  return { sejam: Math.round(sejam), rincian, total: rincian.reduce((n, r) => n + r.nilai, 0) };
}

export function jurnal(jenis, nilai, pakaiPpn) {
  const ppn = pakaiPpn ? Math.round(nilai * 0.11) : 0;
  const baris = jenis === 'beli'
    ? [['Persediaan barang', nilai, 0], ['PPN masukan', ppn, 0], ['Utang usaha', 0, nilai + ppn]]
    : [['Piutang usaha', nilai + ppn, 0], ['Penjualan', 0, nilai], ['PPN keluaran', 0, ppn]];
  return baris.filter(([, debit, kredit]) => debit || kredit);
}

export const INGGRIS = {
  'Persediaan barang': 'Goods inventory', 'PPN masukan': 'Input VAT', 'Utang usaha': 'Accounts payable',
  'Piutang usaha': 'Accounts receivable', 'Penjualan': 'Sales', 'PPN keluaran': 'Output VAT',
};
