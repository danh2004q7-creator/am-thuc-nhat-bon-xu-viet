# Website Ẩm Thực Nhật Bổn Xứ Việt

Website giới thiệu nhà hàng, thực đơn và giỏ hàng.

- Frontend: HTML, CSS, JavaScript thuần
- Backend: Node.js (module `http` có sẵn, không dùng Express)
- Database: SQLite qua `better-sqlite3`

## Cài đặt và chạy trên Windows

1. Cài **Node.js LTS** (bản 22 đến 26) từ <https://nodejs.org>, hoặc chạy:

   ```powershell
   winget install --id OpenJS.NodeJS.LTS
   ```

   Đóng terminal rồi mở lại, kiểm tra bằng `node -v`.

2. Mở terminal tại thư mục `tokyo-food-website`: trong File Explorer, bấm chuột phải vào thư mục và chọn **Open in Terminal**.

3. Chạy lần lượt:

   ```powershell
   npm install
   npm run db:init
   npm start
   ```

4. Mở <http://localhost:3000>. Nhấn `Ctrl + C` trong terminal để dừng.

Những lần sau chỉ cần `npm start`.

## Các lệnh

| Lệnh | Tác dụng |
| --- | --- |
| `npm start` | Chạy website |
| `npm run db:init` | Tạo database, thêm món còn thiếu, giữ nguyên món đã có |
| `npm run db:reset` | **Xóa** thực đơn và mọi giỏ hàng trong database rồi nạp lại từ `database/seed-data.js` |
| `npm test` | Chạy toàn bộ kiểm thử tự động (dùng database tạm) |

## Sửa thực đơn

1. Mở `database/seed-data.js`, sửa tên, giá (số nguyên, ví dụ `100000`), mô tả hoặc thành phần.
2. Nếu thêm món mới: dùng `id` và `slug` chưa có, đặt ảnh vào `public/assets/images/menu/`. Nên dùng ảnh tỷ lệ 3:2, rộng khoảng 1200px.
3. Chạy `npm run db:reset` rồi tải lại trang. Không cần tắt server.

Lưu ý: `db:reset` cũng làm trống giỏ hàng của mọi khách.

## Cấu trúc thư mục

```text
tokyo-food-website/
├── .npmrc                 Cấu hình npm cần cho việc cài better-sqlite3
├── render.yaml             Cấu hình triển khai lên Render
├── server.js               HTTP server và route trang
├── api.js                  API thực đơn và giỏ hàng
├── database/
│   ├── schema.sql          Cấu trúc bảng
│   ├── seed-data.js        Dữ liệu thực đơn
│   ├── db.js               Truy vấn SQLite
│   └── tokyo_food.sqlite   Database (tạo bởi db:init)
├── scripts/init-db.js      Lệnh db:init và db:reset
├── public/                 Các trang HTML và assets (css, js, images)
├── docs/                   Tài liệu đặc tả ban đầu
├── BAO_CAO.md              Báo cáo đồ án
└── test/                   Kiểm thử tự động
```

## API

| Địa chỉ | Kết quả |
| --- | --- |
| `GET /api/menu` | Danh sách món đang phục vụ |
| `GET /api/menu/:id` | Chi tiết một món; mã sai trả 400, không có trả 404 |
| `GET /api/cart` | Giỏ hàng của khách, tổng số lượng và tổng tiền |
| `POST /api/cart/items` | Thêm món, gửi `{ "menuItemId": 1, "quantity": 2 }` |
| `PATCH /api/cart/items/:id` | Đổi số lượng, gửi `{ "quantity": 3 }` |
| `DELETE /api/cart/items/:id` | Xóa món khỏi giỏ |
| `GET /api/health` | Tình trạng server và database |

Mỗi khách có một giỏ riêng, nhận diện bằng cookie `cart_id`. Giỏ không dùng trong 30 ngày sẽ bị xóa.

Khi lỗi, API trả `{ "success": false, "message": "..." }`.

## Đưa lên Internet bằng Render

File `render.yaml` đã có sẵn cấu hình.

1. Đưa thư mục này lên một kho GitHub.
2. Trên <https://dashboard.render.com>, chọn **New > Blueprint** và chọn kho đó.
3. Kiểm tra gói là **Free** rồi xác nhận tạo.
4. Khi triển khai xong, mở địa chỉ `.onrender.com` mà Render cung cấp.

Mỗi lần đẩy code mới lên GitHub, Render tự triển khai lại. Muốn sửa thực đơn trên web thật, sửa `database/seed-data.js` rồi đẩy lên GitHub.

Lưu ý với gói miễn phí:

- Web tạm ngủ sau 15 phút không có truy cập; lần mở kế tiếp chờ khoảng 1 phút.
- File ghi thêm khi web đang chạy sẽ mất sau mỗi lần khởi động lại. Giỏ hàng của khách vì vậy sẽ trống lại, còn thực đơn không bị ảnh hưởng. Nếu sau này lưu đơn hàng thì phải đổi cách lưu.

Hai biến môi trường: `PORT` (mặc định 3000, Render tự đặt) và `HOST` (mặc định `127.0.0.1`, trên Render là `0.0.0.0`).

## Xử lý sự cố

**`node` hoặc `npm` không được nhận diện:** đóng hết cửa sổ terminal (và VS Code) rồi mở lại. Nếu vẫn lỗi, cài lại Node.js.

**PowerShell báo "running scripts is disabled on this system":** dùng `npm.cmd` thay cho `npm`, ví dụ `npm.cmd start`.

**`npm install` báo lỗi `node-gyp` hoặc đòi Visual Studio:** không cần cài Visual Studio. `better-sqlite3` đã kèm sẵn bản biên dịch cho Windows. Lỗi này xảy ra khi thiếu file `.npmrc` của dự án (file ẩn, dễ bị bỏ sót khi sao chép). Chạy:

```powershell
npm install --ignore-scripts
```

**`better-sqlite3` không tải được khi chạy:** kiểm tra `node -v` từ 22 trở lên. Dừng website, xóa thư mục `node_modules` rồi chạy lại `npm install`.

**Cổng 3000 đang được dùng:** chạy ở cổng khác:

```powershell
$env:PORT=3001; npm start
```

**Trang báo "Không thể tải thực đơn":** chạy `npm run db:init`, sau đó bấm **Thử lại**.

## Phạm vi hiện tại

Chưa có thanh toán, gửi đơn, đăng nhập hay trang quản trị. Nếu sau này thêm chức năng đặt món, server phải lấy lại giá từ SQLite, không dùng giá do trình duyệt gửi lên.
