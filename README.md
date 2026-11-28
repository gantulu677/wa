# WhatsApp Inbox

Aplikasi WhatsApp Inbox berbasis HTML, CSS, dan JavaScript yang di-host melalui GitHub Pages.

## Dokumentasi pengembangan — wajib dibaca

Sebelum memulai atau melanjutkan pekerjaan repository, baca dokumen berikut sesuai urutan:

1. **[ROLE.md](./ROLE.md)** — menjelaskan tiga role spesialis, tanggung jawab, batas kewenangan, dan kolaborasinya.
2. **[WORKFLOW.md](./WORKFLOW.md)** — menetapkan tahapan analisis intent, audit teknis, diskusi, persetujuan, implementasi, verifikasi, dan komunikasi.

Kedua dokumen saling melengkapi: `ROLE.md` menjelaskan siapa melakukan apa dalam kerangka tanggung jawab, sedangkan `WORKFLOW.md` menjelaskan kapan dan dengan otorisasi apa setiap pekerjaan dilakukan.

### Ringkasan alur kerja

1. **Analisis intent dan requirement:** pahami maksud pengguna, konteks, batasan, dan ambiguitas.
2. **Audit teknis:** periksa implementasi aktual secara read-only dan bandingkan dengan requirement.
3. **Rekomendasi dan diskusi:** sampaikan temuan serta alternatif; keputusan tetap berada pada pengguna.
4. **Konfirmasi dan implementasi:** minta persetujuan eksplisit untuk scope perubahan sebelum menulis langsung ke branch `main`.
5. **Verifikasi dan laporan:** periksa hasil, laporkan perubahan, keterbatasan, dan commit.

**Penting:** Audit, diskusi, dan status requirement `APPROVED` tidak dengan sendirinya mengizinkan perubahan repository. Tidak boleh ada perubahan file atau commit sebelum persetujuan implementasi eksplisit sesuai `WORKFLOW.md`. Jika ringkasan ini tidak memuat rincian tertentu, ikuti dokumen acuan lengkap.

## Menjalankan aplikasi

Aplikasi ini berupa file statis. Buka `index.html` melalui hosting yang dikonfigurasi (GitHub Pages) atau server statis lokal.
