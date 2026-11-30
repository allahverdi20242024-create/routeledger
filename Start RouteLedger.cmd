@echo off
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 goto python
py -3 app.py --open
goto finish
:python
python app.py --open
:finish
if errorlevel 1 pause
