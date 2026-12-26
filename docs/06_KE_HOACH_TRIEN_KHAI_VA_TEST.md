# 06 -- Kế hoạch triển khai và kiểm thử

## Nguyên tắc

Làm từng giai đoạn. Sau mỗi giai đoạn, liệt kê file tạo/sửa, cách chạy,
kiểm thử đã thực hiện và lỗi còn lại. Không chuyển giai đoạn khi nền
tảng đang lỗi.

## Giai đoạn 1 -- Khởi tạo

Tạo cấu trúc thư mục, `package.json`, `server.js`, HTTP server, route
trang HTML và static assets. Kiểm tra `/`, `/about`, `/menu`,
`/contact`, `/cart`.

## Giai đoạn 2 -- Giao diện

Tạo design system theo `#006494`, nền trắng; header responsive, logo,
navigation, cart badge, footer; xây dựng 5 trang.

## Giai đoạn 3 -- SQLite/API

Tạo schema, script init/seed; triển khai `GET /api/menu`,
`GET /api/menu/:id`, `GET /api/health`; kiểm tra dữ liệu và lỗi.

## Giai đoạn 4 -- Thực đơn

Fetch API, render card, mở chi tiết, chọn số lượng, thêm giỏ, validate
input và thông báo thành công.

## Giai đoạn 5 -- Giỏ hàng

Lưu localStorage, giữ dữ liệu sau reload, badge tổng quantity,
tăng/giảm/xóa món, cập nhật tổng tiền và đồng bộ giữa trang.

## Giai đoạn 6 -- Hoàn thiện

Kiểm thử điều hướng, responsive, API lỗi, dữ liệu rỗng, hotline, bản đồ,
console. Viết README cài đặt/chạy trên Windows.

## Checklist nghiệm thu

### Điều hướng

-   [ ] Logo về trang chủ.
-   [ ] Trang chủ, Về chúng tôi, Thực đơn, Liên hệ, Giỏ hàng đều mở
    đúng.
-   [ ] Footer links hoạt động.

### Thực đơn

-   [ ] Có ít nhất 3 món mẫu, giá dưới 200.000 VNĐ.
-   [ ] Click món mở đúng chi tiết.
-   [ ] Chi tiết có tên, giá, thành phần.
-   [ ] Số lượng mặc định 1, không nhỏ hơn 1.
-   [ ] "Cho vào giỏ" hoạt động.

### Giỏ hàng

-   [ ] Badge tăng đúng theo tổng quantity.
-   [ ] Cùng món được cộng dồn.
-   [ ] Reload không mất giỏ.
-   [ ] Tăng/giảm/xóa cập nhật badge và tổng tiền.
-   [ ] Giỏ trống có trạng thái phù hợp.

### Liên hệ

-   [ ] Địa chỉ chính xác.
-   [ ] Hotline đúng (để trống) và link gọi điện hoạt động.
-   [ ] Giờ hoạt động 20:00--24:00.
-   [ ] Bản đồ hiển thị đúng địa chỉ.

### Kỹ thuật

-   [ ] Database không public.
-   [ ] Backend dùng prepared statements.
-   [ ] API trả JSON đúng.
-   [ ] Không có lỗi JS nghiêm trọng.
-   [ ] Không tràn ngang trên mobile.
-   [ ] Có README cho Windows.

## Prompt triển khai

"Dựa trên toàn bộ tài liệu `.md`, hãy triển khai Giai đoạn 1 trước. Tạo
code hoàn chỉnh, không chỉ ví dụ rời rạc. Hãy kiểm thử, báo cáo file đã
tạo, cách chạy, kết quả và lỗi còn tồn tại. Chờ tôi xác nhận trước khi
chuyển sang Giai đoạn tiếp theo."

## Prompt rà soát cuối

"Hãy kiểm tra toàn bộ dự án theo checklist nghiệm thu. Rà soát route,
API, SQLite, localStorage, giỏ hàng, responsive, bản đồ, hotline và lỗi
console. Nêu rõ các bước kiểm tra thực tế, kết quả và lỗi chưa xử lý."
