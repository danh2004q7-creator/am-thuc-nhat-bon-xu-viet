# 04 -- Database SQLite và API

## Nguyên tắc

SQLite là nguồn dữ liệu thực đơn. Chỉ backend Node.js truy cập database;
frontend đọc JSON qua API.

## Bảng `categories`

`id INTEGER PRIMARY KEY`, `name TEXT NOT NULL`,
`slug TEXT UNIQUE NOT NULL`, `sort_order INTEGER DEFAULT 0`,
`is_active INTEGER DEFAULT 1`.

## Bảng `menu_items`

-   `id INTEGER PRIMARY KEY`
-   `category_id INTEGER`
-   `name TEXT NOT NULL`
-   `slug TEXT UNIQUE NOT NULL`
-   `description TEXT`
-   `ingredients TEXT` (JSON array hoặc chuỗi có cấu trúc; chọn một cách
    nhất quán)
-   `price INTEGER NOT NULL` (VNĐ, số nguyên)
-   `image TEXT`
-   `is_featured INTEGER DEFAULT 0`
-   `is_available INTEGER DEFAULT 1`
-   `sort_order INTEGER DEFAULT 0`
-   `created_at TEXT`, `updated_at TEXT`

Validate `price > 0`. Giá seed theo yêu cầu hiện tại dưới 200.000 VNĐ.

## Seed mẫu

1.  Sushi cá hồi (4 miếng) -- 89.000 VNĐ.
2.  Sashimi tổng hợp -- 169.000 VNĐ.
3.  Trứng hấp Nhật Chawanmushi -- 59.000 VNĐ.

Giá và thành phần là dữ liệu minh họa, cần nhà hàng xác nhận.

## API

### `GET /api/menu`

Trả danh sách món đang hiển thị.

``` json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Sushi cá hồi (4 miếng)",
      "price": 89000,
      "description": "Cơm sushi kết hợp cá hồi.",
      "ingredients": ["Cơm sushi", "Cá hồi", "Wasabi", "Gừng hồng"],
      "image": "/assets/images/menu/sushi-ca-hoi.jpg"
    }
  ]
}
```

### `GET /api/menu/:id`

Trả chi tiết món; 404 nếu không tồn tại.

### `GET /api/health`

Kiểm tra server/database.

Lỗi JSON thống nhất:

``` json
{ "success": false, "message": "Không thể tải thực đơn." }
```

Dùng HTTP 400/404/500 đúng ngữ nghĩa; không trả stack trace.

## Giỏ hàng

Lưu ở `localStorage` key `tokyoFoodCart`. Mỗi dòng tối thiểu có
`menuItemId` và `quantity`. Badge = tổng quantity; tổng tiền = tổng
`price * quantity`. Nếu sau này tạo đơn, backend phải lấy giá từ SQLite,
không tin giá client.

## Bảo mật

Prepared statements, validate ID/quantity, ngăn path traversal, không
public file database, không log thông tin cá nhân không cần thiết.
