import {messageView} from './quiz-message.js';

export default {
  title: 'Tạo bộ câu hỏi',
  description: 'Soạn danh sách tin nhắn giả định cho học sinh phân loại Lừa đảo hoặc An toàn.',
  styles: ['story-player.css', 'creator.css', 'quiz.css'],
  scripts: ['quiz-bank.js', 'quiz-author.js'],
  content: `
    <section class="wrap quiz-page quiz-author" aria-labelledby="author-title">
      <a class="cr-return" href="kiem-tra-kien-thuc.html">← Kiểm tra kiến thức</a>
      <h1 class="page-heading" id="author-title">Tạo bộ câu hỏi</h1>
      <p class="quiz-intro">Soạn tin nhắn giả định, đặt đáp án và viết lời giải. Xuất tệp để học sinh nhập trên trang Kiểm tra kiến thức.</p>
      <div class="quiz-panel" id="quiz-author" hidden>
        <div class="quiz-actions quiz-set-tools">
          <label for="author-library">Bộ đã lưu</label>
          <select class="quiz-input" id="author-library"><option value="">Bộ mới</option></select>
          <button class="quiz-button" type="button" id="author-new">Tạo bộ mới</button>
        </div>
        <label class="quiz-field">Tên bộ câu hỏi<input class="quiz-input" id="author-name" required maxlength="100" placeholder="Ví dụ: An toàn số lớp 10"></label>
        <div class="quiz-author-grid">
          <aside aria-labelledby="author-list-title">
            <h2 id="author-list-title">Danh sách câu hỏi</h2>
            <ol id="author-list"></ol>
            <button class="quiz-button" type="button" id="author-add">Thêm câu hỏi</button>
          </aside>
          <section aria-labelledby="author-question-title">
            <h2 id="author-question-title">Soạn câu hỏi</h2>
            <div id="author-fields">
              <label class="quiz-field">Kênh<input class="quiz-input" data-field="channel" maxlength="50" placeholder="SMS, nhóm lớp, ứng dụng…"></label>
              <label class="quiz-field">Người gửi<input class="quiz-input" data-field="sender" maxlength="80"></label>
              <label class="quiz-field">Bối cảnh (không bắt buộc)<textarea class="quiz-input" data-field="context" maxlength="300" rows="2"></textarea></label>
              <label class="quiz-field">Nội dung tin nhắn<textarea class="quiz-input" data-field="message" maxlength="600" rows="4"></textarea></label>
              <label class="quiz-field">Đáp án<select class="quiz-input" data-field="answer"><option value="">Chọn đáp án</option><option value="scam">Lừa đảo</option><option value="safe">An toàn</option></select></label>
              <label class="quiz-field">Giải thích<textarea class="quiz-input" data-field="explanation" maxlength="450" rows="3"></textarea></label>
            </div>
            <button class="quiz-button" type="button" id="author-remove">Xóa câu này</button>
          </section>
          <aside aria-labelledby="author-preview-title">
            <h2 id="author-preview-title">Xem trước</h2>
            <div id="author-preview">${messageView({heading:'h3'})}</div>
          </aside>
        </div>
        <div class="quiz-actions">
          <button class="quiz-button quiz-primary" id="author-save" type="button">Lưu bộ câu hỏi</button>
          <button class="quiz-button" id="author-test" type="button">Làm thử</button>
          <button class="quiz-button" id="author-export" type="button">Xuất tệp cho học sinh</button>
        </div>
        <p id="author-notice" role="status"></p>
      </div>
      <noscript><p>Bật JavaScript để soạn câu hỏi.</p></noscript>
    </section>
  `,
};
