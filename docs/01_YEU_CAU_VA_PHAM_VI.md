# 01 -- Yêu cầu và phạm vi

## Mục tiêu

Website tiếng Việt giới thiệu nhà hàng, hiển thị thực đơn, cho khách xem
chi tiết món, chọn số lượng và thêm vào giỏ. Dữ liệu thực đơn lấy từ
SQLite qua API.

## Các trang

### Trang chủ `/`

Header có logo, điều hướng, icon giỏ hàng và badge số lượng. Hero có ảnh
món ăn, giới thiệu ngắn, nút "Khám phá thực đơn". Hiển thị ít nhất 3 món
nổi bật, giờ hoạt động, địa chỉ, hotline và footer.

### Về chúng tôi `/about`

Giới thiệu thương hiệu, lịch sử hình thành, đối tác và tầm nhìn. Không
tự bịa mốc thời gian hoặc vai trò đối tác. Dùng bản nháp ở
`05_NOI_DUNG_WEBSITE.md`.

### Thực đơn `/menu`

Hiển thị card món có ảnh, tên, mô tả ngắn, giá và nút "Xem món". Khi
click món, mở modal/panel chi tiết gồm tên, giá, ảnh, mô tả, thành phần,
ô chọn số lượng (mặc định 1, tối thiểu 1) và nút **"Cho vào giỏ"**. Khi
thêm, cập nhật badge và báo thành công. Giá dữ liệu mẫu phải dưới
200.000 VNĐ.

### Liên hệ `/contact`

Hiển thị: - Địa chỉ: (để trống). - Hotline: (để trống);
liên kết `tel:`. - Giờ hoạt động: 20:00--24:00. - Google Maps
iframe nhúng theo địa chỉ. Kiểm tra đúng vị trí; nếu chưa chính xác, yêu
cầu link Maps chính thức.

### Giỏ hàng `/cart`

Trang bổ sung nên có: danh sách món, đơn giá, số lượng, thành tiền;
tăng/giảm số lượng, xóa món, tổng số lượng, tổng tiền và nút quay lại
thực đơn. Chưa tích hợp thanh toán hoặc gửi đơn trong phiên bản đầu.

## Thực đơn mẫu (giá đề xuất, chưa được nhà hàng xác nhận)

  ------------------------------------------------------------------------
  Món                                            Giá Thành phần
  --------------------- ---------------------------- ---------------------
  Sushi cá hồi (4                         89.000 VNĐ Cơm sushi, cá hồi,
  miếng)                                             wasabi, gừng hồng

  Sashimi tổng hợp                       169.000 VNĐ Cá hồi, cá ngừ, bạch
                                                     tuộc, củ cải bào, lá
                                                     tía tô

  Trứng hấp Nhật                          59.000 VNĐ Trứng, nước dùng
  Chawanmushi                                        dashi, nấm, chả cá,
                                                     hành lá
  ------------------------------------------------------------------------

## Giỏ hàng

-   Icon ở góc trên bên phải trên mọi trang.
-   Badge là tổng số phần món: `sum(quantity)`, không phải số loại món.
-   Ví dụ 2 sushi + 1 sashimi thì badge là 3.
-   Lưu giỏ bằng `localStorage` với key gợi ý `tokyoFoodCart`.
-   Giá và dữ liệu món lấy từ API; nếu sau này gửi đơn, backend phải xác
    minh lại giá từ SQLite.

## Ngoài phạm vi

Thanh toán online, đăng nhập, CMS, tồn kho, giao hàng, tích hợp ứng dụng
giao đồ ăn và đặt bàn thời gian thực.
