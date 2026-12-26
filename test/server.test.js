'use strict';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { createServer } = require('../server.js');

const ROOT = path.join(__dirname, '..');
let server;

before(async () => {
  server = createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
});
after(() => server.close());

// Dùng http.request vì fetch() tự rút gọn "../" trước khi gửi.
function request(url, { method = 'GET', headers = {} } = {}) {
  return new Promise((resolve, reject) => {
    const options = { host: '127.0.0.1', port: server.address().port, path: url, method, headers, agent: false };
    const req = http.request(options, (res) => {
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks) }));
    });
    req.on('error', reject);
    req.end();
  });
}

const PAGES = {
  '/': '<h1>Điểm hẹn ẩm thực Nhật Bản</h1>',
  '/about': '<h1>Về chúng tôi</h1>',
  '/menu': '<h1>Thực đơn</h1>',
  '/contact': '<h1>Liên hệ</h1>',
  '/cart': '<h1 tabindex="-1">Giỏ hàng</h1>',
};

for (const [url, heading] of Object.entries(PAGES)) {
  test(`trang ${url} mở đúng, mọi link và file nội bộ đều tồn tại`, async () => {
    const res = await request(url);
    assert.equal(res.status, 200);
    assert.equal(res.headers['content-type'], 'text/html; charset=utf-8');
    const html = res.body.toString('utf8');
    assert.ok(html.includes(heading));

    const links = [...html.matchAll(/(?:href|src)="(\/[^"]*)"/g)].map((match) => match[1]);
    for (const route of Object.keys(PAGES)) assert.ok(links.includes(route), `thiếu link ${route}`);
    for (const link of new Set(links)) assert.equal((await request(link)).status, 200, link);
  });
}

test('query string không ảnh hưởng tới route', async () => {
  assert.equal((await request('/menu?a=1')).status, 200);
});

test('địa chỉ phụ được chuyển về địa chỉ chuẩn', async () => {
  for (const [from, to] of [['/about/', '/about'], ['/menu.html', '/menu'], ['/index.html', '/']]) {
    const res = await request(from);
    assert.equal(res.status, 301);
    assert.equal(res.headers.location, to);
  }
});

test('logo gửi đúng nội dung, đúng kiểu và hỗ trợ cache', async () => {
  const res = await request('/assets/images/logo.png');
  assert.equal(res.status, 200);
  assert.equal(res.headers['content-type'], 'image/png');
  assert.deepEqual(res.body, fs.readFileSync(path.join(ROOT, 'public/assets/images/logo.png')));

  const cached = await request('/assets/images/logo.png', { headers: { 'If-None-Match': res.headers.etag } });
  assert.equal(cached.status, 304);
  assert.equal(cached.body.length, 0);
});

test('HEAD trả header nhưng không có nội dung', async () => {
  const res = await request('/', { method: 'HEAD' });
  assert.equal(res.status, 200);
  assert.ok(Number(res.headers['content-length']) > 0);
  assert.equal(res.body.length, 0);
});

test('trang không tồn tại trả 404 dạng HTML', async () => {
  for (const url of ['/khong-co', '/assets/', '/assets/images', '/assets/images/khong-co.png', '//example.com/']) {
    const res = await request(url);
    assert.equal(res.status, 404, url);
    assert.ok(res.body.toString('utf8').includes('Không tìm thấy trang'), url);
  }
});

test('không đọc được file ngoài thư mục assets', async () => {
  const urls = [
    '/server.js',
    '/package.json',
    '/database/tokyo_food.sqlite',
    '/assets/../../server.js',
    '/assets/js/../../../server.js',
    '/assets/%2e%2e/%2e%2e/server.js',
    '/assets/..%2f..%2fserver.js',
    '/assets/..%5c..%5cserver.js',
    '/assets/..\\..\\server.js',
    '/assets/%252e%252e/%252e%252e/server.js',
    '/assets/C:%5cWindows%5cwin.ini',
    '/assets//Windows/win.ini',
    '/assets/css/style.css::$DATA',
    '/assets/images/logo.png:x.png',
  ];
  for (const url of urls) assert.equal((await request(url)).status, 404, url);
});

test('URL sai định dạng trả 400', async () => {
  assert.equal((await request('/%E0%A4%A')).status, 400);
  assert.equal((await request('/assets/logo%00.png')).status, 400);
});

test('phương thức khác GET/HEAD trả 405', async () => {
  const res = await request('/', { method: 'POST' });
  assert.equal(res.status, 405);
  assert.equal(res.headers.allow, 'GET, HEAD');
});
