@echo off
color 0A
echo =========================================================
echo         Avvio Intelligente ESGo - Hackathon Demo
echo =========================================================
echo.

:: Puntatore assoluto all'eseguibile Python corretto che possiede i moduli pip installati
set PYTHON_EXE="C:\Users\hack-ai-thon\AppData\Local\Python\pythoncore-3.14-64\python.exe"

CHOICE /C SN /M "Vuoi AGGIORNARE il database IA (RAG) con i file correnti in /data?"
IF ERRORLEVEL 2 GOTO SkipRAG
IF ERRORLEVEL 1 GOTO RunRAG

:RunRAG
echo.
echo [0/2] Eliminazione vecchio database e rigenerazione in corso...
if exist "chroma_db\" rmdir /s /q "chroma_db"
%PYTHON_EXE% -m backend.rag.ingest
echo Aggiornamento RAG completato!
echo.
GOTO StartApps

:SkipRAG
echo.
echo [OK] Mantenimento del database IA "chroma_db" esistente e gia popolato.
echo.
GOTO StartApps

:StartApps
echo [1/2] Avvio del FastAPI Backend (Porta 8000)...
start "ESGo API Backend" cmd /k "%PYTHON_EXE% -m uvicorn backend.main:app --port 8000 --reload"

echo [2/2] Avvio dell'Interfaccia Chat e Dashboard (Streamlit)...
start "ESGo Web Interface" cmd /k "%PYTHON_EXE% -m streamlit run frontend/app.py"

echo.
echo =========================================================
echo Processo completato! 
echo Troverai due finestre distinte del terminale aperte per Backend e Frontend.
echo =========================================================
pause
