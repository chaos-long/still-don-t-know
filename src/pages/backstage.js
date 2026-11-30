const title = 'Thẻ hậu trường';
const description = 'Một cuộc gọi về đêm văn nghệ. Kiểm tra lời người gọi và quyết định ai được quyền xem thẻ hậu trường.';

export default {
  title,
  description,
  styles: ['backstage.css'],
  scripts: ['backstage.js'],
  content: `
    <section class="bs-game" aria-label="${title}">
      <header class="bs-top">
        <a href="practice.html">← Thực hành</a>
        <span>${title}</span>
        <button type="button" id="bs-sound" aria-pressed="false" hidden>Âm thanh</button>
      </header>
      <div class="bs-stage" id="bs-stage">
        <h1>${title}</h1>
        <p>${description}</p>
        <noscript><p>Bật JavaScript để chơi tình huống này.</p></noscript>
      </div>
    </section>

    <template id="bs-call">
      <p class="bs-act">01 / 05 · Cuộc gọi</p>
      <div class="bs-ring" aria-hidden="true">☎</div>
      <h1 tabindex="-1">Số lạ đang gọi</h1>
      <p>Đêm văn nghệ sắp mở cửa. Bạn đang giữ thẻ hậu trường của nhóm khi điện thoại reo.</p>
      <div class="bs-actions">
        <button type="button" data-go="request" data-call="answer">Nghe máy</button>
        <button type="button" data-go="request" data-call="decline">Từ chối cuộc gọi</button>
      </div>
    </template>

    <template id="bs-request">
      <p class="bs-act">02 / 05 · Yêu cầu</p>
      <h1 tabindex="-1">Họ cần xem thẻ của bạn</h1>
      <p id="bs-request-context"></p>
      <div class="bs-pass">
        <span>Đêm văn nghệ</span>
        <strong>Thẻ hậu trường</strong>
        <span>Thẻ mẫu · Nhóm ánh sáng</span>
      </div>
      <div class="bs-actions">
        <button type="button" data-go="reflect" data-verify="yes">Kiểm tra bảng tin của trường</button>
        <button type="button" data-go="reflect" data-verify="no">Tiếp tục với thông tin đang có</button>
      </div>
    </template>

    <template id="bs-reflect">
      <p class="bs-act">03 / 05 · Góc nhìn</p>
      <h1 tabindex="-1">Dừng lại một nhịp</h1>
      <div class="bs-reflection" id="bs-reflection" aria-live="polite">
        <span id="bs-card-count"></span>
        <h2 id="bs-card-title"></h2>
        <p id="bs-card-copy"></p>
      </div>
      <div class="bs-pager">
        <button type="button" id="bs-prev" aria-label="Góc nhìn trước">←</button>
        <span>Vuốt hoặc dùng mũi tên</span>
        <button type="button" id="bs-next" aria-label="Góc nhìn tiếp theo">→</button>
      </div>
      <div class="bs-actions"><button type="button" data-go="confirm">Đến quyết định</button></div>
    </template>

    <template id="bs-confirm">
      <p class="bs-act">04 / 05 · Quyết định</p>
      <h1 tabindex="-1">Giữ thẻ hay cấp quyền?</h1>
      <p>Đây là thẻ giả lập. Cấp quyền sẽ cho người lạ xem thẻ trong trò chơi.</p>
      <div class="bs-actions">
        <button type="button" data-go="result" data-result="kept">Giữ thẻ của nhóm</button>
        <button type="button" id="bs-hold" aria-describedby="bs-hold-help"><span>Giữ để cấp quyền</span></button>
      </div>
      <p class="bs-help" id="bs-hold-help">Giữ trong 1,5 giây. Thả sớm để hủy.</p>
      <details class="bs-alt"><summary>Dùng nút thay cho thao tác giữ</summary>
        <button type="button" data-go="result" data-result="shared">Xác nhận cấp quyền giả lập</button>
      </details>
    </template>

    <template id="bs-result">
      <p class="bs-act">05 / 05 · Nhìn lại</p>
      <h1 tabindex="-1" id="bs-result-title"></h1>
      <p id="bs-result-copy"></p>
      <div class="bs-reflection">
        <h2>Điều cần nhớ</h2>
        <p>Danh xưng và thời hạn gấp không xác minh được người gọi. Trước khi chia sẻ một quyền truy cập, hãy hỏi người phụ trách qua kênh bạn đã biết.</p>
      </div>
      <div class="bs-actions">
        <button type="button" data-go="call">Chơi lại</button>
        <a href="practice.html">Xem các tình huống</a>
      </div>
    </template>
  `,
};
