'use strict';

/* Trang chi tiết món: /menu/1, /menu/2... */

const dishView = document.querySelector('#dish-view');
const dishId = location.pathname.split('/').pop();

function createStepper(input) {
  const step = (change, label, text) => {
    const button = createElement('button', {
      className: 'stepper__button',
      text,
      attributes: { type: 'button', 'aria-label': label },
    });
    button.addEventListener('click', () => {
      const current = parseQuantity(input.value) ?? 1;
      input.value = String(Math.min(MAX_QUANTITY, Math.max(1, current + change)));
      input.dispatchEvent(new Event('input'));
    });
    return button;
  };
  return createElement('div', { className: 'stepper' }, [
    step(-1, 'Giảm số lượng', '−'),
    input,
    step(1, 'Tăng số lượng', '+'),
  ]);
}

function createOrderForm(item) {
  const input = createElement('input', {
    className: 'stepper__value',
    attributes: {
      id: 'dish-quantity',
      type: 'text',
      inputmode: 'numeric',
      maxlength: '4',
      autocomplete: 'off',
      'aria-describedby': 'dish-quantity-error',
    },
  });
  input.value = '1';
  const errorText = createElement('p', {
    className: 'field-error',
    attributes: { id: 'dish-quantity-error', role: 'alert' },
  });
  const submit = createElement('button', {
    className: 'button',
    text: 'Cho vào giỏ',
    attributes: { type: 'submit' },
  });

  function setError(message) {
    errorText.textContent = message;
    input.setAttribute('aria-invalid', String(message !== ''));
  }
  input.addEventListener('input', () => setError(''));

  const form = createElement('form', { attributes: { novalidate: '' } }, [
    createElement('label', { text: 'Số lượng', attributes: { for: 'dish-quantity' } }),
    createElement('div', { className: 'dish-detail__actions' }, [createStepper(input), submit]),
    errorText,
  ]);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const quantity = parseQuantity(input.value);
    if (quantity === null) {
      setError(`Vui lòng nhập số nguyên từ 1 đến ${MAX_QUANTITY}.`);
      input.focus();
      return;
    }
    submit.disabled = true; // Tránh thêm hai lần khi bấm nhanh.
    try {
      const cart = await callApi('/api/cart/items', {
        method: 'POST',
        body: { menuItemId: item.id, quantity },
      });
      announceCart(cart);
      input.value = '1';
      setError('');
      showToast(`Đã thêm ${quantity} phần ${item.name} vào giỏ.`, { text: 'Xem giỏ hàng', href: '/cart' });
    } catch (error) {
      setError(error.message);
    } finally {
      submit.disabled = false;
    }
  });
  return form;
}

function renderDish(item) {
  document.title = `${item.name} | Ẩm Thực Nhật Bổn Xứ Việt`;
  dishView.replaceChildren(
    createElement('article', { className: 'dish-detail' }, [
      createElement('figure', {}, [
        createDishImage(item),
        createElement('figcaption', { className: 'image-note', text: 'Hình ảnh mang tính minh họa.' }),
      ]),
      createElement('div', {}, [
        createElement('h1', { text: item.name }),
        createElement('p', { className: 'dish-detail__price', text: formatPrice(item.price) }),
        createElement('p', { text: item.description }),
        createElement('h2', { text: 'Thành phần' }),
        createElement(
          'ul',
          { className: 'ingredient-list' },
          item.ingredients.map((name) => createElement('li', { text: name }))
        ),
        createElement('p', {
          className: 'dish-detail__allergy',
          text: 'Nếu bạn dị ứng thực phẩm, vui lòng báo nhân viên nhà hàng trước khi dùng món.',
        }),
        createOrderForm(item),
      ]),
    ])
  );
}

async function loadDish() {
  showState(dishView, { message: 'Đang tải món…' });
  try {
    renderDish(await callApi(`/api/menu/${dishId}`));
  } catch (error) {
    console.warn('Không tải được món:', error.message);
    showLoadError(dishView, 'Không thể tải món', loadDish);
  }
}

loadDish();
