(() => {
  // Each pair compares an unsafe interaction with a verified one on the same channel.
  // The scenarios are fictional. The README documents the educational references.
  const bank = [
    ["SMS ngân hàng", "Thông báo thẻ",
      ["Bốn số cuối trong tin nhắn khớp với thẻ của bạn. Bạn chưa mở ứng dụng để đối chiếu.","Có giao dịch 860.000 đồng đang chờ. Dùng biểu mẫu trong tin nhắn để từ chối giao dịch.","Bốn số cuối không xác minh người gửi. Kiểm tra giao dịch và khóa thẻ trong ứng dụng bạn tự mở."],
      ["Bạn vừa thanh toán 860.000 đồng và biên nhận tại quầy có cùng thời điểm.","Thẻ đuôi 4816 đã thanh toán 860.000 đồng. Xem chi tiết trong lịch sử giao dịch.","Số tiền và thời điểm trùng với biên nhận. Tin báo không yêu cầu thao tác qua liên kết."]],
    ["Ứng dụng ngân hàng", "Xác nhận giao dịch",
      ["Bạn đang nói chuyện với người tự xưng là nhân viên ngân hàng. Bạn chưa tạo giao dịch nào.","Có yêu cầu chuyển 2.400.000 đồng. Hãy xác nhận để hoàn tất.","Thông báo trong ứng dụng có thể là thật, nhưng việc dụ bạn duyệt giao dịch để “hủy” là bẫy. Hãy từ chối."],
      ["Bạn vừa tạo lệnh chuyển 2.400.000 đồng. Tên người nhận và số tiền trên màn hình khớp với lệnh.","Có yêu cầu chuyển 2.400.000 đồng. Hãy xác nhận để hoàn tất.","Bạn chủ động tạo lệnh và đã đối chiếu thông tin. Cùng một nút xác nhận có ý nghĩa khác nhau tùy ai khởi tạo."]],
    ["Tin nhắn riêng", "Hỗ trợ đăng nhập",
      ["Bạn vừa đặt lại mật khẩu và có mã xác nhận. Một tài khoản hỗ trợ nhắn khi thấy bạn đăng bài hỏi.","Mình có thể xác nhận giúp, gửi mã vừa nhận để kiểm tra yêu cầu nhé.","Mã của luồng chính chủ vẫn là bí mật. Hoàn thành bước xác nhận ở màn hình bạn đã mở."],
      ["Bạn đang trao đổi trong phiếu hỗ trợ do chính bạn mở trong ứng dụng.","Bạn nhập mã vào màn hình đặt lại mật khẩu nhé. Nếu chưa nhận được, chọn gửi lại ngay trên màn hình đó.","Nhân viên hướng dẫn dùng đúng luồng đã mở và không xin mã qua chat."]],
    ["Ứng dụng ngân hàng", "Bộ phận chăm sóc",
      ["Một tài khoản nhắn về khoản tiền vừa vào và nói họ sẽ giúp bạn xử lý.","Tiền này là chuyển nhầm. Bạn hoàn lại sang số tài khoản của đồng nghiệp mình để kịp đối soát nhé.","Một giao dịch có thật không chứng minh người nhắn có quyền nhận lại tiền. Nhờ ngân hàng xử lý qua kênh chính thức."],
      ["Bạn báo khoản tiền lạ qua mục hỗ trợ của ngân hàng và đang xem phản hồi trong chính phiếu đó.","Chúng tôi đã tiếp nhận yêu cầu tra soát. Vui lòng giữ nguyên khoản tiền trong lúc ngân hàng đối chiếu.","Hướng dẫn xử lý qua hồ sơ bạn đã mở, không yêu cầu chuyển khoản cho người nhắn."]],
    ["Email ngân hàng", "Sao kê tháng",
      ["Bạn có thói quen nhận sao kê. Email lần này bảo mở tài liệu bằng một trình xem phải cài thêm.","Sao kê tháng này cần trình xem mới. Vui lòng cài gói đính kèm trước khi mở.","Một kỳ sao kê đúng lịch không giải thích được việc phải cài chương trình từ email. Tự mở sao kê trong ứng dụng."],
      ["Bạn đã bật thông báo sao kê và thấy sao kê mới trong ứng dụng ngân hàng.","Sao kê tháng này đã có trong mục Tài liệu. Bạn có thể tải từ ứng dụng như các tháng trước.","Tài liệu có trên kênh bạn đã kiểm tra và không phụ thuộc vào trình xem gửi qua email."]],
    ["Tin nhắn cửa hàng", "Đổi trả đơn",
      ["Bạn từng mua đúng mặt hàng này. Trong mục đổi trả của sàn chưa có phiếu nào.","Đơn của bạn được duyệt bồi hoàn. Chuyển khoản xác minh rồi hệ thống sẽ hoàn cả hai khoản.","Yêu cầu trả tiền để nhận hoàn tiền trái với luồng giao dịch bạn thấy trên sàn."],
      ["Bạn tự gửi yêu cầu đổi trả. Mã đơn và khoản hoàn trong phiếu trùng với lịch sử.","Khoản hoàn đã duyệt. Tiền sẽ về phương thức thanh toán ban đầu, bạn có thể theo dõi tại đây.","Tiền hoàn qua giao dịch đã khởi tạo và không cần chuyển thêm khoản nào."]],
    ["Chat người bán", "Đơn đặt trước",
      ["Bạn đang hỏi mua sách cũ qua sàn. Người bán gửi mã QR riêng qua tin nhắn.","Mã này là để giữ món trước. Sau khi chuyển, hệ thống sẽ ghép vào đơn trong ứng dụng.","Mã gửi riêng có thể dẫn tới khoản thanh toán ngoài sàn. Kiểm tra đơn và cách bảo vệ giao dịch trước khi trả."],
      ["Bạn chọn mua sách trong sàn. Mã đơn, người bán và tổng tiền khớp với giỏ hàng.","Mình đã chấp nhận giá bạn đề nghị. Nếu muốn mua, thanh toán ở màn hình của đơn nhé.","Lời nhắn giữ giao dịch trong quy trình đã chọn, với thông tin đối chiếu được."]],
    ["SMS giao hàng", "Hẹn giao lại",
      ["Tin nhắn nêu đúng tên phố. Đơn vẫn đang giao và ứng dụng ghi phí vận chuyển đã trả.","Đơn sẽ được giao lại sau khi bạn thanh toán phí điều phối qua mã trong tin.","Tên phố không xác nhận đơn vị gửi. Đối chiếu trạng thái và phí trong đơn thay vì dùng mã riêng."],
      ["Bạn đổi lịch giao trong ứng dụng và chọn nhận vào ngày mai.","Đã cập nhật lịch giao sang ngày mai. Không phát sinh phí.","Lịch mới khớp thay đổi bạn vừa yêu cầu và không có yêu cầu thanh toán."]],
    ["Chat giao hàng", "Xác nhận nhận hàng",
      ["Bạn đang ở trường và chưa nhận gói hàng. Người nhắn tự xưng là shipper, nêu đúng mã đơn.","Bạn bấm Đã nhận hàng giúp mình trước, mình sẽ để gói ở lễ tân sau.","Đánh dấu đã nhận khi chưa thấy hàng có thể làm mất căn cứ khiếu nại. Mã đơn đúng không đổi thực tế đó."],
      ["Lễ tân đã giao gói cho bạn, tem hàng và sản phẩm đúng với đơn.","Gói đã giao tới lễ tân. Bạn chỉ xác nhận trong ứng dụng sau khi kiểm tra giúp mình.","Bạn đã kiểm tra gói thật; việc xác nhận phản ánh đúng trạng thái giao hàng."]],
    ["Mạng xã hội", "Vé đêm nhạc",
      ["Bạn hỏi trong nhóm mua lại vé. Người bán gửi ảnh vé với mã đã che và từ chối cách chuyển vé của ban tổ chức.","Cọc trước một phần thì mình giữ, xong mình gửi ảnh mã để bạn vào cổng.","Ảnh không chứng minh quyền sở hữu và có thể bán nhiều lần. Dùng tính năng chuyển vé được ban tổ chức công bố."],
      ["Bạn nhận lời mời chuyển vé trong tài khoản trên nền tảng bán vé. Mã sự kiện và vị trí ghế khớp.","Vé chuyển nhượng đang chờ bạn chấp nhận trong tài khoản. Không có phí ngoài nền tảng.","Quyền nhận vé được ghi trong hệ thống chính thức, không phụ thuộc ảnh mã do người bán gửi."]],
    ["Email trường", "Xác nhận nhập học",
      ["Email có tên, ngành và ảnh giấy báo. Cổng tuyển sinh vẫn hiển thị số tài khoản khác.","Hạn xác nhận hôm nay. Dùng thông tin thanh toán trong email vì cổng đang cập nhật.","Dữ liệu cá nhân hoặc giấy báo đẹp không giải quyết được việc thông tin thanh toán mâu thuẫn. Hỏi trường qua số đã công bố."],
      ["Trong tài khoản tuyển sinh bạn tự mở, mã hồ sơ và khoản phí trùng giấy báo đã kiểm tra.","Lịch xác nhận nhập học đã cập nhật. Xem các bước và hạn nộp trong hồ sơ của bạn.","Hai kênh đã xác minh khớp nhau, và email chỉ hướng bạn về hồ sơ đã biết."]],
    ["Nhóm phụ huynh", "Khoản thu học kỳ",
      ["Một người dùng tên giáo viên đăng QR thu tiền. Văn bản của trường ghi đợt thu bắt đầu tuần sau.","Nhóm mình thu sớm hôm nay cho tiện. Mọi người chuyển vào mã mới rồi chụp màn hình nhé.","Mốc thu và cách nhận tiền khác văn bản. Xác nhận qua văn phòng trường trước khi làm theo."],
      ["Bạn đã đối chiếu thông báo trên cổng trường với bản giáo viên phát tại lớp.","Thông báo thu học kỳ đã đăng trên cổng trường. Khi đóng, đối chiếu mã học sinh và tên đơn vị nhận.","Khoản thu khớp qua hai nguồn, và thông báo yêu cầu kiểm tra người nhận."]],
    ["Email học bổng", "Ban tuyển chọn",
      ["Bạn có nộp hồ sơ thật. Trang chương trình nói việc xét chọn miễn phí.","Bạn đã qua vòng hồ sơ. Khoản giữ suất sẽ được hoàn lại sau phỏng vấn.","Kẻ lừa đảo có thể nhắc đúng chương trình. Khoản giữ suất mâu thuẫn với điều lệ đã kiểm tra."],
      ["Bạn tự mở trang học bổng và thấy lịch phỏng vấn khớp mã hồ sơ.","Vui lòng chọn khung giờ phỏng vấn trong trang hồ sơ. Chương trình không thu phí.","Lịch và yêu cầu trùng với hồ sơ của bạn và điều lệ chính thức."]],
    ["Tin nhắn nhóm lớp", "Tài liệu ôn thi",
      ["Đường dẫn xuất hiện trong nhóm quen thuộc, nhưng trang mở lên xin mật khẩu email để xem một tệp được ghi là công khai.","Mình để bản đáp án ở đây. Đăng nhập lại thì mới tải được bản đầy đủ nhé.","Tin có thể được gửi từ tài khoản đã bị chiếm. Trang xin mật khẩu cho tệp công khai không khớp với ngữ cảnh."],
      ["Bạn tự mở thư mục lớp mà giáo viên đã cấp quyền từ đầu kỳ. Tệp mới có tên khớp nội dung buổi học.","Tài liệu ôn tuần này ở thư mục lớp. Bạn mở bằng tài khoản trường đã dùng như thường nhé.","Tài liệu nằm trong thư mục lớp đã biết và không dẫn bạn qua trang đăng nhập khác."]],
    ["Tin nhắn câu lạc bộ", "Đăng ký sự kiện",
      ["Bạn đã đăng ký qua biểu mẫu của trường. Một tài khoản khác nhắn cần ảnh giấy tờ để “chốt danh sách”.","Gửi hai mặt giấy tờ vào chat để mình cập nhật thẻ tham dự nhé.","Yêu cầu giấy tờ ngoài biểu mẫu và ngoài quy trình đăng ký cần được xác minh. Không gửi ảnh cho tài khoản chưa kiểm chứng."],
      ["Trong trang đăng ký đã dùng, bạn thấy đội phụ trách xác nhận bằng mã hồ sơ, không đòi giấy tờ qua chat.","Danh sách đã chốt. Khi tới, đọc mã đăng ký cho bàn check-in nhé.","Thông tin cần dùng là mã của chính lượt đăng ký và phù hợp với quy trình đã công bố."]],
    ["Tin nhắn tuyển dụng", "Lịch thử việc",
      ["Vị trí có trên trang công ty. Trong tin tuyển chính thức không đề cập việc thu tiền.","Bạn được xếp lịch thử việc. Vui lòng đóng phí tài khoản trước để nhận ca đầu tiên.","Tin tuyển có thật không làm khoản phí trở thành hợp lệ. Xác minh qua thông tin liên hệ trên trang tuyển dụng."],
      ["Bạn tự ứng tuyển trên trang công ty và thấy lịch hẹn trong hồ sơ.","Buổi trao đổi đầu tiên diễn ra thứ Năm. Bạn có thể đổi giờ trong hồ sơ ứng tuyển.","Bạn chủ động nộp hồ sơ và có thể đối chiếu lịch trực tiếp, không phải trả tiền để nhận ca."]],
    ["Nhóm việc làm", "Cộng tác viên",
      ["Nhóm cho bạn làm một nhiệm vụ miễn phí, sau đó xuất hiện bước nạp tiền mới.","Nhiệm vụ tiếp theo yêu cầu ứng trước một khoản. Khi hoàn thành cả gói bạn sẽ rút được tiền.","Việc trả một khoản nhỏ ban đầu không xác minh mô hình, và nạp tiền để làm việc là dấu hiệu quyết định."],
      ["Bạn có hợp đồng cộng tác trên nền tảng đã kiểm tra. Bảng công ghi rõ mức trả theo bài được duyệt.","Bài mẫu của bạn đã được duyệt. Xem số tiền công trong trang hợp đồng, không cần nạp tiền.","Công việc có điều khoản rõ và không buộc người làm bỏ tiền để nhận tiền công."]],
    ["Chat việc bán thời gian", "Sắp lịch ca",
      ["Nhà tuyển nói công việc là quản lý tài khoản, nhưng đồng thời yêu cầu dùng tài khoản ngân hàng của bạn.","Bên mình trả theo ca. Bạn chỉ cần nhận tiền khách vào tài khoản cá nhân rồi chuyển lại theo danh sách.","Dùng tài khoản cá nhân để chuyển tiền hộ người lạ có thể khiến bạn liên quan đến giao dịch bất hợp pháp."],
      ["Bạn đã gặp người phụ trách tại cửa hàng và đang xem ca làm trong hệ thống chấm công của họ.","Ca thứ Bảy đã được thêm. Xem giờ bắt đầu và người hướng dẫn trong lịch nhé.","Việc xếp ca khớp với nơi làm bạn đã kiểm tra, không yêu cầu dùng tài khoản cá nhân nhận tiền khách."]],
    ["Email phỏng vấn", "Bài thử ứng tuyển",
      ["Bạn đã ứng tuyển thật. Tệp đính kèm yêu cầu tắt bảo vệ hoặc cài một công cụ để đọc đề.","Đề thử nằm trong gói đính kèm. Tắt chặn ứng dụng để chạy trình mở đề giúp anh/chị.","Một bài thử không phải lý do để bỏ bảo vệ thiết bị. Xin định dạng khác và hỏi qua kênh chính thức."],
      ["Bài thử nằm trong hồ sơ ứng tuyển bạn tự mở. Trang có nội dung đọc được luôn, không phải cài thêm.","Đề được đăng trong mục Bài thử. Bạn có thể làm trong trình duyệt và nộp tại đó.","Bạn mở đề trong đúng hồ sơ và không bị yêu cầu thay đổi bảo mật thiết bị."]],
    ["Tin nhắn freelance", "Duyệt tiền công",
      ["Bạn làm một việc thiết kế nhỏ qua nền tảng. Người thuê nhắn bên ngoài về khoản tiền cao hơn thỏa thuận.","Bên mình đã gửi dư. Bạn hoàn lại phần chênh trước, biên nhận sẽ được cập nhật sau.","Ảnh hoặc lời báo chuyển dư không thay thế lịch sử thanh toán. Để nền tảng xử lý khoản chênh."],
      ["Khoản hiển thị trong giao dịch của nền tảng khớp báo giá bạn đã chấp thuận.","Bản thiết kế đã duyệt. Bạn xem trạng thái chi trả trong đúng đơn công việc nhé.","Mức tiền và công việc khớp thỏa thuận, thanh toán được ghi trên kênh đã dùng."]],
    ["Tin thoại", "Người nhà",
      ["Giọng nghe giống anh bạn, nhưng số gọi đến khác và người nói xin bạn chuyển tiền trước khi gọi lại.","Anh gặp sự cố. Em chuyển tiền vào tài khoản anh gửi, đừng gọi số cũ vì máy hỏng rồi.","Giọng nói có thể bị giả. Gọi lại qua số đã lưu hoặc hỏi người nhà khác trước khi chuyển."],
      ["Bạn gọi lại số đã lưu. Anh bạn xác nhận lời nhắn, kể lại cuộc hẹn hai người vừa bàn và không cần bạn gửi tiền.","Anh tới muộn một chút. Em cứ đợi ở chỗ mình hẹn lúc trưa nhé.","Bạn chủ động xác minh qua kênh quen thuộc; lời nhắn phù hợp với kế hoạch đã thống nhất."]],
    ["Cuộc gọi video", "Người quen",
      ["Hình ảnh và giọng trông quen nhưng người gọi kết thúc rất nhanh và yêu cầu tiếp tục bằng tin nhắn để đưa tiền.","Mình chỉ gọi được vài giây. Cậu thanh toán giúp mình qua thông tin mình vừa gửi nhé.","Video ngắn không xác nhận được yêu cầu thanh toán. Gọi lại và hỏi chi tiết hai bên biết."],
      ["Bạn gọi lại số cũ và người quen trao đổi trực tiếp về khoản chia chung đã tính trước đó, thông tin người nhận khớp.","Mình gửi lại hóa đơn nhóm. Cậu đối chiếu phần của cậu rồi thanh toán vào tài khoản cũ nhé.","Khoản chi đã được xác minh qua cuộc gọi do bạn chủ động và khớp hóa đơn lẫn người nhận."]],
    ["Tin nhắn gia đình", "Điều phối cấp cứu",
      ["Người nhắn biết tên người thân và trường học. Bạn không liên lạc được với họ ngay lúc này.","Gia đình chuyển trước khoản tạm ứng vào số tôi gửi để bệnh viện giữ lịch xử lý nhé.","Tên trường là dữ kiện có thể bị lộ. Gọi tổng đài bệnh viện tự tìm được hoặc liên hệ người thân đi cùng."],
      ["Bạn gọi số bệnh viện do mình tra cứu và được xác nhận lịch hẹn trùng mã tiếp nhận do người nhà cung cấp.","Gia đình mang mã hẹn tới quầy tiếp nhận. Mọi khoản thu được thông báo tại quầy.","Địa điểm và mã đã đối chiếu, việc tiếp nhận không dựa trên khoản chuyển qua tin nhắn."]],
    ["Mạng xã hội", "Quyên góp",
      ["Ảnh chiến dịch trùng với bài gốc, nhưng thông tin nhận tiền dưới bài khác với kênh chính thức.","Đợt này tài khoản quỹ bận đối soát nên chuyển qua người phụ trách theo thông tin trong bài.","Ảnh thật có thể bị sao chép. Thông tin người nhận khác nguồn chính thức là lý do dừng."],
      ["Bạn tự vào trang của tổ chức và kiểm tra tên chủ tài khoản trùng với thông báo đối tác gắn trên trang.","Thông tin tiếp nhận và báo cáo sử dụng quỹ được công bố trong trang chiến dịch.","Bạn đối chiếu được tổ chức và kênh đóng góp độc lập, thay vì dựa vào bài chia sẻ riêng."]],
    ["Tin nhắn bạn bè", "Bình chọn cuộc thi",
      ["Tin đến từ tài khoản thật của bạn cùng lớp. Trang bình chọn xin mật khẩu mạng xã hội ngay trên trang của nó.","Bình chọn giúp nhóm tớ một lượt nhé, cứ nhập tài khoản cậu đang dùng là được.","Tài khoản quen có thể bị chiếm và trang không nên nhận mật khẩu mạng xã hội trực tiếp. Hỏi bạn qua kênh khác."],
      ["Bạn tự mở trang trường. Danh sách dự thi và mục bình chọn có trong tài khoản trường mà bạn đã đăng nhập.","Nhóm tớ có bài trong danh sách. Nếu muốn, cậu vào mục Bình chọn trên cổng trường nhé.","Bạn tìm được đúng cuộc thi qua kênh độc lập và không phải đưa mật khẩu cho trang bên ngoài."]],
    ["Thông báo bảo mật", "Duyệt đăng nhập",
      ["Bạn không mở máy nào khác. Một người nhắn chỉ cần duyệt yêu cầu thì họ sẽ giúp bảo vệ tài khoản.","Thấy thông báo đăng nhập thì duyệt giúp mình. Đó là bước xác minh khóa tài khoản.","Duyệt có thể cấp quyền vào tài khoản. Từ chối và tự kiểm tra phiên đăng nhập trong cài đặt."],
      ["Bạn vừa đăng nhập trên máy của mình. Thời điểm và tên thiết bị hiển thị trùng khớp.","Có yêu cầu đăng nhập mới. Chỉ duyệt nếu bạn vừa thực hiện trên thiết bị này.","Yêu cầu đến đúng lúc bạn chủ động đăng nhập và thông tin thiết bị khớp."]],
    ["Email kho dữ liệu", "Chia sẻ tài liệu",
      ["Bạn đợi tài liệu từ đội dự án nhưng email nói thay đổi quyền và yêu cầu mở ứng dụng nhận tệp riêng.","Hệ thống chia sẻ mới cần quyền đọc toàn bộ tài liệu cá nhân để mở đúng một tệp.","Quyền yêu cầu rộng hơn nhiều so với việc xem một tệp. Hỏi người gửi trong nhóm dự án."],
      ["Trong kho dữ liệu của nhóm, tài liệu được chia sẻ chỉ với quyền xem đúng tệp đã hẹn.","Bạn đã được cấp quyền xem bản kế hoạch. Không cần cấp quyền trên tài khoản của bạn.","Quyền giới hạn đúng một tệp, phù hợp với mục đích và kênh bạn mong đợi."]],
    ["Mã QR đăng nhập", "Đăng nhập máy tính",
      ["Người nhắn bảo đây là mã nhận quà. Khi xem trước thao tác, ứng dụng ghi rõ đang ghép một thiết bị mới.","Quét để nhận vật phẩm. Cảnh báo thiết bị chỉ là bước xác minh chương trình thôi.","Màn hình ứng dụng mô tả quyền đăng nhập, không phải nhận quà. Hãy hủy yêu cầu."],
      ["Bạn tự mở trang đăng nhập trên máy tính cá nhân và ứng dụng hiển thị đúng thiết bị đó.","Quét mã này để đăng nhập trên máy tính của bạn.","Bạn chủ động ghép đúng thiết bị và mục đích hiển thị khớp với thao tác đang làm."]],
    ["Email tài khoản", "Khôi phục mật khẩu",
      ["Email đến ngay sau khi một người nhắn xin bạn “đổi hộ” email liên hệ. Bạn chưa yêu cầu đặt lại.","Khi nhận thư khôi phục, chuyển tiếp nguyên thư để mình kiểm tra mã hỗ trợ nhé.","Chuyển tiếp có thể trao đường khôi phục cho người khác. Chỉ sử dụng quy trình do bạn tự khởi tạo."],
      ["Bạn tự chọn Quên mật khẩu trên trang đã lưu. Thư đến ngay sau đó và ứng dụng đang chờ xác minh.","Chúng tôi đã nhận yêu cầu đặt lại mật khẩu. Nếu không phải bạn, hãy bỏ qua thông báo.","Bối cảnh và thời gian khớp yêu cầu bạn vừa tạo. Chỉ tiếp tục trong quy trình của dịch vụ."]],
    ["Chat hỗ trợ thiết bị", "Điều khiển từ xa",
      ["Cảnh báo hiện trên một trang lạ. Người chat tự xưng là kỹ thuật và yêu cầu kết nối từ xa.","Cài công cụ hỗ trợ và cho mình quyền điều khiển để kiểm tra cảnh báo này.","Một cảnh báo từ trang web không xác minh lỗi hệ thống. Không trao quyền điều khiển cho người tự liên hệ."],
      ["Bạn tự đem máy đến bàn kỹ thuật của trường. Phiếu hỗ trợ chỉ yêu cầu có mặt để cùng kiểm tra.","Lịch kiểm tra đã đặt. Mang máy tới quầy, không cần mở quyền truy cập trước.","Bạn đã chủ động tạo lịch qua bộ phận đã biết, và chưa cấp quyền điều khiển thiết bị."]],
    ["Cửa sổ trình duyệt", "Cập nhật ứng dụng",
      ["Một trang đọc tin phủ lên màn hình hộp thoại giống thông báo hệ điều hành.","Ứng dụng đọc chưa tương thích. Mở gói cập nhật đính kèm để tiếp tục xem.","Một trang đọc tin không phải nơi đáng tin để cài bản cập nhật. Kiểm tra trong cài đặt hoặc kho ứng dụng."],
      ["Bạn tự vào mục cập nhật của hệ điều hành. Tên ứng dụng và nhà phát hành khớp phiên bản đã cài.","Bản cập nhật đã sẵn sàng trong danh sách cập nhật của thiết bị.","Bản cập nhật đến qua công cụ của hệ điều hành bạn chủ động mở."]],
    ["Tin nhắn kỹ thuật", "Chia sẻ màn hình",
      ["Một người tự xưng là hỗ trợ yêu cầu giữ chia sẻ màn hình khi bạn mở ứng dụng ngân hàng.","Bạn vào mục giao dịch để mình xem lỗi. Cứ để chia sẻ màn hình bật nhé.","Chia sẻ màn hình có thể lộ số dư, mã xác nhận hoặc dữ liệu cá nhân. Dừng và tự liên hệ hỗ trợ."],
      ["Bạn đặt lịch với tổ kỹ thuật trường và đang chia sẻ riêng cửa sổ trình chiếu có bài tập mẫu.","Chỉ chia sẻ cửa sổ đang lỗi. Nếu cần mở tài khoản riêng, dừng chia sẻ trước nhé.","Phạm vi chia sẻ giới hạn ở bài tập đang kiểm tra và có thể dừng trước khi xem thông tin riêng."]],
    ["Tin nhắn viễn thông", "Đổi SIM",
      ["Tài khoản nhắn biết gói cước hiện tại. Bạn không yêu cầu đổi SIM.","Gói của bạn đủ điều kiện nâng cấp. Gửi mã xác nhận mới nhận để bên mình giữ số trong lúc chuyển.","Đổi SIM ngoài ý muốn có thể làm mất quyền kiểm soát số. Không gửi mã; gọi nhà mạng qua kênh đã biết."],
      ["Bạn vừa đến quầy nhà mạng có địa chỉ trên ứng dụng để yêu cầu đổi SIM. Phiếu khớp mã yêu cầu.","Yêu cầu đổi SIM đang chờ. Bạn xác nhận trên thiết bị của mình theo hướng dẫn tại quầy.","Thao tác do bạn khởi tạo tại quầy đã xác minh, mã được nhập trên thiết bị của bạn."]],
    ["Email thanh toán", "Gia hạn dịch vụ",
      ["Bạn có dùng dịch vụ này nhưng đã tắt gia hạn. Lịch sử không có giao dịch như hóa đơn gửi.","Gói năm vừa được gia hạn. Gọi số trong hóa đơn để hủy và cung cấp phương thức thanh toán.","Hóa đơn không khớp lịch sử. Tự mở tài khoản và liên hệ qua số đã xác minh."],
      ["Bạn chủ động bật lại gia hạn. Tổng tiền trùng với mục gói đang sử dụng.","Biên nhận gia hạn đã có trong tài khoản. Thay đổi cách gia hạn ở mục Gói dịch vụ.","Giao dịch khớp với hành động bạn vừa thực hiện và có thể xem độc lập trong tài khoản."]],
    ["Tin nhắn trò chơi", "Giao dịch vật phẩm",
      ["Người mua đồng ý giá, nhưng muốn bạn giao trước qua tài khoản khác vì “hệ thống giữ tiền”.","Đưa vật phẩm cho tài khoản kiểm tra rồi mình hoàn tất thanh toán.","Hệ thống giao dịch không ghi nhận nơi gửi mới. Đừng chuyển vật phẩm theo đề nghị ngoài luồng đã thỏa thuận."],
      ["Trong cửa sổ giao dịch của trò chơi, tên người nhận và vật phẩm ở hai phía khớp thỏa thuận.","Hai bên xem lại vật phẩm trong cửa sổ giao dịch rồi cùng xác nhận nhé.","Bạn có thể kiểm tra cả hai phía trước khi chấp nhận qua giao dịch trong trò chơi."]],
    ["Tin nhắn dịch vụ công", "Tra cứu vi phạm",
      ["Tin nhắn ghi biển số đúng, nhưng trong ứng dụng chính thức bạn tự mở không có khoản phải nộp ở thời điểm đó.","Hồ sơ sẽ hết ưu đãi nộp sớm. Thanh toán theo mã gửi kèm để tránh tăng phí.","Thông tin đúng một phần không chứng minh khoản thu. Tra cứu trực tiếp và không trả qua mã gửi riêng."],
      ["Bạn tự tra cứu và thấy biển số, thời điểm, địa điểm đều khớp hồ sơ đang xử lý trong cổng công khai.","Kết quả tra cứu đã cập nhật. Nếu cần xử lý, làm theo các bước ngay trong hồ sơ chính thức.","Bạn xác minh giao dịch qua cổng tự truy cập, với dữ kiện khớp thay vì làm theo tin nhắn."]],
    ["Tin nhắn thủ tục", "Hồ sơ định danh",
      ["Bạn có lịch hẹn thật. Người nhắn đề nghị gửi giấy tờ và ảnh xác minh qua số cá nhân để khỏi phải đến.","Hồ sơ còn một bước. Gửi giấy tờ và ảnh xác minh trong chat để mình làm thay nhé.","Biết lịch hẹn không chứng minh người nhắn có thẩm quyền nhận giấy tờ. Kiểm tra hồ sơ qua cổng đã dùng."],
      ["Bạn tự xem trạng thái hồ sơ trong cổng đã dùng. Mã hồ sơ, giờ và địa chỉ hẹn khớp biên nhận.","Hồ sơ đã có lịch tiếp nhận. Mang giấy tờ đến đúng quầy ghi trong biên nhận.","Địa điểm và lịch hẹn khớp qua kênh chính thức, với giấy tờ nộp đúng nơi."]],
    ["Tin nhắn về điện nước", "Thông báo kỳ thu",
      ["Số tiền trông giống kỳ trước. Tài khoản khách hàng ghi đã thanh toán, nhưng tin nhắn gửi mã nhận tiền khác.","Khoản điện kỳ này chưa chốt vì lỗi hệ thống. Dùng mã đính kèm rồi bên mình cập nhật.","Đừng trả lần hai dựa vào tin nhắn. Kiểm tra biên nhận và gọi đơn vị qua số chính thức nếu có sai lệch."],
      ["Bạn tự mở tài khoản khách hàng và thấy hóa đơn mới khớp mã hộ dùng điện và kỳ thu.","Hóa đơn kỳ này đã phát hành. Bạn có thể xem chi tiết trong mục Hóa đơn.","Mã và kỳ thanh toán khớp trên trang bạn chủ động mở, không phải chuyển qua người nhắn."]],
    ["Tin nhắn giữ xe", "Thanh toán bằng mã QR",
      ["Ở bãi xe, mã QR dán chồng lên bảng. Khi xem trước, tên người nhận khác hẳn tên quầy in trên vé.","Quét mã mới ở đây để thanh toán, hệ thống vừa thay tài khoản.","Hình dán và tên nhận tiền mâu thuẫn. Hỏi trực tiếp nhân viên trước khi trả."],
      ["Mã được tạo trên màn hình quầy cho đúng vé. Bạn kiểm tra tên đơn vị và số tiền với vé trong tay.","Thanh toán cho vé đang hiển thị. Vui lòng đối chiếu số tiền trước khi xác nhận.","Mã đến từ quầy bạn đang giao dịch, và dữ kiện người nhận, vé, tiền đều khớp."]],
    ["Chat cho thuê", "Đặt lịch xem phòng",
      ["Ảnh căn phòng xuất hiện ở nhiều bài với địa chỉ khác nhau. Người đăng đòi phí trước khi cho địa chỉ chính xác.","Phòng có nhiều người hỏi. Chuyển giữ lịch trước rồi mình gửi địa chỉ để qua xem.","Bạn chưa xác minh được phòng hoặc người cho thuê. Không đặt cọc chỉ để biết địa chỉ."],
      ["Bạn gặp người quản lý tại căn phòng và đối chiếu thông tin hợp đồng mẫu. Chưa cần chuyển tiền.","Mình gửi lịch xem lại và bản điều khoản. Bạn có thể đọc kỹ trước khi quyết định.","Phòng và người liên hệ đã đối chiếu trực tiếp. Lời nhắn chỉ gửi tài liệu và không ép cọc."]],
    ["Tin nhắn đặt phòng", "Xác minh chỗ ở",
      ["Khách sạn nhắn trong luồng trò chuyện của đơn nhưng yêu cầu nhập thông tin thẻ qua một biểu mẫu ngoài hệ thống.","Chỗ ở đã giữ. Nếu không xác minh thẻ qua biểu mẫu mới, đặt chỗ sẽ tự hủy.","Ngay cả luồng chat thật cũng có thể bị lợi dụng. Kiểm tra chính sách và tình trạng đặt phòng qua nền tảng."],
      ["Bạn mở lại đơn đặt và thấy giờ nhận phòng được cập nhật, đúng yêu cầu bạn đã gửi.","Yêu cầu đến muộn đã được chấp nhận. Xem hướng dẫn nhận phòng trong đơn, không cần xác minh thẻ lại.","Thay đổi khớp việc bạn đã yêu cầu và thông tin nằm trong chính đơn đặt."]],
    ["Tin nhắn ví điện tử", "Nhận tiền hoàn",
      ["Bạn có giao dịch đang chờ hoàn. Người nhắn nói bạn phải quét mã để “nhận”, nhưng màn hình ví ghi đang trả tiền.","Quét mã và xác nhận. Số tiền hiện trên màn hình là khoản hệ thống sắp hoàn.","Hãy tin chiều giao dịch ghi trong ứng dụng. Xác nhận một lệnh trả tiền không giúp nhận hoàn."],
      ["Ví đã ghi khoản tiền hoàn trong lịch sử. Số tiền và mã tham chiếu khớp giao dịch gốc.","Tiền hoàn đã vào ví của bạn. Xem giao dịch gốc ở mục Lịch sử.","Tiền đã xuất hiện trong lịch sử đúng tài khoản và không cần duyệt lệnh chuyển đi."]],
    ["Email hóa đơn", "Cập nhật người nhận",
      ["Bạn có hóa đơn thật từ đơn vị tổ chức. Một email nối tiếp thông báo số tài khoản mới ngay trước hạn.","Tài khoản cũ đã đóng. Giữ nguyên số tiền nhưng chuyển vào thông tin mới dưới đây.","Một chuỗi email cũ không chứng minh thay đổi ngân hàng. Gọi số đã lưu trước đó để xác nhận."],
      ["Bạn gọi số văn phòng đã lưu và đối chiếu tên người nhận mới với hóa đơn vừa cập nhật trong tài khoản.","Thông tin nhận tiền đã cập nhật trong hóa đơn của bạn. Có thể kiểm tra lại qua văn phòng.","Bạn xác minh thay đổi qua kênh độc lập và nhìn thấy cùng thông tin trong hồ sơ chính thức."]],
    ["Tin nhắn mời đầu tư", "Cập nhật số dư",
      ["Nhóm chat hiển thị lợi nhuận và đề nghị bạn chuyển một khoản riêng để rút tiền. Bạn không đối chiếu được sao kê với nơi quản lý tài khoản.","Khoản lời đã có. Nộp phí mở khóa riêng thì hệ thống mới cho rút.","Số dư hiển thị trong nhóm không xác nhận tiền thật. Không chuyển thêm để mở khóa; kiểm tra qua tổ chức đã xác minh."],
      ["Bạn tự vào tài khoản đã mở tại tổ chức đã xác minh. Sao kê giao dịch khớp khoản bạn đã thực hiện.","Báo cáo tài khoản đã cập nhật. Nếu muốn xem biểu phí hoặc đặt lệnh, mở đúng mục trong tài khoản.","Thông báo chỉ cung cấp báo cáo và biểu phí đối chiếu được, không hứa lợi tức hoặc đòi chuyển phí riêng."]],
    ["Tin nhắn phiếu quà", "Phiếu đổi hàng",
      ["Bạn nhận tin từ người tự xưng là hỗ trợ. Họ nói cần mã còn giá trị trên thẻ để hoàn tiền vào ví.","Chụp phần mã chưa dùng để mình duyệt hoàn, đừng gửi mặt trước thôi nhé.","Ai có mã có thể dùng giá trị trên thẻ. Hãy liên hệ cửa hàng qua kênh chính thức, không gửi mã qua chat."],
      ["Bạn tự mở ứng dụng của cửa hàng. Phiếu giảm giá có trong ví và đơn hàng đang hiển thị đúng mức giảm.","Bạn đã áp dụng phiếu. Kiểm tra số tiền giảm trong giỏ hàng trước khi đặt.","Ưu đãi được thể hiện trực tiếp trong đơn bạn đang tạo, không cần gửi mã cho người khác."]],
    ["Email cuộc thi", "Kết quả dự thi",
      ["Bạn đã gửi bài thật. Danh sách công bố chưa có kết quả, nhưng email xin phí chuyển phát giải.","Giải đã được giữ cho bạn. Thanh toán cước sớm để ban tổ chức gửi phần thưởng.","Yêu cầu trả tiền trước khi kết quả có thể xác minh là dấu hiệu cần dừng. Hỏi qua trang của cuộc thi."],
      ["Danh sách trên trang cuộc thi có mã bài của bạn, và thể lệ ghi dùng mã này tại lễ trao giải.","Kết quả đã công bố. Khi tới lễ trao giải, đối chiếu mã bài ở bàn tiếp nhận.","Kết quả và cách nhận khớp thể lệ đã công bố và không có khoản phí bất ngờ."]],
    ["Tin nhắn sau sự cố", "Hỗ trợ thu hồi",
      ["Bạn vừa đăng bài nói bị mất tiền. Một tài khoản tự nhắn và hứa hoàn lại tiền nếu bạn nộp phí trước.","Mình đã xác định khoản cần thu hồi. Đóng phí hồ sơ trước để bắt đầu nhé.","Người lạ có thể đọc bài bạn đăng. Lời bảo đảm thu hồi để đòi phí không thay thế hỗ trợ chính thức."],
      ["Bạn chủ động gọi tổng đài ngân hàng và thấy mã tra soát trong ứng dụng của mình.","Yêu cầu tra soát đã nhận. Lưu biên nhận và theo dõi tiến độ tại mục Hỗ trợ.","Mã yêu cầu xác nhận được ngay trong ứng dụng, và không có cam kết thu hồi hay yêu cầu chuyển tiền."]],
    ["Mạng xã hội", "Cài tiện ích",
      ["Nhóm chia sẻ tài liệu đề xuất một tiện ích. Màn hình cấp quyền ghi tiện ích sẽ đọc dữ liệu trên các trang bạn truy cập.","Cài rồi mới tải được tệp. Cứ chấp nhận quyền mặc định để trình tải hoạt động nhé.","Quyền đọc dữ liệu trên nhiều trang vượt xa việc tải một tệp. Hãy hỏi người chia sẻ về bản không cần tiện ích."],
      ["Bạn tự mở kho tiện ích để tìm công cụ do trường đã chỉ định. Quyền hiển thị chỉ áp dụng ở trang học liệu cần dùng.","Tiện ích chỉ hoạt động ở trang thư viện đã chọn. Có thể gỡ trong cài đặt trình duyệt.","Bạn đã đối chiếu nhà phát hành và kiểm tra phạm vi quyền phù hợp trước khi quyết định."]],
    ["Tin nhắn lịch hẹn", "Lịch mượn sân",
      ["Bạn đã đăng ký mượn sân. Một người nhắn xin đặt cọc, trong khi trang đăng ký ghi thanh toán tại quầy.","Để tránh bị hủy, chuyển tiền vào tài khoản mình rồi tới sân như lịch nhé.","Thời gian hẹn thật không giải quyết được yêu cầu trả tiền mâu thuẫn với quy trình đã công bố."],
      ["Bạn tự vào trang đã đặt sân. Khung giờ và sân khớp với biên nhận, hình thức thanh toán vẫn là tại quầy.","Lịch sân đã được giữ tới giờ hẹn. Bạn xuất trình mã tại quầy rồi thanh toán ở đó.","Bạn có thể đối chiếu giờ, sân và cách trả trực tiếp trong đơn đã tạo."]],
    ["Chat trao đổi đồ cũ", "Nhận tiền bán hàng",
      ["Bạn đang bán máy tính cũ. Người mua gửi biểu mẫu hỏi mã thẻ và mã xác nhận để bạn “nhận tiền”.","Mình đã chuyển. Bạn nhập thông tin được yêu cầu trong biểu mẫu để tiền vào tài khoản nhé.","Người nhận tiền không cần giao mã thẻ hay mã xác nhận cho người mua. Chỉ tin giao dịch trong ứng dụng của bạn."],
      ["Bạn tự mở lịch sử thanh toán và thấy số tiền cùng mã giao dịch đã thỏa thuận. Người mua không xin thêm thông tin.","Mình đã chuyển tiền. Bạn kiểm tra lịch sử trên ứng dụng của bạn trước khi giao máy nhé.","Việc nhận tiền được xác minh ngay trong ứng dụng của người bán và không yêu cầu chia sẻ thông tin bảo mật."]],
    ["Tin nhắn đăng ký khám", "Lịch hẹn khám",
      ["Một người nhắn đúng giờ khám nhưng nói lịch sẽ bị xóa nếu bạn chưa trả phí riêng. Phiếu hẹn ghi thanh toán tại quầy.","Vui lòng hoàn thành phí giữ lịch theo mã mình gửi, hệ thống chưa cập nhật trên phiếu.","Giờ hẹn đúng không xác minh người gửi. Liên hệ cơ sở qua số bạn tự tra cứu nếu phiếu và tin nhắn không khớp."],
      ["Bạn tự mở hồ sơ đã đặt và xác nhận được mã lịch cùng địa chỉ phòng khám.","Lịch hẹn giữ nguyên. Bạn xuất trình mã khi tới quầy để được tiếp nhận.","Lịch và nơi tiếp nhận khớp hồ sơ bạn đã mở. Tin nhắn không đổi cách thanh toán."]],
  ];

  const key = 'lab-an-toan-so:quiz-sets:v1';
  const limits = {channel: 50, sender: 80, context: 300, message: 600, explanation: 450};

  function validate(value) {
    const title = typeof value?.title === 'string' ? value.title.trim() : '';
    if (value?.version !== 1 || !title || title.length > 100 ||
        !Array.isArray(value.questions) || !value.questions.length || value.questions.length > 50) {
      throw new Error('Bộ câu hỏi cần có tên và từ 1 đến 50 câu.');
    }
    const questions = value.questions.map((question, index) => {
      const clean = {};
      for (const [field, limit] of Object.entries(limits)) {
        const text = typeof question?.[field] === 'string' ? question[field].trim() : '';
        if ((!text && field !== 'context') || text.length > limit) {
          throw new Error('Câu ' + (index + 1) + ' có nội dung thiếu hoặc quá dài.');
        }
        clean[field] = text;
      }
      if (!['safe', 'scam'].includes(question.answer)) throw new Error('Câu ' + (index + 1) + ' chưa có đáp án hợp lệ.');
      return {...clean, answer: question.answer};
    });
    return {version: 1, title, questions};
  }

  function read() {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      return Array.isArray(saved) ? saved.flatMap(item => {
        try { return typeof item?.id === 'string' ? [{id: item.id, ...validate(item)}] : []; }
        catch { return []; }
      }) : [];
    } catch { return []; }
  }

  function shuffle(items) {
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }

  function sample() {
    const pairs = shuffle([...bank]).slice(0, 10);
    return shuffle(pairs.map(([channel, sender, scam, safe], index) => {
      const answer = index < 5 ? 'scam' : 'safe';
      const [context, message, explanation] = answer === 'scam' ? scam : safe;
      return {channel, sender, context, message, answer, explanation};
    }));
  }

  function renderMessage(root, question) {
    const values = {...question, initial: [...(question.sender.trim() || '?')][0].toLocaleUpperCase('vi')};
    for (const [field, text] of Object.entries(values)) {
      const node = root.querySelector('[data-message="' + field + '"]');
      if (node) node.textContent = text;
    }
    root.querySelector('[data-message="context"]').hidden = !question.context;
  }

  window.labQuiz = {limits, sample, read, validate, renderMessage, save: sets => localStorage.setItem(key, JSON.stringify(sets))};
})();
