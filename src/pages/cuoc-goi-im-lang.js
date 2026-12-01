import { silentCallGame } from '../assets/game-progress-data.js';

export default {
  title: silentCallGame.title,
  description: 'Một cuộc gọi giả danh công an kéo học sinh và gia đình vào cùng một câu chuyện lừa đảo.',
  styles: ['cuoc-goi-im-lang.css'],
  scripts: ['cuoc-goi-im-lang.js'],
  content: `
    <section class="silence-shell" aria-label="Cuộc gọi trong im lặng">
      <div class="silence-phone">
        <header class="silence-top">
          <a class="silence-exit" href="/practice.html">← <span>Thoát</span></a>
          <span class="silence-brand">LAB AN TOÀN SỐ</span>
          <div class="silence-audio" aria-label="Điều khiển âm thanh">
            <button type="button" id="silence-music" aria-pressed="false">Nhạc: Tắt</button>
            <button type="button" id="silence-voice" aria-pressed="false">Giọng: Tắt</button>
          </div>
        </header>
        <p id="silence-audio-status" class="silence-audio-status" role="status"></p>
        <div id="silence-stage" class="silence-stage" aria-busy="true">
          <div class="silence-loading"><h1>Cuộc gọi trong im lặng</h1><p>Đang chuẩn bị câu chuyện…</p><noscript>Bật JavaScript để trải nghiệm tình huống này.</noscript></div>
        </div>
        <div class="silence-home" aria-hidden="true"></div>
      </div>
    </section>
  `,
};
