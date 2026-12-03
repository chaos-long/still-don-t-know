import { tragedyGame } from '../assets/game-progress-data.js';
import { tragedyMedia } from '../assets/bi-kich-data.js';

export default {
  title: tragedyGame.title,
  description: 'Theo chân D. từ cuộc gọi lúc 15:42 đến tin nhắn em chưa kịp gửi.',
  styles: ['story-player.css', 'cuoc-goi-im-lang.css', 'bi-kich.css'],
  scripts: ['bi-kich.js'],
  assets: ['bi-kich-data.js', 'silent-call-transfer.js', ...tragedyMedia],
  content: `
    <section class="tragedy" aria-label="Một cuộc gọi, một bi kịch">
      <header class="tragedy-top">
        <a href="/practice.html">← Thoát</a>
        <div class="tragedy-controls" aria-label="Điều khiển phát">
          <button type="button" data-music aria-pressed="true">Nhạc</button>
          <button type="button" data-voice aria-pressed="true">Giọng</button>
          <button type="button" data-pause hidden>Tạm dừng</button>
        </div>
      </header>
      <p class="silence-sr" data-audio-status role="status"></p>
      <div id="tragedy-stage" aria-busy="true"><h1>Một cuộc gọi, một bi kịch</h1><noscript>Bật JavaScript để chơi.</noscript></div>
    </section>`,
};
