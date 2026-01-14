# Auto-WA: Sistem Pengiriman Pesan WhatsApp Otomatis

Aplikasi untuk mengirim pesan WhatsApp ke kepala sekolah dengan data yang diambil dari API datadik kemendikdasmen.

## 📋 Persyaratan

- Node.js v14+
- npm
- WhatsApp aktif

## 🚀 Setup & Cara Menjalankan

### 1. Install Dependencies

```bash
npm install
```

### 2. Jalankan Aplikasi

```bash
node index.js
```

### 3. Scan QR Code

- Buka WhatsApp di ponsel Anda
- Klik **3 titik** → **Perangkat tertaut**
- Scan QR code yang tampil di terminal
- Tunggu sampai "owo-bot-wa Ready!" muncul di terminal

### 4. Buka Aplikasi Web

Buka browser dan akses: `http://localhost:3002`

### 5. Penggunaan

1. **Masukkan Nama** (modal popup saat pertama kali)

   - Nama akan tersimpan di browser
   - Klik "Ganti Nama" untuk mengubah

2. **Masukkan NPSN Sekolah**

   - NPSN otomatis di-fetch saat 8 digit selesai
   - Tunggu data sekolah & kepala sekolah tampil
   - Jika error, cek kembali NPSN

3. **Masukkan Alasan**

   - Contoh: "Kendala jaringan / mati lampu"
   - Pesan akan otomatis update sesuai alasan

4. **Edit Pesan (Opsional)**
   - Pesan bisa diedit di textarea
   - Klik "Kirim Pesan" untuk mengirim

## 📡 Endpoints

### Home Page

- **GET** `/`
  - Menampilkan form pengiriman pesan

### Fetch Data Sekolah

- **POST** `/fetch-school`
  - Body: `{ "npsn": "10107828" }`
  - Response: Data sekolah, nama kepala sekolah, no HP

### Kirim Pesan WhatsApp

- **POST** `/send-wa`
  - Body: `{ "npsn": "10107828", "phone": "0812345678", "message": "..." }`
  - Format nomor: otomatis convert 0 menjadi 62 (0812345678 → 6281234567)
  - Response: Pesan berhasil dikirim + disimpan ke log

### Lihat Log Pesan

- **GET** `/log`
  - Menampilkan riwayat semua pesan yang telah dikirim
  - Data tersimpan di browser (localStorage)
  - Tombol hapus log tersedia

## 💾 Penyimpanan Data

### localStorage (Browser)

- **`userName`**: Nama verifikator
- **`waLogs`**: Array object pesan yang dikirim
  ```json
  [
    {
      "npsn": "10107828",
      "message": "Selamat Pagi Ibu/Bapak...",
      "timestamp": "2026-01-14T10:30:00.000Z"
    }
  ]
  ```

## 📁 Struktur File

```
auto-wa/
├── index.js           # Server utama, web UI, WhatsApp integration
├── no-kepsek.js       # Module fetch data sekolah dari API datadik
├── package.json       # Dependencies
├── README.md          # File ini
└── auth/              # Folder otomatis (credentials WhatsApp)
```

## 🔧 File Utama

### index.js

- Express server di port 3002
- Baileys (WhatsApp library)
- Form web dengan HTML/CSS/JavaScript
- Endpoint API untuk fetch & kirim
- Halaman log riwayat pesan

### no-kepsek.js

- Fungsi `getSekolahData(npsn)` untuk fetch ke API datadik
- Mengambil: nama sekolah, nama kepala sekolah, nomor HP
- Export module untuk digunakan di index.js

## 📝 Catatan

- Nomor HP kepala sekolah harus tersedia di API datadik
- Jika nomor tidak ditemukan, akan muncul error
- Pesan hanya dikirim jika WhatsApp sudah terkoneksi
- Setiap pengiriman otomatis disimpan ke log

## ⚙️ Troubleshooting

**"WhatsApp belum terhubung"**

- Pastikan QR code sudah di-scan
- Tunggu sampai "owo-bot-wa Ready!" muncul di terminal

**"Data sekolah tidak ditemukan"**

- Cek kembali NPSN yang diinput
- NPSN harus 8 digit

**"Nomor HP Kepala Sekolah tidak ditemukan"**

- Data kepala sekolah tidak ada di API datadik
- Hubungi admin untuk update data

## 📞 Support

Untuk bantuan lebih lanjut, cek terminal output untuk error messages.

---

**Version**: 1.0  
**Last Updated**: 14 Januari 2026
