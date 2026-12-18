@echo off
setlocal
cd /d "%~dp0" || exit /b 1
set "branch=codex/live-design-workflow"
git fetch origin "%branch%" || exit /b 1
git switch "%branch%" || exit /b 1
git pull --ff-only origin "%branch%" || exit /b 1
python scripts\start.py --builder %*
exit /b %errorlevel%
