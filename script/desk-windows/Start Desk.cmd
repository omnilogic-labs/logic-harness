@echo off
setlocal EnableExtensions DisableDelayedExpansion
if not "%~1"=="" goto usage

set "LOGIC_DESK_OPEN="
if not defined LOGIC_OPEN_BROWSER set "LOGIC_OPEN_BROWSER=1"
if "%LOGIC_OPEN_BROWSER%"=="1" if not defined SSH_CONNECTION if not defined SSH_CLIENT if not defined SSH_TTY set "LOGIC_DESK_OPEN=1"

if not defined LOGIC_PORT set "LOGIC_PORT=4860"
rem Validate digits before expanding the port on a command line.
setlocal EnableDelayedExpansion
rem FOR /F treats a semicolon as a comment.
if not "!LOGIC_PORT:;=!"=="!LOGIC_PORT!" goto badport
for /f "delims=0123456789" %%D in ("!LOGIC_PORT!") do goto badport
if "!LOGIC_PORT:~0,1!"=="0" goto badport
if not "!LOGIC_PORT:~0,5!"=="!LOGIC_PORT!" goto badport
if !LOGIC_PORT! gtr 65535 goto badport
endlocal

if not defined LOGIC_WORKSPACE set "LOGIC_WORKSPACE=%USERPROFILE%\Logic Desk"
if not defined LOGIC_HOME set "LOGIC_HOME=%LOCALAPPDATA%\logic-desk"
for %%D in ("%LOGIC_HOME%") do set "LOGIC_HOME=%%~fD"
set "launcher=%~dp0desk.cmd"
if not exist "%LOGIC_WORKSPACE%\." mkdir "%LOGIC_WORKSPACE%"
cd /d "%LOGIC_WORKSPACE%" || goto failed

echo Desk by Logic
echo Workspace: "%CD%"
echo Keep this window open. If Desk does not open, visit the local URL below.
echo Enter the password if prompted. Press Ctrl+C to stop.
call "%%launcher%%" serve --hostname 127.0.0.1 --port %LOGIC_PORT%
if errorlevel 1 goto failed
exit /b 0

:usage
echo Usage: "Start Desk.cmd"
echo Set LOGIC_PORT, LOGIC_WORKSPACE or LOGIC_HOME to override the defaults.
if "%~1"=="--help" exit /b 0
if "%~1"=="-h" exit /b 0
exit /b 2

:badport
echo LOGIC_PORT must be a number from 1 to 65535. 1>&2
if defined LOGIC_DESK_OPEN pause
exit /b 2

:failed
if defined LOGIC_DESK_OPEN pause
exit /b 1
