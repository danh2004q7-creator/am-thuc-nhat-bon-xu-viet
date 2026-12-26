CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  sort_order INTEGER DEFAULT 0,
  is_active INTEGER DEFAULT 1 CHECK (is_active IN (0, 1))
);

CREATE TABLE IF NOT EXISTS menu_items (
  id INTEGER PRIMARY KEY,
  category_id INTEGER REFERENCES categories (id),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  -- Mảng JSON, ví dụ ["Cá hồi", "Wasabi"]
  ingredients TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(ingredients)),
  -- VNĐ, số nguyên
  price INTEGER NOT NULL CHECK (typeof(price) = 'integer' AND price > 0),
  image TEXT,
  is_featured INTEGER DEFAULT 0 CHECK (is_featured IN (0, 1)),
  is_available INTEGER DEFAULT 1 CHECK (is_available IN (0, 1)),
  sort_order INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_menu_items_category ON menu_items (category_id);

-- Giỏ hàng: mỗi dòng là một món trong giỏ của một khách (cart_id lấy từ cookie).
CREATE TABLE IF NOT EXISTS cart_items (
  cart_id TEXT NOT NULL,
  menu_item_id INTEGER NOT NULL REFERENCES menu_items (id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL CHECK (typeof(quantity) = 'integer' AND quantity BETWEEN 1 AND 99),
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  PRIMARY KEY (cart_id, menu_item_id)
);
