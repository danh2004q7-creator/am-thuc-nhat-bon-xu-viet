'use strict';

/** API thực đơn và giỏ hàng. */

const { randomUUID } = require('node:crypto');
const { MAX_QUANTITY, openStore } = require('./database/db.js');

const MAX_BODY_BYTES = 1024;
const CART_COOKIE = 'cart_id';
const CART_MAX_AGE = 30 * 24 * 60 * 60; // 30 ngày, tính bằng giây.

/** Lỗi do yêu cầu của khách, được phép gửi nội dung về trình duyệt. */
class RequestError extends Error {
  constructor(status, message, headers) {
    super(message);
    this.status = status;
    this.headers = headers;
  }
}

function parseItemId(text) {
  const id = /^[1-9]\d*$/.test(text) ? Number(text) : NaN;
  if (!Number.isSafeInteger(id)) throw new RequestError(400, 'Mã món không hợp lệ.');
  return id;
}

function checkQuantity(quantity) {
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
    throw new RequestError(400, `Số lượng phải là số nguyên từ 1 đến ${MAX_QUANTITY}.`);
  }
  return quantity;
}

async function readJson(req) {
  // Bắt buộc JSON để trang web khác không thể gửi form giả mạo vào giỏ hàng.
  if (!/^application\/json\b/i.test(req.headers['content-type'] || '')) {
    throw new RequestError(400, 'Dữ liệu gửi lên phải là JSON.');
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw new RequestError(400, 'Dữ liệu gửi lên quá lớn.', { Connection: 'close' });
    chunks.push(chunk);
  }
  let body;
  try {
    body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new RequestError(400, 'Dữ liệu gửi lên không hợp lệ.');
  }
  if (body === null || typeof body !== 'object') throw new RequestError(400, 'Dữ liệu gửi lên không hợp lệ.');
  return body;
}

/** Mã giỏ là chuỗi ngẫu nhiên trong cookie; không chứa thông tin cá nhân. */
function readCartId(req) {
  const match = /(?:^|;\s*)cart_id=([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})(?:;|$)/.exec(req.headers.cookie || '');
  return match ? match[1] : null;
}

function cartCookie(req, cartId) {
  const secure = req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : '';
  return `${CART_COOKIE}=${cartId}; Path=/; Max-Age=${CART_MAX_AGE}; HttpOnly; SameSite=Lax${secure}`;
}

function createApi(dbPath) {
  // Chỉ kết nối khi cần, để website vẫn mở được nếu database chưa sẵn sàng.
  let store = null;
  function getStore() {
    if (!store) store = openStore(dbPath);
    return store;
  }
  function close() {
    if (store) store.close();
    store = null;
  }

  function findItem(id) {
    const item = getStore().findItem(id);
    if (!item) throw new RequestError(404, 'Không tìm thấy món.');
    return item;
  }

  const routes = [
    [/^\/api\/health$/, {
      GET: () => {
        getStore().listItems();
        return { data: { server: 'ok', database: 'ok' } };
      },
    }],
    [/^\/api\/menu$/, { GET: () => ({ data: getStore().listItems() }) }],
    [/^\/api\/menu\/([^/]+)$/, { GET: (req, id) => ({ data: findItem(parseItemId(id)) }) }],
    [/^\/api\/cart$/, { GET: (req) => ({ data: getStore().getCart(readCartId(req)) }) }],
    [/^\/api\/cart\/items$/, {
      POST: async (req) => {
        const body = await readJson(req);
        const quantity = checkQuantity(body.quantity);
        if (!Number.isSafeInteger(body.menuItemId)) throw new RequestError(400, 'Mã món không hợp lệ.');
        findItem(body.menuItemId);

        const cartId = readCartId(req) || randomUUID();
        const result = getStore().addToCart(cartId, body.menuItemId, quantity);
        if (!result.added) {
          throw new RequestError(
            400,
            `Mỗi món tối đa ${MAX_QUANTITY} phần. Giỏ của bạn đang có ${result.current} phần món này.`
          );
        }
        return {
          status: 201,
          data: getStore().getCart(cartId),
          headers: { 'Set-Cookie': cartCookie(req, cartId) },
        };
      },
    }],
    [/^\/api\/cart\/items\/([^/]+)$/, {
      PATCH: async (req, id) => {
        const itemId = parseItemId(id);
        const quantity = checkQuantity((await readJson(req)).quantity);
        const cartId = readCartId(req);
        if (!getStore().setQuantity(cartId, itemId, quantity)) {
          throw new RequestError(404, 'Món này không có trong giỏ.');
        }
        return { data: getStore().getCart(cartId) };
      },
      DELETE: (req, id) => {
        const cartId = readCartId(req);
        if (!getStore().removeFromCart(cartId, parseItemId(id))) {
          throw new RequestError(404, 'Món này không có trong giỏ.');
        }
        return { data: getStore().getCart(cartId) };
      },
    }],
  ];

  /** Xử lý yêu cầu và trả về { status, body, headers }. */
  async function handle(req, pathname) {
    try {
      for (const [pattern, methods] of routes) {
        const match = pattern.exec(pathname);
        if (!match) continue;
        const handler = methods[req.method === 'HEAD' ? 'GET' : req.method];
        if (!handler) {
          const allowed = Object.keys(methods).join(', ');
          throw new RequestError(405, 'Phương thức không được hỗ trợ.', { Allow: allowed });
        }
        const { status = 200, data, headers } = await handler(req, match[1]);
        return { status, body: { success: true, data }, headers };
      }
      throw new RequestError(404, 'Không tìm thấy API.');
    } catch (error) {
      if (error instanceof RequestError) {
        return { status: error.status, body: { success: false, message: error.message }, headers: error.headers };
      }
      // Chi tiết lỗi chỉ ghi ở server. Lần gọi sau sẽ thử kết nối lại.
      console.error('Lỗi database:', error.message);
      close();
      let message = 'Không thể tải thực đơn.';
      if (pathname === '/api/health') message = 'Database chưa sẵn sàng.';
      if (pathname.startsWith('/api/cart')) message = 'Không thể cập nhật giỏ hàng.';
      return { status: 500, body: { success: false, message } };
    }
  }

  /** false khi chắc chắn không có món; lỗi database để trang tự báo. */
  function dishExists(id) {
    try {
      return Number.isSafeInteger(id) && getStore().findItem(id) !== null;
    } catch {
      close();
      return true;
    }
  }

  return { handle, dishExists, close };
}

module.exports = { createApi };
