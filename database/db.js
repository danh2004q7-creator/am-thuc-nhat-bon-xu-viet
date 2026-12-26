'use strict';

const fs = require('node:fs');
const path = require('node:path');
const Database = require('better-sqlite3');

const DEFAULT_DB_PATH = path.join(__dirname, 'tokyo_food.sqlite');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');
const MAX_QUANTITY = 99; // Số phần tối đa cho mỗi món trong giỏ.

/**
 * Tạo bảng và thêm dữ liệu ban đầu.
 * Mặc định giữ nguyên các món đã có; reset = true thì xóa hết và nạp lại.
 */
function initDatabase(dbPath, { categories, menuItems }, { reset = false } = {}) {
  const db = new Database(dbPath);
  try {
    db.pragma('foreign_keys = ON');
    const run = db.transaction(() => {
      if (reset) db.exec('DROP TABLE IF EXISTS cart_items; DROP TABLE IF EXISTS menu_items; DROP TABLE IF EXISTS categories;');
      db.exec(fs.readFileSync(SCHEMA_PATH, 'utf8'));

      const insertCategory = db.prepare(`
        INSERT INTO categories (id, name, slug, sort_order)
        VALUES (@id, @name, @slug, @sortOrder)
        ON CONFLICT DO NOTHING
      `);
      for (const category of categories) insertCategory.run(category);

      const insertItem = db.prepare(`
        INSERT INTO menu_items
          (id, category_id, name, slug, description, ingredients, price, image, is_featured, sort_order)
        VALUES
          (@id, @categoryId, @name, @slug, @description, @ingredients, @price, @image, @isFeatured, @sortOrder)
        ON CONFLICT DO NOTHING
      `);
      let added = 0;
      for (const item of menuItems) {
        added += insertItem.run({ ...item, ingredients: JSON.stringify(item.ingredients) }).changes;
      }
      return { added, total: db.prepare('SELECT COUNT(*) AS total FROM menu_items').get().total };
    });
    return run.immediate();
  } finally {
    db.close();
  }
}

const MENU_QUERY = `
  SELECT m.id, m.name, m.slug, m.description, m.ingredients, m.price, m.image,
         m.is_featured, c.name AS category
  FROM menu_items AS m
  LEFT JOIN categories AS c ON c.id = m.category_id
  WHERE m.is_available = 1 AND (c.id IS NULL OR c.is_active = 1)
`;

function toMenuItem(row) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    category: row.category,
    price: row.price,
    description: row.description ?? '',
    ingredients: JSON.parse(row.ingredients),
    image: row.image,
    isFeatured: row.is_featured === 1,
  };
}

/** Mở database cho website. Không tự tạo file mới nếu chưa chạy db:init. */
function openStore(dbPath = DEFAULT_DB_PATH) {
  const db = new Database(dbPath, { fileMustExist: true });
  try {
    db.pragma('foreign_keys = ON');
    // Bổ sung bảng còn thiếu cho database tạo từ phiên bản trước.
    db.exec(fs.readFileSync(SCHEMA_PATH, 'utf8'));
    // Dọn các giỏ bị bỏ quên.
    db.prepare("DELETE FROM cart_items WHERE updated_at < datetime('now', '-30 days')").run();

    const listStatement = db.prepare(`${MENU_QUERY} ORDER BY c.sort_order, m.sort_order, m.id`);
    const findStatement = db.prepare(`${MENU_QUERY} AND m.id = ?`);
    const cartStatement = db.prepare(`
      SELECT m.id AS menuItemId, m.name, m.price, m.image, k.quantity, m.price * k.quantity AS lineTotal
      FROM cart_items AS k
      JOIN (${MENU_QUERY}) AS m ON m.id = k.menu_item_id
      WHERE k.cart_id = ?
      ORDER BY k.created_at, k.rowid
    `);
    const quantityStatement = db.prepare(
      'SELECT quantity FROM cart_items WHERE cart_id = ? AND menu_item_id = ?'
    );
    const insertStatement = db.prepare(
      'INSERT INTO cart_items (cart_id, menu_item_id, quantity) VALUES (?, ?, ?)'
    );
    const updateStatement = db.prepare(`
      UPDATE cart_items SET quantity = ?, updated_at = datetime('now')
      WHERE cart_id = ? AND menu_item_id = ?
    `);
    const deleteStatement = db.prepare('DELETE FROM cart_items WHERE cart_id = ? AND menu_item_id = ?');

    const addToCart = db.transaction((cartId, menuItemId, quantity) => {
      const line = quantityStatement.get(cartId, menuItemId);
      const current = line ? line.quantity : 0;
      if (current + quantity > MAX_QUANTITY) return { added: false, current };
      if (line) updateStatement.run(current + quantity, cartId, menuItemId);
      else insertStatement.run(cartId, menuItemId, quantity);
      return { added: true };
    });

    return {
      listItems: () => listStatement.all().map(toMenuItem),
      findItem: (id) => {
        const row = findStatement.get(id);
        return row ? toMenuItem(row) : null;
      },
      /** Món tạm ngưng không được tính vào giỏ. */
      getCart: (cartId) => {
        const items = cartStatement.all(cartId);
        return {
          items,
          totalQuantity: items.reduce((sum, item) => sum + item.quantity, 0),
          totalPrice: items.reduce((sum, item) => sum + item.lineTotal, 0),
        };
      },
      addToCart: (...args) => addToCart.immediate(...args),
      setQuantity: (cartId, menuItemId, quantity) =>
        updateStatement.run(quantity, cartId, menuItemId).changes === 1,
      removeFromCart: (cartId, menuItemId) => deleteStatement.run(cartId, menuItemId).changes === 1,
      close: () => db.close(),
    };
  } catch (error) {
    db.close();
    throw error;
  }
}

module.exports = { DEFAULT_DB_PATH, MAX_QUANTITY, initDatabase, openStore };
