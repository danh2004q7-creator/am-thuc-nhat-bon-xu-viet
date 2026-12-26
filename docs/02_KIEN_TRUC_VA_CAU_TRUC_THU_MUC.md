# 02 -- Kiến trúc và cấu trúc thư mục

## Kiến trúc

-   Frontend: HTML, CSS, JavaScript thuần.
-   Backend: Node.js + HTTP module tích hợp, không Express.
-   Database: SQLite + `better-sqlite3`.
-   Frontend gọi API bằng `fetch()`. Không truy cập SQLite trực tiếp từ
    browser.

## Cấu trúc đề xuất

``` text
tokyo-food-website/
├── package.json
├── server.js
├── database/
│   ├── db.js
│   ├── schema.sql
│   └── tokyo_food.sqlite
├── scripts/
│   └── init-db.js
├── public/
│   ├── index.html
│   ├── about.html
│   ├── menu.html
│   ├── contact.html
│   ├── cart.html
│   └── assets/
│       ├── css/style.css
│       ├── css/responsive.css
│       ├── js/common.js
│       ├── js/menu.js
│       ├── js/cart.js
│       └── images/
│           ├── logo.png
│           └── menu/
└── README.md
```

Claude có thể điều chỉnh nếu có lý do, nhưng phải giữ đơn giản, dễ hiểu.

## Route

Phục vụ `/`, `/about`, `/menu`, `/contact`, `/cart` và các file assets.
Các trang HTML có thể là file riêng. Logo click về trang chủ. Tất cả
link phải hoạt động.

## Quy tắc code

-   HTML semantic.
-   CSS tách file; dùng CSS variables.
-   JavaScript chia theo chức năng.
-   Dùng `fetch()` gọi API.
-   Dùng `localStorage` cho giỏ.
-   Dùng `textContent` cho dữ liệu động không tin cậy.
-   Có loading, empty và error states.
-   Không đặt secret hoặc SQL trong frontend.
-   Backend dùng prepared statements, validate input và chặn path
    traversal.
-   Không expose file SQLite ra web.

## Chạy trên Windows

README cần hướng dẫn cài Node.js LTS, mở terminal tại thư mục dự án,
chạy `npm install`, `npm run db:init`, `npm start`, sau đó mở
`http://localhost:3000`. Kiểm tra tương thích `better-sqlite3` với
Node.js; nếu cài native module lỗi, hướng dẫn xử lý cụ thể.
