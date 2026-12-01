import { silentCallGame } from '../assets/game-progress-data.js';
import { silentCallMedia } from '../assets/silent-call-data.js';

export default {
  title: silentCallGame.title,
  description: 'Một cuộc gọi giả danh công an kéo học sinh và gia đình vào cùng một câu chuyện lừa đảo.',
  styles: ['story-player.css', 'cuoc-goi-im-lang.css'],
  scripts: ['cuoc-goi-im-lang.js'],
  assets: ['silent-call-data.js', 'silent-call-audio.js', 'silent-call-transfer.js', ...silentCallMedia],
  content: `
    <section class="silence-shell" aria-label="Cuộc gọi trong im lặng">
      <div class="silence-phone">
        <header class="silence-top">
          <a class="silence-exit" href="/practice.html">← <span>Thoát</span></a>
          <span class="silence-brand">MÔ PHỎNG</span>
          <div class="silence-audio" aria-label="Điều khiển âm thanh">
            <button type="button" id="silence-music" aria-pressed="true">Nhạc: Bật</button>
            <button type="button" id="silence-voice" aria-pressed="true">Giọng: Bật</button>
          </div>
        </header>
        <button type="button" id="silence-play-audio" hidden>Phát âm thanh</button>
        <p id="silence-audio-status" class="silence-audio-status" role="status"></p>
        <div id="silence-stage" class="silence-stage" aria-busy="true">
          <div class="silence-loading"><h1>Cuộc gọi trong im lặng</h1><p>Đang chuẩn bị câu chuyện…</p><noscript>Bật JavaScript để trải nghiệm tình huống này.</noscript></div>
        </div>
        <div class="silence-home" aria-hidden="true"></div>
      </div>
    </section>
  `,
};
