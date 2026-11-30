export default {
  title: 'Trang chủ',
  description: 'Thử xử lý một tình huống lừa đảo giả lập và học cách bảo vệ mình trên mạng.',
  styles: ['home.css'],
  scripts: ['home.js'],
  content: `
    <section class="lab-landing" aria-labelledby="hero-title">
      <div class="wrap lab-landing-grid">
        <div class="lab-intro">
          <p class="lab-kicker"><span aria-hidden="true"></span> Lab An Toàn Số</p>
          <h1 id="hero-title">Số lạ đang gọi.<br><em>Bạn có nghe?</em></h1>
          <p class="lab-lead">Bạn đang đợi một đơn hàng thì số lạ gọi đến. Hãy tự quyết định cách xử lý và xem chuyện gì xảy ra.</p>
          <div class="lab-actions">
            <a class="lab-start" href="delivery-call.html" id="lab-start">Bắt đầu <span aria-hidden="true">→</span></a>
            <a class="lab-browse" href="practice.html">Xem các tình huống</a>
          </div>
        </div>

        <div class="lab-art" aria-hidden="true">
          <div class="lab-folder"></div><div class="lab-log"><i></i><i></i><i></i></div>
          <div class="lab-paper">
            <span>HỒ SƠ TÌNH HUỐNG</span>
            <strong>Cuộc gọi<br>lúc 18:42</strong>
            <i></i><i></i><i></i>
          </div>
          <div class="lab-phone">
            <span class="lab-phone-time">18:42</span>
            <div class="lab-notification">
              <span class="lab-notification-label"><b>•••</b> CUỘC GỌI</span>
              <strong>Số chưa lưu</strong>
              <span>Đang gọi đến…</span>
            </div>
          </div>
          <span class="lab-stamp">DỪNG LẠI<br>KIỂM TRA</span>
        </div>
      </div>
    </section>

    <dialog class="lab-briefing" id="lab-briefing" aria-labelledby="briefing-title">
      <form method="dialog">
        <button class="lab-close" aria-label="Quay về trang chủ">×</button>
      </form>
      <p class="lab-kicker">Cuộc gọi lúc 18:42</p>
      <h2 id="briefing-title" tabindex="-1">Điện thoại sắp reo</h2>
      <p class="lab-briefing-copy">Bạn có thể bật âm thanh ngay trong trò chơi. Mỗi lựa chọn sẽ thay đổi cách tình huống kết thúc.</p>
      <div class="lab-alert">
        <span class="lab-alert-icon" aria-hidden="true">☎</span>
        <span><strong>Cuộc gọi đến</strong><br>Số chưa xác minh</span>
      </div>
      <a class="lab-start" href="delivery-call.html">Vào tình huống <span aria-hidden="true">→</span></a>
    </dialog>

    <section class="lab-explore" aria-labelledby="explore-title">
      <div class="wrap">
        <h2 id="explore-title">Khám phá Lab An Toàn Số</h2>
        <div class="lab-links">
          <a href="practice.html"><strong>Thực hành</strong><span>Thử sức với các tình huống khác.</span><b aria-hidden="true">↗</b></a>
          <a href="knowledge.html"><strong>Kiến thức</strong><span>Học cách kiểm chứng và bảo vệ thông tin cá nhân.</span><b aria-hidden="true">↗</b></a>
          <a href="creator.html"><strong>Tạo màn chơi</strong><span>Viết và chia sẻ tình huống của riêng bạn.</span><b aria-hidden="true">↗</b></a>
        </div>
      </div>
    </section>
  `,
};
