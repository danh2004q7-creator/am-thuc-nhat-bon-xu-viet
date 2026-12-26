'use strict';

/* Trang giỏ hàng. Dữ liệu giỏ nằm trong SQLite: PATCH để cập nhật, DELETE để xóa. */

const cartView = document.querySelector('#cart-view');
const pageTitle = document.querySelector('h1');
let isSaving = false;

async function saveChange(menuItemId, options) {
  if (isSaving) return false; // Chờ lần lưu trước xong để số lượng không bị lệch.
  isSaving = true;
  try {
    const cart = await callApi(`/api/cart/items/${menuItemId}`, options);
    renderCart(cart);
    announceCart(cart);
    return true;
  } catch (error) {
    showToast(error.message);
    if (error.status === 404) loadCart(); // Món đã bị xóa ở tab khác.
    return false;
  } finally {
    isSaving = false;
  }
}

function createStepButton(item, change) {
  const quantity = item.quantity + change;
  const button = createElement('button', {
    className: 'stepper__button',
    text: change > 0 ? '+' : '−',
    attributes: {
      type: 'button',
      'aria-label': `${change > 0 ? 'Tăng' : 'Giảm'} số lượng ${item.name}`,
      'data-focus': `${item.menuItemId}:${change}`,
    },
  });
  button.disabled = quantity < 1 || quantity > MAX_QUANTITY;
  button.addEventListener('click', () => saveChange(item.menuItemId, { method: 'PATCH', body: { quantity } }));
  return button;
}

function createCartRow(item) {
  const removeButton = createElement('button', {
    className: 'link-button',
    text: 'Xóa',
    attributes: { type: 'button', 'aria-label': `Xóa ${item.name} khỏi giỏ` },
  });
  removeButton.addEventListener('click', async () => {
    if (await saveChange(item.menuItemId, { method: 'DELETE' })) {
      showToast(`Đã xóa ${item.name} khỏi giỏ.`);
      pageTitle.focus();
    }
  });

  return createElement('li', { className: 'cart-row' }, [
    createDishImage(item, { alt: '' }),
    createElement('div', { className: 'cart-row__info' }, [
      createElement('h2', {}, [
        createElement('a', { text: item.name, attributes: { href: `/menu/${item.menuItemId}` } }),
      ]),
      createElement('p', { text: `Đơn giá: ${formatPrice(item.price)}` }),
      removeButton,
    ]),
    createElement('div', { className: 'stepper', attributes: { role: 'group', 'aria-label': `Số lượng ${item.name}` } }, [
      createStepButton(item, -1),
      createElement('span', { className: 'stepper__value', text: String(item.quantity) }),
      createStepButton(item, 1),
    ]),
    createElement('p', { className: 'cart-row__total' }, [
      createElement('span', { text: 'Thành tiền' }),
      createElement('strong', { text: formatPrice(item.lineTotal) }),
    ]),
  ]);
}

function createSummary(cart) {
  return createElement('div', { className: 'cart-summary' }, [
    createElement('dl', { attributes: { 'aria-live': 'polite' } }, [
      createElement('div', {}, [
        createElement('dt', { text: 'Tổng số lượng' }),
        createElement('dd', { text: `${cart.totalQuantity} phần` }),
      ]),
      createElement('div', { className: 'cart-summary__price' }, [
        createElement('dt', { text: 'Tổng tiền' }),
        createElement('dd', { text: formatPrice(cart.totalPrice) }),
      ]),
    ]),
    createElement('p', { text: 'Website chưa nhận đơn trực tuyến. Vui lòng gọi món tại nhà hàng.' }),
    createElement('a', {
      className: 'button button--outline',
      text: 'Quay lại thực đơn',
      attributes: { href: '/menu' },
    }),
  ]);
}

function renderCart(cart) {
  if (cart.items.length === 0) {
    showState(cartView, {
      title: 'Giỏ hàng đang trống',
      message: 'Hãy chọn món bạn thích trong thực đơn.',
      action: createElement('a', {
        className: 'button',
        text: 'Quay lại thực đơn',
        attributes: { href: '/menu' },
      }),
    });
    return;
  }

  // Giữ vị trí focus để người dùng bàn phím bấm tăng/giảm liên tục được.
  const focusKey = document.activeElement?.dataset?.focus;
  cartView.replaceChildren(
    createElement('div', { className: 'cart-layout' }, [
      createElement('ul', { className: 'cart-list' }, cart.items.map(createCartRow)),
      createSummary(cart),
    ])
  );
  if (focusKey) {
    const target = cartView.querySelector(`[data-focus="${focusKey}"]`);
    if (target && !target.disabled) target.focus();
    else target?.parentElement.querySelector('button:not(:disabled)').focus();
  }
}

async function loadCart() {
  if (!cartView.querySelector('.cart-layout')) showState(cartView, { message: 'Đang tải giỏ hàng…' });
  try {
    renderCart(await callApi('/api/cart'));
  } catch (error) {
    console.warn('Không tải được giỏ hàng:', error.message);
    showLoadError(cartView, 'Không thể tải giỏ hàng', loadCart);
  }
}

cartChannel.addEventListener('message', loadCart);
window.addEventListener('pageshow', (event) => {
  if (event.persisted) loadCart();
});

loadCart();
