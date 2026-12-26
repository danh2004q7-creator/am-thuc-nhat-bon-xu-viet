'use strict';

/* Phần dùng chung cho mọi trang: API, giỏ hàng, định dạng giá, thông báo, menu mobile. */

const MAX_QUANTITY = 99; // Số phần tối đa cho mỗi món trong giỏ.

/* ---------- Tiện ích ---------- */

/** Tạo phần tử HTML. Nội dung luôn đi qua textContent nên an toàn với dữ liệu từ API. */
function createElement(tag, { className, text, attributes = {} } = {}, children = []) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  element.append(...children);
  return element;
}

const priceFormat = new Intl.NumberFormat('vi-VN');

function formatPrice(amount) {
  return `${priceFormat.format(amount)} VNĐ`;
}

/** Ảnh món; nếu thiếu ảnh hoặc ảnh lỗi thì hiện khung thay thế. */
function createDishImage(item, attributes = {}) {
  const placeholder = () => createElement('div', { className: 'image-placeholder', text: 'Chưa có ảnh' });
  if (!item.image) return placeholder();
  const image = createElement('img', {
    attributes: { alt: `Ảnh minh họa món ${item.name}`, width: 1200, height: 800, ...attributes },
  });
  image.addEventListener('error', () => image.replaceWith(placeholder()), { once: true });
  image.src = item.image;
  return image;
}

/** Trả về số lượng hợp lệ (số nguyên từ 1 đến 99), hoặc null. */
function parseQuantity(text) {
  if (!/^\d+$/.test(text.trim())) return null;
  const quantity = Number(text);
  return quantity >= 1 && quantity <= MAX_QUANTITY ? quantity : null;
}

/* ---------- API ---------- */

/** Gọi API và trả về phần data; khi lỗi thì ném Error có nội dung tiếng Việt. */
async function callApi(url, { method = 'GET', body } = {}) {
  let response;
  let result;
  try {
    response = await fetch(url, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(10000),
    });
    result = await response.json();
  } catch {
    throw new Error('Không kết nối được máy chủ. Vui lòng thử lại.');
  }
  if (!response.ok || !result.success) {
    const error = new Error(result.message || 'Có lỗi xảy ra. Vui lòng thử lại.');
    error.status = response.status;
    throw error;
  }
  return result.data;
}

/** Hiện trạng thái đang tải, trống hoặc lỗi trong một vùng của trang. */
function showState(container, { title, message, action }) {
  const children = [];
  if (title) children.push(createElement('h2', { text: title }));
  if (message) children.push(createElement('p', { text: message }));
  if (action) children.push(action);
  container.replaceChildren(createElement('div', { className: 'empty-state' }, children));
}

function showLoadError(container, title, retry) {
  const button = createElement('button', {
    className: 'button',
    text: 'Thử lại',
    attributes: { type: 'button' },
  });
  button.addEventListener('click', retry);
  showState(container, {
    title,
    message: 'Vui lòng kiểm tra kết nối rồi thử lại.',
    action: button,
  });
}

/* ---------- Giỏ hàng ---------- */

const cartChannel = new BroadcastChannel('cart'); // Báo cho các tab khác khi giỏ thay đổi.

/** Badge là tổng số phần món, không phải số loại món. */
function showCartCount(total) {
  const badge = document.querySelector('.cart-badge');
  badge.textContent = String(total);
  badge.hidden = total === 0;
  document.querySelector('.cart-link').setAttribute('aria-label', `Giỏ hàng, ${total} phần món`);
}

/** Gọi sau khi giỏ vừa được lưu vào database. */
function announceCart(cart) {
  showCartCount(cart.totalQuantity);
  cartChannel.postMessage('changed');
}

async function refreshCartCount() {
  try {
    showCartCount((await callApi('/api/cart')).totalQuantity);
  } catch (error) {
    console.warn('Không tải được giỏ hàng:', error.message);
  }
}

/* ---------- Thông báo ---------- */

const toast = createElement('div', { className: 'toast', attributes: { role: 'status' } });
document.body.append(toast);
let toastTimer;

function showToast(message, link) {
  const children = [createElement('span', { text: message })];
  if (link) children.push(createElement('a', { text: link.text, attributes: { href: link.href } }));
  toast.replaceChildren(...children);
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 5000);
}

/* ---------- Menu mobile ---------- */

function setupNavigation() {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.site-nav');
  const isOpen = () => nav.classList.contains('is-open');

  function setOpen(open) {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
  }

  toggle.addEventListener('click', () => setOpen(!isOpen()));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) {
      setOpen(false);
      toggle.focus();
    }
  });
  document.addEventListener('click', (event) => {
    if (isOpen() && !event.target.closest('.site-header')) setOpen(false);
  });
}

setupNavigation();
refreshCartCount();

cartChannel.addEventListener('message', refreshCartCount);
window.addEventListener('pageshow', (event) => {
  if (event.persisted) refreshCartCount(); // Khi bấm nút Quay lại.
});
