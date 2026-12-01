export default {
  title: 'Trang chủ',
  description: 'Trải nghiệm một tình huống giả danh công an từ góc nhìn học sinh và gia đình.',
  styles: ['home.css'],
  content: `
    <section class="calif-hero" aria-labelledby="hero-title">
      <div class="calif-hero-grid" aria-hidden="true"></div>
      <div class="calif-hero-fade" aria-hidden="true"></div>
      <div class="wrap calif-container">
        <p class="calif-kicker">Lab An Toàn Số</p>
        <h1 id="hero-title">Một cuộc gọi.<br>Hai nỗi sợ.</h1>
        <p class="calif-hero-lead">Một học sinh nhận cuộc gọi lạ. Cùng lúc đó, gia đình nhận được một yêu cầu khiến họ không kịp bình tĩnh.</p>
        <a class="lab-start calif-cta" href="/cuoc-goi-im-lang.html">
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
