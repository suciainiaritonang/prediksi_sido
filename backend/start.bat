@echo off
echo Starting SIDO LSTM Backend...
cd /d "%~dp0"
python -m uvicorn app.main:app --reload --port 8000 --host 0.0.0.0
pause
