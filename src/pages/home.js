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
          <h1 id="hero-title">Một tin nhắn.<br><em>Bạn sẽ tin?</em></h1>
          <p class="lab-lead">Một tin nhắn tự xưng là ngân hàng vừa đến. Bạn sẽ làm gì tiếp theo? Thử xử lý tình huống và học cách nhận ra dấu hiệu lừa đảo.</p>
          <div class="lab-actions">
            <a class="lab-start" href="losemoneylosein4.html" id="lab-start">Bắt đầu <span aria-hidden="true">→</span></a>
            <a class="lab-browse" href="practice.html">Xem các tình huống</a>
          </div>
        </div>

        <div class="lab-art" aria-hidden="true">
          <div class="lab-folder"></div><div class="lab-log"><i></i><i></i><i></i></div>
          <div class="lab-paper">
            <span>HỒ SƠ TÌNH HUỐNG</span>
            <strong>Tiền mất<br>tật mang</strong>
            <i></i><i></i><i></i>
          </div>
          <div class="lab-phone">
            <span class="lab-phone-time">09:41</span>
            <div class="lab-notification">
              <span class="lab-notification-label"><b>•••</b> TIN NHẮN</span>
              <strong>Người gửi lạ</strong>
              <span>Có một yêu cầu xác minh giao dịch.</span>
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
      <p class="lab-kicker">Tiền mất tật mang</p>
      <h2 id="briefing-title" tabindex="-1">Bạn có một tin nhắn mới</h2>
      <p class="lab-briefing-copy">Trong tình huống này, bạn sẽ quyết định cách trả lời khi một người lạ tự xưng là nhân viên ngân hàng. Hãy để ý những chi tiết khiến bạn muốn kiểm tra lại.</p>
      <div class="lab-alert">
        <span class="lab-alert-icon" aria-hidden="true">✉</span>
        <span><strong>Tin nhắn đến</strong><br>Người gửi chưa xác minh</span>
      </div>
      <a class="lab-start" href="losemoneylosein4.html">Mở tin nhắn <span aria-hidden="true">→</span></a>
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
