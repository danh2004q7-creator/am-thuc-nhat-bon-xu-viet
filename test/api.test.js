'use strict';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const Database = require('better-sqlite3');
const { createServer } = require('../server.js');
const { initDatabase } = require('../database/db.js');
const seed = require('../database/seed-data.js');

// Test dùng database tạm, không đụng tới database thật.
let dir;
let dbPath;
let server;
let base;

async function listen(options) {
  const instance = createServer(options);
  await new Promise((resolve) => instance.listen(0, '127.0.0.1', resolve));
  return { instance, url: `http://127.0.0.1:${instance.address().port}` };
}

async function getJson(url, options) {
  const res = await fetch(url, options);
  assert.equal(res.headers.get('content-type'), 'application/json; charset=utf-8');
  return { status: res.status, body: await res.json() };
}

function edit(sql, ...params) {
  const db = new Database(dbPath);
  try {
    db.prepare(sql).run(...params);
  } finally {
    db.close();
  }
}

before(async () => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tokyo-food-'));
  dbPath = path.join(dir, 'test.sqlite');
  initDatabase(dbPath, seed);
  const started = await listen({ dbPath });
  server = started.instance;
  base = started.url;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  fs.rmSync(dir, { recursive: true, force: true });
});

test('GET /api/menu trả đủ món, đúng giá và đúng kiểu dữ liệu', async () => {
  const { status, body } = await getJson(`${base}/api/menu`);
  assert.equal(status, 200);
  assert.equal(body.success, true);
  assert.deepEqual(
    body.data.map((item) => [item.id, item.name, item.price]),
    [
      [1, 'Bento Nhật Bản tổng hợp', 100000],
      [2, 'Sashimi tổng hợp', 200000],
      [3, 'Trứng hấp Nhật Chawanmushi', 250000],
    ]
  );
  for (const item of body.data) {
    assert.ok(Array.isArray(item.ingredients) && item.ingredients.length > 0);
    assert.equal((await fetch(base + item.image)).status, 200, item.image);
  }
});

test('GET /api/menu/:id trả đúng món', async () => {
  const { status, body } = await getJson(`${base}/api/menu/3`);
  assert.equal(status, 200);
  assert.equal(body.data.name, 'Trứng hấp Nhật Chawanmushi');
  assert.ok(body.data.ingredients.includes('Tôm'));
  assert.ok(body.data.ingredients.includes('Trứng cá hồi'));
});

test('mã món sai trả 400, món không tồn tại trả 404', async () => {
  for (const id of ['abc', '0', '-1', '1.5', '1e0', '99999999999999999999', '1%20OR%201=1', "1'--"]) {
    const { status, body } = await getJson(`${base}/api/menu/${id}`);
    assert.equal(status, 400, id);
    assert.deepEqual(body, { success: false, message: 'Mã món không hợp lệ.' });
  }
  const missing = await getJson(`${base}/api/menu/999`);
  assert.equal(missing.status, 404);
  assert.deepEqual(missing.body, { success: false, message: 'Không tìm thấy món.' });
});

test('API lạ trả 404, POST trả 405, đều dạng JSON', async () => {
  assert.equal((await getJson(`${base}/api/khong-co`)).status, 404);
  assert.equal((await getJson(`${base}/api/menu`, { method: 'POST' })).status, 405);
});

test('GET /api/health báo server và database hoạt động', async () => {
  const { status, body } = await getJson(`${base}/api/health`);
  assert.equal(status, 200);
  assert.deepEqual(body.data, { server: 'ok', database: 'ok' });
});

test('món tạm ngưng bị ẩn khỏi danh sách và trang chi tiết', async () => {
  edit('UPDATE menu_items SET is_available = 0 WHERE id = ?', 2);
  try {
    const { body } = await getJson(`${base}/api/menu`);
    assert.deepEqual(body.data.map((item) => item.id), [1, 3]);
    assert.equal((await getJson(`${base}/api/menu/2`)).status, 404);
  } finally {
    edit('UPDATE menu_items SET is_available = 1 WHERE id = ?', 2);
  }
});

test('thực đơn rỗng trả mảng rỗng', async () => {
  edit('UPDATE menu_items SET is_available = 0');
  try {
    assert.deepEqual((await getJson(`${base}/api/menu`)).body, { success: true, data: [] });
  } finally {
    edit('UPDATE menu_items SET is_available = 1');
  }
});

test('db:init giữ món đã sửa, db:reset nạp lại kể cả khi server đang chạy', async () => {
  edit('UPDATE menu_items SET price = 123000 WHERE id = ?', 1);
  assert.deepEqual(initDatabase(dbPath, seed), { added: 0, total: 3 });
  assert.equal((await getJson(`${base}/api/menu/1`)).body.data.price, 123000);

  assert.deepEqual(initDatabase(dbPath, seed, { reset: true }), { added: 3, total: 3 });
  assert.equal((await getJson(`${base}/api/menu/1`)).body.data.price, 100000);
});

/** Trình duyệt giả: nhớ cookie giữa các lần gọi. */
function createClient() {
  let cookie = '';
  return async (method, url, body) => {
    const headers = { cookie };
    if (body !== undefined) headers['content-type'] = 'application/json';
    const res = await fetch(base + url, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
    const setCookie = res.headers.get('set-cookie');
    if (setCookie) cookie = setCookie.split(';')[0];
    return { status: res.status, setCookie, body: await res.json() };
  };
}

function countCartRows() {
  const db = new Database(dbPath, { readonly: true });
  try {
    return db.prepare('SELECT COUNT(*) AS n FROM cart_items').get().n;
  } finally {
    db.close();
  }
}

test('giỏ hàng: insert, cộng dồn, update và delete trong SQLite', async () => {
  const call = createClient();
  const before = countCartRows();
  assert.deepEqual((await call('GET', '/api/cart')).body.data, { items: [], totalQuantity: 0, totalPrice: 0 });

  const added = await call('POST', '/api/cart/items', { menuItemId: 1, quantity: 2 });
  assert.equal(added.status, 201);
  assert.match(added.setCookie, /HttpOnly; SameSite=Lax/);
  await call('POST', '/api/cart/items', { menuItemId: 2, quantity: 1 });
  assert.equal(countCartRows(), before + 2);

  const merged = await call('POST', '/api/cart/items', { menuItemId: 1, quantity: 1 });
  assert.equal(countCartRows(), before + 2);
  assert.deepEqual([merged.body.data.totalQuantity, merged.body.data.totalPrice], [4, 500000]);

  const updated = await call('PATCH', '/api/cart/items/1', { quantity: 5 });
  assert.deepEqual([updated.body.data.totalQuantity, updated.body.data.totalPrice], [6, 700000]);

  const removed = await call('DELETE', '/api/cart/items/1');
  assert.deepEqual(removed.body.data.items.map((item) => item.menuItemId), [2]);
  assert.equal(countCartRows(), before + 1);
  assert.equal((await call('GET', '/api/cart')).body.data.totalPrice, 200000);
});

test('mỗi khách một giỏ riêng', async () => {
  const [first, second] = [createClient(), createClient()];
  await first('POST', '/api/cart/items', { menuItemId: 3, quantity: 2 });
  assert.equal((await second('GET', '/api/cart')).body.data.totalQuantity, 0);
  assert.equal((await second('PATCH', '/api/cart/items/3', { quantity: 9 })).status, 404);
  assert.equal((await second('DELETE', '/api/cart/items/3')).status, 404);
  assert.equal((await first('GET', '/api/cart')).body.data.totalQuantity, 2);
});

test('giỏ hàng từ chối dữ liệu sai', async () => {
  const call = createClient();
  await call('POST', '/api/cart/items', { menuItemId: 1, quantity: 98 });
  for (const quantity of [0, -1, 1.5, 100, '2', null]) {
    assert.equal((await call('POST', '/api/cart/items', { menuItemId: 1, quantity })).status, 400, String(quantity));
    assert.equal((await call('PATCH', '/api/cart/items/1', { quantity })).status, 400, String(quantity));
  }
  const over = await call('POST', '/api/cart/items', { menuItemId: 1, quantity: 2 });
  assert.equal(over.status, 400);
  assert.match(over.body.message, /tối đa 99/);
  assert.equal((await call('GET', '/api/cart')).body.data.totalQuantity, 98);

  assert.equal((await call('POST', '/api/cart/items', { menuItemId: 999, quantity: 1 })).status, 404);
  assert.equal((await call('POST', '/api/cart/items', { menuItemId: '1', quantity: 1 })).status, 400);
  assert.equal((await call('POST', '/api/cart/items', { menuItemId: 1, quantity: 1, x: 'a'.repeat(2000) })).status, 400);
  assert.equal((await call('POST', '/api/cart/items', null)).status, 400);
  const form = await getJson(`${base}/api/cart/items`, { method: 'POST', body: 'menuItemId=1' });
  assert.equal(form.status, 400);
});

test('món tạm ngưng không tính vào giỏ', async () => {
  const call = createClient();
  await call('POST', '/api/cart/items', { menuItemId: 1, quantity: 1 });
  await call('POST', '/api/cart/items', { menuItemId: 2, quantity: 1 });
  edit('UPDATE menu_items SET is_available = 0 WHERE id = ?', 2);
  try {
    assert.equal((await call('GET', '/api/cart')).body.data.totalPrice, 100000);
  } finally {
    edit('UPDATE menu_items SET is_available = 1 WHERE id = ?', 2);
  }
});

test('trang chi tiết mở theo mã món, món không có trả 404', async () => {
  for (const id of [1, 2, 3]) assert.equal((await fetch(`${base}/menu/${id}`)).status, 200);
  for (const id of ['999', '0', 'abc', '01', '99999999999999999999']) {
    assert.equal((await fetch(`${base}/menu/${id}`)).status, 404, id);
  }
});

test('database từ chối giá không hợp lệ', () => {
  for (const price of [0, -1000, 1000.5, 'abc']) {
    assert.throws(() => edit('UPDATE menu_items SET price = ? WHERE id = 1', price), /CHECK/, String(price));
  }
});

test('thiếu database: trang vẫn mở, API trả 500 không lộ chi tiết, tự hồi phục khi có database', async (t) => {
  t.mock.method(console, 'error', () => {});
  const missingPath = path.join(dir, 'missing.sqlite');
  const { instance, url } = await listen({ dbPath: missingPath });
  try {
    assert.equal((await fetch(`${url}/menu`)).status, 200);
    const menu = await getJson(`${url}/api/menu`);
    assert.equal(menu.status, 500);
    assert.deepEqual(menu.body, { success: false, message: 'Không thể tải thực đơn.' });
    assert.equal((await getJson(`${url}/api/health`)).status, 500);
    assert.equal(fs.existsSync(missingPath), false);

    initDatabase(missingPath, seed);
    assert.equal((await getJson(`${url}/api/menu`)).status, 200);
  } finally {
    await new Promise((resolve) => instance.close(resolve));
  }
});
