export default {
  title: 'Trang chủ',
  description: 'Trải nghiệm một cuộc gọi lừa đảo giả lập từ góc nhìn người bị cuốn vào câu chuyện.',
  styles: ['home.css'],
  content: `
    <section class="calif-hero" aria-labelledby="hero-title">
      <div class="calif-hero-grid" aria-hidden="true"></div>
      <div class="calif-hero-fade" aria-hidden="true"></div>
      <div class="wrap calif-container">
        <p class="calif-kicker">Lab An Toàn Số</p>
        <h1 id="hero-title">Số lạ đang gọi.<br>Bạn có nghe?</h1>
        <p class="calif-hero-lead">Một cuộc gọi lúc 9:17 khiến bạn tin rằng mình đang bảo vệ khoản tiết kiệm của gia đình.</p>
        <a class="lab-start calif-cta" href="/call-917.html">
          <span class="calif-cta-circle" aria-hidden="true">→</span>
          <span class="calif-cta-label">Bắt đầu</span>
        </a>
      </div>
    </section>

    <section class="lab-explore" aria-labelledby="explore-title">
      <div class="wrap">
        <h2 id="explore-title">Khám phá Lab An Toàn Số</h2>
        <p id="home-guest-transfer" hidden><a href="/practice.html#progress-transfer">Chuyển tiến độ đã chơi với tư cách khách</a></p>
        <div class="lab-links">
          <a href="/practice.html"><strong>Thực hành</strong><span>Khám phá các tình huống thực tế</span><b aria-hidden="true">↗</b></a>
          <a href="knowledge.html"><strong>Kiến thức</strong><span>Học cách kiểm chứng và bảo vệ thông tin cá nhân.</span><b aria-hidden="true">↗</b></a>
        </div>
      </div>
    </section>
  `,
};
