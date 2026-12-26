# Bộ tài liệu website -- Ẩm Thực Nhật Bổn Xứ Việt

Đọc toàn bộ file Markdown trong bộ tài liệu này trước khi viết code.

## Thông tin đã xác nhận

-   Tên: **Ẩm Thực Nhật Bổn Xứ Việt**
-   Màu chủ đạo: `#006494`; giao diện sáng, nền trắng.
-   Frontend: HTML5, CSS3, JavaScript thuần; không dùng React, Vue,
    Angular, jQuery hoặc Bootstrap.
-   Database: SQLite.
-   Địa chỉ: **(để trống)**.
-   Hotline: **(để trống)**.
-   Đối tác: **Tân Việt Sinh, Yamamoto Restaurent, Hitorisiro**. Giữ
    nguyên cách viết.
-   Giờ hoạt động: **20:00--24:00**.
-   Trang: Trang chủ, Về chúng tôi, Thực đơn, Liên hệ; bổ sung Giỏ hàng.

## Quyết định kỹ thuật

Trình duyệt không thể kết nối trực tiếp an toàn đến SQLite. Dự án cần
backend API. Để vẫn dùng JavaScript thuần, dùng Node.js với HTTP module
tích hợp (không Express), SQLite qua `better-sqlite3`. Frontend vẫn là
HTML/CSS/Vanilla JavaScript. Không dùng framework frontend.

## Quy tắc

-   Không tự đổi thông tin thương hiệu, địa chỉ, hotline, đối tác, giờ
    hoạt động.
-   Không bịa năm thành lập, người sáng lập, giải thưởng, chứng nhận
    hoặc thành tích.
-   Lịch sử hình thành/tầm nhìn dùng nội dung nháp trung tính trong
    `05_NOI_DUNG_WEBSITE.md`.
-   Giá món mẫu dưới 200.000 VNĐ là giá đề xuất, phải được nhà hàng xác
    nhận trước khi công bố.
-   Dùng ảnh có quyền sử dụng, không dùng ảnh watermark.
-   Đặt logo tại `public/assets/images/logo.png`; không kéo giãn méo
    logo.
-   Responsive desktop/tablet/mobile; mọi liên kết phải hoạt động.
-   Không báo chức năng hoàn tất nếu chưa kiểm thử.

## Thứ tự đọc

1.  `01_YEU_CAU_VA_PHAM_VI.md`
2.  `02_KIEN_TRUC_VA_CAU_TRUC_THU_MUC.md`
3.  `03_GIAO_DIEN_VA_TRAI_NGHIEM.md`
4.  `04_DATABASE_VA_API.md`
5.  `05_NOI_DUNG_WEBSITE.md`
6.  `06_KE_HOACH_TRIEN_KHAI_VA_TEST.md`

## Prompt khởi động

"Claude, hãy đọc tất cả file `.md` trong thư mục này. Trước tiên tóm tắt
yêu cầu và kiến trúc bạn hiểu, chỉ ra điểm cần xác nhận. Chưa viết code.
Sau khi tôi đồng ý, triển khai từng giai đoạn, tạo code chạy được và
hướng dẫn kiểm thử trên Windows."
