@echo off
setlocal
color 0B

echo ======================================================
echo          ESGo v2.0 - REACT + FASTAPI + RAG
echo ======================================================

set PYTHON_EXE="C:\Users\hack-ai-thon\AppData\Local\Python\pythoncore-3.14-64\python.exe"

set /p REBUILD="Vuoi AGGIORNARE il database RAG? (S/N): "

if /i "%REBUILD%"=="S" (
    echo [RAG] Ricostruzione database vettoriale in corso...
    %PYTHON_EXE% backend/rag/ingest.py
)

echo [1/2] Avvio Backend FastAPI (Porta 8000)...
start /B cmd /c "%PYTHON_EXE% -m uvicorn backend.main:app --reload --port 8000"

echo [2/2] Avvio Frontend React (Vite)...
cd /d "frontend-v2"
start cmd /c "npm run dev"

echo.
echo ======================================================
echo  App pronta! Vai su http://localhost:5173 🚀
echo ======================================================
echo.
pause
