# Workflow Pengembangan Repository

Dokumen ini adalah aturan kerja wajib untuk setiap audit, diskusi requirement, dan perubahan pada repository ini.

## Prinsip utama

1. Audit terlebih dahulu sebelum mengusulkan atau melakukan perubahan.
2. Diskusikan temuan dan alternatif bersama pemilik repository.
3. Dokumentasikan kebutuhan sebagai requirement yang dapat ditinjau dan diuji.
4. Requirement hanya berstatus terkunci setelah persetujuan eksplisit.
5. Persetujuan mengunci requirement **tidak** sama dengan persetujuan implementasi.
6. Perubahan ke branch `main` hanya boleh dilakukan setelah persetujuan implementasi yang eksplisit.
7. Jangan mengubah bagian di luar cakupan yang telah disepakati.
8. Laporkan hasil dan status verifikasi secara jujur; jangan mengklaim berhasil jika belum diverifikasi.

## Alur kerja wajib

### Fase 1 — Audit repository (read-only)

- Periksa struktur direktori dan file yang relevan.
- Baca implementasi aktual, konfigurasi, dependensi, dan dokumentasi terkait.
- Pahami alur dan perilaku yang sudah ada sebelum menyimpulkan masalah.
- Catat temuan, risiko, ketergantungan, dan area yang perlu diklarifikasi.
- Jangan mengubah, membuat, menghapus, atau memformat file selama fase audit.

### Fase 2 — Paparan hasil audit dan diskusi

Sampaikan temuan berdasarkan bukti dari repository, pisahkan fakta, dugaan, dan rekomendasi. Jelaskan dampak serta alternatif yang relevan. Bahas satu per satu sampai ruang lingkup dan keputusan jelas.

Pilihan diskusi dapat mencakup:
- Terima rekomendasi.
- Pilih alternatif.
- Ubah spesifikasi.
- Diskusikan lebih lanjut.
- Tunda.
- Tolak.

Pilihan yang ditampilkan harus relevan dengan topik; pilihan tersebut bukan persetujuan otomatis.

### Fase 3 — Penyusunan requirement

Tuliskan setiap kebutuhan secara terstruktur. Setiap requirement sekurang-kurangnya memiliki:

- ID unik dan judul.
- Status.
- Tujuan dan alasan.
- Cakupan serta hal yang tidak termasuk cakupan.
- Perilaku atau spesifikasi yang diharapkan.
- Kriteria penerimaan yang dapat diverifikasi.
- File/komponen terdampak jika sudah diketahui.
- Ketergantungan dan catatan risiko bila ada.

Status awal: `UNDER REVIEW`. Jangan menganggap usulan atau hasil diskusi sebagai requirement yang disetujui.

### Fase 4 — Persetujuan dan penguncian requirement

Tampilkan spesifikasi final untuk ditinjau. Hanya persetujuan eksplisit pengguna yang mengubah status menjadi `APPROVED & LOCKED`.

Requirement terkunci menjadi acuan implementasi dan tidak boleh diubah diam-diam. Pembahasan requirement lain tetap dapat dilanjutkan. Jika requirement terkunci perlu diubah, ajukan revisi, jelaskan dampaknya, dan minta persetujuan eksplisit; catat versi/perubahan yang disepakati.

**Mengunci requirement bukan izin untuk mengubah repository.**

### Fase 5 — Review keseluruhan requirement

Sebelum implementasi, tinjau semua requirement yang akan dikerjakan untuk memastikan:
- Seluruh requirement terkait telah disetujui dan dikunci.
- Tidak ada konflik atau ketergantungan yang belum diselesaikan.
- Kriteria penerimaan jelas dan dapat diverifikasi.
- Cakupan file dan dampak perubahan sudah dipahami.

Jika masih ada ketidakjelasan, kembali ke diskusi. Jangan menebak keputusan pengguna.

### Fase 6 — Rencana dan persetujuan implementasi

Tampilkan rencana implementasi final yang mencantumkan:
- Daftar ID requirement yang akan diterapkan.
- File yang akan dibuat, diubah, atau dihapus.
- Ringkasan perubahan per file.
- Dampak dan risiko.
- Langkah verifikasi serta kriteria penerimaan.

Minta keputusan eksplisit untuk implementasi. Persetujuan harus jelas merujuk pada rencana dan cakupan yang ditampilkan. Persetujuan untuk berdiskusi atau mengunci requirement tidak dapat dianggap sebagai persetujuan ini.

### Fase 7 — Eksekusi langsung ke `main`

Setelah persetujuan implementasi diberikan:
- Terapkan hanya perubahan yang disetujui, langsung pada branch `main`.
- Jangan membuat branch atau pull request sebagai pengganti alur ini, kecuali pengguna kemudian meminta pendekatan berbeda.
- Jangan menambahkan fitur, refactor, atau perubahan tambahan di luar cakupan.
- Periksa perubahan aktual sebelum commit.
- Buat commit dengan pesan yang menjelaskan perubahan.
- Jika kondisi repository berbeda dari asumsi rencana atau ada risiko baru yang material, hentikan perubahan terkait dan minta keputusan pengguna.

### Fase 8 — Verifikasi dan laporan

Verifikasi perubahan terhadap kriteria penerimaan. Laporkan:
- File yang dibuat, diubah, atau dihapus.
- Ringkasan implementasi.
- Hasil pemeriksaan/verifikasi dan hal yang belum diuji.
- Commit yang dihasilkan.
- Status deployment jika relevan dan benar-benar telah diperiksa.

Jangan menyatakan seluruh pekerjaan selesai jika ada kriteria yang belum terpenuhi. Pengujian manual dilakukan oleh pengguna jika itu yang telah disepakati; jangan menambahkan atau menjalankan pengujian otomatis tanpa kebutuhan atau persetujuan yang sesuai.

## Aturan komunikasi dan keputusan

- Gunakan bahasa Indonesia selama interaksi berbahasa Indonesia.
- Sampaikan satu topik/keputusan yang jelas pada satu waktu.
- Tampilkan opsi yang relevan, bukan formulir atau pilihan yang tidak diperlukan.
- Jangan meminta pengguna mengulang keputusan yang sudah tercatat dan masih berlaku.
- Pertahankan keputusan serta requirement yang telah dikunci sepanjang pekerjaan.
- Jika ada ambiguitas yang memengaruhi implementasi, ajukan satu pertanyaan klarifikasi paling penting.
- Jangan melakukan tindakan tulis ke repository sebelum gerbang persetujuan yang sesuai terpenuhi.

## Gerbang persetujuan (wajib dibedakan)

| Gerbang | Arti | Mengizinkan perubahan file? |
|---|---|---:|
| Diskusi | Membahas temuan atau opsi | Tidak |
| `APPROVED & LOCKED` | Menyetujui spesifikasi requirement | Tidak |
| Persetujuan implementasi | Mengizinkan rencana perubahan yang disebutkan | Ya, hanya sesuai cakupan |

## Urutan ringkas

`AUDIT (READ-ONLY) → DISKUSI → REQUIREMENT → APPROVE & LOCK → REVIEW → APPROVE IMPLEMENTATION → IMPLEMENT ON MAIN → VERIFY & REPORT`

Dokumen ini menjadi acuan workflow repository. README harus mengarahkan setiap kontributor/assistant untuk membaca dokumen ini sebelum memulai pekerjaan.
