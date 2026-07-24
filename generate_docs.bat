@echo off
echo ================================================================
echo   SIDO LSTM - Generate Dokumentasi Screenshot ke Word
echo ================================================================
echo.
echo Script ini akan:
echo   1. Menyalakan backend ^& frontend (kalau belum jalan)
echo   2. Mengambil data saham ^& melatih model (bisa beberapa menit)
echo   3. Screenshot semua halaman web
echo   4. Menyusun semuanya jadi 1 file Word
echo.
echo Jangan tutup jendela ini sampai selesai.
echo.
pause

cd /d "%~dp0"
call npm run docs

echo.
echo ================================================================
echo Selesai. Cek file Dokumentasi_Web_SIDO_LSTM.docx di folder ini.
echo ================================================================
pause
