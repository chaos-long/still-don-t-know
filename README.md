# Lab An Toàn Số

Website tiếng Việt giúp học sinh THPT làm quen với an toàn số. Nút Bắt đầu trên trang chủ mở mô phỏng “Cuộc gọi lúc 9 giờ 17”. Có thể tiếp tục bài đang làm qua Workspace.

## Chạy trên máy

Cần Node.js 18 trở lên, không cần cài thêm thư viện.

```sh
npm run dev
```

Mở địa chỉ được in trong terminal (mặc định `http://127.0.0.1:4173`). Để tạo bản tĩnh riêng, chạy `npm run build`; kết quả nằm trong `dist/` và có thể đưa lên bất kỳ máy chủ tĩnh nào.

## Kiểm tra kiến thức

Cuối màn **Cuộc gọi lúc 9 giờ 17**, chọn **Kiểm tra kiến thức của bạn**. Ngân hàng gốc có 102 tình huống giả định. Mỗi lượt lấy 10 tình huống từ 10 cặp khác nhau, gồm 5 câu **Lừa đảo** và 5 câu **An toàn**. Các cặp có bối cảnh gần giống nhau để người chơi phân biệt bằng yêu cầu cụ thể và nguồn có thể kiểm chứng.

Lời thoại và bối cảnh được viết riêng cho Lab. Các tình huống tham khảo cảnh báo của Bộ Công an về [giả danh nhà trường](https://www.bocongan.gov.vn/bai-viet/cong-an-thanh-pho-quang-ninh-canh-bao-thu-doan-gia-danh-nha-truong-giao-vien-lua-dao-dau-nam-hoc-moi-1788766248), [mua hàng trực tuyến](https://bocongan.gov.vn/bai-viet/xuat-hien-thu-doan-lua-dao-moi-khi-mua-hang-online-1790562304) và [tin nhắn phạt nguội](https://www.bocongan.gov.vn/bai-viet/canh-bao-thu-doan-gia-danh-co-quan-cong-an-gui-tin-nhan-phat-nguoi-kem-duong-link-gia-mao-de-lua-dao-chiem-doat-tai-san-1788945012), hướng dẫn của FTC về [mã QR](https://consumer.ftc.gov/consumer-alerts/2023/12/scammers-hide-harmful-links-qr-codes-steal-your-information), [việc làm theo nhiệm vụ](https://consumer.ftc.gov/consumer-alerts/2025/08/how-spot-avoid-task-scams) và [giả giọng](https://consumer.ftc.gov/consumer-alerts/2024/04/fighting-back-against-harmful-voice-cloning), cùng hướng dẫn [xác minh qua nguồn chính thức của ScamShield](https://www.scamshield.gov.sg/i-want-protection-from-scams/more-ways-to-protect-yourself/verify-with-official-sources/).

Giáo viên có thể chọn **Tạo bộ câu hỏi**, soạn tin nhắn và lời giải, lưu bộ trên trình duyệt hoặc xuất tệp JSON. Học sinh mở bài kiểm tra, chọn **Nhập bộ câu hỏi** rồi chọn tệp giáo viên gửi. Công cụ soạn màn chơi cũ vẫn mở trực tiếp qua `tao-man-choi.html` để truy cập bản nháp trước đây.

## Kiểm thử trình duyệt

Cài Chromium hoặc Chrome và ChromeDriver tương thích, rồi bảo đảm `chromedriver` có trong `PATH`. Chạy:

```sh
npm run test:browser
```

Kiểm thử tự build website và dùng một hồ sơ trình duyệt tạm, không động đến dữ liệu trình duyệt cá nhân. Có thể đặt `CHROMEDRIVER` là đường dẫn tới ChromeDriver hoặc `CHROME_BINARY` là đường dẫn tới Chromium/Chrome. Trong môi trường Linux không hỗ trợ Chrome sandbox, có thể chạy `CHROME_NO_SANDBOX=1 npm run test:browser`.

Chạy riêng luồng soạn, chơi thử và xuất–nhập bằng `npm run test:creator`.

## Cấu trúc và giới hạn

- `src/config.js`: tên website dùng chung.
- `src/pages/`: nội dung và cấu trúc từng trang.
- `src/assets/`: giao diện và các tương tác chạy trên trình duyệt.
- `scripts/`: tạo các trang HTML và chạy máy chủ xem thử.

Trạng thái bài tập được lưu trên cùng trình duyệt bằng localStorage, không đồng bộ giữa các thiết bị. Tin nhắn và ảnh trong bài mô phỏng không được gửi tới máy chủ hay lưu lâu dài. Người học hoàn thành bài bằng cách xử lý phù hợp trong tình huống. Khi có hai bài đang làm, Workspace cho phép chọn bài để tiếp tục. Các bài và chủ đề còn lại là nội dung minh họa; chưa có đăng nhập.
