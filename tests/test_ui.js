/**
 * test_ui.js - Automated Responsive WebUI & Design Consistency Test Suite
 * Event: "Hùng Vương Concert: GAME ON" - Gate Check-in System
 *
 * Tier 1: Static Code, Palette Consistency, CSS & DOM Rule Verification
 * Tier 2: Real Headless Browser Runtime Verification via Chrome DevTools Protocol (CDP)
 */

const fs = require('fs');
const path = require('path');
const http = require('http');
const os = require('os');
const { spawn } = require('child_process');
const express = require('express');
const QRCode = require('qrcode');

const PROJECT_DIR = fs.existsSync(path.join(__dirname, 'server.js')) ? path.resolve(__dirname) : path.resolve(__dirname, '..');
const INDEX_HTML_PATH = path.join(PROJECT_DIR, 'public', 'index.html');
const TEST_QR_HTML_PATH = path.join(PROJECT_DIR, 'public', 'test-qr.html');
const SCREENSHOT_DIR = path.join(PROJECT_DIR, 'data', 'screenshots');

let totalTests = 0;
let passedTests = 0;

function assert(condition, message) {
  totalTests++;
  if (!condition) {
    console.error(`  ❌ THẤT BẠI: ${message}`);
    throw new Error(`Assertion failed: ${message}`);
  }
  console.log(`  ✔ ĐẠT: ${message}`);
  passedTests++;
}

// =====================================================================
// TIER 1: STATIC CODE, DESIGN PALETTE, CSS & DOM RULE VERIFICATION
// =====================================================================

console.log('\n===============================================================');
console.log('🚀 BẮT ĐẦU CHẠY BỘ KIỂM THỬ GIAO DIỆN TỰ ĐỘNG (test_ui.js)');
console.log('Sự kiện: Hùng Vương Concert: GAME ON');
console.log('===============================================================\n');

console.log('[TIER 1] Kiểm tra phân tích tĩnh mã nguồn HTML / CSS / DOM...');

if (!fs.existsSync(INDEX_HTML_PATH)) {
  console.error('Không tìm thấy file public/index.html');
  process.exit(1);
}

const indexHtml = fs.readFileSync(INDEX_HTML_PATH, 'utf8');
const testQrHtml = fs.readFileSync(TEST_QR_HTML_PATH, 'utf8');

// [TEST U1] Viewport Meta Tag & Mobile Compatibility
console.log('\n[TEST U1] Kiểm tra Viewport Meta Tag & Cấu hình Mobile...');
assert(/<meta\s+name=["']viewport["']\s+content=["'][^"']*width=device-width[^"']*["']/i.test(indexHtml),
  'Meta viewport cấu hình width=device-width cho mobile');
assert(/initial-scale=1\.0/i.test(indexHtml),
  'Meta viewport cấu hình initial-scale=1.0');
console.log('👉 Test U1: HOÀN THÀNH XUẤT SẮC');

// [TEST U2] Offline Purity & DOM Invariants
console.log('\n[TEST U2] Kiểm tra tính độc lập Offline (R2) & Bảo toàn DOM ID...');
const externalCdnPattern = /https?:\/\/(?!localhost|127\.0\.0\.1|192\.168\.1\.10)/i;
assert(!externalCdnPattern.test(indexHtml),
  'Trang index.html KHÔNG chứa bất kỳ link CDN / internet / HTTP(S) bên ngoài nào');
assert(!fs.existsSync(path.join(PROJECT_DIR, 'public', 'admin.html')),
  'Trang admin.html rời đã được gỡ bỏ (gộp toàn bộ quản trị vào index.html)');
assert(!indexHtml.includes('fonts.googleapis.com'),
  'index.html không gọi Google Fonts');
assert(!indexHtml.includes('.mp3') && !indexHtml.includes('.wav'),
  'index.html dùng WebAudio thuần, không tải file mp3/wav');

const qrLibPath = path.join(PROJECT_DIR, 'public', 'html5-qrcode.min.js');
assert(fs.existsSync(qrLibPath) && fs.statSync(qrLibPath).size > 100000,
  'Thư viện html5-qrcode.min.js tồn tại cục bộ đầy đủ (>100KB)');

const REQUIRED_DOM_IDS = [
  'card-all', 'card-checked', 'card-unchecked',
  'stat-all', 'stat-checked', 'stat-unchecked',
  'btn-open-scanner', 'btn-reload', 'search-input', 'search-clear-btn',
  'tickets-table-body', 'page-info', 'page-controls',
  'ticket-modal', 'm-code', 'm-name', 'm-email', 'm-phone',
  'm-issued', 'm-order', 'm-payment', 'm-label-type',
  'm-status', 'm-checked-at', 'm-note',
  'tools-toolbar', 'btn-import', 'btn-recent-scans', 'btn-export-db', 'btn-clear-all',
  'import-modal', 'note-modal', 'recent-scans-modal', 'clear-all-modal',
  'status-dropdown-menu', 'status-confirm-modal',
  'scanner-overlay', 'camera-reader', 'btn-torch',
  'scan-result-card', 'scan-res-title', 'scan-res-note', 'scan-res-info',
  'scan-next-popup', 'offline-alert', 'toast'
];

REQUIRED_DOM_IDS.forEach(id => {
  assert(indexHtml.includes(`id="${id}"`) || indexHtml.includes(`id='${id}'`),
    `DOM ID bảo toàn: #${id}`);
});
console.log('👉 Test U2: HOÀN THÀNH XUẤT SẮC');

// [TEST U3] Design System Consistency (Crimson #AF1C2B & Blush #FCF1F2)
console.log('\n[TEST U3] Kiểm tra đồng bộ bộ nhận diện GAME ON (Đỏ Crimson & Hồng Blush)...');
assert(indexHtml.includes('#FCF1F2') && indexHtml.includes('#AF1C2B'),
  'Trang chính index.html sử dụng chuẩn nền #FCF1F2 và đỏ #AF1C2B');
assert(testQrHtml.includes('#FCF1F2') && testQrHtml.includes('#AF1C2B'),
  'Trang QR mẫu test-qr.html đồng bộ chuẩn nền #FCF1F2 và đỏ #AF1C2B');
assert(indexHtml.includes('Cổng soát vé') && indexHtml.includes('tools-toolbar') && indexHtml.includes('import-modal') &&
  !indexHtml.includes('admin-pin-modal') && !indexHtml.includes('btn-admin-toggle'),
  'Trang chính duy nhất tích hợp đủ "Cổng soát vé" + Nhập file, Ghi chú, Xóa vé, Backup & KHÔNG còn tính năng Quản trị / PIN rời');
console.log('👉 Test U3: HOÀN THÀNH XUẤT SẮC');

// [TEST U4] Responsive CSS Media Queries & Mobile Layout
console.log('\n[TEST U4] Kiểm tra Responsive Media Queries & Layout Mobile...');
assert(/@media\s*\([^)]*max-width:\s*768px[^)]*\)/i.test(indexHtml),
  'CSS chứa @media query cho Tablet/Mobile (<= 768px)');
assert(/grid-template-columns:\s*repeat\(3,\s*1fr\)/i.test(indexHtml),
  'Thẻ thống kê trên Mobile dùng 3-column equal grid (repeat(3, 1fr)) nằm gọn 1 hàng');
assert(indexHtml.includes('-webkit-overflow-scrolling: touch') || indexHtml.includes('overflow-x: auto'),
  'Bảng vé hỗ trợ cuộn mượt không vỡ layout trên mobile');
console.log('👉 Test U4: HOÀN THÀNH XUẤT SẮC');

// [TEST U5] Modal Dialog Responsive Rules & Viewport Fit
console.log('\n[TEST U5] Kiểm tra Viewport-Fitted Modals...');
assert(/max-height:\s*calc\(100vh\s*-\s*\d+px\)/i.test(indexHtml),
  'Modal box giới hạn max-height tính theo 100vh tránh tràn màn hình điện thoại');
assert(/\.modal-body\s*\{[^}]*overflow-y:\s*auto/i.test(indexHtml),
  '.modal-body kích hoạt cuộn dọc nội bộ (overflow-y: auto) để bảo vệ header/footer không bị che');
assert(/\.modal-box\s*\{[^}]*display:\s*flex[^}]*flex-direction:\s*column/i.test(indexHtml),
  '.modal-box dùng layout flex column chuẩn');
console.log('👉 Test U5: HOÀN THÀNH XUẤT SẮC');

// [TEST U6] Touch Target Ergonomics & Camera Overlay Styles
console.log('\n[TEST U6] Kiểm tra Touch Target (>=44px) & Scanner Ergonomics...');
assert(/@media\s*\([^)]*max-width:\s*768px[^)]*\)[\s\S]*\.badge-status\s*\{[^}]*min-height:\s*44px/i.test(indexHtml),
  'Badge trạng thái vé trên Mobile đạt diện tích chạm chuẩn ngón tay (min-height: 44px)');
assert(!indexHtml.includes('⚡'), 'Nút Flash dùng icon SVG đồng bộ, không còn emoji ⚡');
assert(!/<th>Cổng<\/th>/.test(indexHtml), 'Lịch sử quét đã bỏ cột "Cổng"');
assert(indexHtml.includes('scanner-controls-bar') || indexHtml.includes('btn-scanner-btn'),
  'Giao diện Scanner có thanh điều khiển ngón cái (Thumb-zone control bar)');
assert(indexHtml.includes('env(safe-area-inset-bottom') || indexHtml.includes('safe-area'),
  'Giao diện Scanner và màn hình hỗ trợ vùng an toàn safe-area-inset');
console.log('👉 Test U6: HOÀN THÀNH XUẤT SẮC');

// =====================================================================
// TIER 2: REAL HEADLESS BROWSER RUNTIME VERIFICATION (CDP)
// =====================================================================

console.log('\n===============================================================');
console.log('[TIER 2] Kiểm thử giao diện thực tế qua Headless Chromium (CDP)...');
console.log('===============================================================');

function findBrowserBinary() {
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

const browserPath = findBrowserBinary();

if (!browserPath) {
  console.warn('⚠ Không tìm thấy binary Chrome hoặc Edge trên hệ thống host. Bỏ qua Tier 2 runtime.');
  finishSuite();
} else {
  runTier2CDP(browserPath);
}

async function runTier2CDP(binPath) {
  let serverInstance = null;
  let browserProcess = null;
  let wsClient = null;
  const tmpUserDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hvc_cdp_ui_'));

  try {
    // 1. Khởi chạy Mock Express Server trên cổng tự do (Port 0)
    console.log('\n[TEST U7] Khởi động Server thử nghiệm & Trình duyệt Headless...');
    const app = express();
    app.use(express.static(path.join(PROJECT_DIR, 'public')));
    app.use(express.json());

    // Mock endpoints cho test UI
    app.get('/api/stats', (req, res) => {
      res.json({
        all: 5, checked: 2, unchecked: 3, total: 5, totalAll: 5, remaining: 3,
        by_gate: { 'Cổng chính': 2 },
        recent_scans: [
          { at: '2026-11-25T00:31:44+07:00', code: 'HVC-DEMO04-1004', name: 'Nguyễn Hoàng Nam', gate: 'Cổng chính', result: 'OK' }
        ]
      });
    });

    app.get('/api/tickets', (req, res) => {
      res.json({
        total: 5,
        page: 1,
        limit: 8,
        totalPages: 1,
        tickets: [
          { stt: 1, code: 'HVC-DEMO04-1004', name: 'Nguyễn Hoàng Nam', email: 'nam.nh@example.com', issuedAt: '2026-11-09T11:10:25+07:00', label: 'Vé 1/2', checkedIn: 1, checkedAt: '2026-11-25T00:31:44+07:00', note: 'voucher' },
          { stt: 2, code: 'HVC-DEMO03-1003', name: 'Lê Văn Hùng', email: 'hung.lv@example.com', issuedAt: '2026-11-11T09:20:45+07:00', label: 'Vé 1/1', checkedIn: 1, checkedAt: '2026-11-14T18:05:30+07:00', note: 'khách VIP' },
          { stt: 3, code: 'HVC-DEMO05-1005', name: 'Trần Thị Mai', email: 'mai.tt@example.com', issuedAt: '2026-11-05T21:19:08+07:00', label: 'Vé 1/1', checkedIn: 0, checkedAt: null, note: 'voucher nước' },
          { stt: 4, code: 'HVC-DEMO01-1001', name: 'Nguyễn Hoàng Nam', email: 'nam.nh@example.com', issuedAt: '2026-11-09T11:10:25+07:00', label: 'Vé 2/2', checkedIn: 0, checkedAt: null, note: 'quà tặng áo' },
          { stt: 5, code: 'HVC-DEMO02-1002', name: 'Phạm Quốc Tuấn', email: 'tuan.pq@example.com', issuedAt: '2026-11-10T14:35:12+07:00', label: 'Vé 1/1', checkedIn: 0, checkedAt: null, note: '' }
        ]
      });
    });

    app.post('/api/import', (req, res) => {
      res.json({ success: true, status: 'OK', countTotal: 5, message: 'Nhập thành công' });
    });

    app.post('/api/undo', (req, res) => {
      res.json({ status: 'OK', code: req.body && req.body.code, message: 'Đã hoàn tác' });
    });

    app.post('/api/tickets/:code/note', (req, res) => {
      res.json({ success: true, status: 'OK', code: req.params.code, note: (req.body && req.body.note) || '' });
    });

    app.get('/api/tickets/:code', (req, res) => {
      res.json({
        code: req.params.code,
        name: 'Nguyễn Hoàng Nam',
        email: 'nam.nh@example.com',
        phone: '0912345678',
        issuedAt: '2026-11-09T11:10:25+07:00',
        orderId: 'ORD-000000001',
        paymentInfo: 'PAYOS_AUTO',
        label: 'Vé 1/2',
        type: 'Vé Điện Tử (Player Pass QR)',
        checkedIn: 1,
        checkedAt: '2026-11-25T00:31:44+07:00',
        note: 'voucher'
      });
    });

    app.post('/api/manual-checkin', (req, res) => {
      res.json({ status: 'OK', message: 'Cập nhật thành công' });
    });

    app.delete('/api/tickets/:code', (req, res) => {
      res.json({ success: true, status: 'OK', code: req.params.code, message: `Đã xóa vé ${req.params.code}` });
    });

    app.delete('/api/tickets', (req, res) => {
      res.json({ success: true, status: 'OK', deletedTickets: 5, message: 'Đã xóa toàn bộ 5 vé' });
    });

    app.post('/api/scan', (req, res) => {
      const code = ((req.body && req.body.code) || '').trim().toUpperCase();
      if (code === 'HVC-DEMO05-1005') {
        res.json({
          status: 'OK',
          valid: true,
          code,
          name: 'Trần Thị Mai',
          label: 'Vé 1/2',
          orderRemaining: 1,
          note: 'voucher nước',
          message: 'Thành công!'
        });
      } else {
        res.json({ status: 'INVALID', valid: false, code, message: 'Mã vé không tồn tại' });
      }
    });

    serverInstance = await new Promise((resolve) => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
    });
    const serverPort = serverInstance.address().port;
    const serverUrl = `http://127.0.0.1:${serverPort}/`;
    assert(serverPort > 0, `Server test Express khởi chạy thành công tại ${serverUrl}`);

    const cdpPort = 9600 + Math.floor(Math.random() * 200);
    browserProcess = spawn(binPath, [
      '--headless=new',
      `--remote-debugging-port=${cdpPort}`,
      `--user-data-dir=${tmpUserDataDir}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-gpu',
      'about:blank'
    ]);

    let pageTarget = null;
    for (let i = 0; i < 30; i++) {
      await new Promise(r => setTimeout(r, 200));
      try {
        const resp = await fetch(`http://127.0.0.1:${cdpPort}/json`);
        if (resp.ok) {
          const pages = await resp.json();
          if (pages && pages.length > 0 && pages[0].webSocketDebuggerUrl) {
            pageTarget = pages[0];
            break;
          }
        }
      } catch (e) {}
    }
    assert(pageTarget !== null, `Trình duyệt headless (${path.basename(binPath)}) sẵn sàng kết nối CDP`);

    wsClient = new WebSocket(pageTarget.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      wsClient.onopen = resolve;
      wsClient.onerror = reject;
    });

    let msgId = 1;
    function sendCdp(method, params = {}) {
      return new Promise((resolve, reject) => {
        const id = msgId++;
        const handler = (evt) => {
          try {
            const data = JSON.parse(evt.data);
            if (data.id === id) {
              wsClient.removeEventListener('message', handler);
              if (data.error) reject(data.error);
              else resolve(data.result);
            }
          } catch (e) {}
        };
        wsClient.addEventListener('message', handler);
        wsClient.send(JSON.stringify({ id, method, params }));
      });
    }

    async function evalJs(expr) {
      const res = await sendCdp('Runtime.evaluate', {
        expression: expr,
        returnByValue: true,
        awaitPromise: true
      });
      if (res.exceptionDetails) {
        throw new Error(res.exceptionDetails.text || 'JS Evaluation Exception');
      }
      return res.result ? res.result.value : undefined;
    }

    await sendCdp('Page.enable');
    await sendCdp('Runtime.enable');
    await sendCdp('DOM.enable');

    if (!fs.existsSync(SCREENSHOT_DIR)) {
      fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
    }

    console.log('👉 Test U7: HOÀN THÀNH XUẤT SẮC');

    // [TEST U8] Desktop Layout (1280x800) - Crimson & Blush Mockup Fidelity
    console.log('\n[TEST U8] Kiểm tra hiển thị trang chính trên Máy tính (Desktop 1280x800)...');
    await sendCdp('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 800,
      deviceScaleFactor: 1,
      mobile: false
    });

    await sendCdp('Page.navigate', { url: serverUrl });
    await new Promise(r => setTimeout(r, 1200));

    const desktopScrollWidth = await evalJs('document.documentElement.scrollWidth');
    assert(desktopScrollWidth <= 1280, `Desktop (1280px) không có thanh cuộn ngang trang (scrollWidth = ${desktopScrollWidth})`);

    const paletteCheck = await evalJs(`(() => {
      const bodyBg = window.getComputedStyle(document.body).backgroundColor;
      const headerBg = window.getComputedStyle(document.querySelector('header')).backgroundColor;
      const thBg = window.getComputedStyle(document.querySelector('th')).backgroundColor;
      const visibleThCount = Array.from(document.getElementById('tickets-table-body').closest('table').querySelectorAll('thead th'))
        .filter(th => window.getComputedStyle(th).display !== 'none').length;
      return { bodyBg, headerBg, thBg, visibleThCount };
    })()`);
    assert(paletteCheck.bodyBg === 'rgb(252, 241, 242)', `Màu nền trang khớp mockup #FCF1F2 (${paletteCheck.bodyBg})`);
    assert(paletteCheck.headerBg === 'rgb(175, 28, 43)', `Màu banner header khớp mockup #AF1C2B (${paletteCheck.headerBg})`);
    assert(paletteCheck.thBg === 'rgb(175, 28, 43)', `Màu header bảng khớp mockup #AF1C2B (${paletteCheck.thBg})`);
    assert(paletteCheck.visibleThCount === 10, `Bảng vé trang chính hiển thị đủ 10 cột trực tiếp (thực tế: ${paletteCheck.visibleThCount})`);

    const unifiedToolbarCheck = await evalJs(`(() => {
      const toolsToolbar = document.getElementById('tools-toolbar');
      const gateSelect = document.getElementById('gate-select');
      const adminPinModal = document.getElementById('admin-pin-modal');
      const adminToggleBtn = document.getElementById('btn-admin-toggle');
      const rowDeleteBtns = document.querySelectorAll('#tickets-table-body .btn-row-delete').length;
      const noteAddBtns = document.querySelectorAll('#tickets-table-body .note-add-btn').length;
      const checkedBadges = Array.from(document.querySelectorAll('#tickets-table-body .badge-checked'));
      const statusHaveDropdown = checkedBadges.length === 2 && checkedBadges.every(el => el.innerText.includes('▼'));
      const pills = Array.from(document.querySelectorAll('#tickets-table-body .note-pill')).map(el => el.innerText.trim());
      return {
        toolbarVisible: toolsToolbar && window.getComputedStyle(toolsToolbar).display !== 'none',
        noGateSelect: gateSelect === null,
        noAdminPinModal: adminPinModal === null,
        noAdminToggle: adminToggleBtn === null,
        rowDeleteBtns,
        noteAddBtns,
        statusHaveDropdown,
        pills
      };
    })()`);
    assert(unifiedToolbarCheck.toolbarVisible && unifiedToolbarCheck.noGateSelect &&
      unifiedToolbarCheck.noAdminPinModal && unifiedToolbarCheck.noAdminToggle &&
      unifiedToolbarCheck.rowDeleteBtns === 5 && unifiedToolbarCheck.noteAddBtns === 1 && unifiedToolbarCheck.statusHaveDropdown,
      'Trang chính hiển thị trực tiếp thanh công cụ, nút xóa từng vé (5 dòng), sửa ghi chú & 1 cổng duy nhất (không có tính năng quản trị / PIN)');

    const statusDropdownFlow = await evalJs(`(() => {
      const uncheckedBadge = document.querySelector('#tickets-table-body .badge-unchecked');
      const checkedBadge = document.querySelector('#tickets-table-body .badge-checked');
      if (!uncheckedBadge || !checkedBadge) return { ok: false };

      // 1. Nhấp vào ô Chưa soát -> mở dropdown liệt kê 2 lựa chọn
      uncheckedBadge.click();
      const menu = document.getElementById('status-dropdown-menu');
      const menuOpenForUnchecked = window.getComputedStyle(menu).display === 'flex';
      const opt0Text = document.getElementById('status-opt-unchecked').textContent.trim();
      const opt1Text = document.getElementById('status-opt-checked').textContent.trim();
      const opt0Active = document.getElementById('status-opt-unchecked').classList.contains('active');

      // 2. Chọn lại "Chưa soát" -> đóng menu mà KHÔNG bật hộp hỏi xác nhận
      document.getElementById('status-opt-unchecked').click();
      const noConfirmOnSame = window.getComputedStyle(document.getElementById('status-confirm-modal')).display === 'none';

      // 3. Mở lại & chọn chuyển sang "Đã soát" -> bật modal hỏi xác nhận
      uncheckedBadge.click();
      document.getElementById('status-opt-checked').click();
      const confirmModal = document.getElementById('status-confirm-modal');
      const confirmShownOnSwitch = window.getComputedStyle(confirmModal).display === 'flex';
      const confirmText = document.getElementById('status-confirm-message').innerText;
      document.getElementById('btn-cancel-status-change').click();

      // 4. Nhấp vào ô Đã soát -> cũng list ra danh sách Đã soát / Chưa soát
      checkedBadge.click();
      const menuOpenForChecked = window.getComputedStyle(menu).display === 'flex';
      const opt1Active = document.getElementById('status-opt-checked').classList.contains('active');
      document.getElementById('status-opt-unchecked').click();
      const confirmShownForCheckedToUnchecked = window.getComputedStyle(confirmModal).display === 'flex';
      document.getElementById('btn-cancel-status-change').click();

      return {
        ok: true,
        menuOpenForUnchecked,
        opt0Text,
        opt1Text,
        opt0Active,
        noConfirmOnSame,
        confirmShownOnSwitch,
        confirmText,
        menuOpenForChecked,
        opt1Active,
        confirmShownForCheckedToUnchecked
      };
    })()`);
    assert(statusDropdownFlow.ok && statusDropdownFlow.menuOpenForUnchecked && statusDropdownFlow.menuOpenForChecked &&
      statusDropdownFlow.opt0Text.includes('Chưa soát') && statusDropdownFlow.opt1Text.includes('Đã soát') &&
      statusDropdownFlow.opt0Active && statusDropdownFlow.opt1Active && statusDropdownFlow.noConfirmOnSame &&
      statusDropdownFlow.confirmShownOnSwitch && statusDropdownFlow.confirmShownForCheckedToUnchecked,
      `Nhấp vào cột Trạng thái mở danh sách "Chưa soát / Đã soát"; chỉ hỏi xác nhận khi chuyển đổi trạng thái (debug=${JSON.stringify(statusDropdownFlow)})`);
    assert(unifiedToolbarCheck.pills.some(p => p.includes('voucher')) && unifiedToolbarCheck.pills.some(p => p.includes('khách VIP')),
      `Trang chính hiển thị đầy đủ badge Ghi chú có thể chỉnh sửa (${unifiedToolbarCheck.pills.join(' | ')})`);

    const tableFit = await evalJs(`(async () => {
      const row = document.querySelector('#tickets-table-body tr');
      row.querySelector('.col-email').textContent = 'khach.hang.co.email.rat.dai.de.kiem.tra@example.com';
      row.querySelector('.col-name span').textContent = 'Nguyễn Ngọc Mai Khôi Phương';
      const pill = document.querySelector('#tickets-table-body .note-pill');
      if (pill) pill.textContent = '🏷 quà tặng áo, voucher nước, khách VIP';
      const res = [];
      for (const w of [1280, 1425]) {
        document.body.style.width = w + 'px';
        await new Promise(r => setTimeout(r, 80));
        const c = document.querySelector('.table-container');
        const card = document.querySelector('.table-card').getBoundingClientRect();
        const table = document.querySelector('.tickets-table').getBoundingClientRect();
        res.push({ w, fits: c.scrollWidth <= c.clientWidth + 1 && table.right <= card.right + 1 });
      }
      document.body.style.width = '';
      return res;
    })()`);
    assert(tableFit.every(r => r.fits), `Bảng vé desktop không tràn khung kể cả với email/ghi chú dài (${JSON.stringify(tableFit)})`);
    await evalJs('loadTickets()');
    await new Promise(r => setTimeout(r, 300));

    const statAllVal = await evalJs("document.getElementById('stat-all').innerText");
    assert(statAllVal === '5', `Thẻ đếm "Tất cả" hiển thị đúng dữ liệu API: ${statAllVal}`);

    const tableRowsCount = await evalJs("document.querySelectorAll('#tickets-table-body tr').length");
    assert(tableRowsCount === 5, `Bảng vé render đủ 5 dòng dữ liệu (thực tế: ${tableRowsCount})`);

    const desktopShot = await sendCdp('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SCREENSHOT_DIR, 'ui_desktop.png'), Buffer.from(desktopShot.data, 'base64'));
    assert(fs.existsSync(path.join(SCREENSHOT_DIR, 'ui_desktop.png')),
      'Đã xuất ảnh chụp giao diện Desktop: data/screenshots/ui_desktop.png');
    console.log('👉 Test U8: HOÀN THÀNH XUẤT SẮC');

    // [TEST U9] Mobile Layout (375x667)
    console.log('\n[TEST U9] Kiểm tra hiển thị màn hình Điện thoại (Mobile 375x667)...');
    await sendCdp('Emulation.setDeviceMetricsOverride', {
      width: 375,
      height: 667,
      deviceScaleFactor: 2,
      mobile: true
    });
    await new Promise(r => setTimeout(r, 600));

    const mobileScrollWidth = await evalJs('document.documentElement.scrollWidth');
    assert(mobileScrollWidth <= 375, `Mobile (375px) hoàn toàn KHÔNG bị tràn ngang vỡ layout (scrollWidth = ${mobileScrollWidth})`);

    const cardsAlignment = await evalJs(`(() => {
      const a = document.getElementById('card-all').getBoundingClientRect();
      const b = document.getElementById('card-checked').getBoundingClientRect();
      const c = document.getElementById('card-unchecked').getBoundingClientRect();
      return {
        sameRow: Math.abs(a.top - b.top) < 4 && Math.abs(b.top - c.top) < 4
      };
    })()`);
    assert(cardsAlignment.sameRow, `3 thẻ thống kê trên mobile nằm thẳng hàng trên 1 dòng duy nhất`);

    const badgeHeight = await evalJs(`(() => {
      const b = document.querySelector('.badge-status');
      return b ? b.getBoundingClientRect().height : 0;
    })()`);
    assert(badgeHeight >= 40, `Touch target của nút trạng thái đạt chuẩn cảm ứng ngón tay (chiều cao: ${badgeHeight}px >= 40px)`);

    const mobileCardCheck = await evalJs(`(() => {
      // Điện thoại: công cụ dữ liệu (Nhập file, Lịch sử, Backup, Xóa tất cả) gom vào menu ⋮, không nằm lộ trên trang
      const hiddenTools = ['btn-import', 'btn-recent-scans', 'btn-export-db', 'btn-clear-all']
        .every(id => document.getElementById(id).getBoundingClientRect().width === 0);
      const moreBtn = document.getElementById('btn-more-menu');
      const moreRect = moreBtn.getBoundingClientRect();
      moreBtn.click();
      const sheet = document.getElementById('more-menu-sheet');
      const sheetOpen = window.getComputedStyle(sheet).display === 'flex';
      const menuItemsOk = ['menu-import', 'menu-recent-scans', 'menu-export-db', 'menu-clear-all']
        .every(id => { const r = document.getElementById(id).getBoundingClientRect(); return r.height >= 44 && r.right <= 375; });
      closeMoreMenu();
      const toolsOneRow = hiddenTools && moreRect.width >= 40 && moreRect.right <= 375 && sheetOpen && menuItemsOk &&
        window.getComputedStyle(sheet).display === 'none';

      // Nút Cổng soát vé cố định ở đáy màn hình
      const scanRect = document.getElementById('btn-open-scanner').getBoundingClientRect();
      const scanFixedBottom = scanRect.bottom <= window.innerHeight && scanRect.bottom >= window.innerHeight - 90 && scanRect.height >= 48;

      const firstRow = document.querySelector('#tickets-table-body tr');
      const codeRect = firstRow.querySelector('.ticket-code-link').getBoundingClientRect();
      const statusRect = firstRow.querySelector('.badge-status').getBoundingClientRect();
      const delRect = firstRow.querySelector('.btn-row-delete').getBoundingClientRect();
      const allVisibleInViewport = codeRect.width > 0 && codeRect.right <= 375 &&
        statusRect.width > 0 && statusRect.right <= 375 &&
        delRect.width === 0;
      const plainRows = Array.from(document.querySelectorAll('#tickets-table-body tr')).filter(r => !r.querySelector('.note-pill'));
      const compactRows = plainRows.length > 0 && plainRows.every(r => r.getBoundingClientRect().height <= 72) &&
        Array.from(document.querySelectorAll('#tickets-table-body tr')).every(r => r.getBoundingClientRect().height <= 120);

      const rowHeights = Array.from(document.querySelectorAll('#tickets-table-body tr')).map(r => Math.round(r.getBoundingClientRect().height));
      return { toolsOneRow, allVisibleInViewport: allVisibleInViewport && compactRows, scanFixedBottom, rowHeights };
    })()`);
    const mobileShot = await sendCdp('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SCREENSHOT_DIR, 'ui_mobile.png'), Buffer.from(mobileShot.data, 'base64'));
    assert(mobileCardCheck.toolsOneRow, 'Mobile 375px: Nhập file, Lịch sử quét, Backup DB, Xóa tất cả được gom vào menu ⋮ (mở/đóng được, mục chạm >= 44px)');
    assert(mobileCardCheck.scanFixedBottom, 'Mobile 375px: nút "Cổng soát vé" cố định ở đáy màn hình, cao >= 48px');
    assert(mobileCardCheck.allVisibleInViewport, `Thẻ vé Mobile gọn (không ghi chú <= 72px, có ghi chú <= 120px): hiện Mã vé & Trạng thái trong khung 375px, ẩn nút Xóa (xóa trong màn chi tiết) (chiều cao thẻ: ${mobileCardCheck.rowHeights.join(', ')}px)`);

    assert(fs.existsSync(path.join(SCREENSHOT_DIR, 'ui_mobile.png')),
      'Đã xuất ảnh chụp giao diện Mobile: data/screenshots/ui_mobile.png');

    // Kiểm tra nút Tải lại trên Mobile (cả online và offline)
    const reloadOk = await evalJs(`(async () => {
      const btn = document.getElementById('btn-reload');
      if (!btn) return false;
      btn.click();
      const toast = document.getElementById('toast');
      for (let i = 0; i < 20; i++) {
        await new Promise(r => setTimeout(r, 50));
        if (toast && toast.style.display === 'block' && toast.className === 'success') break;
      }
      const onlineOk = btn.innerText.includes('Tải lại') && toast && toast.style.display === 'block' && toast.className === 'success';

      // Giả lập mất kết nối -> Tải lại không được báo xanh giả
      const origFetch = window.fetch;
      window.fetch = () => Promise.reject(new Error('Network offline'));
      await refreshDashboard();
      const offlineOk = document.getElementById('offline-alert').style.display === 'block' && toast.className === 'error';
      window.fetch = origFetch;
      await Promise.all([loadStats(), loadTickets()]);
      return onlineOk && offlineOk;
    })()`);
    assert(reloadOk, 'Nút "Tải lại" hoạt động chuẩn xác khi online lẫn khi mất kết nối máy chủ');
    console.log('👉 Test U9: HOÀN THÀNH XUẤT SẮC');

    // [TEST U10] Modal Interactive Opening, Fitting, and Closing on Mobile
    console.log('\n[TEST U10] Kiểm tra mở Modal chi tiết vé & Bounding Box trong Viewport Mobile...');
    await evalJs("viewTicketDetail('HVC-DEMO04-1004')");
    await new Promise(r => setTimeout(r, 400));

    const modalState = await evalJs(`(() => {
      const modal = document.getElementById('ticket-modal');
      const box = modal.querySelector('.modal-box');
      const body = modal.querySelector('.modal-body');
      const rect = box.getBoundingClientRect();
      const bodyComputed = window.getComputedStyle(body);
      return {
        display: window.getComputedStyle(modal).display,
        boxWidth: rect.width,
        boxHeight: rect.height,
        windowWidth: window.innerWidth,
        windowHeight: window.innerHeight,
        overflowY: bodyComputed.overflowY,
        code: document.getElementById('m-code').innerText
      };
    })()`);

    assert(modalState.display === 'flex', 'Modal chi tiết hiển thị (display: flex)');
    assert(modalState.code === 'HVC-DEMO04-1004', `Thông tin mã vé trong modal chính xác: ${modalState.code}`);
    assert(modalState.boxWidth <= modalState.windowWidth,
      `Chiều rộng modal (${modalState.boxWidth}px) không tràn màn hình mobile (${modalState.windowWidth}px)`);
    assert(modalState.boxHeight <= modalState.windowHeight,
      `Chiều cao modal (${modalState.boxHeight}px) nằm trọn trong viewport (${modalState.windowHeight}px)`);
    assert(modalState.overflowY === 'auto',
      'Thân modal có overflow-y: auto giúp cuộn mượt khi nội dung dài');

    const copyCheck = await evalJs(`(async () => {
      let copiedText = '';
      if (!navigator.clipboard) navigator.clipboard = {};
      navigator.clipboard.writeText = async (txt) => { copiedText = txt; };
      document.getElementById('m-code').click();
      await new Promise(r => setTimeout(r, 80));
      const toastText = document.getElementById('toast').innerText;
      const hasCopiedClass = document.getElementById('m-code').classList.contains('copied');
      return { copiedText, toastText, hasCopiedClass };
    })()`);
    assert(copyCheck.copiedText === 'HVC-DEMO04-1004' && copyCheck.hasCopiedClass &&
      copyCheck.toastText.includes('HVC-DEMO04-1004'),
      `Nhấp vào mã vé trong bảng Chi tiết vé tự động sao chép đúng mã (${copyCheck.copiedText})`);

    const modalShot = await sendCdp('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SCREENSHOT_DIR, 'ui_mobile_modal.png'), Buffer.from(modalShot.data, 'base64'));

    const backdropCloseCheck = await evalJs(`(() => {
      const box = document.querySelector('#ticket-modal .modal-box');
      if (box) box.click();
      const stayedOpenOnInsideClick = document.getElementById('ticket-modal').style.display === 'flex';
      document.getElementById('ticket-modal').click();
      const closedOnBackdropClick = document.getElementById('ticket-modal').style.display === 'none';
      return { stayedOpenOnInsideClick, closedOnBackdropClick };
    })()`);
    assert(backdropCloseCheck.stayedOpenOnInsideClick && backdropCloseCheck.closedOnBackdropClick,
      'Nhấp bên ngoài bảng Chi tiết mã vé tự đóng modal (nhấp bên trong vẫn giữ nguyên)');
    console.log('👉 Test U10: HOÀN THÀNH XUẤT SẮC');

    // [TEST U13] Kiểm thử Tốc độ Quét Camera QR & Tính năng Đèn Flash trên Mobile (375x667)
    console.log('\n[TEST U13] Kiểm tra Tốc độ Quét Camera QR & Đèn Flash (CDP Real Canvas Stream)...');
    const qrTestDataUrl = await QRCode.toDataURL('HVC-DEMO05-1005', { width: 220, margin: 2 });
    const scannerPerf = await evalJs(`(async () => {
      const qrImg = new Image();
      qrImg.src = ${JSON.stringify(qrTestDataUrl)};
      await new Promise((r) => { qrImg.onload = r; });

      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 480;
      const ctx = canvas.getContext('2d');
      let showQr = false;
      const drawLoop = () => {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, 640, 480);
        if (showQr) {
          ctx.drawImage(qrImg, 320 - 110, 240 - 110, 220, 220);
        }
      };
      drawLoop();
      if (window.__testFrameTimer) clearInterval(window.__testFrameTimer);
      window.__testFrameTimer = setInterval(drawLoop, 33);
      const stream = canvas.captureStream(30);
      const track = stream.getVideoTracks()[0];

      const torchCalls = [];
      track.getCapabilities = () => ({ torch: true, focusMode: ['continuous'], deviceId: 'cam-back' });
      track.getSettings = () => ({ deviceId: 'cam-back', width: 640, height: 480 });
      track.applyConstraints = async (c) => { torchCalls.push(c); };

      if (!navigator.mediaDevices) navigator.mediaDevices = {};
      navigator.mediaDevices.getUserMedia = async () => stream;
      navigator.mediaDevices.enumerateDevices = async () => [
        { kind: 'videoinput', deviceId: 'cam-back', label: 'Back Camera' },
        { kind: 'videoinput', deviceId: 'cam-front', label: 'Front Camera' }
      ];

      document.getElementById('btn-open-scanner').click();

      // Chờ camera khởi động & ổn định kích thước video cover trước khi đo
      for (let i = 0; i < 40; i++) {
        const v = document.querySelector('#camera-reader video');
        if (isCameraScanning && document.getElementById('btn-torch').style.display !== 'none' && v && v.videoWidth > 0 && v.clientWidth > 0) {
          fitScannerVideoCover(v);
          break;
        }
        await new Promise(r => setTimeout(r, 50));
      }

      const torchBtn = document.getElementById('btn-torch');
      const torchVisible = window.getComputedStyle(torchBtn).display !== 'none';
      const ctrlButtons = Array.from(document.querySelectorAll('.scanner-controls-bar .btn-scanner-btn')).map(b => ({
        text: b.innerText.trim(), h: Math.round(b.getBoundingClientRect().height), hasSvg: Boolean(b.querySelector('svg'))
      }));
      const noSwitchCamBtn = document.getElementById('btn-switch-cam') === null;

      // Bật Flash rồi kiểm tra trạng thái
      await toggleTorch();
      const torchOnAfterFirstClick = isTorchOn && torchBtn.classList.contains('torch-active');

      // Tắt Flash rồi kiểm tra
      await toggleTorch();
      const torchOffAfterSecondClick = !isTorchOn && !torchBtn.classList.contains('torch-active');

      // Bật Flash lại để test tự động tắt khi đóng scanner
      await toggleTorch();

      const vid = document.querySelector('#camera-reader video');
      const ratioX = vid ? vid.videoWidth / vid.clientWidth : 0;
      const ratioY = vid ? vid.videoHeight / vid.clientHeight : 0;
      const aspectDiff = Math.abs(ratioX - ratioY);

      // Bắt đầu hiển thị QR code trên camera & đo thời gian giải mã -> Thành công!
      showQr = true;
      const scanStart = performance.now();
      for (let i = 0; i < 60; i++) {
        if (document.getElementById('scan-result-card').style.display === 'flex') break;
        await new Promise(r => setTimeout(r, 25));
      }
      const scanMs = Math.round(performance.now() - scanStart);

      // Đợi animation slideUp (200ms) hoàn tất qua animation frame để kiểm tra khung nút nằm trọn trong viewport
      let popupButtons = [];
      for (let i = 0; i < 30; i++) {
        await new Promise(r => requestAnimationFrame(() => setTimeout(r, 30)));
        popupButtons = Array.from(document.querySelectorAll('#scan-next-popup button')).map(b => {
          const r = b.getBoundingClientRect();
          return { text: b.innerText, top: r.top, bottom: r.bottom, height: r.height };
        });
        if (popupButtons.length === 2 && popupButtons.every(b => b.top >= 0 && b.bottom <= window.innerHeight + 1)) {
          break;
        }
      }
      const resTitle = document.getElementById('scan-res-title').innerText;
      const resInfo = document.getElementById('scan-res-info').innerText + ' | ' + document.getElementById('scan-res-code').innerText;
      const resNote = document.getElementById('scan-res-note').innerText;

      // Thẻ kết quả nằm phía trên, không che khung quét
      const cardRect = document.getElementById('scan-result-card').getBoundingClientRect();
      const targetRect = document.querySelector('.scan-target-box').getBoundingClientRect();
      const cardOverlapPx = Math.max(0, cardRect.bottom - targetRect.top);
      const sessionText = document.getElementById('scanner-session').innerText;

      // Vé có ghi chú: KHÔNG tự quét tiếp, chạm vào thẻ cũng không bỏ qua -> phải bấm "Xác nhận"
      await new Promise(r => setTimeout(r, 2000));
      const card = document.getElementById('scan-result-card');
      card.querySelector('.scan-res-head').click();
      const noteHeld = card.style.display === 'flex' && isScanPaused &&
        document.getElementById('btn-scan-next').innerText.trim() === 'Xác nhận';
      document.getElementById('btn-scan-next').click();
      const autoResumed = noteHeld && card.style.display === 'none' && !isScanPaused;
      await new Promise(r => setTimeout(r, 600));
      const sameCodeIgnored = document.getElementById('scan-result-card').style.display === 'none';

      return {
        isCameraScanning,
        torchVisible,
        ctrlButtons,
        noSwitchCamBtn,
        torchOnAfterFirstClick,
        torchOffAfterSecondClick,
        aspectDiff,
        scanMs,
        resTitle,
        resInfo,
        resNote,
        cardOverlapPx,
        sessionText,
        autoResumed,
        sameCodeIgnored,
        popupButtons,
        windowHeight: window.innerHeight,
        torchCalls
      };
    })()`);

    const scannerShot = await sendCdp('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SCREENSHOT_DIR, 'ui_mobile_scanner.png'), Buffer.from(scannerShot.data, 'base64'));

    // Ảnh chụp thẻ kết quả (hợp lệ + ghi chú, và đã soát) để rà soát giao diện bằng mắt
    for (const [file, opts] of [
      ['ui_mobile_scan_ok.png', "{ ok: true, icon: '✓', title: 'HỢP LỆ', sub: 'Mời vào', note: 'voucher nước', info: 'Trần Thị Mai · Vé 1/2 · còn 1 vé chưa vào', code: 'HVC-DEMO05-1005', autoMs: 60000 }"],
      ['ui_mobile_scan_dup.png', "{ ok: false, icon: '✕', title: 'ĐÃ SOÁT', sub: 'Đã vào lúc 00:48 · 08/12 · Cổng chính', note: '', info: 'Vé 1/1', code: 'HVC-DEMO04-1004', autoMs: 60000 }"]
    ]) {
      await evalJs(`isScanPaused = true; showScanResult(${opts});`);
      await new Promise(r => setTimeout(r, 300));
      const shot = await sendCdp('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(SCREENSHOT_DIR, file), Buffer.from(shot.data, 'base64'));
    }
    await evalJs('confirmNextScan();');

    const autoNoNote = await evalJs(`(async () => {
      isScanPaused = true;
      showScanResult({ ok: true, icon: '✓', title: 'HỢP LỆ', sub: 'Mời vào', note: '', info: 'Vé 1/1', code: 'HVC-TEST', autoMs: 400 });
      const btnText = document.getElementById('btn-scan-next').innerText.trim();
      await new Promise(r => setTimeout(r, 700));
      return { btnText, hidden: document.getElementById('scan-result-card').style.display === 'none', resumed: !isScanPaused };
    })()`);
    assert(autoNoNote.btnText === 'Quét tiếp' && autoNoNote.hidden && autoNoNote.resumed,
      `Vé không có ghi chú tự quét tiếp sau thời gian đếm ngược (${JSON.stringify(autoNoNote)})`);

    await evalJs('closeScanner(); if (window.__testFrameTimer) { clearInterval(window.__testFrameTimer); window.__testFrameTimer = null; }');
    await new Promise(r => setTimeout(r, 200));
    const afterCloseState = await evalJs(`(() => ({
      overlayDisplay: document.getElementById('scanner-overlay').style.display,
      isTorchOn,
      isCameraScanning
    }))()`);

    assert(scannerPerf.isCameraScanning === true, 'Camera scanner khởi động thành công trên mobile 375x667');
    assert(scannerPerf.torchVisible === true, 'Nút Flash hiển thị đúng khi thiết bị hỗ trợ Torch');
    assert(scannerPerf.ctrlButtons.length === 2 && Math.abs(scannerPerf.ctrlButtons[0].h - scannerPerf.ctrlButtons[1].h) < 1 &&
      scannerPerf.ctrlButtons.every(b => b.h >= 48 && b.hasSvg),
      `2 nút Flash & Dừng quét cùng chiều cao (>= 48px) và đều dùng icon SVG (${JSON.stringify(scannerPerf.ctrlButtons)})`);
    assert(scannerPerf.noSwitchCamBtn === true, 'Đã gỡ bỏ nút Đổi Cam khỏi trình quét camera');
    assert(scannerPerf.torchOnAfterFirstClick === true, 'Bật Flash kích hoạt trạng thái sáng (torch-active) và gọi applyConstraints');
    assert(scannerPerf.torchOffAfterSecondClick === true, 'Nhấn lại nút Flash tắt đèn chính xác');
    assert(scannerPerf.aspectDiff < 0.05, `Video giữ đúng tỉ lệ cảm biến chống méo QR (chênh lệch o/s = ${scannerPerf.aspectDiff.toFixed(4)})`);
    assert(scannerPerf.resTitle === 'HỢP LỆ' && scannerPerf.resInfo.includes('HVC-DEMO05-1005') &&
      scannerPerf.resInfo.includes('còn 1 vé chưa vào') && scannerPerf.resNote === 'Ghi chú: voucher nước',
      `Quét thành công mã QR thực tế từ camera stream trong ${scannerPerf.scanMs}ms: "${scannerPerf.resTitle}" (${scannerPerf.resNote})`);
    assert(scannerPerf.scanMs < 1500, `Tốc độ nhận diện & check-in QR đạt chuẩn siêu nhanh (${scannerPerf.scanMs}ms < 1500ms)`);
    assert(scannerPerf.popupButtons.length === 2 && scannerPerf.popupButtons.every(b => b.top >= 0 && b.bottom <= scannerPerf.windowHeight + 1),
      `Hai nút "Quét tiếp" & "Dừng" trong kết quả nằm trọn vẹn trong viewport mobile (${scannerPerf.windowHeight}px, btns=${JSON.stringify(scannerPerf.popupButtons)})`);
    assert(scannerPerf.cardOverlapPx <= 40, `Thẻ kết quả nằm phía trên, gần như không che khung quét (chồng lấn ${scannerPerf.cardOverlapPx}px)`);
    assert(scannerPerf.sessionText === 'Phiên này: 1', `Bộ đếm phiên tăng sau khi quét hợp lệ (${scannerPerf.sessionText})`);
    assert(scannerPerf.autoResumed, 'Vé có ghi chú giữ kết quả trên màn hình đến khi bấm "Xác nhận" (không tự quét tiếp, chạm thẻ không bỏ qua)');
    assert(scannerPerf.sameCodeIgnored, 'QR vừa quét còn trước camera được bỏ qua, không báo "Đã soát" liên tục');
    assert(afterCloseState.overlayDisplay === 'none' && !afterCloseState.isTorchOn && !afterCloseState.isCameraScanning,
      'Đóng scanner tự động tắt đèn Flash và giải phóng luồng camera an toàn');

    // Kiểm tra thêm luồng camera HD 1280x720 (không zoom-in quá khổ) & xử lý thiết bị không hỗ trợ Torch (vd: iPhone Safari)
    const hdAndFallbackPerf = await evalJs(`(async () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1280;
      canvas.height = 720;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#111827';
      ctx.fillRect(0, 0, 1280, 720);
      const hdStream = canvas.captureStream(15);
      const hdTrack = hdStream.getVideoTracks()[0];
      hdTrack.getCapabilities = () => ({ deviceId: 'ios-back' }); // Không có torch capability (mô phỏng iOS Safari)
      hdTrack.getSettings = () => ({ deviceId: 'ios-back', width: 1280, height: 720 });
      hdTrack.applyConstraints = async () => {
        // Mô phỏng đúng hành vi WebIDL của WebKit Safari iOS: bỏ qua im lặng cả constraint { torch: { exact } }
        return;
      };

      navigator.mediaDevices.getUserMedia = async () => hdStream;
      navigator.mediaDevices.enumerateDevices = async () => [{ kind: 'videoinput', deviceId: 'ios-back', label: 'Back Camera' }];

      document.getElementById('btn-open-scanner').click();
      for (let i = 0; i < 40; i++) {
        if (isCameraScanning && document.querySelector('#camera-reader video')?.videoWidth === 1280) break;
        await new Promise(r => setTimeout(r, 50));
      }
      await new Promise(r => setTimeout(r, 100));

      const vid = document.querySelector('#camera-reader video');
      const box = document.getElementById('camera-reader');
      const ratioX = vid ? vid.videoWidth / vid.clientWidth : 0;
      const ratioY = vid ? vid.videoHeight / vid.clientHeight : 0;
      const aspectDiff = Math.abs(ratioX - ratioY);

      // Thử bật Flash khi camera không hỗ trợ torch: không được báo sai sang trạng thái bật
      await toggleTorch();
      const torchRemainedOff = !isTorchOn && !document.getElementById('btn-torch').classList.contains('torch-active');

      const out = {
        aspectDiff,
        vidW: vid ? vid.clientWidth : 0,
        vidH: vid ? vid.clientHeight : 0,
        boxH: box ? box.clientHeight : 0,
        torchRemainedOff
      };
      await closeScanner();
      return out;
    })()`);

    assert(hdAndFallbackPerf.aspectDiff < 0.05,
      `Camera HD 1280x720 giữ nguyên tỉ lệ gốc không méo QR (o/s diff = ${hdAndFallbackPerf.aspectDiff.toFixed(4)})`);
    assert(hdAndFallbackPerf.vidH <= hdAndFallbackPerf.boxH + 2,
      `Camera HD 1280x720 co giãn vừa khung (${hdAndFallbackPerf.vidW}x${hdAndFallbackPerf.vidH}px, boxH=${hdAndFallbackPerf.boxH}px) không bị phóng to mất khung hình`);
    assert(hdAndFallbackPerf.torchRemainedOff === true,
      'Khi trình duyệt không hỗ trợ Torch thật (kể cả WebKit silent no-op), nút Flash không bật sáng giả');

    // Kiểm tra xoay ngang màn hình (Landscape 667x375) khi camera đang mở: video refit + qrRegion căn giữa
    await evalJs(`(async () => {
      const c = document.createElement('canvas');
      c.width = 640; c.height = 480;
      c.getContext('2d').fillRect(0, 0, 640, 480);
      const s = c.captureStream(15);
      const tr = s.getVideoTracks()[0];
      tr.getCapabilities = () => ({ deviceId: 'cam-rot' });
      tr.getSettings = () => ({ deviceId: 'cam-rot', width: 640, height: 480 });
      navigator.mediaDevices.getUserMedia = async () => s;
      document.getElementById('btn-open-scanner').click();
      for (let i = 0; i < 40; i++) {
        if (isCameraScanning) break;
        await new Promise(r => setTimeout(r, 30));
      }
    })()`);
    await sendCdp('Emulation.setDeviceMetricsOverride', {
      width: 667,
      height: 375,
      deviceScaleFactor: 2,
      mobile: true
    });
    await new Promise(r => setTimeout(r, 250));
    const rotateCheck = await evalJs(`(async () => {
      const vid = document.querySelector('#camera-reader video');
      const box = document.getElementById('camera-reader');
      const ratioX = vid ? vid.videoWidth / vid.clientWidth : 0;
      const ratioY = vid ? vid.videoHeight / vid.clientHeight : 0;
      const aspectDiff = Math.abs(ratioX - ratioY);
      const regionCenterOk = html5QrCode && html5QrCode.qrRegion
        ? Math.abs((html5QrCode.qrRegion.x + html5QrCode.qrRegion.width / 2) - vid.clientWidth / 2) < 2 &&
          Math.abs((html5QrCode.qrRegion.y + html5QrCode.qrRegion.height / 2) - vid.clientHeight / 2) < 2
        : false;
      const covers = vid && box && vid.clientWidth >= box.clientWidth - 1 && vid.clientHeight >= box.clientHeight - 1;
      await closeScanner();
      return { aspectDiff, regionCenterOk, covers };
    })()`);
    assert(rotateCheck.aspectDiff < 0.05 && rotateCheck.covers && rotateCheck.regionCenterOk,
      `Xoay ngang màn hình (667x375) camera tự cân lại không méo QR & giữ tâm vùng quét (diff=${rotateCheck.aspectDiff.toFixed(4)})`);

    // Trả về portrait 375x667 để test race condition đóng scanner khi camera đang khởi động
    await sendCdp('Emulation.setDeviceMetricsOverride', {
      width: 375,
      height: 667,
      deviceScaleFactor: 2,
      mobile: true
    });
    const raceCheck = await evalJs(`(async () => {
      const c = document.createElement('canvas');
      c.width = 640; c.height = 480;
      c.getContext('2d').fillRect(0, 0, 640, 480);
      const delayedStream = c.captureStream(15);
      const delayedTrack = delayedStream.getVideoTracks()[0];
      let trackStopped = false;
      const origStop = delayedTrack.stop.bind(delayedTrack);
      delayedTrack.stop = () => { trackStopped = true; return origStop(); };

      navigator.mediaDevices.getUserMedia = () => new Promise(resolve => setTimeout(() => resolve(delayedStream), 120));
      document.getElementById('btn-open-scanner').click();
      await new Promise(r => setTimeout(r, 20));
      await closeScanner();
      await new Promise(r => setTimeout(r, 220));

      return {
        trackStopped,
        isCameraScanning,
        isScannerOpen,
        hasQrInstance: html5QrCode !== null
      };
    })()`);
    assert(raceCheck.trackStopped && !raceCheck.isCameraScanning && !raceCheck.isScannerOpen && !raceCheck.hasQrInstance,
      'Đóng scanner khi camera đang xin quyền (race condition) vẫn tự thu hồi & tắt luồng camera sạch sẽ');

    console.log('👉 Test U13: HOÀN THÀNH XUẤT SẮC');

    // [TEST U11] Kiểm tra Toàn bộ Công cụ Tích hợp Trên Trang Chính (/) & Trang QR (test-qr.html)
    console.log('\n[TEST U11] Kiểm tra toàn bộ công cụ nhập/xuất/sửa ghi chú/xóa trên 1 trang duy nhất (/) & Trang QR...');
    await sendCdp('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 800,
      deviceScaleFactor: 1,
      mobile: false
    });
    await sendCdp('Page.navigate', { url: serverUrl });
    await new Promise(r => setTimeout(r, 700));
    // Chờ bảng vé tải xong dữ liệu (tránh đọc DOM khi fetch chưa trả về)
    await evalJs(`(async () => {
      for (let i = 0; i < 60; i++) {
        if (document.querySelectorAll('#tickets-table-body .btn-row-delete').length >= 5) return true;
        await new Promise(r => setTimeout(r, 50));
      }
      return false;
    })()`);

    const unifiedToolsCheck = await evalJs(`(() => {
      const toolbarVisible = window.getComputedStyle(document.getElementById('tools-toolbar')).display !== 'none';
      const visibleThCount = Array.from(document.getElementById('tickets-table-body').closest('table').querySelectorAll('thead th'))
        .filter(th => window.getComputedStyle(th).display !== 'none').length;
      const rowDeleteBtns = document.querySelectorAll('#tickets-table-body .btn-row-delete').length;
      const noteAddBtns = document.querySelectorAll('#tickets-table-body .note-add-btn').length;
      const checkedBadges = document.querySelectorAll('#tickets-table-body .badge-checked').length;

      // Mở thử các modal chức năng trực tiếp không cần PIN
      const notePill = document.querySelector('#tickets-table-body .note-editable');
      if (notePill) notePill.click();
      const noteModalOpen = window.getComputedStyle(document.getElementById('note-modal')).display === 'flex';
      if (typeof closeNoteModal === 'function') closeNoteModal();

      document.getElementById('btn-import').click();
      const importModalOpen = window.getComputedStyle(document.getElementById('import-modal')).display === 'flex';
      if (typeof closeImportModal === 'function') closeImportModal();

      document.getElementById('btn-recent-scans').click();
      const logsModalOpen = window.getComputedStyle(document.getElementById('recent-scans-modal')).display === 'flex';
      if (typeof closeRecentScansModal === 'function') closeRecentScansModal();

      document.getElementById('btn-clear-all').click();
      const clearAllModalOpen = window.getComputedStyle(document.getElementById('clear-all-modal')).display === 'flex';
      if (typeof closeClearAllModal === 'function') closeClearAllModal();

      return {
        bodyBg: window.getComputedStyle(document.body).backgroundColor,
        headerBg: window.getComputedStyle(document.querySelector('header')).backgroundColor,
        scrollWidth: document.documentElement.scrollWidth,
        toolbarVisible,
        visibleThCount,
        rowDeleteBtns,
        noteAddBtns,
        checkedBadges,
        hasBackupBtn: Boolean(document.getElementById('btn-export-db')),
        noJsonCsvBtns: document.getElementById('btn-export-json') === null && document.getElementById('btn-export-csv') === null,
        headerHasImport: Boolean(document.querySelector('#tools-toolbar #btn-import')) && document.querySelector('#tools-toolbar #btn-import').innerText.includes('Nhập file'),
        noteModalOpen,
        importModalOpen,
        logsModalOpen,
        clearAllModalOpen
      };
    })()`);
    assert(unifiedToolsCheck.bodyBg === 'rgb(252, 241, 242)', `Trang chính giữ chuẩn nền #FCF1F2 (${unifiedToolsCheck.bodyBg})`);
    assert(unifiedToolsCheck.headerBg === 'rgb(175, 28, 43)', `Trang chính giữ chuẩn header #AF1C2B (${unifiedToolsCheck.headerBg})`);
    assert(unifiedToolsCheck.scrollWidth <= 1280, `Desktop 1 trang duy nhất không tràn ngang (scrollWidth = ${unifiedToolsCheck.scrollWidth})`);
    assert(unifiedToolsCheck.toolbarVisible && unifiedToolsCheck.visibleThCount === 10 && unifiedToolsCheck.rowDeleteBtns === 5 &&
      unifiedToolsCheck.noteAddBtns >= 1 && unifiedToolsCheck.checkedBadges === 2 && unifiedToolsCheck.hasBackupBtn &&
      unifiedToolsCheck.noJsonCsvBtns && unifiedToolsCheck.headerHasImport &&
      unifiedToolsCheck.noteModalOpen && unifiedToolsCheck.importModalOpen && unifiedToolsCheck.logsModalOpen && unifiedToolsCheck.clearAllModalOpen,
      `Trang chính duy nhất có nút "Nhập file" trong thanh công cụ, đã bỏ JSON/CSV, mở sẵn Lịch sử quét, Backup DB, Xóa tất cả, 10 cột bảng, xóa từng vé (${unifiedToolsCheck.rowDeleteBtns} dòng) & ghi chú`);

    await sendCdp('Page.navigate', { url: `${serverUrl}test-qr.html` });
    await new Promise(r => setTimeout(r, 600));
    const qrCheck = await evalJs(`(() => {
      return {
        bodyBg: window.getComputedStyle(document.body).backgroundColor,
        headerBg: window.getComputedStyle(document.querySelector('header')).backgroundColor
      };
    })()`);
    assert(qrCheck.bodyBg === 'rgb(252, 241, 242)', `Trang test-qr background khớp chuẩn #FCF1F2 (${qrCheck.bodyBg})`);
    assert(qrCheck.headerBg === 'rgb(175, 28, 43)', `Trang test-qr header khớp chuẩn #AF1C2B (${qrCheck.headerBg})`);
    const qrShot = await sendCdp('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SCREENSHOT_DIR, 'ui_test_qr.png'), Buffer.from(qrShot.data, 'base64'));

    console.log('👉 Test U11: HOÀN THÀNH XUẤT SẮC');

    // [TEST U12] Responsive Verification Screenshots
    console.log('\n[TEST U12] Kiểm tra danh mục hình ảnh kiểm thử thực tế...');
    const screenshots = fs.readdirSync(SCREENSHOT_DIR).filter(f => f.endsWith('.png'));
    assert(screenshots.length >= 4, `Đã lưu ${screenshots.length} ảnh kiểm thử thực tế (${screenshots.join(', ')})`);
    console.log('👉 Test U12: HOÀN THÀNH XUẤT SẮC');

  } catch (err) {
    console.error('❌ Lỗi trong quá trình chạy Tier 2 CDP:', err);
    process.exit(1);
  } finally {
    if (wsClient) {
      try { wsClient.close(); } catch (e) {}
    }
    if (browserProcess) {
      try { browserProcess.kill(); } catch (e) {}
    }
    if (serverInstance) {
      try { serverInstance.close(); } catch (e) {}
    }
    try {
      fs.rmSync(tmpUserDataDir, { recursive: true, force: true });
    } catch (e) {}
    finishSuite();
  }
}

function finishSuite() {
  console.log('\n===============================================================');
  console.log(`🎉 KẾT QUẢ KIỂM THỬ UI: ĐÃ ĐẠT ${passedTests}/${totalTests} BÀI TEST!`);
  console.log('===============================================================\n');
  process.exit(0);
}
