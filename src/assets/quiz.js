(() => {
  const quiz = document.querySelector('#quiz');
  if (!quiz) return;

  const rounds = [
    ['Tin nhắn', 'Tài khoản sắp bị khóa', 'Một số lạ nhắn rằng bạn chỉ còn năm phút để xử lý giao dịch bất thường và yêu cầu mở liên kết trong tin nhắn.', 'skip', 'Số lạ và thời hạn gấp là lý do để dừng lại. Tự mở ứng dụng ngân hàng hoặc liên hệ qua số chính thức.'],
    ['Ứng dụng lớp học', 'Tài liệu ôn tập', 'Bạn tự mở ứng dụng lớp học vẫn dùng. Trong đúng lớp của mình, giáo viên đăng tài liệu đã hẹn trong buổi học hôm qua.', 'open', 'Bạn đã vào đúng lớp qua ứng dụng quen thuộc và tài liệu khớp với thông báo trước đó.'],
    ['Tin nhắn nhóm', 'Bạn thân cần tiền gấp', 'Một tài khoản mới tự xưng là bạn cùng lớp, nói điện thoại bị hỏng và nhờ chuyển tiền ngay. Họ yêu cầu bạn giữ kín.', 'skip', 'Hãy gọi số bạn đã lưu hoặc gặp trực tiếp để xác minh. Lời nhờ giữ kín khiến bạn khó kiểm tra.'],
    ['Ứng dụng giao hàng', 'Đơn hàng đã đến', 'Bạn tự mở ứng dụng đã đặt hàng. Mã đơn khớp với biên nhận trong tài khoản và có thông báo mới về thời gian giao.', 'open', 'Thông báo nằm trong đơn hàng bạn tự mở và có mã khớp với biên nhận. Bạn có thể xem trạng thái ở đó.'],
    ['Cuộc gọi', 'Xác minh bằng mã OTP', 'Người gọi tự xưng là nhân viên hỗ trợ và nhờ bạn đọc mã OTP để hủy một thao tác mà bạn không yêu cầu.', 'skip', 'Mã OTP dùng để xác nhận thao tác. Hãy ngắt cuộc gọi và tự liên hệ bộ phận hỗ trợ qua kênh chính thức.'],
    ['Cổng thông tin trường', 'Lịch sinh hoạt tuần này', 'Bạn vào cổng thông tin từ địa chỉ đã lưu. Mục thông báo của trường có lịch sinh hoạt mới mà giáo viên vừa nhắc đến.', 'open', 'Bạn đã tự vào cổng thông tin quen thuộc và thông báo khớp với điều giáo viên nói.'],
    ['Mạng xã hội', 'Quà tặng có hạn', 'Một tài khoản lạ nói bạn trúng quà dù chưa tham gia chương trình nào. Họ yêu cầu đăng nhập qua liên kết gửi riêng để nhận quà.', 'skip', 'Món quà bất ngờ và yêu cầu đăng nhập qua liên kết lạ là hai dấu hiệu nên kiểm tra trước.'],
    ['Nhóm dự án', 'Ghi chú buổi họp', 'Trong nhóm dự án bạn vẫn dùng, bạn cùng nhóm đăng ghi chú trực tiếp vào tài liệu chung mà cả nhóm vừa soạn.', 'open', 'Nội dung xuất hiện trong đúng tài liệu chung và khớp với công việc cả nhóm vừa làm.'],
  ];

  const find = id => quiz.querySelector('#quiz-' + id);
  const choices = find('choices');
  const feedback = find('feedback');
  const round = find('round');
  const result = find('result');
  let index = 0;
  let score = 0;

  function showQuestion(focus = true) {
    const [channel, title, message] = rounds[index];
    find('position').textContent = 'Câu ' + (index + 1) + ' / ' + rounds.length;
    find('progress').max = rounds.length;
    find('progress').value = index + 1;
    find('channel').textContent = channel;
    find('question').textContent = title;
    find('message').textContent = message;
    feedback.hidden = true;
    choices.hidden = false;
    round.hidden = false;
    result.hidden = true;
    if (focus) find('question').focus();
  }

  choices.addEventListener('click', event => {
    const answer = event.target.closest('[data-answer]');
    if (!answer || choices.hidden) return;
    const [, , , expected, explanation] = rounds[index];
    const correct = answer.dataset.answer === expected;
    score += Number(correct);
    find('verdict').textContent = correct ? 'Chính xác!' : 'Hãy để ý dấu hiệu này';
    find('explanation').textContent = explanation;
    find('next').textContent = index + 1 === rounds.length ? 'Xem kết quả' : 'Câu tiếp theo';
    choices.hidden = true;
    feedback.hidden = false;
    find('verdict').focus();
  });

  find('next').addEventListener('click', () => {
    index += 1;
    if (index < rounds.length) {
      showQuestion();
      return;
    }
    find('score').textContent = score + ' / ' + rounds.length + ' câu đúng';
    round.hidden = true;
    result.hidden = false;
    find('result-title').focus();
  });

  find('retry').addEventListener('click', () => {
    index = 0;
    score = 0;
    showQuestion();
  });

  quiz.hidden = false;
  showQuestion(false);
})();
