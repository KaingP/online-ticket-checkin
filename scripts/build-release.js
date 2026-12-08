/**
 * build-release.js - Tạo GÓI PHÁT HÀNH chạy 1 cú nhấp, không cần cài Node.js, không cần Internet.
 *
 *   npm run build:release
 *
 * Kết quả: release/SoatVe-GameOn-<os>-<arch>/ và file .zip cùng tên.
 *   - Kèm sẵn Node.js (đúng bản đang chạy script này) trong runtime/
 *   - Kèm sẵn node_modules (better-sqlite3 dùng prebuild N-API, chạy được mọi bản Node >= 22)
 *   - TUYỆT ĐỐI KHÔNG kèm dữ liệu vé (data/), chứng chỉ (certs/), test hay file cá nhân.
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const pkg = require(path.join(ROOT, 'package.json'));

const osName = { win32: 'Windows', darwin: 'macOS', linux: 'Linux' }[process.platform] || process.platform;
const NAME = `SoatVe-GameOn-${osName}-${process.arch}`;
const RELEASE_DIR = path.join(ROOT, 'release');
const OUT = path.join(RELEASE_DIR, NAME);
const ZIP = path.join(RELEASE_DIR, `${NAME}.zip`);

// Chỉ những file/thư mục này được đưa vào gói (danh sách trắng)
const APP_FILES = [
  'server.js', 'db.js', 'import.js', 'export.js',
  'package.json', 'package-lock.json',
  'start.bat', 'start.sh', 'start.command',
  'CHANGELOG.md', 'README.md', 'sample-tickets.json',
  'public',
  'scripts/open-firewall.bat'
];

// Bỏ mã nguồn C/C++ dùng để tự build SQLite (đã có prebuilds sẵn)
const SKIP_IN_NODE_MODULES = [
  path.join('better-sqlite3', 'deps'),
  path.join('better-sqlite3', 'src'),
  path.join('better-sqlite3', 'build')
];

function log(msg) { console.log(msg); }

function copy(rel) {
  const src = path.join(ROOT, rel);
  if (!fs.existsSync(src)) throw new Error(`Thiếu file: ${rel}`);
  fs.cpSync(src, path.join(OUT, rel), { recursive: true });
}

function dirSize(dir) {
  let total = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    total += entry.isDirectory() ? dirSize(p) : fs.statSync(p).size;
  }
  return total;
}

function walk(dir, cb) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    cb(p, entry);
    if (entry.isDirectory()) walk(p, cb);
  }
}

function main() {
  const nodeMajor = Number(process.versions.node.split('.')[0]);
  if (nodeMajor < 22) throw new Error(`Cần Node.js >= 22 để đóng gói (đang dùng ${process.version})`);
  if (!fs.existsSync(path.join(ROOT, 'node_modules', 'better-sqlite3'))) {
    throw new Error('Chưa có node_modules. Hãy chạy "npm install" trước.');
  }

  log(`\n[*] Tạo gói phát hành ${NAME} (phiên bản ${pkg.version}, Node ${process.version})`);
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.rmSync(ZIP, { force: true });
  fs.mkdirSync(OUT, { recursive: true });

  // 1. Mã nguồn ứng dụng
  APP_FILES.forEach(copy);
  fs.mkdirSync(path.join(OUT, 'data'), { recursive: true });

  // 2. Thư viện (chỉ dependencies, bỏ mã nguồn build SQLite)
  log('[*] Sao chép thư viện node_modules...');
  fs.cpSync(path.join(ROOT, 'node_modules'), path.join(OUT, 'node_modules'), {
    recursive: true,
    filter: (src) => {
      const rel = path.relative(path.join(ROOT, 'node_modules'), src);
      return !SKIP_IN_NODE_MODULES.some(skip => rel === skip || rel.startsWith(skip + path.sep)) &&
        path.basename(src) !== '.cache';
    }
  });

  // 3. Node.js runtime đi kèm
  log('[*] Đóng gói Node.js runtime...');
  if (process.platform === 'win32') {
    fs.mkdirSync(path.join(OUT, 'runtime'), { recursive: true });
    fs.copyFileSync(process.execPath, path.join(OUT, 'runtime', 'node.exe'));
  } else {
    fs.mkdirSync(path.join(OUT, 'runtime', 'bin'), { recursive: true });
    fs.copyFileSync(process.execPath, path.join(OUT, 'runtime', 'bin', 'node'));
    fs.chmodSync(path.join(OUT, 'runtime', 'bin', 'node'), 0o755);
    ['start.sh', 'start.command'].forEach(f => fs.chmodSync(path.join(OUT, f), 0o755));
  }

  // 4. Hướng dẫn ngắn đặt ngay cạnh file chạy
  const launcher = process.platform === 'win32' ? 'start.bat' : (process.platform === 'darwin' ? 'start.command' : 'start.sh');
  fs.writeFileSync(path.join(OUT, 'HUONG-DAN-CHAY.txt'), [
    'HỆ THỐNG SOÁT VÉ OFFLINE - HÙNG VƯƠNG CONCERT: GAME ON',
    `Phiên bản ${pkg.version} - gói chạy sẵn cho ${osName} (${process.arch}), đã kèm Node.js ${process.version}`,
    '',
    'CÁCH CHẠY (không cần cài đặt, không cần Internet):',
    '  1. Giải nén toàn bộ file .zip ra một thư mục (ví dụ Desktop). KHÔNG chạy bên trong file .zip.',
    `  2. Nhấp đúp vào file "${launcher}".`,
    '  3. Nếu Windows hỏi quyền mở tường lửa -> bấm "Yes" (để điện thoại kết nối được).',
    '     Nếu Windows SmartScreen chặn -> bấm "More info" -> "Run anyway".',
    '  4. Trình duyệt tự mở trang quản lý. Bấm "Nhập file" để nhập file vé (.json / .csv).',
    '  5. Điện thoại nhân viên vào cùng mạng Wi-Fi, quét mã QR trên cửa sổ đen (hoặc trang /qr).',
    '',
    'TẮT HỆ THỐNG: đóng cửa sổ đen (hoặc bấm Ctrl + C trong cửa sổ đó).',
    'DỮ LIỆU VÉ: lưu trong thư mục data/ (tự sao lưu 5 phút/lần vào data/backup/).',
    'CHUYỂN SANG MÁY KHÁC: sao chép cả thư mục data/ sang gói trên máy mới (qua USB, không gửi lên mạng).',
    ''
  ].join('\r\n'), 'utf8');

  // 5. Kiểm tra an toàn: không có dữ liệu vé / chứng chỉ trong gói
  const forbidden = [];
  walk(OUT, (p, entry) => {
    const rel = path.relative(OUT, p);
    if (rel.startsWith('node_modules')) return;
    if (entry.isFile() && /\.(db|db-wal|db-shm|sqlite|csv|xlsx?|pem|key)$/i.test(entry.name)) forbidden.push(rel);
    if (entry.isFile() && /^tickets.*\.json$/i.test(entry.name)) forbidden.push(rel);
  });
  if (fs.readdirSync(path.join(OUT, 'data')).length > 0) forbidden.push('data/ (không rỗng)');
  if (fs.existsSync(path.join(OUT, 'certs'))) forbidden.push('certs/');
  if (forbidden.length) {
    fs.rmSync(OUT, { recursive: true, force: true });
    throw new Error(`DỪNG: gói có file dữ liệu/bí mật không được phép: ${forbidden.join(', ')}`);
  }

  // 6. Nén .zip
  log('[*] Nén file .zip...');
  if (process.platform === 'win32') {
    // Dùng tar.exe có sẵn của Windows 10+ (bsdtar hỗ trợ .zip), không dùng tar của Git Bash
    const winTar = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe');
    execFileSync(winTar, ['-a', '-c', '-f', path.basename(ZIP), NAME], { cwd: RELEASE_DIR, stdio: 'inherit' });
  } else {
    execFileSync('zip', ['-qry', ZIP, NAME], { cwd: RELEASE_DIR, stdio: 'inherit' });
  }

  const mb = (n) => (n / 1024 / 1024).toFixed(1) + ' MB';
  log(`\n[+] HOÀN TẤT`);
  log(`    Thư mục: ${OUT} (${mb(dirSize(OUT))})`);
  log(`    File zip: ${ZIP} (${mb(fs.statSync(ZIP).size)})`);
  log(`    Gửi file zip này (qua USB / ổ chia sẻ nội bộ) sang máy khác, giải nén và nhấp đúp ${launcher}.\n`);
}

try {
  main();
} catch (err) {
  console.error(`\n[LỖI] ${err.message}\n`);
  process.exit(1);
}
