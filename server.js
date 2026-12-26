'use strict';

/**
 * HTTP server cho website Ẩm Thực Nhật Bổn Xứ Việt.
 * Chỉ dùng module tích hợp của Node.js, không dùng Express.
 */

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { pipeline } = require('node:stream');
const { createApi } = require('./api.js');
const { DEFAULT_DB_PATH } = require('./database/db.js');

const PUBLIC_DIR = path.join(__dirname, 'public');
const ASSETS_DIR = path.join(PUBLIC_DIR, 'assets');

// Danh sách trang cố định: đường dẫn trên trình duyệt -> file HTML.
const PAGES = new Map([
  ['/', 'index.html'],
  ['/about', 'about.html'],
  ['/menu', 'menu.html'],
  ['/contact', 'contact.html'],
  ['/cart', 'cart.html'],
]);

// Địa chỉ phụ (/about/, /about.html, /index.html) được chuyển về địa chỉ chuẩn.
const REDIRECTS = new Map([['/index.html', '/']]);
for (const route of PAGES.keys()) {
  if (route === '/') continue;
  REDIRECTS.set(`${route}/`, route);
  REDIRECTS.set(`${route}.html`, route);
}

// Chỉ phục vụ các loại file có trong danh sách này.
const MIME_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  // frame-src cho phép nhúng Google Maps ở trang Liên hệ.
  'Content-Security-Policy': [
    "default-src 'self'",
    "img-src 'self' data:",
    'frame-src https://www.google.com https://maps.google.com',
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
  ].join('; '),
};

function sendText(req, res, status, body, type, headers = {}) {
  res.writeHead(status, {
    ...SECURITY_HEADERS,
    'Content-Type': type,
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
    ...headers,
  });
  res.end(req.method === 'HEAD' ? undefined : body);
}

function sendJson(req, res, status, payload, headers) {
  sendText(req, res, status, JSON.stringify(payload), 'application/json; charset=utf-8', headers);
}

function sendPlain(req, res, status, message, headers) {
  sendText(req, res, status, message, 'text/plain; charset=utf-8', headers);
}

async function sendNotFoundPage(req, res) {
  const html = await fs.promises.readFile(path.join(PUBLIC_DIR, '404.html'), 'utf8');
  sendText(req, res, 404, html, 'text/html; charset=utf-8');
}

/** Gửi một file. Trả về false nếu file không tồn tại. */
async function sendFile(req, res, filePath, contentType) {
  let handle;
  try {
    handle = await fs.promises.open(filePath, 'r');
  } catch (error) {
    if (['ENOENT', 'ENOTDIR', 'EISDIR', 'ENAMETOOLONG'].includes(error.code)) return false;
    throw error;
  }

  let stats;
  try {
    stats = await handle.stat();
  } catch (error) {
    await handle.close();
    throw error;
  }
  if (!stats.isFile()) {
    await handle.close();
    return false;
  }

  const etag = `W/"${stats.size.toString(16)}-${Math.trunc(stats.mtimeMs).toString(16)}"`;
  const headers = {
    ...SECURITY_HEADERS,
    'Content-Type': contentType,
    'Cache-Control': 'no-cache', // Trình duyệt được lưu cache nhưng phải hỏi lại bằng ETag.
    ETag: etag,
  };

  if (req.headers['if-none-match'] === etag) {
    await handle.close();
    res.writeHead(304, headers);
    res.end();
    return true;
  }

  res.writeHead(200, { ...headers, 'Content-Length': stats.size });
  if (req.method === 'HEAD') {
    await handle.close();
    res.end();
    return true;
  }

  pipeline(handle.createReadStream(), res, (error) => {
    // Khách đóng trình duyệt giữa chừng là chuyện bình thường, không cần ghi log.
    if (error && error.code !== 'ERR_STREAM_PREMATURE_CLOSE') {
      console.error('Lỗi khi gửi file:', error.message);
    }
  });
  return true;
}

/** Đổi URL /assets/... thành đường dẫn file an toàn; trả về null nếu không hợp lệ. */
function resolveAsset(pathname) {
  const relative = pathname.slice('/assets/'.length);
  // Chặn "..", file ẩn, dấu "\" và ":" (ký tự đặc biệt trong đường dẫn Windows).
  if (/[\\:]/.test(relative)) return null;
  if (relative.split('/').some((part) => part === '' || part.startsWith('.'))) return null;

  const filePath = path.resolve(ASSETS_DIR, relative);
  if (!filePath.startsWith(ASSETS_DIR + path.sep)) return null;

  const contentType = MIME_TYPES[path.extname(filePath).toLowerCase()];
  return contentType ? { filePath, contentType } : null;
}

async function handleRequest(req, res, api) {
  const [rawPath] = req.url.split('?');
  let pathname;
  try {
    pathname = decodeURIComponent(rawPath);
  } catch {
    sendPlain(req, res, 400, 'Địa chỉ không hợp lệ.');
    return;
  }
  if (pathname.includes('\0')) {
    sendPlain(req, res, 400, 'Địa chỉ không hợp lệ.');
    return;
  }

  if (pathname === '/api' || pathname.startsWith('/api/')) {
    const { status, body, headers } = await api.handle(req, pathname);
    sendJson(req, res, status, body, headers);
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    sendPlain(req, res, 405, 'Phương thức không được hỗ trợ.', { Allow: 'GET, HEAD' });
    return;
  }

  if (REDIRECTS.has(pathname)) {
    res.writeHead(301, { ...SECURITY_HEADERS, Location: REDIRECTS.get(pathname) });
    res.end();
    return;
  }

  // Trang chi tiết: /menu/1, /menu/2...
  const dishMatch = /^\/menu\/([1-9]\d*)$/.exec(pathname);
  if (dishMatch && api.dishExists(Number(dishMatch[1]))) {
    const filePath = path.join(PUBLIC_DIR, 'dish.html');
    if (await sendFile(req, res, filePath, 'text/html; charset=utf-8')) return;
  }

  if (PAGES.has(pathname)) {
    const filePath = path.join(PUBLIC_DIR, PAGES.get(pathname));
    if (await sendFile(req, res, filePath, 'text/html; charset=utf-8')) return;
  } else if (pathname.startsWith('/assets/')) {
    const asset = resolveAsset(pathname);
    if (asset && (await sendFile(req, res, asset.filePath, asset.contentType))) return;
  }

  await sendNotFoundPage(req, res);
}

function createServer({ dbPath = DEFAULT_DB_PATH } = {}) {
  const api = createApi(dbPath);
  const server = http.createServer((req, res) => {
    handleRequest(req, res, api).catch((error) => {
      // Chi tiết lỗi chỉ ghi ở server, không gửi stack trace cho trình duyệt.
      console.error('Lỗi server:', error);
      if (res.headersSent) res.destroy();
      else sendPlain(req, res, 500, 'Máy chủ gặp lỗi, vui lòng thử lại sau.');
    });
  });
  server.on('close', () => api.close());
  return server;
}

function start() {
  const port = Number(process.env.PORT || 3000);
  const host = process.env.HOST || '127.0.0.1';
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    console.error('PORT phải là số nguyên từ 1 đến 65535.');
    process.exit(1);
  }

  const server = createServer();
  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`Cổng ${port} đang được dùng. Hãy tắt chương trình đó hoặc đặt PORT khác.`);
    } else {
      console.error('Không thể khởi động server:', error.message);
    }
    process.exit(1);
  });
  if (!fs.existsSync(DEFAULT_DB_PATH)) {
    console.warn('Chưa có database nên chưa xem được thực đơn. Hãy chạy: npm run db:init');
  }
  server.listen(port, host, () => {
    console.log(`Website đang chạy tại http://localhost:${port}`);
    console.log('Nhấn Ctrl + C để dừng.');
  });
}

if (require.main === module) start();

module.exports = { createServer };
