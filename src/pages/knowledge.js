const escapeHtml = value => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#39;');

const renderItems = (items, columnsClass = 'kb-grid') => `
  <div class="${columnsClass}">
    ${items.map(item => `
      <article class="kb-item">
        <h4>${escapeHtml(item.title)}</h4>
        <p>${escapeHtml(item.body)}</p>
      </article>
    `).join('')}
  </div>
`;

const channels = [
  'Cuộc gọi qua SIM',
  'Mạng xã hội',
  'Zalo, WhatsApp, Viber, Telegram...',
  'Các ứng dụng giả mạo',
  'Website giả mạo',
  'Tin nhắn (SMS) / Thư điện tử (Email)',
];

const scamMethods = [
  {
    title: 'Đánh cắp thông tin cá nhân',
    body: 'Dẫn dụ quét mã QR hoặc truy cập website lừa đảo để lấy cắp thông tin tài khoản, từ đó lừa lấy mã OTP, mã xác thực hoặc chiếm quyền mạng xã hội để lừa tiếp bạn bè, người thân.',
  },
  {
    title: 'Thao túng tâm lý',
    body: 'Kết nối ban đầu qua các ứng dụng quen thuộc như Zalo rồi dẫn dụ sang nền tảng OTT ít kiểm soát hơn (Telegram, Viber, WhatsApp...) để triển khai kịch bản lừa đảo.',
  },
  {
    title: 'Cài cắm mã độc bằng ứng dụng giả mạo',
    body: 'Lừa nạn nhân cài ứng dụng giả mạo hoặc mở tệp chèn mã độc (.pdf, .doc, .xlsx, .bat, .zip, .rar, .html, .exe...) nhằm chiếm quyền thiết bị, lấy tiền hoặc tống tiền.',
  },
  {
    title: 'Cuộc gọi lừa đảo',
    body: 'Tác động tâm lý trực tiếp qua điện thoại để ép chuyển khoản hoặc dụ nhập cú pháp chuyển sang eSIM nhằm chiếm đoạt số điện thoại của nạn nhân.',
  },
];

const executionTactics = [
  {
    title: 'Tạo dựng lòng tin',
    body: 'Giả danh ngân hàng, cơ quan chính phủ hoặc doanh nghiệp uy tín qua email, tin nhắn, cuộc gọi để yêu cầu thông tin nhạy cảm.',
  },
  {
    title: 'Kịch bản lừa đảo',
    body: 'Biên soạn chi tiết, đóng nhiều vai nhân vật khác nhau để tạo câu chuyện đánh mạnh vào niềm tin và sự đồng cảm của nạn nhân.',
  },
  {
    title: 'Biểu mẫu và giao diện giả mạo',
    body: 'Sao chép giao diện trang web chính thức, biểu mẫu đăng nhập hoặc thanh toán giống như thật để đánh lừa người dùng.',
  },
  {
    title: 'Kích thích tâm lý',
    body: 'Khai thác lòng tham, nỗi sợ, sự tò mò hoặc tình thương; tạo cảm giác khẩn cấp (ví dụ dọa khóa tài khoản) để nạn nhân hành động vội vàng.',
  },
  {
    title: 'Đưa ra phần thưởng hoặc cơ hội hiếm có',
    body: 'Hứa hẹn giải thưởng lớn, đầu tư sinh lời cao hoặc việc làm hấp dẫn nhằm thu hút sự chú ý.',
  },
  {
    title: 'Yêu cầu hành động gấp',
    body: 'Gửi liên kết giả mạo hoặc mã QR ngụy trang thành đường dẫn hợp pháp hay phần thưởng để yêu cầu nhập thông tin ngay.',
  },
  {
    title: 'Làm giả thông báo khẩn cấp',
    body: 'Viện cớ sự cố bảo mật, tiền bị treo do đóng thuế, công an điều tra hoặc lỗi tài khoản để buộc cung cấp thông tin tức thì.',
  },
  {
    title: 'Kích thích sự tò mò',
    body: 'Gửi email, tin nhắn về sự kiện nóng hổi hoặc báo cáo, tài liệu hấp dẫn để dụ tải xuống tệp đính kèm chứa mã độc.',
  },
];

const receiveMoneyChannels = [
  'Chuyển khoản vào các tài khoản ngân hàng rác, tài khoản không chính chủ được mua lại (ví dụ từ sinh viên) hoặc số tài khoản ngân hàng ảo.',
  'Chuyển tiền qua các cổng thanh toán trực tuyến (như mua thẻ điện thoại qua Ngân Lượng, Bảo Kim...).',
  'Chuyển tiền qua các ví điện tử như Momo, ViettelPay, VNPay...',
  'Chuyển tiền thông qua tiền ảo trên các sàn giao dịch.',
];

const detectionGroups = [
  {
    title: '1. Lừa đảo qua Gọi điện trực tiếp',
    lead: 'Dấu hiệu nhận diện các cuộc gọi vishing nhằm đánh cắp thông tin hoặc ép chuyển tiền:',
    items: [
      {
        title: 'Thông tin mập mờ, không rõ ràng',
        body: 'Nêu không rõ mục đích cuộc gọi, danh tính người gọi hoặc tổ chức mà họ tự nhận đại diện.',
      },
      {
        title: 'Gây áp lực, tạo cảm giác khẩn cấp',
        body: 'Thúc ép thực hiện hành động ngay lập tức như chuyển tiền hoặc cung cấp thông tin cá nhân để nạn nhân mất cảnh giác.',
      },
      {
        title: 'Đòi thông tin nhạy cảm hoặc tài chính',
        body: 'Yêu cầu đọc số thẻ tín dụng, số tài khoản ngân hàng, số CMND/CCCD hoặc dữ liệu bảo mật cá nhân.',
      },
      {
        title: 'Hứa hẹn lợi ích bất ngờ',
        body: 'Báo trúng thưởng, quà tặng hoặc khoản tiền lớn nhưng yêu cầu đóng phí hay cung cấp thông tin trước.',
      },
    ],
  },
  {
    title: '2. Lừa đảo qua Tin nhắn (SMS) / Email',
    lead: 'Những dấu hiệu bất thường thường gặp trong tin nhắn smishing hoặc thư điện tử phishing:',
    items: [
      {
        title: 'Địa chỉ gửi không chính xác',
        body: 'Tên miền email không khớp tên miền chính thức của tổ chức uy tín hoặc có nguồn gốc mập mờ.',
      },
      {
        title: 'Lỗi chính tả, ngữ pháp',
        body: 'Nội dung chứa lỗi chính tả, ngữ pháp hoặc cấu trúc câu thiếu tự nhiên, không chuẩn mực.',
      },
      {
        title: 'Yêu cầu thông tin khẩn cấp',
        body: 'Đòi hỏi cung cấp thông tin cá nhân hoặc tài khoản ngân hàng gấp kèm lời dọa khóa tài khoản.',
      },
      {
        title: 'Thiếu chữ ký và thông tin liên hệ chuẩn',
        body: 'Không có chữ ký tổ chức, thiếu số điện thoại hoặc địa chỉ liên hệ xác thực.',
      },
      {
        title: 'Liên kết giả mạo',
        body: 'Đường dẫn ẩn dưới chữ hiển thị; luôn di chuột qua liên kết để kiểm tra địa chỉ URL thực tế trước khi nhấp.',
      },
      {
        title: 'Tệp tin đính kèm đáng ngờ',
        body: 'Tệp có đuôi rủi ro (.pdf, .doc, .xlsx, .bat, .zip, .rar, .html, .exe...), tệp nén đặt mật khẩu hoặc kích thước lớn bất thường khi giải nén để né công cụ quét như VirusTotal.',
      },
      {
        title: 'Lời hứa phần thưởng, khuyến mãi',
        body: 'Thông báo thắng giải thưởng lớn hoặc yêu cầu khai thông tin cá nhân để nhận quà.',
      },
    ],
  },
  {
    title: '3. Lừa đảo thông qua Website',
    lead: 'Cảnh giác khi truy cập các trang web có những đặc điểm sau:',
    items: [
      {
        title: 'Địa chỉ URL không chính xác',
        body: 'Gần giống trang chính thức nhưng thay đổi vài ký tự hoặc thêm số để đánh lừa mắt nhìn.',
      },
      {
        title: 'Ký tự hoặc tên miền phụ bất thường',
        body: 'Sai chính tả, có tiền tố/hậu tố lạ hoặc dùng subdomain cố bắt chước trang hợp pháp.',
      },
      {
        title: 'Độ tin cậy của đuôi tên miền (domain)',
        body: 'Thận trọng với tên miền ít phổ biến (.info, .asia, .vip, .tk, .xyz...), tên miền quốc tế (IDN), link rút gọn, tên miền quá dài hoặc đường dẫn chuyển hướng (open redirector).',
      },
      {
        title: 'Thiếu chứng chỉ SSL',
        body: 'Không có biểu tượng khóa an toàn và chạy qua giao thức “http” thay vì “https”.',
      },
      {
        title: 'Thiết kế kém chất lượng',
        body: 'Hình ảnh lệch chuẩn thương hiệu, nhiều lỗi chính tả, thiếu chuyên nghiệp do không kiểm duyệt hoặc dịch tự động.',
      },
      {
        title: 'Cảnh báo, đe dọa hoặc quảng cáo trúng thưởng',
        body: 'Hiện pop-up cảnh báo thiết bị nhiễm virus hoặc trúng quà hấp dẫn để dụ nhấp vào liên kết độc hại.',
      },
      {
        title: 'Thiếu chứng nhận Tín nhiệm mạng & Bộ Công Thương',
        body: 'Trang cơ quan nhà nước cần đối chiếu chứng nhận Tín nhiệm mạng; website doanh nghiệp/thương mại cần có xác nhận khai báo Bộ Công Thương.',
      },
      {
        title: 'Đòi thông tin cá nhân ngay lập tức',
        body: 'Yêu cầu nhập thông tin cá nhân hoặc tài khoản ngân hàng ngay khi vừa truy cập mà không có lý do hợp lý.',
      },
    ],
  },
  {
    title: '4. Lừa đảo qua Phần mềm, ứng dụng giả mạo',
    lead: 'Dấu hiệu nhận biết app độc hại hoặc mạo danh dịch vụ công, ngân hàng:',
    items: [
      {
        title: 'Tải từ nguồn không chính thức',
        body: 'Không tải từ Google Play/CH Play hay App Store. Tuyệt đối không cài đặt tệp .apk (như Dichvucong.apk) hoặc tệp .mobileconfig.',
      },
      {
        title: 'Yêu cầu quyền truy cập không cần thiết',
        body: 'Đòi quyền đọc danh bạ, tin nhắn, vị trí hoặc điều khiển thiết bị không liên quan tới chức năng chính.',
      },
      {
        title: 'Giao diện kém chất lượng',
        body: 'Bố cục cẩu thả, thiếu chuyên nghiệp, nội dung chứa nhiều lỗi chính tả.',
      },
      {
        title: 'Tính năng mập mờ, sai quảng cáo',
        body: 'Chức năng bên trong không rõ ràng hoặc khác xa mô tả quảng cáo ban đầu.',
      },
      {
        title: 'Nhà phát triển không được xác minh',
        body: 'Không có trang web chính thức hoặc thông tin liên hệ minh bạch của đơn vị phát triển.',
      },
    ],
  },
  {
    title: '5. Lừa đảo qua Mạng xã hội',
    lead: 'Kẻ gian ẩn danh trên mạng xã hội với các kịch bản phổ biến:',
    items: [
      {
        title: 'Kết bạn, làm quen bất ngờ từ người lạ',
        body: 'Dùng ảnh đại diện chỉn chu, ngoại hình bắt mắt để tiếp cận và tạo thiện cảm nhanh chóng.',
      },
      {
        title: 'Dụ dỗ hội nhóm đầu tư, làm nhiệm vụ',
        body: 'Gắn mác “đầu tư ít, lợi nhuận cao” hoặc làm nhiệm vụ nhận hoa hồng đánh vào tâm lý muốn kiếm tiền nhanh.',
      },
      {
        title: 'Quảng cáo tuyển dụng, dịch vụ giá không tưởng',
        body: 'Chào mời tour du lịch, vé máy bay siêu rẻ, “việc nhẹ lương cao” hoặc “dịch vụ lấy lại tiền bị lừa”.',
      },
      {
        title: 'Lừa đảo video Deepfake',
        body: 'Ứng dụng AI ghép khuôn mặt, giọng nói giả người thân, bạn bè trong cuộc gọi video để tạo lòng tin.',
      },
      {
        title: 'Đóng cọc trước, chuyển tiền khẩn',
        body: 'Giả danh người quen cần vay tiền gấp hoặc dựng lý do yêu cầu đặt cọc trước khi giao dịch.',
      },
    ],
  },
];

const handleImmediate = [
  {
    title: 'Chủ động chặn tin nhắn, cuộc gọi',
    body: 'Ngắt liên lạc và chặn ngay khi phát hiện tin nhắn hoặc cuộc gọi có dấu hiệu lừa đảo.',
  },
  {
    title: 'Báo cáo trên nền tảng & công an',
    body: 'Báo cáo tài khoản vi phạm trên mạng xã hội; lưu lại số điện thoại của đối tượng để trình báo cơ quan công an.',
  },
  {
    title: 'Tìm kiếm thông tin đối chứng',
    body: 'Tra cứu chiêu trò hoặc số điện thoại/tài khoản đáng ngờ trên mạng để xem cảnh báo từ báo chí và nạn nhân khác.',
  },
  {
    title: 'Gửi cảnh báo',
    body: 'Báo cáo dấu hiệu lừa đảo về Trang cảnh báo an toàn thông tin Việt Nam tại địa chỉ canhbao.khonggianmang.vn.',
  },
];

const handleAfterMoney = [
  {
    title: '1. Dừng chuyển tiền ngay',
    body: 'Tuyệt đối không tiếp tục chuyển thêm tiền hay làm theo bất kỳ chỉ dẫn nào tiếp theo của đối tượng.',
  },
  {
    title: '2. Liên hệ ngay lập tức với ngân hàng',
    body: 'Báo cáo sự cố lừa đảo và yêu cầu ngân hàng hỗ trợ rà soát, tạm dừng giao dịch nếu còn kịp.',
  },
  {
    title: '3. Sao lưu lịch sử giao tiếp, giao dịch',
    body: 'Chụp và lưu toàn bộ đoạn hội thoại, số tài khoản nhận tiền, biên lai chuyển khoản để phục vụ điều tra.',
  },
  {
    title: '4. Trình báo cơ quan chức năng',
    body: 'Trình báo kịp thời với lực lượng công an địa phương hoặc đơn vị chức năng có thẩm quyền.',
  },
  {
    title: '5. Cảnh báo cho gia đình và bạn bè',
    body: 'Thông báo sớm cho người thân để phòng tránh bị kẻ gian mạo danh hoặc giăng bẫy tiếp theo.',
  },
];

const handleAfterAccount = [
  {
    title: 'Liên hệ ngân hàng / đơn vị tài chính',
    body: 'Thông báo ngay khi lộ thông tin tài chính để khóa tài khoản/thẻ và ngăn giao dịch trái phép.',
  },
  {
    title: 'Đổi toàn bộ mật khẩu mạnh & bật 2FA',
    body: 'Đặt mật khẩu trên 12 ký tự (chữ hoa, chữ thường, số, ký tự đặc biệt) và bật xác thực hai bước trên các nền tảng đang dùng.',
  },
  {
    title: 'Quét mã độc & cài đặt lại thiết bị',
    body: 'Dùng phần mềm diệt virus, công cụ bảo mật để rà soát, loại bỏ mã độc và cài đặt lại hệ thống thiết bị nếu bị chiếm quyền.',
  },
  {
    title: 'Trình báo lừa đảo',
    body: 'Trình báo vụ việc tới cơ quan công an địa phương kèm các bằng chứng thu thập được.',
  },
  {
    title: 'Giám sát tài khoản và tín dụng',
    body: 'Theo dõi chặt biến động số dư ngân hàng và báo cáo tín dụng để phát hiện sớm giao dịch bất thường.',
  },
  {
    title: 'Gửi cảnh báo & rút kinh nghiệm',
    body: 'Gửi cảnh báo tới canhbao.khonggianmang.vn và theo dõi Cổng không gian mạng quốc gia để cập nhật thủ đoạn mới.',
  },
];

const preventBasic = [
  {
    title: 'Kiểm tra nguồn gốc thông tin',
    body: 'Soi kỹ tên miền, URL xem có lỗi chính tả, ký tự lạ hay thiếu chứng nhận Tín nhiệm mạng trước khi tin tưởng.',
  },
  {
    title: 'Cảnh giác người lạ trên mạng xã hội',
    body: 'Không kết bạn hay trả lời tài khoản khả nghi trên Zalo, Telegram...; ẩn danh sách bạn bè để tránh bị khai thác quan hệ.',
  },
  {
    title: 'Cảnh giác email và tin nhắn lạ',
    body: 'Kiểm tra địa chỉ người gửi và đối chiếu với cổng thông tin chính thống của ngân hàng, cơ quan nhà nước hoặc doanh nghiệp.',
  },
  {
    title: 'Giữ kín thông tin cá nhân, tài chính',
    body: 'Không gửi dữ liệu cá nhân, mã OTP hay thông tin ngân hàng qua tin nhắn/email cho đối tượng lạ.',
  },
  {
    title: 'Không đặt cọc hay chuyển khoản cho người lạ',
    body: 'Giao dịch nên thực hiện trực tiếp hoặc qua kênh/đơn vị trung gian uy tín có xác thực rõ ràng.',
  },
  {
    title: 'Chủ động cập nhật thủ đoạn mới',
    body: 'Theo dõi kênh Cổng không gian mạng quốc gia (Facebook, TikTok) hoặc website khonggianmang.vn.',
  },
];

const preventAdvanced = [
  {
    title: 'Hạn chế lộ lọt thông tin cá nhân',
    body: 'Tránh đăng công khai địa chỉ, ngày sinh, số điện thoại, hình ảnh nhạy cảm; giới hạn bài viết ở chế độ bạn bè.',
  },
  {
    title: 'Dùng mật khẩu dài, phức tạp và riêng biệt',
    body: 'Mỗi tài khoản một mật khẩu gồm chữ hoa, chữ thường, số và ký tự đặc biệt; không dùng chung mật khẩu cho nhiều dịch vụ.',
  },
  {
    title: 'Thiết lập xác thực đa yếu tố (2FA)',
    body: 'Bổ sung lớp xác thực thứ hai (qua ứng dụng xác thực, SMS, email...) ngoài mật khẩu cho các tài khoản quan trọng.',
  },
  {
    title: 'Cập nhật phần mềm bảo mật',
    body: 'Cài đặt và cập nhật thường xuyên phần mềm diệt virus, tường lửa và hệ điều hành để vá lỗ hổng.',
  },
  {
    title: 'Giám sát tài khoản tài chính',
    body: 'Kiểm tra định kỳ sao kê ngân hàng và thẻ tín dụng để phát hiện ngay giao dịch không hợp lệ.',
  },
  {
    title: 'Sao lưu dữ liệu định kỳ',
    body: 'Lưu trữ bản sao dữ liệu quan trọng ở nơi an toàn nhằm giảm thiểu thiệt hại nếu gặp mã độc hoặc tấn công.',
  },
];

const goldenRules = [
  {
    step: '01',
    title: 'HÃY CHẬM LẠI',
    body: 'Kẻ gian thường dựng tình huống cấp bách (hết hạn khuyến mãi, vướng thủ tục tố tụng...). Hãy bình tĩnh suy nghĩ kỹ và đặt câu hỏi kiểm chứng trước mọi yêu cầu gấp.',
  },
  {
    step: '02',
    title: 'KIỂM TRA TẠI CHỖ',
    body: 'Chủ động tra cứu số hotline chính thức của ngân hàng, cơ quan hoặc tổ chức trên cổng thông tin tin cậy và tự gọi lại để xác thực.',
  },
  {
    step: '03',
    title: 'DỪNG LẠI! KHÔNG GỬI',
    body: 'Không cá nhân hay cơ quan chính thống nào yêu cầu thanh toán hay gửi tiền xác minh ngay tại chỗ. Thấy đáng nghi là dừng ngay lập tức.',
  },
];

const sixNos = [
  'KHÔNG cung cấp thông tin cá nhân, địa chỉ, số điện thoại, số tài khoản ngân hàng cho người không quen biết; kiểm tra kỹ trước khi chuyển tiền.',
  'KHÔNG kết bạn, trò chuyện với người lạ (nhất là tài khoản ảnh đẹp bắt mắt) hoặc tham gia hội nhóm không rõ mục đích.',
  'KHÔNG truy cập, đăng nhập đường dẫn, website, ứng dụng hoặc mở tệp đính kèm từ người gửi không xác định, không rõ nguồn gốc.',
  'KHÔNG tin các cuộc gọi tự xưng cán bộ cơ quan nhà nước, công an, viện kiểm sát, tòa án hay đơn vị tài chính gọi điện điều tra, đòi khai thông tin hay đóng tiền.',
  'KHÔNG thực hiện chuyển khoản trước, tuyệt đối không đặt cọc hay chuyển tiền cho đối tượng lạ trong bất cứ trường hợp nào.',
  'KHÔNG tham lam tài sản, món quà không rõ nguồn gốc, lợi nhuận “phi thực tế” hay lời mời chào “việc nhẹ lương cao”.',
];

const supportAgencies = [
  {
    title: 'Cục An ninh mạng và PCTP sử dụng công nghệ cao (A05) / Cục Cảnh sát hình sự (C02)',
    body: 'Thuộc Bộ Công an. Tại địa phương, người dân liên hệ Phòng An ninh mạng và phòng, chống tội phạm sử dụng công nghệ cao (PA05) hoặc công an nơi gần nhất.',
  },
  {
    title: 'Cục An toàn thông tin (AIS) — Bộ Thông tin & Truyền thông',
    body: 'Cơ quan quản lý nhà nước và thực thi pháp luật về an toàn thông tin. Điện thoại: 024 3209 6789 / 024 3943 6684 · Email: ais@mic.gov.vn · Địa chỉ: 115 Trần Duy Hưng, Hà Nội.',
  },
  {
    title: 'Bộ Tư lệnh Tác chiến không gian mạng (Bộ Tư lệnh 86) & Sở TT&TT địa phương',
    body: 'Thuộc Bộ Quốc phòng cùng hệ thống Sở Thông tin và Truyền thông tại các tỉnh, thành phố trực thuộc trung ương.',
  },
  {
    title: 'Hiệp hội An toàn thông tin Việt Nam (VNISA)',
    body: 'Điện thoại: 024 6290 1028 · Email: info@vnisa.org.vn.',
  },
  {
    title: 'Các doanh nghiệp & Liên minh tuyên truyền an toàn thông tin',
    body: 'Liên minh do Cục ATTT (AIS) và VNISA chủ trì cùng các doanh nghiệp công nghệ & ATTT Việt Nam (VNPT, Viettel, MobiFone, CMC, Bkav, VNG, TikTok, Cốc Cốc, FPT IS, HPT, MISOFT, VNCS...).',
  },
  {
    title: 'Cổng không gian mạng quốc gia',
    body: 'Theo dõi tin tức tại khonggianmang.vn (Facebook, TikTok) và gửi báo cáo dấu hiệu lừa đảo tại canhbao.khonggianmang.vn.',
  },
];

const navButtons = [
  ['all', 'Tất cả phần'],
  ['sec-intro', 'Lời mở đầu'],
  ['sec-1', 'I. Nhận biết'],
  ['sec-2', 'II. Phát hiện'],
  ['sec-3', 'III. Xử lý'],
  ['sec-4', 'IV. Phòng tránh'],
  ['sec-5', 'V. Bảo vệ'],
  ['sec-support', 'Đầu mối hỗ trợ'],
];

export default {
  title: 'Kiến thức',
  description: 'Sổ tay kỹ năng nhận diện và phòng chống lừa đảo trực tuyến chia theo từng phần từ Cục An toàn thông tin.',
  styles: ['knowledge.css'],
  scripts: ['knowledge.js'],
  content: `
    <section class="page-intro knowledge-intro" aria-labelledby="knowledge-heading">
      <p class="eyebrow">GÓC KIẾN THỨC · CỤC AN TOÀN THÔNG TIN</p>
      <h1 class="page-heading" id="knowledge-heading">Kỹ năng nhận diện &amp; phòng chống lừa đảo trực tuyến</h1>
      <p class="page-lead">Tổng hợp theo Sổ tay của Cục An toàn thông tin (Bộ Thông tin và Truyền thông), chia rõ theo từng phần kỹ năng để bạn tra cứu nhanh và áp dụng khi thực hành.</p>
      <div class="learning-actions knowledge-actions">
        <a class="button button-primary" href="/kiem-tra-kien-thuc.html">Làm trắc nghiệm</a>
        <a class="button" href="/creator.html">Tạo bộ câu hỏi</a>
      </div>
      <p class="knowledge-sign-in">Đăng nhập để làm bài, tạo bộ câu hỏi và xem lại kết quả.</p>
    </section>

    <div class="knowledge-shell">
      <div class="kb-nav-wrap">
        <nav class="kb-nav" aria-label="Chọn phần kiến thức">
          ${navButtons.map(([id, label], index) => `
            <button class="kb-filter" type="button" data-section="${id}" aria-pressed="${index === 0 ? 'true' : 'false'}">${escapeHtml(label)}</button>
          `).join('')}
        </nav>
      </div>

      <div class="kb-sections">
        <section class="kb-section" id="sec-intro" aria-labelledby="sec-intro-title">
          <div class="kb-section-head">
            <p class="eyebrow">GIỚI THIỆU TÀI LIỆU</p>
            <h2 id="sec-intro-title">Lời mở đầu</h2>
            <p class="kb-section-lead">Việt Nam hiện có hơn 100 triệu dân với hơn 70 triệu người dùng Internet. Lợi dụng quá trình chuyển đổi số, các đối tượng xấu thường xuyên khai thác điểm yếu tâm lý của người dùng qua mạng xã hội và ứng dụng nhắn tin OTT để dẫn dắt theo kịch bản, chiếm đoạt tài sản.</p>
          </div>
          <div class="kb-grid">
            <article class="kb-item">
              <h4>Điểm yếu bị nhắm đến nhiều nhất: Con người</h4>
              <p>Kẻ gian áp dụng nhiều thủ đoạn tác động tâm lý tinh vi để tạo lòng tin, đánh vào nỗi sợ hãi, lòng tham hoặc sự cả tin, với mục tiêu cuối cùng là chiếm đoạt tài chính.</p>
            </article>
            <article class="kb-item">
              <h4>Tự bảo vệ là hành trình liên tục</h4>
              <p>Bên cạnh giải pháp kỹ thuật, việc trang bị kỹ năng từ cơ bản đến nâng cao giúp mỗi người dùng cảnh giác hơn, giảm thiểu rủi ro và trở thành công dân số an toàn, thông minh.</p>
            </article>
          </div>
        </section>

        <section class="kb-section" id="sec-1" aria-labelledby="sec-1-title">
          <div class="kb-section-head">
            <p class="eyebrow">PHẦN I</p>
            <h2 id="sec-1-title">I. Kỹ năng nhận biết</h2>
            <p class="kb-section-lead">Đối tượng lừa đảo thường giả mạo cơ quan công quyền (công an, viện kiểm sát, cán bộ Bộ/Ngành...), đơn vị cung cấp dịch vụ, tổ chức tài chính ngân hàng hoặc người thân để đánh vào nỗi sợ hãi, lòng tham, tình cảm và sự chủ quan.</p>
          </div>
          <div class="kb-subsections">
            <div class="kb-subblock">
              <div class="kb-subhead">
                <h3>1. Các kênh thường được sử dụng để tiếp cận</h3>
              </div>
              <ul class="kb-chips">
                ${channels.map(channel => `<li>${escapeHtml(channel)}</li>`).join('')}
              </ul>
            </div>

            <div class="kb-subblock">
              <div class="kb-subhead">
                <h3>2. Phương thức lừa đảo phổ biến</h3>
              </div>
              ${renderItems(scamMethods)}
            </div>

            <div class="kb-subblock">
              <div class="kb-subhead">
                <h3>3. Cách thức thực hiện</h3>
              </div>
              ${renderItems(executionTactics)}
            </div>

            <div class="kb-subblock">
              <div class="kb-subhead">
                <h3>4. Mục đích của đối tượng lừa đảo</h3>
                <p>Mọi kịch bản trung gian (tạo lòng tin, dụ cài phần mềm, lấy dữ liệu) thường đều là bước đệm dẫn tới mục tiêu cuối cùng là chiếm đoạt tài sản qua kỹ thuật <strong>phishing</strong> (email/tin nhắn), <strong>smishing</strong> (SMS) hoặc <strong>vishing</strong> (điện thoại).</p>
              </div>
              <div class="kb-stats">
                <div class="kb-stat">
                  <strong>72,6%</strong>
                  <span>Là các vụ lừa đảo đánh trực tiếp vào tài chính của nạn nhân.</span>
                </div>
                <div class="kb-stat">
                  <strong>27,4%</strong>
                  <span>Là các dạng lừa đảo trực tuyến khác, thường đóng vai trò bước đệm cho kịch bản tài chính.</span>
                </div>
              </div>
              <div class="kb-callout">
                <strong>Cách thức nhận tiền lừa đảo thường gặp:</strong>
                <ul class="kb-list">
                  ${receiveMoneyChannels.map(line => `<li>${escapeHtml(line)}</li>`).join('')}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section class="kb-section" id="sec-2" aria-labelledby="sec-2-title">
          <div class="kb-section-head">
            <p class="eyebrow">PHẦN II</p>
            <h2 id="sec-2-title">II. Kỹ năng phát hiện</h2>
            <p class="kb-section-lead">Nhận diện sớm dấu hiệu bất thường trên 5 kênh tiếp xúc phổ biến nhất trước khi nhấp liên kết, cài ứng dụng hay chuyển tiền.</p>
          </div>
          <div class="kb-subsections">
            ${detectionGroups.map(group => `
              <div class="kb-subblock">
                <div class="kb-subhead">
                  <h3>${escapeHtml(group.title)}</h3>
                  <p>${escapeHtml(group.lead)}</p>
                </div>
                ${renderItems(group.items)}
              </div>
            `).join('')}
          </div>
        </section>

        <section class="kb-section" id="sec-3" aria-labelledby="sec-3-title">
          <div class="kb-section-head">
            <p class="eyebrow">PHẦN III</p>
            <h2 id="sec-3-title">III. Kỹ năng xử lý</h2>
            <p class="kb-section-lead">Bình tĩnh phản ứng nhanh và đúng quy trình ngay khi phát hiện dấu hiệu lừa đảo hoặc không may đã bị chiếm đoạt thông tin, tài sản giúp hạn chế tối đa thiệt hại tiếp theo.</p>
          </div>
          <div class="kb-subsections">
            <div class="kb-subblock">
              <div class="kb-subhead">
                <h3>1. Xử lý khi gặp lừa đảo trực tuyến</h3>
              </div>
              ${renderItems(handleImmediate)}
            </div>

            <div class="kb-subblock">
              <div class="kb-subhead">
                <h3>2.1. Trường hợp đã bị dẫn dụ chuyển tiền</h3>
              </div>
              ${renderItems(handleAfterMoney, 'kb-grid kb-grid-3')}
            </div>

            <div class="kb-subblock">
              <div class="kb-subhead">
                <h3>2.2. Trường hợp bị mất thông tin đăng nhập hoặc chiếm quyền thiết bị</h3>
              </div>
              ${renderItems(handleAfterAccount, 'kb-grid kb-grid-3')}
            </div>
          </div>
        </section>

        <section class="kb-section" id="sec-4" aria-labelledby="sec-4-title">
          <div class="kb-section-head">
            <p class="eyebrow">PHẦN IV</p>
            <h2 id="sec-4-title">IV. Kỹ năng phòng tránh</h2>
            <p class="kb-section-lead">Kết hợp thói quen cảnh giác hàng ngày và các lớp bảo mật kỹ thuật để phòng ngừa rủi ro từ sớm.</p>
          </div>
          <div class="kb-subsections">
            <div class="kb-subblock">
              <div class="kb-subhead">
                <h3>1. Kỹ năng phòng tránh cơ bản</h3>
              </div>
              ${renderItems(preventBasic, 'kb-grid kb-grid-3')}
            </div>

            <div class="kb-subblock">
              <div class="kb-subhead">
                <h3>2. Kỹ năng phòng tránh nâng cao</h3>
              </div>
              ${renderItems(preventAdvanced, 'kb-grid kb-grid-3')}
            </div>
          </div>
        </section>

        <section class="kb-section" id="sec-5" aria-labelledby="sec-5-title">
          <div class="kb-section-head">
            <p class="eyebrow">PHẦN V</p>
            <h2 id="sec-5-title">V. Kỹ năng bảo vệ</h2>
            <p class="kb-section-lead">Xây dựng hàng rào bảo vệ vững chắc cho bản thân, gia đình và bạn bè bằng 3 nguyên tắc vàng và quy tắc “6 KHÔNG”.</p>
          </div>
          <div class="kb-subsections">
            <div class="kb-subblock">
              <div class="kb-subhead">
                <h3>1. “Nguyên tắc vàng” bảo vệ bản thân khỏi lừa đảo trực tuyến</h3>
              </div>
              <div class="kb-golden-grid">
                ${goldenRules.map(rule => `
                  <article class="kb-golden-card">
                    <span class="kb-step-badge">${escapeHtml(rule.step)}</span>
                    <h4>${escapeHtml(rule.title)}</h4>
                    <p>${escapeHtml(rule.body)}</p>
                  </article>
                `).join('')}
              </div>
            </div>

            <div class="kb-subblock">
              <div class="kb-subhead">
                <h3>2. Quy tắc “6 KHÔNG”</h3>
              </div>
              <div class="kb-grid kb-grid-3">
                ${sixNos.map((rule, index) => `
                  <article class="kb-item">
                    <span class="kb-rule-tag">NGUYÊN TẮC 0${index + 1}</span>
                    <p>${escapeHtml(rule)}</p>
                  </article>
                `).join('')}
              </div>
            </div>
          </div>
        </section>

        <section class="kb-section" id="sec-support" aria-labelledby="sec-support-title">
          <div class="kb-section-head">
            <p class="eyebrow">ĐẦU MỐI HỖ TRỢ &amp; TRÌNH BÁO</p>
            <h2 id="sec-support-title">Các cơ quan, tổ chức về an ninh mạng &amp; an toàn thông tin</h2>
            <p class="kb-section-lead">Danh sách cơ quan chức năng, hiệp hội và cổng cảnh báo chính thức để liên hệ, trình báo hoặc cập nhật thông tin phòng chống lừa đảo.</p>
          </div>
          ${renderItems(supportAgencies)}
          <p class="kb-source-note">Nguồn nội dung: Sổ tay “Kỹ năng Nhận diện &amp; Phòng chống Lừa đảo trực tuyến” — Cục An toàn thông tin, Bộ Thông tin và Truyền thông.</p>
        </section>
      </div>

      <section class="kb-practice-cta" aria-label="Chuyển sang thực hành">
        <div>
          <h2>Áp dụng ngay vào tình huống mô phỏng</h2>
          <p>Thử phản xạ của bạn với bài thực hành “Tiền mất tật mang” sau khi nắm vững các nguyên tắc trên.</p>
        </div>
        <a class="button button-primary" href="losemoneylosein4.html">Thực hành ngay →</a>
      </section>
    </div>
  `,
};
