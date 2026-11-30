export default {
  title: 'Kiểm tra kiến thức',
  description: 'Đọc tám tình huống và tập nhận ra khi nào nên mở, khi nào nên dừng lại để kiểm tra.',
  styles: ['quiz.css'],
  scripts: ['quiz.js'],
  content: `
    <section class="wrap quiz-page" aria-labelledby="quiz-title">
      <h1 class="page-heading" id="quiz-title">Kiểm tra kiến thức</h1>
      <p class="quiz-intro">Đọc từng tình huống. Bạn sẽ mở nội dung hay bỏ qua để kiểm tra trước?</p>
      <div class="quiz-panel" id="quiz" hidden>
        <div id="quiz-round">
          <label for="quiz-progress" id="quiz-position"></label>
          <progress id="quiz-progress"></progress>
          <article class="quiz-scenario" aria-labelledby="quiz-question">
            <p class="quiz-channel" id="quiz-channel"></p>
            <h2 id="quiz-question" tabindex="-1"></h2>
            <p id="quiz-message"></p>
          </article>
          <div class="quiz-actions" id="quiz-choices">
            <button type="button" class="quiz-button" data-answer="open">Mở nội dung</button>
            <button type="button" class="quiz-button" data-answer="skip">Bỏ qua và kiểm tra</button>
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
          <p>Khi một tin nhắn khiến bạn phải hành động ngay, hãy dừng lại và xác minh qua kênh bạn đã biết.</p>
          <div class="quiz-actions">
            <button class="quiz-button quiz-primary" type="button" id="quiz-retry">Làm lại</button>
            <a class="quiz-button" href="index.html">Về trang chủ</a>
          </div>
        </div>
      </div>
      <noscript><p>Bật JavaScript để làm bài kiểm tra.</p></noscript>
    </section>
  `,
};
