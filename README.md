# SIDO LSTM Dashboard

Prediksi Harga Saham PT Industri Jamu dan Farmasi Sido Muncul Tbk (SIDO.JK)  
dalam Indeks SRI-KEHATI Menggunakan Long Short-Term Memory (LSTM)

**Peneliti:** Suci Aini Aritonang | 2209010220 | UMSU 2026

## Tech Stack

| Layer | Teknologi |
|-------|-----------|
| Frontend | React 19 + TypeScript + Vite 6 + Tailwind CSS + Recharts |
| State | Zustand + React Router v7 |
| Backend | Python 3.12 + FastAPI + Uvicorn |
| ML | TensorFlow/Keras LSTM |
| Data | yfinance (Yahoo Finance API) |
| Training | SSE (Server-Sent Events) — real-time per epoch |

## Fitur

- **Data Saham** — ambil SIDO.JK dari Yahoo Finance, chart OHLCV interaktif, tabel paginasi
- **Pipeline Step-by-Step** — 6 langkah: pengumpulan → preprocessing → split → sequence → train → evaluasi
- **Real-time Training** — loss chart update live per epoch via SSE
- **Konfigurasi Hyperparameter** — LSTM units, Dense, Epochs, Batch size, Time step, Learning rate
- **Hasil Prediksi** — chart aktual vs prediksi, RMSE, MAPE + interpretasi Lewis (1982)
- **Teori LSTM** — diagram sel, penjelasan gate dengan formula matematis
- **Tentang** — metodologi, penelitian terdahulu, tech stack

## Cara Menjalankan

### 1. Install Dependencies

```bash
# Backend
cd backend
pip install -r requirements.txt

# Frontend
cd frontend
npm install
```

### 2. Jalankan Aplikasi

```bat
# Double-click start.bat ATAU jalankan manual:

# Terminal 1 — Backend
cd backend
python -m uvicorn app.main:app --reload --port 8000

# Terminal 2 — Frontend
cd frontend
npm run dev
```

### 3. Buka Browser

- Frontend: http://localhost:5173
- API Docs: http://localhost:8000/docs

## Generate Dokumentasi Screenshot (untuk laporan/skripsi)

Script otomatis untuk mengambil screenshot semua halaman web (dengan data & hasil prediksi asli) dan menyusunnya jadi satu file Word.

**Setup sekali saja:**
```bash
npm install
npx playwright install chromium
```

**Jalankan:**
- Double-click `generate_docs.bat`, ATAU
- `npm run docs`

Script ini otomatis menyalakan backend & frontend (kalau belum jalan), mengambil data saham, melatih model, generate prediksi 2026, screenshot 7 halaman (full page, tidak terpotong), lalu menyimpan hasilnya sebagai `Dokumentasi_Web_SIDO_LSTM.docx` di folder utama project. Proses ini butuh koneksi internet aktif (untuk ambil data dari Yahoo Finance) dan bisa memakan waktu beberapa menit karena proses training model.

## Alur Penggunaan

1. **Data Saham** → klik "Ambil Data SIDO.JK"
2. **Pipeline Model** → ikuti step 1–6 secara berurutan
3. **Hasil Prediksi** → lihat RMSE, MAPE, dan chart perbandingan
4. **Teori LSTM** → pelajari arsitektur secara interaktif
