# BÁO CÁO ĐỒ ÁN CUỐI KHÓA

**Website Ẩm Thực Nhật Bổn Xứ Việt**

| | |
| --- | --- |
| Học viên | NGUYỄN THÀNH DANH |
| Lớp | KHTN_AVC1_318C7N |
| Giảng viên | Thầy Việt Hải |
| Ngày nộp | 27/12/2026 |
| Website | <https://am-thuc-nhat-bon-xu-viet.onrender.com> |
| GitHub | <https://github.com/danh2004q7-creator/am-thuc-nhat-bon-xu-viet> |

> Web chạy trên gói miễn phí của Render nên lần mở đầu có thể chờ khoảng 1 phút.

## 1. Mô tả dự án

<img src="public/assets/images/logo.png" alt="Logo Ẩm Thực Nhật Bổn Xứ Việt" width="240">

- **Lĩnh vực:** nhà hàng, ẩm thực Nhật Bản.
- **Thương hiệu:** Ẩm Thực Nhật Bổn Xứ Việt, là thương hiệu **hư cấu** tạo ra cho đồ án.
- **Đối tác:** Tân Việt Sinh, Yamamoto Restaurent và Hitorisiro là tên tự đặt để minh họa, không đại diện cho doanh nghiệp có thật.
- **Logo:** vòng tròn đỏ, núi Phú Sĩ, cổng Torii, hoa anh đào và sushi. Logo được chuẩn bị trước khi làm web và dùng thống nhất ở đầu trang, cuối trang và biểu tượng trên tab trình duyệt.
- **Màu chủ đạo:** xanh `#006494` trên nền trắng, đỏ làm điểm nhấn.
- **Mục tiêu:** giới thiệu nhà hàng, cho khách xem thực đơn, chi tiết món, và chọn món vào giỏ.
- **Hình ảnh món ăn:** mang tính minh họa và được ghi chú rõ trên web.

**Công nghệ:** HTML, CSS, JavaScript thuần; Node.js (module `http`, không dùng Express); SQLite qua `better-sqlite3`; triển khai trên Render.

## 2. Các trang trong dự án

| Trang | Địa chỉ | Nội dung |
| --- | --- | --- |
| Trang chủ | [`/`](https://am-thuc-nhat-bon-xu-viet.onrender.com/) | Giới thiệu ngắn, giờ hoạt động, món nổi bật |
| Về chúng tôi | [`/about`](https://am-thuc-nhat-bon-xu-viet.onrender.com/about) | Lịch sử hình thành, đối tác, tầm nhìn |
| Thực đơn | [`/menu`](https://am-thuc-nhat-bon-xu-viet.onrender.com/menu) | Danh sách món lấy từ SQLite |
| Chi tiết món | [`/menu/1`](https://am-thuc-nhat-bon-xu-viet.onrender.com/menu/1), [`/menu/2`](https://am-thuc-nhat-bon-xu-viet.onrender.com/menu/2), [`/menu/3`](https://am-thuc-nhat-bon-xu-viet.onrender.com/menu/3) | Ảnh lớn, giá, mô tả, thành phần, chọn số lượng, nút "Cho vào giỏ" |
| Liên hệ | [`/contact`](https://am-thuc-nhat-bon-xu-viet.onrender.com/contact) | Thông tin liên hệ, giờ hoạt động, Google Maps |
| Giỏ hàng | [`/cart`](https://am-thuc-nhat-bon-xu-viet.onrender.com/cart) | Món đã chọn, số lượng, thành tiền, tổng tiền |

Các trang liên kết với nhau qua menu đầu trang và cuối trang. Bấm vào một món ở Trang chủ, Thực đơn hoặc Giỏ hàng để mở trang chi tiết. Bấm logo để về Trang chủ. Địa chỉ không tồn tại sẽ hiện trang 404.

Địa chỉ và hotline của nhà hàng được để "Đang cập nhật"; bản đồ hiển thị khu vực TP. Hồ Chí Minh.

## 3. Các chức năng đã thực hiện

### Giao diện
- Hiển thị tốt trên máy tính, máy tính bảng và điện thoại (từ 320px), có menu thu gọn trên màn hình nhỏ.
- Dùng được bằng bàn phím.
- Có trạng thái đang tải, thực đơn trống và lỗi kèm nút "Thử lại".

### Database SQLite

| Bảng | Lưu gì |
| --- | --- |
| `categories` | Nhóm món |
| `menu_items` | Tên, giá, mô tả, thành phần, ảnh của món |
| `cart_items` | Món và số lượng trong giỏ của từng khách |

Trình duyệt chỉ gọi API, không truy cập trực tiếp database.

### Các chức năng chỉnh sửa database

| Thao tác của khách | API | Lệnh SQL |
| --- | --- | --- |
| Bấm "Cho vào giỏ" với món mới | `POST /api/cart/items` | **INSERT** vào `cart_items` |
| Thêm lại món đã có, bấm nút + hoặc − | `POST /api/cart/items`, `PATCH /api/cart/items/:id` | **UPDATE** số lượng |
| Bấm "Xóa" | `DELETE /api/cart/items/:id` | **DELETE** khỏi `cart_items` |

Các lệnh SQL nằm trong [`database/db.js`](database/db.js), API nằm trong [`api.js`](api.js).

### Đọc dữ liệu

| API | Chức năng |
| --- | --- |
| `GET /api/menu` | Danh sách món đang phục vụ |
| `GET /api/menu/:id` | Chi tiết một món |
| `GET /api/cart` | Giỏ hàng hiện tại, tổng số lượng và tổng tiền |
| `GET /api/health` | Kiểm tra server và database |

### Giỏ hàng
- Mỗi khách có giỏ riêng, nhận diện bằng mã ngẫu nhiên trong cookie, không cần đăng nhập.
- Cộng dồn món trùng, chỉ nhận số nguyên từ 1 đến 99.
- Giá và tổng tiền do server tính từ database.
- Tải lại trang không mất giỏ; các tab đang mở cập nhật cùng nhau.
- **Giới hạn:** gói miễn phí của Render không giữ file khi web khởi động lại hoặc tạm ngủ, nên khi đó giỏ hàng trống lại. Thực đơn không bị ảnh hưởng.

### Nhúng
- Nhúng Google Maps ở trang Liên hệ.

### An toàn và kiểm thử
- Truy vấn dùng prepared statements, không tải được file database từ trình duyệt.
- 28 kiểm thử tự động cho trang, API, giỏ hàng và database.

## 4. Các file .md và chức năng

File `.md` (Markdown) dùng để mô tả yêu cầu cho AI trước khi viết code. Nhờ đó AI làm đúng ý, không tự bịa thông tin và có tiêu chí để kiểm tra kết quả.

| File | Chức năng |
| --- | --- |
| [`docs/00_BAT_DAU_VOI_CLAUDE.md`](docs/00_BAT_DAU_VOI_CLAUDE.md) | Điểm bắt đầu: thông tin đã xác nhận, quy tắc chung và thứ tự đọc |
| [`docs/01_YEU_CAU_VA_PHAM_VI.md`](docs/01_YEU_CAU_VA_PHAM_VI.md) | **Tương đương PRD.md:** mục tiêu, các trang, chức năng, phần không làm |
| [`docs/02_KIEN_TRUC_VA_CAU_TRUC_THU_MUC.md`](docs/02_KIEN_TRUC_VA_CAU_TRUC_THU_MUC.md) | Công nghệ, cấu trúc thư mục, quy tắc viết code |
| [`docs/03_GIAO_DIEN_VA_TRAI_NGHIEM.md`](docs/03_GIAO_DIEN_VA_TRAI_NGHIEM.md) | **Tương đương DESIGN.md:** màu sắc, logo, bố cục, hiển thị trên điện thoại |
| [`docs/04_DATABASE_VA_API.md`](docs/04_DATABASE_VA_API.md) | Cấu trúc bảng SQLite, API và yêu cầu bảo mật |
| [`docs/05_NOI_DUNG_WEBSITE.md`](docs/05_NOI_DUNG_WEBSITE.md) | Nội dung chữ và thông tin chính thức của nhà hàng |
| [`docs/06_KE_HOACH_TRIEN_KHAI_VA_TEST.md`](docs/06_KE_HOACH_TRIEN_KHAI_VA_TEST.md) | Kế hoạch 6 giai đoạn và checklist nghiệm thu |
| [`README.md`](README.md) | Hướng dẫn cài đặt, chạy, sửa thực đơn và triển khai |
| `BAO_CAO.md` | Báo cáo này |

- **PRD.md** (Product Requirements Document) trả lời câu hỏi *làm cái gì*: sản phẩm dành cho ai, có chức năng gì, thế nào là hoàn thành.
- **DESIGN.md** trả lời câu hỏi *trông như thế nào*: màu sắc, chữ, bố cục và trải nghiệm người dùng.

So với tài liệu ban đầu, các điểm sau đã thay đổi theo yêu cầu trong quá trình làm:

- Tên món 1, giá và thành phần (prompt 2 và 3).
- Giỏ hàng chuyển từ `localStorage` sang SQLite, chi tiết món thành trang riêng (prompt 19).
- Địa chỉ và hotline để trống, kể cả trong các file ở `docs/` (prompt 19).

## 5. Thứ tự các prompt và kết quả

### Prompt chuẩn bị: tạo các file .md

> tôi muốn dùng claude để tạo trang web về ẩm thực nhật bản. Hãy tạo cho tôi các file .MD để tôi dùng cho claude
>
> - Tên website: Ẩm Thực Nhật Bổn Xứ Việt
> - Ngôn ngữ lập trình: HTML, CSS, JavaScript thuần.
> - Database: SQLite
> - Background: tông màu sáng, nền trắng, màu chủ đạo là màu #006494
> - Website bao gồm: Ít nhất 4 trang:
>   - Trang Chủ
>   - Về Chúng Tôi : viết bài viết giới thiệu về lịch sử hình thành, các đối tác và tầm nhìn
>   - Thực đơn : tạo ít nhất 3 món ăn đặc trưng của nhật bản với giá bán dưới 200k
>   - Liên hệ : có địa chỉ, số hotline và nhúng bản đồ
> - ở trang menu khi click chọn món thì hiện ra thông tin món ăn gồm tên món, giá tiền, món ăn bao gồm những thành phần gì và ô clik chọn số lượng. có nút bấm "cho vào giỏ". khi bấm cho vào giỏ thì cho món được lưu vào giỏ hàng.
> - Góc trên bên phải trang web có biểu tượng giỏ hàng và con số thể hiện số món đã chọn.
> - Các trang phải liên kết với nhau, bấm trang nào thì hiện ra đúng trang đó
> - Hãy dùng logo cho vào trang web.
>
> Nếu cần thêm thông tin hãy hỏi tôi trước khi tạo file .MD

**Kết quả:** bộ 7 file đặc tả từ `00` đến `06`, hiện nằm trong thư mục `docs/`.

### Các prompt xây dựng website

Công cụ: Claude Code. Prompt được giữ nguyên văn; phần trong ngoặc vuông là thông tin riêng đã lược bỏ hoặc chú thích.

| # | Prompt | Kết quả |
| --- | --- | --- |
| 1 | "Hãy đọc toàn bộ các file trong thư mục dự án. Đây là bộ tài liệu đặc tả chính thức cho website Ẩm Thực Nhật Bổn Xứ Việt. Trước tiên, hãy đọc và phân tích toàn bộ yêu cầu. Sau đó triển khai website theo từng giai đoạn trong file `06_KE_HOACH_TRIEN_KHAI_VA_TEST.md`. Yêu cầu: Không bỏ qua các chức năng đã đặc tả. Code hoàn chỉnh, có thể chạy thực tế. Không sử dụng framework frontend. Kiểm tra kỹ SQLite, API và giỏ hàng. Sau mỗi giai đoạn phải báo cáo kết quả và chờ tôi xác nhận." | Đọc 7 tài liệu. Xong Giai đoạn 1: HTTP server, 5 trang, trang 404, 14 kiểm thử đạt. Phát hiện máy chưa có Node.js và ảnh món còn watermark. |
| 2 | "đã cài node.js, đã bổ sung 3 hình món ăn. giá món 1 là 100k, món 2 là 200k, món 3 là 250k" | Xong Giai đoạn 2: giao diện 5 trang, menu trên điện thoại, Google Maps, giá và ảnh mới. Phát hiện tên món 1 không khớp ảnh, thiếu thành phần, ảnh 2 còn vết watermark. |
| 3 | "1. tên món ko khớp bạn sửa lại cho đúng nha 2. hãy bổ sung thành phần thiếu 3. tôi đã bổ sung ảnh 2 hết watermark mờ ở mép dưới, cạnh con sò điệp 4. ok. làm giai đoạn 3 đến 6 luôn nha" | Sửa tên món 1, thành phần và ảnh 2. Xong SQLite, 3 API, chi tiết món, giỏ hàng và README; 23 kiểm thử đạt. Sửa lỗi `npm install` đòi Visual Studio. |
| 4 | "web ko nhận order trực tuyến nhưng nhận order tại nhà hàng nên thêm chức năng để order sau khi chọn món. khi bấm order gửi tin nhắn vào số điện thoại [đã ẩn] để nhân viên phục vụ biết. hãy xác nhận làm được không. tôi duyệt mới làm" | Phân tích 3 cách gửi tin (SMS, Telegram, tin soạn sẵn). Chưa sửa code. |
| 5 | "ko làm chức năng này. giờ web này chỉ chạy trên máy tôi phải ko? giờ làm gì tiếp theo để đưa lên internet" | Bỏ chức năng order. Đề xuất triển khai bằng GitHub và Render. |
| 6 | "hiện tại đang dùng sqlite phải ko. có thể chuyển qua supabase được không? trả lời tôi duyệt mới làm" | So sánh SQLite và Supabase, đề xuất giữ SQLite. |
| 7 | "Giữ SQLite" | Chốt SQLite, lên kế hoạch chuẩn bị cho Render. |
| 8 | "Duyệt, làm bước 1" | Tạo kho Git và `render.yaml`, bổ sung README, chạy thử đúng các lệnh của Render. |
| 9 | "hãy hướng dẫn tôi cách làm" | Hướng dẫn tạo tài khoản, tạo kho GitHub và triển khai trên Render. |
| 10 | [Gửi link kho GitHub] | Phát hiện kho để Public nên dừng lại hỏi cách bảo vệ email trước khi đẩy code. |
| 11 | "Giữ Public, ẩn email" | Thay email trong commit bằng email ẩn danh, đẩy code lên GitHub thành công. |
| 12 | [Gửi ảnh chụp Render đã tạo dịch vụ] | Kiểm tra web thật: các trang, API, giỏ hàng và bản đồ hoạt động đúng. |
| 13 | "hướng dẫn tôi gắn tên miền riêng" | Hướng dẫn mua tên miền, cấu hình DNS và Render. |
| 14 | "tôi đang dùng dịch vụ mail và có tên miền thì có dùng được không. tên miền dùng cho mail có dùng cho web đưuọc không" | Giải thích mail và web dùng các bản ghi DNS khác nhau nên dùng chung được. |
| 15–17 | [Ba câu hỏi về dùng thử tên miền phụ và cách hủy, lược bỏ vì có thông tin riêng] | Giải thích cách trỏ tên miền phụ, địa chỉ web sau khi gắn và thứ tự hủy an toàn. Chưa gắn tên miền. |
| 18 | [Gửi đề bài] "bài này đạt yêu cầu đồ án chưa. hãy làm nội dung báo cáo để nộp và cách lấy đường link như nào" | Đối chiếu đề bài, soạn báo cáo. Phát hiện giỏ hàng chưa lưu vào database và chưa có trang chi tiết riêng, đề xuất cách bổ sung. |
| 19 | "địa chỉ và số hotline để trống để tránh vấn đề bản quyền này nọ." | Bỏ địa chỉ và hotline. Chuyển giỏ hàng vào SQLite với insert, update, delete; tạo trang chi tiết cho từng món; 28 kiểm thử đạt. Cập nhật báo cáo. |
| 20 | "1. báo cáo đã điền họ tên, lớp và giảng viên 2. hư cấu 3. tên đối tác tôi tự cho đại" | Ghi rõ trong báo cáo thương hiệu và đối tác là hư cấu. |

## 6. Đối chiếu yêu cầu đề bài

| Yêu cầu | Tình trạng |
| --- | --- |
| Trang Chủ, Về Chúng Tôi, chi tiết sản phẩm | Có, trang chi tiết ở `/menu/1`, `/menu/2`, `/menu/3` |
| Sử dụng database | Có, SQLite |
| Ít nhất 2 chức năng chỉnh sửa database | Có 3 chức năng: thêm (insert), đổi số lượng (update), xóa (delete) món trong giỏ |
| Nhúng Google Map | Có, trang Liên hệ |
| Sử dụng file .MD | Có |
| Code trên GitHub, chế độ Public | Có |
| Triển khai website | Có, Render |
