# Buku Kas Digital

Aplikasi pencatatan keuangan (pribadi & kas tim produksi) dengan sinkronisasi otomatis ke Google Sheets.

## Menjalankan di komputer sendiri (opsional, untuk uji coba)

```bash
npm install
npm run dev
```

Buka http://localhost:5173

## Deploy ke GitHub Pages

1. Buat repository baru di GitHub, misalnya `buku-kas-digital`.
2. Upload seluruh folder ini (semua file & folder termasuk `.github`) ke repository tersebut.
   - Bisa lewat `git push`, atau lewat "Add file > Upload files" di web GitHub (ingat, folder `.github/workflows/deploy.yml` harus ikut ter-upload).
3. Di repository, buka **Settings > Pages**.
4. Pada **Build and deployment > Source**, pilih **GitHub Actions**.
5. Buka tab **Actions** — workflow "Deploy ke GitHub Pages" akan berjalan otomatis setiap kali Anda push ke branch `main`. Tunggu sampai selesai (tanda centang hijau).
6. Situs Anda akan aktif di:
   `https://<username-github-anda>.github.io/<nama-repo>/`

Setelah itu, setiap kali Anda mengedit kode dan push lagi ke `main`, situs akan otomatis ter-update.

## Catatan penting

- Data disimpan di **localStorage browser** (sebagai cache) dan disinkron otomatis ke **Google Sheets** Anda (lihat tombol "Sambungkan" di pojok kanan atas aplikasi, dan file `google-apps-script.gs` untuk panduan setup Sheets-nya).
- Karena datanya di localStorage per-browser, kalau Anda buka dari perangkat/browser lain, transaksi hanya akan muncul lengkap setelah aplikasi menyinkron ulang dari Google Sheets (otomatis saat pertama connect, atau tekan tombol Sambungkan lagi dengan URL yang sama).
- Situs GitHub Pages ini bersifat publik (bisa diakses siapa saja yang tahu link-nya) tapi datanya tetap aman selama URL Google Apps Script Anda tidak disebar ke orang lain.
