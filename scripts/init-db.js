'use strict';

/**
 * npm run db:init   tạo database, thêm món còn thiếu, giữ nguyên món đã có
 * npm run db:reset  xóa toàn bộ thực đơn trong database rồi nạp lại từ seed-data.js
 */

const { DEFAULT_DB_PATH, initDatabase } = require('../database/db.js');
const seed = require('../database/seed-data.js');

const reset = process.argv.includes('--reset');

try {
  const { added, total } = initDatabase(DEFAULT_DB_PATH, seed, { reset });
  console.log(reset ? 'Đã nạp lại thực đơn từ đầu.' : 'Database đã sẵn sàng.');
  console.log(`Thêm mới ${added} món, tổng cộng ${total} món.`);
  console.log(`File: ${DEFAULT_DB_PATH}`);
} catch (error) {
  console.error('Không thể khởi tạo database:', error.message);
  process.exitCode = 1;
}
