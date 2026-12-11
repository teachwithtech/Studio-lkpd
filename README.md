# Studio LKPD — Personal Edition 3.2

Aplikasi pribadi pembuat LKPD tanpa login. Pengguna dapat membuat worksheet dengan OpenAI atau Gemini, membuat ilustrasi AI, mengedit hasil langsung pada pratinjau, dan mengekspor HTML untuk dicetak atau disimpan sebagai PDF.

## Fitur versi 3.2
- Template awal mata pelajaran: Matematika, Bahasa Indonesia, IPAS, Pendidikan Pancasila, Bahasa Jawa, Bahasa Inggris, dan Seni Rupa.
- Bank aktivitas: misi tantangan, detektif informasi, teka-teki, kartu pasangan, survei/observasi, eksperimen mini, sketsa ide, refleksi, dan setuju/tidak.
- Riwayat lokal dengan aksi Buka & edit, Duplikasi, Hapus, serta Simpan revisi pada pratinjau.
- Riwayat menyimpan hingga 30 item pada browser/perangkat.

## Mode akses
- Tidak ada registrasi, login, atau akun pengguna.
- Riwayat worksheet disimpan di `localStorage` browser/perangkat yang digunakan (maksimal 30 item).
- Menghapus data situs/browser dapat menghapus riwayat lokal. Riwayat tidak tersinkron ke perangkat lain.
- API key AI hanya disimpan sebagai Environment Variables di server; tidak ditanam di HTML.

## Menjalankan lokal
1. Pasang Node.js LTS.
2. Jalankan `npm install`.
3. Salin `.env.example` menjadi `.env.local`, lalu isi minimal salah satu API key.
4. Jalankan `npm run dev`.
5. Buka alamat lokal yang ditampilkan Vercel CLI.

## Deploy
1. Unggah folder proyek ke repository GitHub pribadi.
2. Import repository ke Vercel.
3. Tambahkan `OPENAI_API_KEY` dan/atau `GEMINI_API_KEY` di Vercel → Settings → Environment Variables.
4. Deploy ulang.

## Keamanan dan batasan
Mode tanpa login cocok untuk penggunaan pribadi atau deployment tertutup. Endpoint AI dapat dipanggil siapa pun yang mengetahui URL aplikasi. Ada pembatasan sederhana per IP di memori server untuk mengurangi penyalahgunaan, tetapi batas ini bersifat best-effort dan tidak persisten antar-instance/redeploy; ini bukan perlindungan memadai untuk aplikasi publik. Jangan membuka aplikasi ini untuk umum sebelum menambahkan autentikasi atau access gate, rate limiter persisten (mis. Redis/Upstash), CAPTCHA/anti-abuse, pemantauan biaya, dan pembatasan origin. Jangan pernah memasukkan API key ke file HTML, JavaScript frontend, atau repository.

## Model AI
Nama model dapat disesuaikan melalui Environment Variables sesuai model yang tersedia pada akun API Anda. Ketersediaan model dan biaya mengikuti penyedia API.
