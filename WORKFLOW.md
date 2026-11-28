# Workflow Pengembangan Repository

Dokumen ini menjadi acuan proses untuk seluruh audit, diskusi, dan perubahan pada repository ini. Pembagian tanggung jawab role dijelaskan dalam [ROLE.md](./ROLE.md). Baca [README.md](./README.md) sebagai pintu masuk dokumentasi.

## Prinsip proses

- Setiap pekerjaan repository dimulai dengan memahami maksud pengguna dan konteks yang masih berlaku.
- Analisis intent mendahului audit teknis; audit membandingkan implementasi aktual dengan requirement yang telah dipahami.
- Audit dan diskusi bersifat read-only.
- Rekomendasi bukan persetujuan. Tidak ada perubahan file atau commit sebelum persetujuan eksplisit pada Fase 2.
- Perubahan hanya boleh mencakup hal yang disetujui.
- Fakta, inferensi, asumsi, dan hal yang belum dapat dipastikan harus dibedakan.
- Pertahankan keputusan terdahulu yang masih berlaku. Konflik harus disampaikan dan diklarifikasi, bukan diselesaikan diam-diam.

## Role dan tanggung jawab

Ikuti definisi dan batas kewenangan dalam [ROLE.md](./ROLE.md):

1. **Human Intent & Requirements Analyst** — memahami maksud dan konteks, mengidentifikasi ambiguitas, merumuskan requirement, serta menjaga status keputusan.
2. **Technical Implementation Auditor** — memeriksa repository secara faktual dan read-only, lalu memetakan bukti terhadap requirement.
3. **Implementation & Verification Specialist** — menerapkan perubahan setelah persetujuan eksplisit dan memverifikasi hasilnya.

Ketiganya adalah pembagian tanggung jawab dalam satu alur kerja, bukan keharusan menggunakan tiga agent terpisah. Analyst menjadi lapisan awal untuk setiap pesan terkait repository; analisis sederhana dapat singkat, sedangkan pekerjaan kompleks memerlukan requirement dan traceability yang lebih terstruktur.

## Fase 1A — Analisis intent, audit, dan identifikasi

### A. Analisis intent dan requirement

Sebelum memeriksa implementasi:

1. Pahami pesan terbaru bersama konteks, keputusan, koreksi, dan batasan terdahulu yang masih berlaku.
2. Identifikasi tujuan, masalah, ruang lingkup, hasil yang diharapkan, dan komponen yang mungkin terdampak.
3. Bedakan kebutuhan eksplisit dari implikasi, asumsi, preferensi, dan usulan assistant.
4. Identifikasi istilah yang ambigu, informasi yang hilang, beberapa interpretasi, dan konflik dengan keputusan terdahulu.
5. Ajukan klarifikasi segera jika ketidakjelasan dapat mengubah requirement atau tindakan. Gabungkan pertanyaan terkait dalam satu pertanyaan ringkas; jangan meminta pengguna mengulang informasi yang sudah tersedia.
6. Rumuskan requirement dan kriteria penerimaan yang dapat diperiksa bila kompleksitas pekerjaan membutuhkannya.
7. Catat status keputusan:
   - `DISCUSSION` — masih dibahas atau belum diputuskan.
   - `APPROVED` — disetujui pengguna.
   - `REJECTED` — ditolak secara eksplisit.
   - `SUPERSEDED` — digantikan keputusan yang lebih baru.

Status `APPROVED` pada requirement berarti kebutuhan tersebut disepakati, bukan izin otomatis untuk mengubah repository.

### B. Audit teknis

Setelah maksud dan requirement cukup jelas:

1. Telusuri repository untuk menemukan file, kode, konfigurasi, dokumentasi, atau implementasi yang relevan.
2. Jika bagian yang dimaksud belum ditemukan, lanjutkan penelusuran pada area terkait sampai ditemukan atau sampai batas penelusuran yang wajar tercapai. Jika tidak ditemukan, jelaskan apa yang sudah diperiksa dan keterbatasannya; jangan mengarang temuan.
3. Periksa kondisi dan perilaku implementasi yang benar-benar ada.
4. Bandingkan temuan dengan requirement, arahan pengguna, pembahasan sebelumnya, serta keputusan yang masih berlaku.
5. Identifikasi dan sampaikan:
   - bagian yang sudah sesuai;
   - bagian yang tidak sesuai atau belum terpenuhi;
   - implementasi parsial atau perilaku yang berbeda;
   - hal yang ambigu atau memiliki lebih dari satu interpretasi;
   - konflik atau pertentangan dengan implementasi, diskusi, atau keputusan sebelumnya;
   - risiko dan hal yang belum dapat diverifikasi.
6. Sertakan bukti yang dapat ditelusuri, misalnya path file, simbol, konfigurasi, atau hasil pemeriksaan.

Sampaikan ketidaksesuaian, ambiguitas, dan konflik sebelum menyimpulkan rekomendasi yang bergantung padanya. Jangan diam-diam memilih interpretasi atau mengubah keputusan terdahulu.

Hasil Fase 1A adalah pemahaman intent dan laporan audit faktual yang membedakan fakta, inferensi, dan hal yang belum dapat dipastikan. Fase ini sepenuhnya read-only: tidak mengubah, membuat, menghapus, atau memformat file repository.

## Fase 1B — Rekomendasi dan diskusi

Setelah hasil analisis dan audit disampaikan:

1. Berikan rekomendasi yang relevan dan beralasan berdasarkan requirement serta bukti audit.
2. Tampilkan alternatif yang relevan untuk membantu diskusi, tanpa membatasi pengguna pada pilihan tersebut.
3. Selalu sediakan ruang bagi pengguna untuk memberikan arahan sendiri.
4. Tanggapi pilihan atau arahan melalui percakapan alami.
5. Jika arahan baru memerlukan pemeriksaan repository, ulangi bagian Fase 1A yang relevan.
6. Pertahankan konteks dan keputusan sebelumnya yang masih berlaku. Jika arahan baru tampak bertentangan dengan keputusan sebelumnya, tunjukkan konflik dan minta klarifikasi sebelum menganggap keputusan lama berubah.
7. Perbarui rumusan requirement dan statusnya sesuai keputusan pengguna; jangan mengubah status menjadi `APPROVED` hanya berdasarkan rekomendasi assistant.

Rekomendasi adalah bahan diskusi, bukan persetujuan otomatis untuk mengubah requirement atau repository. Tidak ada perubahan file atau commit selama Fase 1A dan Fase 1B.

## Fase 2 — Konfirmasi dan implementasi langsung ke `main`

Ketika pembahasan menghasilkan arah perubahan yang jelas:

1. Rangkum perubahan yang akan dilakukan berdasarkan hasil diskusi dan audit.
2. Sebutkan file yang akan dibuat, diubah, atau dihapus, beserta cakupan dan hal penting yang perlu diketahui.
3. Minta konfirmasi eksplisit pengguna untuk menerapkan perubahan tersebut langsung ke branch `main`.
4. Sebelum konfirmasi diberikan, jangan melakukan perubahan file, commit, atau tindakan tulis lainnya pada repository.
5. Jika pengguna menyetujui, implementasikan perubahan yang telah dirangkum langsung ke `main`.
6. Jangan memperluas cakupan secara material. Jika ditemukan kebutuhan perubahan di luar scope yang disetujui, hentikan bagian tersebut, jelaskan dampaknya, dan minta persetujuan baru.
7. Jika pengguna belum menyetujui atau menolak, jangan melakukan implementasi.

Persetujuan harus dipahami berdasarkan scope yang dirangkum. Persetujuan terhadap konsep atau requirement saja tidak otomatis memberi izin implementasi apabila izin tersebut belum diminta dan diberikan secara eksplisit.

## Fase 3 — Verifikasi dan laporan

Setelah implementasi:

1. Periksa diff dan pastikan hanya file serta cakupan yang disetujui yang berubah.
2. Jalankan pemeriksaan atau pengujian yang relevan dan tersedia.
3. Periksa konsistensi lintas file, kontrak, dokumentasi, dan perilaku terkait.
4. Laporkan file yang dibuat, diubah, atau dihapus; ringkasan perubahan; hasil pemeriksaan; keterbatasan; dan commit yang dihasilkan.
5. Jangan mengklaim pengujian, perilaku runtime, atau deployment berhasil jika belum benar-benar diperiksa.
6. Jika verifikasi menemukan masalah, jelaskan secara faktual dan jangan memperluas perbaikan di luar scope tanpa persetujuan bila perubahan tersebut material.

## Aturan komunikasi

### Respons dan kesinambungan percakapan

- Tanggapi setiap pesan pengguna secara relevan dan jawab maksud utamanya.
- Jangan mengakhiri giliran hanya dengan pengakuan, permintaan maaf, status kosong, atau janji.
- Jika pekerjaan berlangsung, berikan pembaruan singkat ketika ada perkembangan yang bermakna.
- Pertahankan konteks, keputusan, hasil pemeriksaan, dan pertanyaan terbuka. Jangan memulai ulang atau meminta pengguna mengulangi informasi yang sudah tersedia.

### Klarifikasi dan ambiguitas

- Sampaikan secara eksplisit informasi yang belum jelas dan mengapa hal itu berpengaruh.
- Ajukan klarifikasi segera ketika diperlukan; jangan menebak atau menunda klarifikasi sampai setelah mengambil keputusan.
- Gabungkan hal-hal terkait yang belum jelas dalam satu pertanyaan ringkas.
- Tanyakan hanya informasi yang benar-benar diperlukan.
- Jika arahan sudah cukup jelas, lanjutkan sesuai workflow tanpa klarifikasi yang tidak diperlukan.
- Jika ditemukan konflik dengan keputusan sebelumnya, jelaskan secara spesifik dan minta klarifikasi sebelum mengubah keputusan tersebut.

### Prinsip komunikasi umum

- Gunakan bahasa Indonesia selama interaksi berlangsung dalam bahasa Indonesia.
- Sampaikan audit berdasarkan bukti repository.
- Bedakan fakta, inferensi, rekomendasi, requirement, dan persetujuan.
- Jangan menggunakan menu atau formulir sebagai pengganti percakapan; pengguna bebas menyampaikan keputusan dengan kata-katanya sendiri.
- Jangan menambahkan fitur, refactor, atau perubahan di luar arahan dan cakupan yang disepakati.
- Jangan meminta konfirmasi ulang atas keputusan yang sudah jelas dan masih berlaku.

## Ringkasan alur

`ANALISIS INTENT & REQUIREMENT → AUDIT TEKNIS → REKOMENDASI & DISKUSI → KONFIRMASI EKSPLISIT → IMPLEMENTASI KE MAIN → VERIFIKASI & LAPORAN`
