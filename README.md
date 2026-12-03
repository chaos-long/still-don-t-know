# Lab An Toàn Số

Website tiếng Việt giúp học sinh THPT làm quen với an toàn số. Nút **Bắt đầu** trên trang chủ mở “Một cuộc gọi, một bi kịch”, câu chuyện hư cấu về D. và một cuộc gọi giả danh công an. Tab **Thực hành** có ba tình huống, gồm “Một cuộc gọi, một bi kịch”, “Cuộc gọi trong im lặng” và “Cuộc gọi lúc 9 giờ 17”. Mỗi tình huống có mốc lưu riêng.

Trong “Một cuộc gọi, một bi kịch”, người chơi mở thông báo của Mẹ, gửi hai câu trả lời có sẵn của D. rồi vuốt xem suy nghĩ của em. Người chơi bật video mô phỏng và nhấn giữ để xem số dư 4.800.000 đồng giảm về 0. Tranh vẽ của người gọi có hai khung hình để tạo chuyển động chớp mắt. Lời người gọi được tổng hợp trước bằng Piper với [giọng tiếng Việt Mạnh Dũng](https://huggingface.co/congchualong/piper-voices/tree/f792c6a4e0d8c628a109d7b0b54cc4c8ec1726d2), có phụ đề và điều khiển giọng riêng.

“Cuộc gọi trong im lặng” theo góc nhìn học sinh từ lúc nhận cuộc gọi đến khi đọc tin nhắn của mẹ. Vuốt hoặc dùng phím mũi tên để đọc ba suy nghĩ của nhân vật. Giao dịch của mẹ hiện trên một khung điện thoại trong cuộc trò chuyện. Có thể xem hai giao dịch hư cấu bằng cách nhấn giữ hoặc chạm một lần. Khi số dư về 0, mốc tiếp tục được lưu. Người chơi có thể bật hoặc tắt nhạc nền và giọng người gọi riêng, dùng **Phát âm thanh** khi mở lại một mốc, và đọc phụ đề ở mọi cảnh có lời thoại.

Giọng đọc ưu tiên giọng tiếng Việt có sẵn trên thiết bị. Các đoạn dự phòng được tổng hợp bằng [Piper và mô hình VAIS 1000](https://huggingface.co/rhasspy/piper-voices/blob/a2a2ad2739cb8a08e4fca97d6d08cd635d8333b7/vi/vi_VN/vais1000/medium/MODEL_CARD), dùng dữ liệu [VAIS 1000](https://ieee-dataport.org/documents/vais-1000-vietnamese-speech-synthesis-corpus) theo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Các đoạn của người gọi đã được hạ tông.

## Chạy trên máy

Cần Node.js 22 hoặc 24 và một cơ sở dữ liệu MongoDB. Sao chép `.env.example` thành `.env` rồi đặt `MONGODB_URI` và `MONGODB_DB`. `APP_ORIGIN` là địa chỉ bạn dùng để mở website.

```sh
npm ci
npm run dev
```

Mở `http://127.0.0.1:4173`. Khi chưa có `MONGODB_URI`, khách vẫn có thể chơi các bài thực hành và đọc sổ tay kiến thức. Đăng ký, đăng nhập và đồng bộ dữ liệu cần MongoDB. `npm run build` tạo bản kiểm tra mẫu HTML trong `dist/`. Dùng máy chủ Express để chạy đầy đủ các luồng tài khoản và lưu tiến độ.

## Tài khoản

Trang chủ mở trực tiếp trò chơi. Nút **Đăng nhập / Đăng ký** trên header mở `/login.html`, nơi có liên kết đăng ký. Tên đăng nhập không phân biệt chữ hoa và chữ thường. Sau khi đăng nhập, người dùng vào trang chủ và nút ở góc trên bên phải chuyển thành **Đăng xuất**.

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
| `game_progress` | Mỗi cặp tài khoản và trò chơi có một mốc lưu cùng số phiên bản. |
| `quiz_questions` | Ngân hàng gốc được nạp khi dùng tính năng học lần đầu. Mỗi câu có mã cố định. |
| `quiz_sets` | Bộ câu hỏi, đáp án và lời giải do tài khoản soạn hoặc nhập. |
| `quiz_attempts` | Bản câu hỏi cố định, câu trả lời, điểm và trạng thái của từng lượt làm. |

API cùng tên miền gồm `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout` và `GET /api/auth/session`. Đăng ký và đăng nhập nhận JSON với `username` và `password`. Các yêu cầu POST cần header `Origin` trùng với địa chỉ đang truy cập. Đăng nhập cấp cookie phiên và đăng xuất thu hồi phiên.

API `/api/progress`, `/api/quiz/sets` và `/api/quiz/attempts` lấy tài khoản từ cookie phiên. Yêu cầu ghi cần đúng `Origin`. Việc cập nhật tiến độ, bộ câu hỏi và câu trả lời dùng số phiên bản để phát hiện thay đổi đồng thời.

## Triển khai

- **Máy chủ Node.js** dùng `npm ci` và `npm start`. Đặt `NODE_ENV=production`, `APP_ORIGIN` là URL HTTPS và thông tin MongoDB trong môi trường máy chủ. `HOST` mặc định là `127.0.0.1` và `PORT` mặc định là `4173`. Đặt `HOST=0.0.0.0` nếu nền tảng cần nhận yêu cầu qua mạng. Nếu dùng proxy, hãy giữ nguyên header `Host` và đặt `TRUST_PROXY_HOPS` theo số lớp proxy tin cậy.
- **Vercel** dùng preset Express và cấu hình `vercel.json` của repo. Thiết lập `MONGODB_URI` và `MONGODB_DB` ở môi trường chạy ứng dụng. Vercel có thể dùng URL hệ thống của dự án. Với tên miền riêng, đặt `APP_ORIGIN` theo URL HTTPS của tên miền. Giữ Output Directory mặc định để mọi trang và tài nguyên đi qua Express.

## Kiểm tra kiến thức

Mở **Làm trắc nghiệm** hoặc **Tạo bộ câu hỏi** trong mục Kiến thức. Hai tính năng này cần đăng nhập. Mỗi lượt mặc định lấy 10 tin nhắn từ ngân hàng gốc. MongoDB giữ tiến độ và kết quả để tài khoản có thể tiếp tục lượt đang làm hoặc xem lại các câu đã trả lời trên thiết bị khác.

Giáo viên có thể lưu bộ câu hỏi vào tài khoản hoặc xuất tệp JSON. Học sinh mở bài kiểm tra và chọn **Nhập bộ câu hỏi** để lưu bản riêng từ tệp giáo viên gửi. Công cụ soạn truyện phân nhánh tại `tao-man-choi.html` dùng IndexedDB của trình duyệt cho bản nháp và ảnh.

## Tiến độ trò chơi

Tab **Thực hành** hiển thị trạng thái riêng của từng tình huống. Khách lưu tiến độ trên trình duyệt đang dùng. Khi đã đăng nhập, người chơi có thể chọn **Chuyển tiến độ** cho từng tình huống để đồng bộ bản lưu của khách với tài khoản. Đường dẫn Workspace cũ chuyển đến tab Thực hành.

Tài khoản đồng bộ mốc cảnh, lựa chọn và kết quả của trò chơi. Nội dung chat do người chơi gõ và ảnh đính kèm chỉ dùng trong phiên mô phỏng. Cảnh có bộ hẹn giờ chạy lại từ đầu cảnh khi mở mốc lưu. Khi mất mạng, trình duyệt giữ thay đổi chờ đồng bộ. Nếu hai thiết bị có tiến độ khác nhau, người chơi chọn phiên bản để tiếp tục.

Trang Thực hành và trang trò chơi nhập mốc lưu `call-917` cũ đã gắn với tài khoản trên trình duyệt. Thư viện bộ câu hỏi tự nhập các bộ câu hỏi đã lưu theo tài khoản. MongoDB và API tiến độ vẫn giữ các bản lưu của những tình huống đã gỡ khỏi website.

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
