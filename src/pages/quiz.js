import {messageView} from './quiz-message.js';

export default {
  title: 'Kiểm tra kiến thức',
  description: 'Đọc tin nhắn giả định và phân loại từng tình huống là lừa đảo hay an toàn.',
  styles: ['story-player.css', 'quiz.css'],
  scripts: ['quiz-bank.js', 'quiz.js'],
  content: `
    <section class="wrap quiz-page" aria-labelledby="quiz-title">
      <h1 class="page-heading" id="quiz-title">Kiểm tra kiến thức</h1>
      <div class="quiz-panel" id="quiz" hidden>
        <div id="quiz-setup">
          <p>Đọc từng tin nhắn giả định và chọn <strong>Lừa đảo</strong> hoặc <strong>An toàn</strong>.</p>
          <label for="quiz-set">Bộ câu hỏi</label>
          <select class="quiz-input" id="quiz-set"><option value="">Ngân hàng gốc · 10 câu mỗi lượt</option></select>
          <div class="quiz-actions">
            <button class="quiz-button quiz-primary" type="button" id="quiz-start">Bắt đầu kiểm tra</button>
            <a class="quiz-button" href="creator.html">Tạo bộ câu hỏi</a>
            <label class="quiz-button quiz-file">Nhập bộ câu hỏi<input type="file" id="quiz-import" accept=".json,application/json"></label>
          </div>
          <p id="quiz-notice" role="status"></p>
        </div>
        <div id="quiz-round" hidden>
          <label for="quiz-progress" id="quiz-position"></label>
          <progress id="quiz-progress"></progress>
          ${messageView({focus: true})}
          <div class="quiz-actions" id="quiz-choices">
            <button type="button" class="quiz-button" data-answer="scam">Lừa đảo</button>
            <button type="button" class="quiz-button" data-answer="safe">An toàn</button>
          </div>
          <div class="quiz-feedback" id="quiz-feedback" hidden>
            <h3 id="quiz-verdict" tabindex="-1"></h3>
            <p id="quiz-explanation"></p>
            <button class="quiz-button quiz-primary" type="button" id="quiz-next">Câu tiếp theo</button>
          </div>
        </div>
        <div class="quiz-result" id="quiz-result" hidden>
          <h2 id="quiz-result-title" tabindex="-1">Kết quả của bạn</h2>
          <p class="quiz-score" id="quiz-score"></p>
          <div class="quiz-actions">
            <button class="quiz-button quiz-primary" type="button" id="quiz-retry">Làm lại</button>
            <button class="quiz-button" type="button" id="quiz-other">Chọn bộ câu hỏi</button>
            <a class="quiz-button" href="index.html">Về trang chủ</a>
          </div>
        </div>
      </div>
      <noscript><p>Bật JavaScript để làm bài kiểm tra.</p></noscript>
    </section>
  `,
};
