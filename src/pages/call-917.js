import { call917Game } from '../assets/game-progress-data.js';

const { title } = call917Game;
const description = 'Nhập vai người nhận cuộc gọi giả danh ngân hàng và tìm hiểu cách áp lực được tạo ra từng bước.';

const button = (label, target) => `<button type="button" data-go="${target}">${label}</button>`;
const actions = (...items) => `<div class="bs-actions">${items.join('')}</div>`;
const scene = (id, label, heading, content) => `
  <template id="bs-${id}">
    <p class="bs-act">${label}</p>
    <h1 tabindex="-1">${heading}</h1>
    ${content}
  </template>`;
const line = (speaker, words) => `<div class="call-line"${speaker === 'Bạn' ? ' data-player-line' : ''}><strong>${speaker}</strong><p>${words}</p></div>`;

export default {
  title,
  description,
  styles: ['backstage.css', 'call-917.css'],
  scripts: ['call-917.js', 'backstage.js'],
  content: `
    <section class="bs-game call-game" aria-label="${title}">
      <div class="call-phone">
        <header class="bs-top">
          <span class="call-phone-time" aria-hidden="true">09:17</span>
          <span class="call-camera" aria-hidden="true"></span>
          <button type="button" id="bs-sound" aria-pressed="false" hidden>Âm thanh</button>
        </header>
        <div class="bs-stage" id="bs-stage" data-start="intro" data-hold-duration="3000">
          <h1>${title}</h1><p>${description}</p>
          <noscript><p>Bật JavaScript để chơi tình huống này.</p></noscript>
        </div>
        <div class="call-home-indicator" aria-hidden="true"></div>
      </div>
    </section>

    ${scene('intro', '09:17 · Một ngày làm việc', 'Bạn có nghĩ mình sẽ nhận ra một cuộc gọi lừa đảo?', `
      <p class="call-delay">Đôi khi, mọi chuyện bắt đầu bằng một người nói rằng họ đang cố bảo vệ bạn.</p>
      ${actions(button('Bắt đầu trải nghiệm', 'brief'))}
    `)}
    ${scene('brief', 'Lời dẫn', 'Mọi thứ bắt đầu bằng một cuộc gọi', `
      <p>Trong câu chuyện này, bạn sẽ trải nghiệm cách một kẻ lừa đảo lợi dụng sự tin tưởng, nỗi lo và áp lực thời gian.</p>
      <p>Bật âm thanh nếu có thể. Toàn bộ ngân hàng, tài khoản và giao dịch đều là hư cấu.</p>
    `)}
    ${scene('call', '09:17 · Cuộc gọi đến', 'Số không xác định', `
      <div class="bs-ring" aria-hidden="true">☎</div>
      ${actions(
        '<button type="button" disabled><span class="call-answer-icon" aria-hidden="true">☎</span>Từ chối</button>',
        '<button type="button" data-go="bank"><span class="call-answer-icon" aria-hidden="true">☎</span>Nghe máy</button>',
      )}
    `)}
    ${scene('bank', '01 / 08 · Cuộc gọi', 'Giao dịch bất thường', `
      ${line('Nhân viên ngân hàng', 'Xin chào, tôi gọi từ bộ phận hỗ trợ của Ngân hàng An Tâm. Chúng tôi vừa ghi nhận một yêu cầu giao dịch bất thường liên quan đến tài khoản của anh/chị.')}
      ${line('Bạn', 'Tôi không thực hiện giao dịch nào cả.')}
      ${line('Nhân viên ngân hàng', 'Vâng, đó cũng là điều chúng tôi muốn xác minh. Anh/chị có thể kiểm tra ứng dụng ngân hàng của mình, nhưng trước tiên xin giữ máy để chúng tôi hỗ trợ.')}
      <p class="call-notice"><strong>Yêu cầu giao dịch đang chờ xác minh</strong><br>Trạng thái: Chưa hoàn tất</p>
      ${line('Bạn', 'Tiền trong tài khoản của tôi có sao không?')}
      ${line('Nhân viên ngân hàng', 'Hiện chúng tôi chưa thể kết luận. Thông tin trên hệ thống cho thấy tài khoản của anh/chị có liên quan đến một hồ sơ đang được điều tra. Tôi sẽ chuyển cuộc gọi đến người phụ trách.')}
      ${actions(button('Tiếp tục cuộc gọi', 'transfer'))}
    `)}
    ${scene('transfer', '09:17 · Cuộc gọi đang diễn ra', 'Đang chuyển máy…', `
      <div class="call-signal" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
      <div class="call-route" aria-hidden="true"><span>Ngân hàng An Tâm</span><i></i><span>Đường dây mới</span></div>
    `)}
    ${scene('authority', '02 / 08 · Chuyển cuộc gọi', 'Người tự xưng là cán bộ điều tra', `
      <div class="call-connected"><span aria-hidden="true"></span> Đã kết nối đường dây mới</div>
      ${line('Người tự xưng là cán bộ', 'Tài khoản của anh/chị có thể liên quan đến một vụ việc đang được xác minh.')}
      ${line('Bạn', 'Tôi không biết gì về chuyện này. Có phải nhầm lẫn không?')}
      ${line('Người tự xưng là cán bộ', 'Chúng tôi chưa nói anh/chị có lỗi. Nhưng nếu thông tin cá nhân bị người khác sử dụng, anh/chị cần phối hợp để làm rõ.')}
      <div class="call-paper"><span>TÀI LIỆU MÔ PHỎNG</span><h2>Thông báo xác minh</h2><p>Tình trạng: Đang xử lý<br>Người liên quan: Người chơi</p></div>
      ${line('Bạn', 'Tôi có thể hỏi người nhà trước không?')}
      ${line('Người tự xưng là cán bộ', 'Nếu thông tin bị chia sẻ khi chưa xác minh xong, quá trình xử lý có thể bị chậm lại. Anh/chị nên hoàn tất bước này trước.')}
      ${actions(button('Xem yêu cầu xác minh', 'form'))}
    `)}
    ${scene('form', '03 / 08 · Xác minh', 'Xác minh thông tin tài khoản', `
      <dl class="call-paper call-data"><dt>Họ tên</dt><dd>Nguyễn Minh An</dd><dt>Ngân hàng</dt><dd>Ngân hàng An Tâm</dd><dt>Tài khoản</dt><dd>•••• 2468</dd></dl>
      <p>Thông tin mẫu được tạo sẵn cho trò chơi.</p>
      ${line('Người tự xưng là cán bộ', 'Chúng tôi cần xác nhận thông tin tài khoản để phân biệt anh/chị với người đang sử dụng thông tin của anh/chị.')}
      ${line('Bạn', 'Tôi chỉ cần gửi biểu mẫu này thôi đúng không?')}
      ${line('Người tự xưng là cán bộ', 'Đúng. Sau khi xác minh, chúng tôi sẽ hướng dẫn anh/chị bảo vệ số tiền còn lại.')}
      ${actions(button('Gửi thông tin mô phỏng', 'sent'))}
    `)}
    ${scene('sent', '03 / 08 · Xác minh', 'Đã gửi', `
      <p>Dữ liệu mẫu chỉ được hiển thị trong trò chơi.</p>
    `)}
    ${scene('reflect', '04 / 08 · Nhật ký', 'Những điều bạn tự nhủ', `
      <div class="bs-reflection" id="bs-reflection" tabindex="0" aria-label="Nhật ký. Vuốt hoặc dùng phím mũi tên để đọc." aria-live="polite">
        <span id="bs-card-count"></span><p id="bs-card-copy"></p>
      </div>
      <p class="call-swipe-hint">Vuốt ngang, kéo thẻ hoặc dùng phím mũi tên</p>
      <div id="call-after-diary" hidden>
        <p>Không phải lúc nào một người cũng tin ngay từ đầu. Đôi khi, sự tin tưởng được tạo ra từng chút một.</p>
        ${actions(button('Tiếp tục', 'confirm'))}
      </div>
    `)}
    ${scene('confirm', '05 / 08 · Cuộc gọi', 'Bảo vệ số tiền?', `
      ${line('Người tự xưng là cán bộ', 'Để hoàn tất xác minh, anh/chị cần chuyển số tiền trong tài khoản sang một tài khoản được chỉ định.')}
      ${line('Bạn', 'Chuyển toàn bộ số tiền sao?')}
      ${line('Người tự xưng là cán bộ', 'Đây là bước cuối. Sau khi hoàn tất, anh/chị sẽ được hướng dẫn nhận lại tiền.')}
      <div class="call-paper call-balance"><span>Tài khoản tiết kiệm</span><strong id="call-balance">20.000.000 đồng</strong><span>Số tiền chuyển: 20.000.000 đồng</span></div>
      <p>Giao dịch giả lập. Nhấn giữ nút trong ba giây để tiếp tục.</p>
      <div class="bs-actions">
        <button type="button" id="bs-hold"><span>Nhấn và giữ để xác nhận</span></button>
      </div>
    `)}
    ${scene('result', '06 / 08 · Cuộc gọi kết thúc', 'Sự im lặng sau cuộc gọi', `
      <p>Giao dịch hoàn tất. Cuộc gọi đã kết thúc.</p>
      <p>Bạn: Tôi đã làm theo tất cả những gì họ nói.</p>
      <p class="call-notice"><strong>Thông báo từ Mẹ</strong><br>Chiều nay con có về ăn cơm không?</p>
      <p class="call-amount">0 đồng</p>
      <p>Chỉ vài phút trước, bạn tin rằng mình đang bảo vệ số tiền đó.</p>
      ${actions(button('Điều gì vừa xảy ra?', 'debrief'))}
    `)}
    ${scene('debrief', '07 / 08 · Nhìn lại', 'Bóc tách cuộc gọi', `
      <ol class="call-recap">
        <li><strong>Tạo ra nỗi lo.</strong> Tin về một giao dịch bất thường khiến bạn muốn giải quyết ngay.</li>
        <li><strong>Mượn thẩm quyền.</strong> Cuộc gọi được chuyển máy và có tài liệu kèm theo. Cả hai đều không chứng minh được danh tính.</li>
        <li><strong>Hạn chế kiểm chứng.</strong> Yêu cầu giữ kín khiến bạn khó hỏi người thân hay tổ chức thật.</li>
        <li><strong>Dẫn đi từng bước.</strong> Một biểu mẫu nhỏ khiến yêu cầu tiếp theo có vẻ như một phần của quy trình.</li>
        <li><strong>Biến chuyển tiền thành giải pháp.</strong> Lời hứa sẽ trả lại tiền là lý do để dừng lại và kiểm tra độc lập.</li>
      </ol>
      ${actions(button('Tôi có thể làm gì?', 'advice'))}
    `)}
    ${scene('advice', '08 / 08 · Nếu gặp tình huống tương tự', 'Dừng lại. Kiểm tra. Chia sẻ.', `
      <ol class="call-recap">
        <li>Ngắt cuộc gọi khi bị gây áp lực hoặc bị yêu cầu chuyển tiền, cung cấp mật khẩu hay mã OTP.</li>
        <li>Tự liên hệ qua ứng dụng, số trên thẻ ngân hàng hoặc trang chính thức mà bạn tự tìm được.</li>
        <li>Trao đổi với một người đáng tin cậy. Bạn không cần xử lý một mình.</li>
        <li>Nếu đã chuyển tiền hoặc lộ thông tin, liên hệ ngân hàng ngay để được hỗ trợ và trình báo công an.</li>
      </ol>
      <p>Bị lừa không có nghĩa là bạn kém thông minh. Kẻ lừa đảo tìm cách khiến bạn sợ hãi và không có thời gian suy nghĩ.</p>
      <div class="call-final">
        <a class="button button-primary" href="kiem-tra-kien-thuc.html">Kiểm tra kiến thức của bạn</a>
        ${actions(button('Chơi lại', 'intro'), '<a href="/practice.html">Kết thúc</a>')}
      </div>
    `)}
  `,
};
