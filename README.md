# Lab An Toàn Số

Website tiếng Việt giúp học sinh THPT làm quen với an toàn số. Nút Bắt đầu trên trang chủ mở mô phỏng “Cuộc gọi lúc 9 giờ 17”. Có thể tiếp tục bài đang làm qua Workspace.

## Chạy trên máy

Cần Node.js 22 hoặc 24 và một cơ sở dữ liệu MongoDB. Sao chép `.env.example` thành `.env` rồi đặt `MONGODB_URI` và `MONGODB_DB`. `APP_ORIGIN` là địa chỉ bạn dùng để mở website.

```sh
npm ci
npm run dev
```

Mở `http://127.0.0.1:4173`. Khi chưa có `MONGODB_URI`, bạn vẫn có thể xem hai trang tài khoản. Việc đăng ký và đăng nhập cần kết nối MongoDB. `npm run build` tạo bản kiểm tra mẫu HTML trong `dist/`. Website có xác thực phải chạy qua máy chủ Express.

## Tài khoản

Người dùng đăng ký trên `/register.html` và đăng nhập trên `/login.html`. Tên đăng nhập không phân biệt chữ hoa và chữ thường. Sau khi đăng nhập, người dùng vào trang chủ. Nút **Đăng xuất** nằm ở góc trên bên phải trên các trang có header.

Nếu người dùng quên mật khẩu, quản trị viên chạy lệnh sau từ máy có quyền kết nối cơ sở dữ liệu của ứng dụng.

```sh
npm run admin:reset-password -- ten_dang_nhap
```

Nhập và xác nhận mật khẩu mới trực tiếp trong terminal. Lệnh ẩn ký tự khi nhập và vô hiệu hóa mọi phiên cũ của tài khoản.

Máy chủ tự tạo các chỉ mục khi kết nối lần đầu. Tài khoản MongoDB cần quyền đọc, ghi và tạo chỉ mục trong cơ sở dữ liệu đã cấu hình.

| Collection | Dữ liệu |
| --- | --- |
| `users` | Tên đăng nhập chuẩn hóa và duy nhất, bản băm mật khẩu scrypt, phiên bản mật khẩu và mốc thời gian. |
| `sessions` | Bản băm mã phiên, mã người dùng, phiên bản mật khẩu và thời hạn 7 ngày. |
| `auth_attempts` | Bộ đếm đăng ký và đăng nhập dùng chung giữa các máy chủ, hết hạn sau mỗi khoảng 15 phút. |

API cùng tên miền gồm `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout` và `GET /api/auth/session`. Đăng ký và đăng nhập nhận JSON với `username` và `password`. Các yêu cầu POST cần header `Origin` trùng với địa chỉ đang truy cập. Đăng nhập cấp cookie phiên và đăng xuất thu hồi phiên.

## Triển khai

- **Máy chủ Node.js** dùng `npm ci` và `npm start`. Đặt `NODE_ENV=production`, `APP_ORIGIN` là URL HTTPS và thông tin MongoDB trong môi trường máy chủ. `HOST` mặc định là `127.0.0.1` và `PORT` mặc định là `4173`. Đặt `HOST=0.0.0.0` nếu nền tảng cần nhận yêu cầu qua mạng. Nếu dùng proxy, hãy giữ nguyên header `Host` và đặt `TRUST_PROXY_HOPS` theo số lớp proxy tin cậy.
- **Vercel** dùng preset Express và cấu hình `vercel.json` của repo. Thiết lập `MONGODB_URI` và `MONGODB_DB` ở môi trường chạy ứng dụng. Vercel có thể dùng URL hệ thống của dự án. Với tên miền riêng, đặt `APP_ORIGIN` theo URL HTTPS của tên miền. Giữ Output Directory mặc định để mọi trang và tài nguyên đi qua Express.

## Kiểm tra kiến thức

Cuối màn **Cuộc gọi lúc 9 giờ 17**, chọn **Kiểm tra kiến thức của bạn**. Mỗi lượt mặc định lấy 10 tin nhắn từ ngân hàng gốc. Người chơi phân loại **Lừa đảo** hoặc **An toàn**.

Giáo viên có thể chọn **Tạo bộ câu hỏi**, soạn tin nhắn và lời giải, lưu bộ trên trình duyệt hoặc xuất tệp JSON. Học sinh mở bài kiểm tra, chọn **Nhập bộ câu hỏi** rồi chọn tệp giáo viên gửi. Công cụ soạn truyện phân nhánh vẫn mở trực tiếp qua `tao-man-choi.html`.

## Kiểm thử

Kiểm thử API và trình duyệt mặc định kết nối MongoDB tại `mongodb://127.0.0.1:27017`. Để dùng một máy chủ thử nghiệm khác, đặt `TEST_MONGODB_URI`. Mỗi bộ kiểm thử tạo rồi dọn một cơ sở dữ liệu tạm có tên riêng.

```sh
npm run build
npm test
npm run test:browser
```

Cài Chromium hoặc Chrome và ChromeDriver tương thích. Kiểm thử dùng một hồ sơ trình duyệt tạm. Đặt `CHROMEDRIVER` là đường dẫn tới ChromeDriver nếu trình điều khiển chưa có trong `PATH`, hoặc đặt `CHROME_BINARY` để chọn bản Chromium/Chrome. Trong môi trường kiểm thử không hỗ trợ Chrome sandbox, đặt `CHROME_NO_SANDBOX=1`.

Chạy riêng luồng soạn, chơi thử và xuất–nhập bằng `npm run test:creator`.

## Cấu trúc và giới hạn

- `src/config.js`: tên website dùng chung.
- `src/pages/`: nội dung và cấu trúc từng trang.
- `src/assets/`: giao diện và các tương tác chạy trên trình duyệt.
- `app.js` và `src/server/`: phục vụ website, xử lý xác thực và truy cập MongoDB.
- `scripts/`: tạo mẫu HTML, chạy máy chủ và đặt lại mật khẩu.

Tiến độ bài tập, bộ câu hỏi và bản nháp được lưu riêng theo tài khoản bằng localStorage và IndexedDB trên cùng trình duyệt. Dữ liệu này không đồng bộ giữa các thiết bị. Dữ liệu từ trước khi có tài khoản vẫn nằm trong trình duyệt và không tự gán cho tài khoản mới. Khi có hai bài đang làm, Workspace cho phép chọn bài để tiếp tục.
