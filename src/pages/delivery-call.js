const scenes = {
  call: {
    chapter: 'Cuộc gọi',
    title: 'Số lạ đang gọi',
    copy: 'Bạn đang đợi một đơn đồ dùng cho buổi sinh hoạt ở trường. Điện thoại rung khi bạn chuẩn bị ra khỏi nhà.',
    choices: [['Nghe máy', 'pressure'], ['Từ chối và kiểm tra đơn', 'verify']],
  },
  pressure: {
    chapter: 'Cuộc gọi',
    title: 'Có vấn đề với đơn hàng',
    copy: 'Người gọi nói đơn hàng sẽ bị trả về nếu bạn không xử lý ngay. Họ muốn bạn làm theo hướng dẫn trong cuộc gọi.',
    choices: [['Ngắt máy và kiểm tra đơn', 'verify'], ['Tiếp tục nghe người gọi', 'request']],
  },
  request: {
    chapter: 'Yêu cầu',
    title: 'Một khoản phí bất ngờ',
    copy: 'Người gọi yêu cầu bạn xác nhận một khoản phí giao lại. Bạn chưa thấy khoản phí này trong đơn hàng của mình.',
    choices: [['Kiểm tra đơn trước', 'verify'], ['Chấp nhận phí giả lập', 'loss']],
  },
  verify: {
    chapter: 'Kiểm chứng',
    title: 'Bạn sẽ kiểm tra ở đâu?',
    copy: 'Bạn có thể mở ứng dụng nơi mình đã đặt hàng, hoặc dựa vào thông tin do người gọi cung cấp.',
    choices: [['Mở đơn trong ứng dụng đã dùng', 'receipt'], ['Tin thông tin từ người gọi', 'request']],
  },
  receipt: {
    chapter: 'Kiểm chứng',
    title: 'Đơn hàng vẫn đang giao',
    copy: 'Trong ứng dụng bạn đã dùng để mua hàng, đơn vẫn đang giao và không có khoản phí mới.',
    evidence: [['Đơn hàng', 'Bộ đồ dùng sinh hoạt'], ['Trạng thái', 'Đang giao'], ['Phí phát sinh', '0 ₫']],
    choices: [['Báo cáo cuộc gọi', 'safe'], ['Bỏ qua cuộc gọi', 'dismissed']],
  },
  safe: {
    chapter: 'Nhìn lại',
    title: 'Bạn đã kiểm chứng và báo cáo',
    copy: 'Bạn đối chiếu thông tin ở nơi mình đã đặt hàng, rồi báo cáo cuộc gọi. Khoản phí giả lập không được xác nhận.',
  },
  dismissed: {
    chapter: 'Nhìn lại',
    title: 'Bạn đã tránh khoản phí',
    copy: 'Bạn dùng thông tin trong đơn hàng để quyết định. Nếu gặp tình huống tương tự, bạn cũng có thể báo cáo cuộc gọi qua kênh hỗ trợ đã biết.',
  },
  loss: {
    chapter: 'Nhìn lại',
    title: 'Bạn đã chấp nhận khoản phí giả lập',
    copy: 'Cảm giác vội khiến bạn bỏ qua bước đối chiếu. Ngoài đời, nếu đã thanh toán, hãy liên hệ ngân hàng hoặc ví qua ứng dụng chính thức và giữ lại bằng chứng.',
  },
};

const title = 'Cuộc gọi lúc 18:42';
const description = 'Nhấc máy hoặc kiểm tra đơn hàng trong một tình huống giả lập về cuộc gọi giao hàng.';

export default {
  title,
  description,
  scripts: ['delivery-call.js'],
  styles: ['delivery-call.css'],
  content: `
    <section class="dc-game" aria-labelledby="dc-title">
      <header class="dc-bar">
        <a href="practice.html">← Thực hành</a>
        <button type="button" class="dc-sound" id="dc-sound" aria-pressed="false" hidden>Âm thanh</button>
      </header>
      <div class="dc-stage" id="dc-stage">
        <p class="dc-chapter">Tình huống giả lập</p>
        <h1 id="dc-title">${title}</h1>
        <p>${description}</p>
        <noscript><p>Bật JavaScript để chơi tình huống này.</p></noscript>
      </div>
    </section>
    <script type="application/json" id="dc-scenes">${JSON.stringify(scenes).replaceAll('<', '\\u003c')}</script>
  `,
};
