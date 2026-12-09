#!/usr/bin/env bash
# Khoi chay he thong soat ve offline tren macOS / Linux
# (macOS: nhap dup file "start.command" de chay)
cd "$(dirname "$0")" || exit 1

NODE_VER="v24.16.0"

echo "====================================================================="
echo " HE THONG SOAT VE OFFLINE - HUNG VUONG CONCERT: GAME ON"
echo " (Dong cua so nay = tat he thong soat ve)"
echo "====================================================================="
echo ""

if [ ! -f "server.js" ]; then
  echo "[LOI] Khong tim thay server.js. Hay giai nen toan bo file .zip roi chay lai."
  exit 1
fi

# 1. Tim Node.js: uu tien ban portable trong runtime/
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if [ -d "$HOME/.nvm/versions/node" ]; then
  LATEST_NVM=$(ls -1 "$HOME/.nvm/versions/node" 2>/dev/null | sort -V | tail -n 1)
  [ -n "$LATEST_NVM" ] && export PATH="$HOME/.nvm/versions/node/$LATEST_NVM/bin:$PATH"
fi
if [ -x "runtime/bin/node" ]; then
  export PATH="$PWD/runtime/bin:$PATH"
fi

need_node=1
if command -v node >/dev/null 2>&1; then
  major=$(node -p "process.versions.node.split('.')[0]" 2>/dev/null || echo 0)
  if [ "$major" -ge 22 ] 2>/dev/null; then need_node=0; else
    echo "[!] Node.js tren may qua cu (v$major), he thong can Node.js 22 tro len."
  fi
fi

if [ "$need_node" = "1" ]; then
  case "$(uname -s)" in
    Darwin) os="darwin" ;;
    Linux) os="linux" ;;
    *) echo "[LOI] He dieu hanh khong ho tro."; exit 1 ;;
  esac
  case "$(uname -m)" in
    arm64|aarch64) arch="arm64" ;;
    x86_64|amd64) arch="x64" ;;
    *) echo "[LOI] Kien truc CPU khong ho tro: $(uname -m)"; exit 1 ;;
  esac
  pkg="node-$NODE_VER-$os-$arch"
  echo "[*] Dang tai Node.js $NODE_VER ban portable (~45MB, chi 1 lan, can Internet)..."
  tmp="$(mktemp -d)"
  if ! curl -fL --progress-bar "https://nodejs.org/dist/$NODE_VER/$pkg.tar.gz" -o "$tmp/node.tar.gz"; then
    echo "[LOI] Khong tai duoc Node.js. Kiem tra Internet roi chay lai."
    rm -rf "$tmp"; exit 1
  fi
  tar -xzf "$tmp/node.tar.gz" -C "$tmp" && rm -rf runtime && mv "$tmp/$pkg" runtime
  rm -rf "$tmp"
  export PATH="$PWD/runtime/bin:$PATH"
fi
echo "[*] Node.js: $(node -v)"

# 2. Thu vien
if [ ! -d "node_modules/express" ] || [ ! -d "node_modules/better-sqlite3" ] || [ ! -d "node_modules/qrcode" ]; then
  echo "[*] Dang cai dat thu vien lan dau (can Internet), vui long doi..."
  # --ignore-scripts: better-sqlite3 da kem san ban dung cho moi may, khong can trinh bien dich C++
  npm install --omit=dev --ignore-scripts --no-audit --no-fund || exit 1
fi
if ! node -e "require('better-sqlite3')" >/dev/null 2>&1; then
  echo "[*] Dang dong bo lai thu vien SQLite cho may nay..."
  rm -rf node_modules/better-sqlite3
  npm install --omit=dev --ignore-scripts --no-audit --no-fund || exit 1
  node -e "require('better-sqlite3')" >/dev/null 2>&1 || { echo "[LOI] Khong nap duoc thu vien SQLite. Xoa thu muc node_modules roi chay lai."; exit 1; }
fi

if [ ! -f "data/tickets.db" ]; then
  echo "[!] Chua co du lieu ve. Tren trang quan ly vua mo, bam \"Nhap file\" de nhap file ve (.json / .csv)."
  echo ""
fi

# 3. Khoi chay (Linux khong co quyen root se tu dung cong 8443)
echo "[*] Dang khoi dong Server soat ve..."
export OPEN_BROWSER=1
exec node server.js
