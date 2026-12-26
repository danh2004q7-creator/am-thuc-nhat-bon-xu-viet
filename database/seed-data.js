'use strict';

/**
 * Dữ liệu thực đơn ban đầu.
 * Muốn đổi tên, giá, thành phần: sửa file này rồi chạy "npm run db:reset".
 */

const categories = [
  { id: 1, name: 'Bento', slug: 'bento', sortOrder: 1 },
  { id: 2, name: 'Sashimi', slug: 'sashimi', sortOrder: 2 },
  { id: 3, name: 'Món trứng', slug: 'mon-trung', sortOrder: 3 },
];

const menuItems = [
  {
    id: 1,
    categoryId: 1,
    name: 'Bento Nhật Bản tổng hợp',
    slug: 'bento-nhat-ban-tong-hop',
    description:
      'Khay bento gồm sushi, sashimi, cá hồi nướng, trứng cuộn và salad, dùng cùng súp miso và trứng hấp.',
    ingredients: [
      'Cơm sushi',
      'Cá hồi',
      'Cá ngừ',
      'Tôm',
      'Bạch tuộc',
      'Sushi cuộn phủ trứng cá',
      'Cá hồi nướng',
      'Trứng cuộn',
      'Trứng hấp',
      'Chả cá',
      'Súp miso đậu hũ rong biển',
      'Salad rau củ',
      'Lá tía tô',
      'Wasabi',
    ],
    price: 100000,
    image: '/assets/images/menu/bento-tong-hop.jpg',
    isFeatured: 1,
    sortOrder: 1,
  },
  {
    id: 2,
    categoryId: 2,
    name: 'Sashimi tổng hợp',
    slug: 'sashimi-tong-hop',
    description:
      'Phần sashimi tổng hợp với nhiều loại hải sản, trình bày cùng củ cải và lá tía tô.',
    ingredients: [
      'Cá hồi',
      'Cá ngừ',
      'Cá cam',
      'Bạch tuộc',
      'Tôm',
      'Sò điệp',
      'Nhum biển',
      'Trứng cá hồi',
      'Củ cải',
      'Rong biển',
      'Lá tía tô',
      'Chanh',
    ],
    price: 200000,
    image: '/assets/images/menu/sashimi-tong-hop.jpg',
    isFeatured: 1,
    sortOrder: 2,
  },
  {
    id: 3,
    categoryId: 3,
    name: 'Trứng hấp Nhật Chawanmushi',
    slug: 'trung-hap-nhat-chawanmushi',
    description: 'Món trứng hấp kiểu Nhật mềm mịn, dùng nóng.',
    ingredients: [
      'Trứng',
      'Nước dùng dashi',
      'Tôm',
      'Trứng cá hồi',
      'Nấm',
      'Chả cá',
      'Rau mầm',
      'Hành lá',
    ],
    price: 250000,
    image: '/assets/images/menu/chawanmushi.jpg',
    isFeatured: 1,
    sortOrder: 3,
  },
];

module.exports = { categories, menuItems };
