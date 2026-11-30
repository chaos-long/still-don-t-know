export default {
  title: 'Workspace',
  description: 'Chọn bài thực hành và xem tiến độ.',
  scripts: ['workspace.js'],
  content: `
    <section class="page-intro" aria-labelledby="workspace-heading">
      <h1 class="page-heading" id="workspace-heading">Workspace</h1>
      <p class="page-lead">Chọn tình huống để chơi hoặc tiếp tục từ mốc đã lưu.</p>
    </section>
    <section class="wrap learning-section">
      <p id="workspace-status" role="status">Đang tải tiến độ…</p>
      <ul class="learning-list" id="workspace-games" aria-label="Các bài thực hành"></ul>
      <section id="progress-transfer" aria-labelledby="transfer-title" hidden>
        <h2 id="transfer-title">Tiến độ của khách</h2>
        <p>Chọn từng trò chơi để chuyển tiến độ trên trình duyệt này vào tài khoản.</p>
        <ul class="learning-list" id="guest-games"></ul>
      </section>
    </section>
  `,
};
