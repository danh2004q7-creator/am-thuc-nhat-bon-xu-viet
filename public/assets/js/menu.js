'use strict';

/* Danh sách món ở trang Thực đơn và mục Món nổi bật ở Trang chủ. */

const dishList = document.querySelector('#dish-list');

function createDishCard(item) {
  return createElement('li', { className: 'dish-card' }, [
    createDishImage(item),
    createElement('div', { className: 'dish-card__body' }, [
      createElement(dishList.dataset.heading, { text: item.name }),
      createElement('p', { text: item.description }),
      createElement('div', { className: 'dish-card__foot' }, [
        createElement('p', { className: 'dish-card__price', text: formatPrice(item.price) }),
        createElement('a', {
          className: 'button button--outline dish-card__open',
          text: 'Xem món',
          attributes: { href: `/menu/${item.id}`, 'aria-label': `Xem món ${item.name}` },
        }),
      ]),
    ]),
  ]);
}

async function loadDishes() {
  showState(dishList, { message: 'Đang tải thực đơn…' });
  let items;
  try {
    items = await callApi('/api/menu');
  } catch (error) {
    console.warn('Không tải được thực đơn:', error.message);
    showLoadError(dishList, 'Không thể tải thực đơn', loadDishes);
    return;
  }

  if (dishList.dataset.featured === 'true') items = items.filter((item) => item.isFeatured);
  if (items.length === 0) {
    showState(dishList, { message: 'Thực đơn đang được cập nhật. Vui lòng quay lại sau.' });
    return;
  }
  dishList.replaceChildren(
    createElement('ul', { className: 'dish-grid' }, items.map(createDishCard)),
    createElement('p', { className: 'image-note', text: 'Hình ảnh món ăn mang tính minh họa.' })
  );
}

loadDishes();
