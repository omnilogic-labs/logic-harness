@echo off
setlocal EnableExtensions DisableDelayedExpansion

if not exist "%~dp0libexec\desk.exe" (
  echo Desk is missing. Extract the entire ZIP and keep the folder together. 1>&2
  exit /b 1
)

if not defined LOGIC_HOME set "LOGIC_HOME=%LOCALAPPDATA%\logic-desk\terminal"
for %%D in ("%LOGIC_HOME%") do set "LOGIC_DESK_HOME=%%~fD"
if not exist "%LOGIC_DESK_HOME%\." mkdir "%LOGIC_DESK_HOME%"
if not exist "%LOGIC_DESK_HOME%\." exit /b 1

rem Do not inherit credentials, configuration or terminal handoffs from another instance.
set "OPENCODE_PASSWORD="
set "OPENCODE_SERVER_PASSWORD="
set "OPENCODE_TEST_HOME="
set "OPENCODE_PTY_HANDOFF="
set "OPENCODE_CONFIG="
set "OPENCODE_CONFIG_DIR="
set "OPENCODE_CONFIG_CONTENT="
set "OPENCODE_SSH_ASKPASS_PORT="
set "OPENCODE_DB=desk.db"
set "OPENCODE_DISABLE_AUTOUPDATE=1"

"%~dp0libexec\desk.exe" %*
exit /b %errorlevel%
