# Sistem Reservasi Studio Musik ARchiE (REST API)

REST API untuk mengelola reservasi ruangan studio musik per jam. Admin dapat mencatat, melihat, mengubah, dan menghapus reservasi. Sistem menghitung total harga secara otomatis dan menolak jadwal yang bentrok pada ruangan dan tanggal yang sama.

## Teknologi dan Dependencies

- Node.js
- ExpressJS (server dan routing)
- MongoDB (database)
- Mongoose (penghubung ke MongoDB)
- dotenv (membaca file `.env`)

## Ruangan yang Tersedia

| Ruangan | Cocok untuk | Harga per jam |
|---|---|---|
| Regular Room | Latihan solo atau duo | Rp75.000 |
| Band Room | Latihan band | Rp100.000 |
| Recording Room | Rekaman | Rp150.000 |

## Struktur Folder

```
├── config/        koneksi database
├── controllers/   logika setiap endpoint
├── data/          daftar ruangan
├── docs/          dokumentasi pengujian
├── models/        bentuk data reservasi
├── postman/       collection Postman
├── routes/        daftar endpoint
└── server.js      titik masuk server
```

## Instalasi dan Menjalankan Server

1. Pastikan Node.js dan MongoDB sudah terpasang, dan MongoDB sedang berjalan.
2. Unduh project ini:
   ```bash
   git clone <url-repository-ini>
   cd <nama-folder-project>
   ```
3. Pasang dependencies:
   ```bash
   npm install
   ```
4. Salin `.env.example` menjadi `.env`, lalu sesuaikan isinya kalau perlu.
5. Jalankan server:
   ```bash
   node server.js
   ```
6. Server berjalan di `http://localhost:3000`.

## Daftar Endpoint

| Method | Endpoint | Fungsi | Status sukses |
|---|---|---|---|
| POST | `/api/reservations` | Membuat reservasi baru | 201 |
| GET | `/api/reservations` | Menampilkan semua reservasi | 200 |
| GET | `/api/reservations/:id` | Menampilkan satu reservasi | 200 |
| PUT | `/api/reservations/:id` | Mengganti seluruh data reservasi | 200 |
| PATCH | `/api/reservations/:id` | Mengubah status reservasi | 200 |
| DELETE | `/api/reservations/:id` | Menghapus reservasi | 200 |

### Query Parameter (GET `/api/reservations`)

Semuanya opsional dan bisa digabung.

| Parameter | Contoh | Fungsi |
|---|---|---|
| `room` | `?room=Band Room` | Menyaring berdasarkan ruangan |
| `status` | `?status=pending` | Menyaring berdasarkan status |
| `date` | `?date=2026-12-05` | Menyaring berdasarkan tanggal |

### Contoh Body (POST dan PUT)

```json
{
  "customerName": "Budi",
  "phone": "08123456789",
  "room": "Band Room",
  "date": "2026-12-05",
  "startTime": "14:00",
  "endTime": "16:00"
}
```

### Contoh Body (PATCH)

```json
{ "status": "confirmed" }
```

Status yang valid: `pending`, `confirmed`, `cancelled`.

## Aturan dan Kode Error

| Kode | Penyebab |
|---|---|
| 400 | Kolom kosong, ruangan tidak valid, format tanggal atau jam salah, jam selesai tidak lebih besar dari jam mulai, status tidak valid, atau format id tidak valid |
| 404 | Reservasi dengan id tersebut tidak ditemukan |
| 409 | Jadwal bentrok dengan reservasi lain pada ruangan dan tanggal yang sama (reservasi berstatus `cancelled` tidak dihitung) |
| 500 | Kesalahan pada server |

## Pengujian

Seluruh endpoint diuji menggunakan Postman, termasuk Path Parameter, Query Parameter, dan kasus error. Collection Postman tersedia di folder `postman/` dan `docs/`, dan dapat diimpor ke Postman.