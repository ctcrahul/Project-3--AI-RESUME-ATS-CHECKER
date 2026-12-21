@echo off
cd /d "%~dp0backend"
if not exist "..\.venv\Scripts\python.exe" (
  where py >nul 2>&1
  if errorlevel 1 (python -m venv ..\.venv) else (py -3 -m venv ..\.venv)
)
if not exist "..\.venv\Scripts\python.exe" goto fail
"..\.venv\Scripts\python.exe" -m pip install -r requirements.txt || goto fail
echo Open http://127.0.0.1:8000 in your browser after startup.
"..\.venv\Scripts\python.exe" -m uvicorn main:app --host 127.0.0.1 --port 8000
if errorlevel 1 goto fail
exit /b
:fail
echo Check Python 3.12 or 3.13, your internet connection and the error above.
pause
