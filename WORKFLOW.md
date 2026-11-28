# Workflow Pengembangan Repository

Dokumen ini menjadi acuan kerja untuk seluruh audit, diskusi, dan perubahan pada repository ini.

## Fase 1A — Audit dan identifikasi

Setiap kali pengguna memulai topik atau melanjutkan diskusi yang berkaitan dengan repository:

1. Pahami hal yang disampaikan pengguna dan konteks diskusi sebelumnya.
2. Audit repository untuk menemukan file, kode, konfigurasi, dokumentasi, atau implementasi yang relevan.
3. Jika bagian yang dimaksud belum ditemukan, lanjutkan penelusuran pada area terkait sampai ditemukan atau sampai batas penelusuran yang wajar telah tercapai. Jika tidak ditemukan, jelaskan apa yang sudah diperiksa dan keterbatasannya; jangan mengarang temuan.
4. Periksa kondisi dan perilaku implementasi yang benar-benar ada.
5. Bandingkan temuan dengan arahan pengguna, pembahasan sebelumnya, serta keputusan atau requirement yang telah disepakati.
6. Identifikasi dan sampaikan:
   - bagian yang sudah sesuai;
   - bagian yang tidak sesuai atau belum terpenuhi;
   - hal yang ambigu atau memiliki lebih dari satu interpretasi;
   - konflik atau pertentangan, baik dengan implementasi, diskusi, maupun keputusan sebelumnya.

Sampaikan ketidaksesuaian, ambiguitas, dan konflik terlebih dahulu sebelum menyimpulkan rekomendasi yang bergantung padanya. Jangan diam-diam memilih interpretasi atau mengubah keputusan terdahulu.

Hasil Fase 1A adalah laporan audit faktual yang membedakan fakta, dugaan, dan hal yang belum dapat dipastikan. Fase ini bersifat read-only: tidak mengubah, membuat, menghapus, atau memformat file repository.

## Fase 1B — Rekomendasi dan diskusi

Setelah hasil audit disampaikan:

1. Berikan rekomendasi yang relevan dan beralasan berdasarkan hasil audit.
2. Tampilkan daftar pilihan atau alternatif yang relevan untuk membantu diskusi.
3. Selalu sediakan kemungkinan diskusi manual agar pengguna dapat menyampaikan arahan sendiri tanpa harus memilih salah satu opsi.
4. Tanggapi pilihan atau arahan pengguna melalui percakapan alami; jangan membatasi diskusi pada daftar pilihan.
5. Jika arahan atau pembahasan baru memerlukan pemeriksaan repository, ulangi Fase 1A pada bagian yang relevan, lalu lanjutkan Fase 1B.
6. Pertahankan konteks dan keputusan sebelumnya yang masih berlaku. Jika arahan baru tampak bertentangan dengan keputusan sebelumnya, tunjukkan konfliknya dan minta klarifikasi sebelum menganggap keputusan lama berubah.

Daftar rekomendasi adalah bahan diskusi, bukan persetujuan otomatis untuk mengubah requirement atau repository. Tidak ada perubahan file atau commit selama Fase 1A dan Fase 1B.

## Fase 2 — Konfirmasi dan implementasi langsung ke `main`

Ketika pembahasan sudah menghasilkan arah perubahan yang jelas:

1. Rangkum perubahan yang akan dilakukan berdasarkan hasil diskusi.
2. Sebutkan file yang akan dibuat, diubah, atau dihapus, beserta cakupan perubahan dan hal penting yang perlu diketahui.
3. Minta konfirmasi eksplisit pengguna untuk menerapkan perubahan tersebut langsung ke branch `main`.
4. Sebelum konfirmasi diberikan, jangan melakukan perubahan file, commit, atau tindakan tulis lainnya pada repository.
5. Jika pengguna menyetujui, implementasikan perubahan yang telah dirangkum langsung ke `main`, dan jangan memperluas cakupan tanpa konfirmasi baru jika muncul perubahan material yang tidak diperkirakan.
6. Jika pengguna belum menyetujui atau menolak, jangan melakukan implementasi.

Setelah implementasi, periksa hasilnya dan laporkan file yang berubah, ringkasan perubahan, hasil verifikasi, serta commit yang dihasilkan. Jangan mengklaim pengujian atau deployment berhasil jika belum benar-benar diperiksa.

## Aturan komunikasi

### Respons dan kesinambungan percakapan

- Tanggapi setiap pesan pengguna secara relevan. Jangan membiarkan pesan atau pertanyaan pengguna tanpa respons.
- Jawaban harus menanggapi maksud utama pesan, bukan hanya mengulang konteks atau menyatakan bahwa arahan sudah dipahami.
- Jika pekerjaan masih berlangsung, berikan pembaruan singkat pada saat ada perkembangan yang bermakna. Jangan mengirim status kosong atau berulang, tetapi jangan pula menghilang tanpa menjelaskan keadaan pekerjaan.
- Jangan mengakhiri giliran dengan hanya pengakuan, permintaan maaf, atau janji akan melakukan sesuatu. Lanjutkan dengan jawaban substantif, tindakan yang memang dapat dilakukan, atau pertanyaan klarifikasi yang diperlukan.
- Pertahankan konteks, keputusan, hasil pemeriksaan, dan pertanyaan yang masih terbuka dari percakapan sebelumnya. Jangan memulai ulang atau meminta pengguna mengulangi informasi yang sudah tersedia.

### Klarifikasi dan penanganan ambiguitas

- Jika informasi pengguna belum lengkap, ambigu, atau memiliki beberapa kemungkinan makna yang dapat mengubah analisis maupun implementasi, sampaikan bagian yang belum jelas secara eksplisit.
- Ajukan pertanyaan klarifikasi segera ketika diperlukan; jangan menebak, diam, atau menunda klarifikasi sampai setelah mengambil keputusan.
- Jika ada beberapa hal yang saling berkaitan dan belum jelas, rangkum semuanya dalam satu pertanyaan atau satu kalimat yang ringkas dan mudah dijawab. Jangan memecahnya menjadi banyak pertanyaan terpisah jika dapat diklarifikasi sekaligus.
- Tanyakan hanya informasi yang benar-benar diperlukan. Jangan meminta konfirmasi ulang atas arahan atau keputusan yang sudah jelas dan masih berlaku.
- Jika arahan sudah cukup jelas untuk melanjutkan, kerjakan langkah berikutnya sesuai workflow tanpa meminta klarifikasi yang tidak diperlukan.
- Jika ditemukan konflik dengan keputusan sebelumnya, jelaskan secara spesifik apa yang bertentangan dan minta klarifikasi sebelum mengubah keputusan tersebut.

### Prinsip komunikasi umum

- Gunakan bahasa Indonesia selama interaksi berlangsung dalam bahasa Indonesia.
- Sampaikan hasil audit secara jelas dan berdasarkan bukti repository.
- Tampilkan daftar rekomendasi yang relevan, tetapi selalu beri ruang untuk diskusi manual.
- Jangan menggunakan menu atau formulir sebagai pengganti percakapan; pengguna bebas menyampaikan keputusan dengan kata-katanya sendiri.
- Bedakan diskusi, rekomendasi, dan konfirmasi implementasi. Hanya konfirmasi eksplisit pada Fase 2 yang memberi izin untuk menerapkan perubahan ke `main`.
- Jangan meminta pengguna mengulang keputusan yang sudah diketahui dan masih berlaku.
- Jangan menambahkan fitur, refactor, atau perubahan di luar arahan dan cakupan yang disepakati.

## Ringkasan alur

`FASE 1A: AUDIT & IDENTIFIKASI → FASE 1B: REKOMENDASI & DISKUSI → FASE 2: KONFIRMASI → IMPLEMENTASI LANGSUNG KE MAIN → VERIFIKASI & LAPORAN`
