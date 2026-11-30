export default {
  title: 'Kiểm tra kiến thức',
  description: 'Đọc tin nhắn giả định và phân loại từng tình huống là lừa đảo hay an toàn.',
  styles: ['story-player.css', 'quiz.css'],
  scripts: ['quiz-bank.js', 'quiz.js'],
  content: `
    <section class="wrap quiz-page" aria-labelledby="quiz-title">
      <a class="quiz-return" href="/knowledge.html">← Kiến thức</a>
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
          <button class="quiz-button" id="quiz-retry-sync" type="button" hidden>Thử đồng bộ</button>
          <section class="learning-section" aria-labelledby="quiz-active-title">
            <h2 id="quiz-active-title">Lượt đang làm</h2>
            <p id="quiz-active-empty" hidden>Chưa có lượt đang làm.</p>
            <ul class="learning-list quiz-history" id="quiz-active"></ul>
            <button class="quiz-button" id="quiz-active-more" type="button" hidden>Xem thêm</button>
          </section>
          <section aria-labelledby="quiz-history-title">
            <h2 id="quiz-history-title">Lịch sử làm bài</h2>
            <p id="quiz-completed-empty" hidden>Chưa có lượt đã hoàn thành.</p>
            <ul class="learning-list quiz-history" id="quiz-completed"></ul>
            <button class="quiz-button" id="quiz-completed-more" type="button" hidden>Xem thêm</button>
          </section>
        </div>
        <div id="quiz-round" class="sp-player" hidden>
          <div class="sp-shell" data-view="chat">
            <aside class="sp-inbox">
              <div class="sp-inbox-heading"><div><h1>Tin nhắn</h1><p id="quiz-round-title"></p></div><a class="quiz-exit" href="/knowledge.html">Thoát</a></div>
              <div class="sp-rows">
                <button type="button" class="sp-row active" id="quiz-open-chat" aria-current="true">
                  <span class="sp-avatar" data-message="initial" aria-hidden="true" style="--avatar:#f3d095"></span>
                  <span class="sp-row-copy"><strong data-message="sender"></strong><small data-message="message"></small></span>
                  <span class="sp-row-tail"><time id="quiz-arrived"></time></span>
                </button>
              </div>
            </aside>
            <section class="sp-conversation" aria-label="Tin nhắn trắc nghiệm">
              <header class="sp-header">
                <button type="button" class="sp-back" id="quiz-back" aria-label="Về danh sách tin nhắn">‹</button>
                <span class="sp-avatar" data-message="initial" aria-hidden="true" style="--avatar:#f3d095"></span>
                <div class="sp-header-copy">
                  <strong id="quiz-question" tabindex="-1" data-message="sender"></strong>
                  <small data-message="channel"></small>
                </div>
                <a class="sp-exit quiz-exit" href="/knowledge.html">Thoát</a>
              </header>
              <div class="sp-history" tabindex="0" aria-label="Nội dung tin nhắn">
                <p class="sp-time-label" data-message="context"></p>
                <div class="sp-message theirs"><div class="sp-bubble" data-message="message"></div></div>
                <div id="quiz-reply" class="sp-message mine" hidden><div class="sp-bubble"></div></div>
              </div>
              <div class="sp-action-tray">
                <div class="quiz-round-progress"><label for="quiz-progress" id="quiz-position"></label><progress id="quiz-progress"></progress></div>
                <div class="sp-choices" id="quiz-choices">
                  <button type="button" data-answer="scam">Lừa đảo</button>
                  <button type="button" data-answer="safe">An toàn</button>
                </div>
                <p id="quiz-sync-status" class="sp-tray-hint" role="status"></p>
                <button type="button" id="quiz-retry-answer" hidden>Thử lưu câu trả lời</button>
                <div class="sp-end" id="quiz-feedback" hidden>
                  <strong id="quiz-verdict" tabindex="-1"></strong>
                  <p id="quiz-explanation"></p>
                  <button type="button" id="quiz-next">Câu tiếp theo</button>
                </div>
              </div>
            </section>
          </div>
        </div>
        <div class="quiz-result" id="quiz-result" hidden>
          <h2 id="quiz-result-title" tabindex="-1">Kết quả của bạn</h2>
          <p class="quiz-score" id="quiz-score"></p>
          <div class="quiz-actions">
            <button class="quiz-button quiz-primary" type="button" id="quiz-retry">Làm lại</button>
            <button class="quiz-button" type="button" id="quiz-other">Chọn bộ câu hỏi</button>
          </div>
          <ol class="quiz-review" id="quiz-review"></ol>
        </div>
      </div>
      <noscript><p>Bật JavaScript để làm bài kiểm tra.</p></noscript>
    </section>
  `,
};
