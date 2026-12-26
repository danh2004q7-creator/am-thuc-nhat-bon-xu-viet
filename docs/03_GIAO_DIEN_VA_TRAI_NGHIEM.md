# 03 -- Giao diện và trải nghiệm

## Nhận diện

-   Tên: Ẩm Thực Nhật Bổn Xứ Việt.
-   Màu chính: `#006494`.
-   Nền: `#FFFFFF`; nền phụ: `#F5F8FA`.
-   Chữ: xám đậm; màu đỏ Nhật Bản có thể dùng làm điểm nhấn tiết chế.
-   Phong cách sáng, sạch, hiện đại, gần gũi.

## Logo và header

Đặt logo ở `public/assets/images/logo.png`, hiển thị trên mọi trang.
Dùng `alt="Ẩm Thực Nhật Bổn Xứ Việt"`, `object-fit: contain`, không kéo
giãn méo. Header: logo trái, menu điều hướng, icon giỏ hàng và badge góc
trên phải. Trên mobile dùng menu hamburger nhưng vẫn dễ truy cập giỏ
hàng.

## Trang chủ

Hero có ảnh món Nhật, tiêu đề ngắn, nút "Khám phá thực đơn". Hiển thị
món nổi bật lấy từ API. Có thông tin giờ hoạt động, hotline, địa chỉ và
footer.

## Trang thực đơn

Card đồng nhất, ảnh cùng tỷ lệ, tên, giá, mô tả. Khi click mở
modal/panel chi tiết có ảnh lớn, tên, giá định dạng `vi-VN`, mô tả,
thành phần, bộ chọn số lượng và nút "Cho vào giỏ". Số lượng mặc định 1;
không nhận số âm, số thập phân hoặc rỗng. Hiển thị thông báo sau khi
thêm.

## Trang giỏ hàng

Hiển thị món, đơn giá, số lượng, thành tiền và tổng tiền. Cho tăng/giảm,
xóa món. Badge và tổng tiền cập nhật tức thời. Khi trống, có thông báo
và nút về thực đơn.

## Liên hệ

Thông tin thành các khối rõ ràng. Hotline dùng link gọi điện. Nhúng
Google Maps iframe theo địa chỉ. Không tự ghi ngày nghỉ hoặc trạng thái
đang mở nếu chưa có dữ liệu.

## Responsive và accessibility

Mobile-first, không tràn ngang ở 320px, vùng bấm đủ lớn, focus state,
tương phản tốt, alt ảnh. Modal đóng được bằng nút và Escape. Có
loading/error/empty state.

## Hình ảnh

Dùng ảnh thật hoặc ảnh có quyền sử dụng, không watermark. Nếu chưa có
ảnh thật, dùng placeholder và không trình bày ảnh minh họa như ảnh món
ăn thực tế của nhà hàng.
