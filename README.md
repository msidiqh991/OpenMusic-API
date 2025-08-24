# OpenMusic API

OpenMusic API adalah RESTful API untuk manajemen data album dan lagu, dibangun dengan Node.js, Hapi.js, dan PostgreSQL.

## Fitur
- CRUD Album
- CRUD Lagu
- Validasi input menggunakan Joi
- Error handling custom
- Relasi album dan lagu

## Struktur Project
```
openMusicAPI/
├── src/
│   ├── handlers/
│   ├── middlewares/
│   ├── migrations/
│   ├── routes/
│   ├── schema/
│   ├── services/
│   ├── server.js
|   └── .env
├── package.json
├── .eslient.config.mjs
└── README.md
```

## Instalasi
1. Clone repository ini
2. Install dependencies:
   ```bash
   npm install
   ```
3. Buat file `.env` di root project, contoh:
   ```env
   PGUSER=postgres
   PGPASSWORD=your_password
   PGHOST=localhost
   PGPORT=5432
   PGDATABASE=openmusic
   PORT=3000
   HOST=localhost
   ```
4. Jalankan migrasi database:
   ```bash
   npm run migrate
   ```
5. Jalankan server:
   ```bash
   npm start
   ```

## Endpoint Utama

## Testing
- Gunakan Postman atau tool lain untuk menguji endpoint.
- Pastikan field sesuai schema pada setiap request.

## Lisensi
Dicoding Course Intermediate Back-end
