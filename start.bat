@echo off
setlocal
cd /d "%~dp0"
where py >nul 2>&1
if not errorlevel 1 (
    py -3 scripts\start.py %*
    goto finished
)
where python >nul 2>&1
if not errorlevel 1 (
    python scripts\start.py %*
    goto finished
)
echo Python 3.10 or later is required. Install it from https://www.python.org/downloads/windows/
pause
exit /b 1
:finished
set "result=%errorlevel%"
if not "%result%"=="0" pause
exit /b %result%
