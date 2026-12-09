@echo off
chcp 65001 >nul 2>nul
setlocal EnableExtensions
pushd "%~dp0"
title HE THONG SOAT VE - HUNG VUONG CONCERT: GAME ON

echo =====================================================================
echo  HE THONG SOAT VE OFFLINE - HUNG VUONG CONCERT: GAME ON
echo  (Dong cua so nay = tat he thong soat ve)
echo =====================================================================
echo.

if not exist "server.js" (
    echo [LOI] Khong tim thay server.js trong thu muc: %CD%
    echo Hay GIAI NEN toan bo file .zip ra mot thu muc roi chay lai file nay.
    echo ^(Khong chay truc tiep ben trong file .zip^)
    goto :fail
)

:: Phien ban Node.js dung khi may chua co Node (tu tai ban portable, khong can cai dat)
set "NODE_VER=v24.16.0"

:: ---------------------------------------------------------------------
:: 1. Tim Node.js: uu tien ban di kem trong thu muc runtime\ (goi phat hanh)
:: ---------------------------------------------------------------------
if exist "%CD%\runtime\node.exe" (
    set "PATH=%CD%\runtime;%PATH%"
    goto :node_ready
)
where node >nul 2>nul && goto :check_node_version
for %%D in ("%ProgramFiles%\nodejs" "%ProgramFiles(x86)%\nodejs" "%LocalAppData%\Programs\nodejs" "%NVM_SYMLINK%") do (
    if exist "%%~D\node.exe" (
        set "PATH=%%~D;%PATH%"
        goto :check_node_version
    )
)
goto :download_node

:check_node_version
:: better-sqlite3 can Node.js 22 tro len
for /f "tokens=1 delims=." %%V in ('node -p "process.versions.node" 2^>nul') do set "NODE_MAJOR=%%V"
if not defined NODE_MAJOR goto :download_node
if %NODE_MAJOR% LSS 22 (
    echo [!] Node.js tren may qua cu ^(v%NODE_MAJOR%^), he thong can Node.js 22 tro len.
    echo     Se tai ban Node.js portable rieng cho he thong ^(khong anh huong ban dang cai^).
    goto :download_node
)
goto :node_ready

:download_node
set "NODE_ARCH=x64"
if /i "%PROCESSOR_ARCHITECTURE%"=="ARM64" set "NODE_ARCH=arm64"
if /i "%PROCESSOR_ARCHITECTURE%"=="x86" if not defined PROCESSOR_ARCHITEW6432 (
    echo [LOI] May tinh Windows 32-bit khong duoc Node.js ho tro. Hay dung may Windows 64-bit.
    goto :fail
)
echo [*] May chua co Node.js. Dang tai Node.js %NODE_VER% ban portable ^(~30MB, chi 1 lan^)...
echo     Can ket noi Internet o lan dau. Sau do he thong chay hoan toan offline.
set "NODE_ZIP=node-%NODE_VER%-win-%NODE_ARCH%"
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$ErrorActionPreference='Stop'; [Net.ServicePointManager]::SecurityProtocol='Tls12';" ^
  "$zip=Join-Path $env:TEMP '%NODE_ZIP%.zip';" ^
  "Invoke-WebRequest -UseBasicParsing -Uri 'https://nodejs.org/dist/%NODE_VER%/%NODE_ZIP%.zip' -OutFile $zip;" ^
  "$tmp=Join-Path $env:TEMP 'soatve-node-extract'; if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force };" ^
  "Expand-Archive -Path $zip -DestinationPath $tmp -Force;" ^
  "if (Test-Path 'runtime') { Remove-Item 'runtime' -Recurse -Force };" ^
  "Move-Item (Join-Path $tmp '%NODE_ZIP%') 'runtime'; Remove-Item $zip -Force; Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue"
if errorlevel 1 (
    echo.
    echo [LOI] Khong tai duoc Node.js. Hay kiem tra Internet roi chay lai,
    echo       hoac dung GOI PHAT HANH ^(file .zip da kem san Node.js, khong can Internet^).
    goto :fail
)
if not exist "%CD%\runtime\node.exe" (
    echo [LOI] Tai Node.js xong nhung khong thay runtime\node.exe.
    goto :fail
)
set "PATH=%CD%\runtime;%PATH%"
echo [+] Da chuan bi xong Node.js portable.
echo.

:node_ready
for /f "delims=" %%V in ('node -v 2^>nul') do echo [*] Node.js: %%V

:: ---------------------------------------------------------------------
:: 2. Thu vien: goi phat hanh da kem san node_modules. Ban tai tu Git thi tu cai lan dau.
:: ---------------------------------------------------------------------
set "NEED_INSTALL=0"
if not exist "node_modules\express\package.json" set "NEED_INSTALL=1"
if not exist "node_modules\better-sqlite3\package.json" set "NEED_INSTALL=1"
if not exist "node_modules\qrcode\package.json" set "NEED_INSTALL=1"
if "%NEED_INSTALL%"=="1" (
    echo [*] Dang cai dat thu vien cho lan chay dau tien ^(can Internet^), vui long doi...
    rem --ignore-scripts: better-sqlite3 da kem san ban dung cho moi may, khong can Visual Studio de bien dich
    call npm install --omit=dev --ignore-scripts --no-audit --no-fund
    if errorlevel 1 (
        echo.
        echo [LOI] Cai dat thu vien that bai! Kiem tra Internet roi chay lai file nay.
        goto :fail
    )
    echo [+] Cai dat thu vien hoan tat!
    echo.
)
node -e "require('better-sqlite3')" >nul 2>nul
if errorlevel 1 (
    echo [*] Dang cai lai thu vien SQLite cho may nay ^(can Internet^)...
    if exist "node_modules\better-sqlite3" rmdir /s /q "node_modules\better-sqlite3"
    call npm install --omit=dev --ignore-scripts --no-audit --no-fund
    node -e "require('better-sqlite3')" >nul 2>nul
    if errorlevel 1 (
        echo.
        echo [LOI] Khong nap duoc thu vien SQLite. Xoa thu muc node_modules roi chay lai file nay.
        goto :fail
    )
)

:: ---------------------------------------------------------------------
:: 3. Mo tuong lua Windows cho dien thoai trong mang LAN (hoi quyen Admin 1 lan)
:: ---------------------------------------------------------------------
if defined SKIP_FIREWALL goto :start_server
netsh advfirewall firewall show rule name="SoatVe_LAN_443" >nul 2>nul
if errorlevel 1 (
    echo [*] Dang mo tuong lua cho dien thoai ket noi. Neu Windows hoi quyen, hay bam "Yes".
    powershell -NoProfile -ExecutionPolicy Bypass -Command "try { Start-Process -FilePath '%CD%\scripts\open-firewall.bat' -Verb RunAs -WindowStyle Hidden -Wait } catch { exit 1 }" >nul 2>nul
    netsh advfirewall firewall show rule name="SoatVe_LAN_443" >nul 2>nul
    if errorlevel 1 (
        echo [!] Chua mo duoc tuong lua. Neu Windows hien hop thoai "Allow access", hay bam Cho phep.
    ) else (
        echo [+] Da mo tuong lua cho mang LAN.
    )
    echo.
)

:: ---------------------------------------------------------------------
:start_server
:: 4. Khoi chay Server (tu mo trinh duyet trang quan ly tren may nay)
:: ---------------------------------------------------------------------
if not exist "data\tickets.db" (
    echo [!] Chua co du lieu ve. Tren trang quan ly vua mo, bam "Nhap file" de nhap file ve ^(.json / .csv^).
    echo.
)
echo [*] Dang khoi dong Server soat ve...
echo =====================================================================
if not defined OPEN_BROWSER set "OPEN_BROWSER=1"
node server.js
if errorlevel 1 (
    echo.
    echo [!] Server da dung voi loi. Vui long xem thong bao chi tiet o tren.
    goto :fail
)
popd
exit /b 0

:fail
echo.
popd
pause
exit /b 1
