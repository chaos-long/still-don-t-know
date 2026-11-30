export default {
  title: 'Trang chủ',
  description: 'Trải nghiệm một cuộc gọi lừa đảo giả lập từ góc nhìn người bị cuốn vào câu chuyện.',
  styles: ['home.css'],
  content: `
    <section class="lab-landing" aria-labelledby="hero-title">
      <div class="wrap lab-landing-grid">
        <div class="lab-intro">
          <p class="lab-kicker"><span aria-hidden="true"></span> Lab An Toàn Số</p>
          <h1 id="hero-title">Số lạ đang gọi.<br><em>Bạn có nghe?</em></h1>
          <p class="lab-lead">Một cuộc gọi lúc 9:17 khiến bạn tin rằng mình đang bảo vệ khoản tiết kiệm của gia đình.</p>
          <div class="lab-actions">
            <a class="lab-start" href="call-917.html">Bắt đầu <span aria-hidden="true">→</span></a>
          </div>
        </div>

        <div class="lab-art" aria-hidden="true">
          <div class="lab-folder"></div><div class="lab-log"><i></i><i></i><i></i></div>
          <div class="lab-paper">
            <span>HỒ SƠ TÌNH HUỐNG</span>
            <strong>Cuộc gọi<br>lúc 9:17</strong>
            <i></i><i></i><i></i>
          </div>
          <div class="lab-phone">
            <span class="lab-phone-time">09:17</span>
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

    <section class="lab-explore" aria-labelledby="explore-title">
      <div class="wrap">
        <h2 id="explore-title">Khám phá Lab An Toàn Số</h2>
        <div class="lab-links">
          <a href="workspace.html"><strong>Workspace</strong><span>Tiếp tục bài đang làm.</span><b aria-hidden="true">↗</b></a>
          <a href="knowledge.html"><strong>Kiến thức</strong><span>Học cách kiểm chứng và bảo vệ thông tin cá nhân.</span><b aria-hidden="true">↗</b></a>
          <a href="creator.html"><strong>Tạo màn chơi</strong><span>Viết và chia sẻ tình huống của riêng bạn.</span><b aria-hidden="true">↗</b></a>
        </div>
      </div>
    </section>
  `,
};
