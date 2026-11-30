(() => {
  const bank = [
    ['SMS', 'Số lạ', 'Tin nhắn đến ngoài giờ học.', 'Tài khoản của bạn sắp bị khóa. Mở liên kết đính kèm để xử lý trong 5 phút.', 'scam', 'Lời đe dọa và thời hạn gấp khiến bạn dễ bỏ qua việc kiểm tra. Hãy tự mở ứng dụng ngân hàng.'],
    ['Ứng dụng lớp học', 'Cô Hà', 'Bạn tự mở ứng dụng của trường và vào đúng lớp đã tham gia từ đầu năm.', 'Cô đã đăng tài liệu ôn tập ở mục Bài học như đã dặn sáng nay.', 'safe', 'Bạn đã vào đúng lớp qua ứng dụng quen thuộc, và thông báo khớp với lời dặn trước đó.'],
    ['Tin nhắn riêng', 'Tài khoản mới', 'Bạn chưa từng nói chuyện với tài khoản này.', 'Tớ là Linh đây. Điện thoại tớ hỏng rồi. Cậu chuyển tiền giúp tớ ngay được không? Đừng nói với ai nhé.', 'scam', 'Một tài khoản mới tự xưng là bạn bè không chứng minh được danh tính. Hãy gọi số bạn đã lưu.'],
    ['Ứng dụng giao hàng', 'Đơn hàng của bạn', 'Bạn tự mở ứng dụng đã dùng để mua hàng. Mã đơn khớp với biên nhận.', 'Đơn hàng đang trên đường giao. Bạn có thể xem giờ giao dự kiến trong ứng dụng.', 'safe', 'Thông báo nằm trong đúng đơn hàng bạn tự mở và chỉ cung cấp trạng thái giao hàng.'],
    ['Tin nhắn', 'Hỗ trợ tài khoản', 'Bạn không yêu cầu thay đổi gì trên tài khoản.', 'Đọc mã xác nhận vừa được gửi để chúng tôi hủy yêu cầu đổi mật khẩu.', 'scam', 'Mã xác nhận có thể cho phép thực hiện thao tác. Đừng chia sẻ mã qua tin nhắn hoặc cuộc gọi.'],
    ['Cổng thông tin trường', 'Văn phòng trường', 'Bạn tự mở cổng thông tin bằng dấu trang đã lưu.', 'Lịch sinh hoạt tuần này đã có ở mục Thông báo, như giáo viên vừa nhắc trong lớp.', 'safe', 'Bạn tự truy cập kênh đã biết và nội dung khớp với thông báo của giáo viên.'],
    ['Mạng xã hội', 'Tài khoản quà tặng', 'Bạn chưa từng tham gia chương trình này.', 'Bạn trúng quà! Đăng nhập theo đường dẫn chúng tôi gửi riêng để nhận ngay hôm nay.', 'scam', 'Giải thưởng bất ngờ kèm yêu cầu đăng nhập qua liên kết lạ là dấu hiệu cần kiểm tra.'],
    ['Nhóm dự án', 'Mai', 'Tin đến trong nhóm dự án bạn vẫn dùng hằng tuần.', 'Tớ đã thêm ghi chú vào tài liệu chung mà nhóm mình vừa làm. Xem lại phần kết luận giúp tớ nhé.', 'safe', 'Lời nhắn khớp với công việc vừa làm trong nhóm và trỏ tới tài liệu chung đã biết.'],
    ['SMS', 'Thông báo giao hàng', 'Ứng dụng bạn đặt hàng không ghi nhận khoản phí mới.', 'Đơn của bạn bị giữ lại. Hãy quét mã trong tin nhắn để đóng phí giao lại.', 'scam', 'Đối chiếu trong ứng dụng đã dùng. Không thanh toán theo mã gửi từ một nguồn chưa xác minh.'],
    ['Ứng dụng ngân hàng', 'Trung tâm thông báo', 'Bạn tự mở ứng dụng ngân hàng để kiểm tra khoản chi vừa thực hiện.', 'Biên nhận thanh toán đã sẵn sàng trong lịch sử. Không có hành động nào cần thực hiện.', 'safe', 'Biên nhận xuất hiện trong ứng dụng bạn tự mở và khớp với giao dịch bạn vừa thực hiện.'],
    ['Tin nhắn riêng', 'Quản trị viên nhóm', 'Tài khoản này chưa từng xuất hiện trong danh sách quản trị.', 'Cài ứng dụng đính kèm để giữ quyền tham gia nhóm. Làm ngay trước tối nay.', 'scam', 'Danh xưng tự nhận và yêu cầu cài ứng dụng từ tin nhắn lạ là dấu hiệu nguy hiểm.'],
    ['Ứng dụng thư viện', 'Thư viện trường', 'Bạn tự mở ứng dụng thư viện và thấy đúng tên cuốn mình đang mượn.', 'Sách đến hạn vào thứ Sáu. Bạn có thể trả sách tại quầy thư viện.', 'safe', 'Thông báo khớp với lượt mượn thật và hướng dẫn trả sách qua kênh quen thuộc.'],
  ].map(([channel, sender, context, message, answer, explanation]) => ({channel, sender, context, message, answer, explanation}));

  const key = window.labAccount.storageKey('quiz-sets:v1');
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
    return shuffle(['safe', 'scam'].flatMap(answer => shuffle(bank.filter(item => item.answer === answer)).slice(0, 5)));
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
