import { call917Game } from '../assets/game-progress-data.js';
import call917 from './call-917.js';

export default {
  title: 'Thực hành',
  description: 'Khám phá các tình huống thực tế và tiếp tục từ mốc đã lưu.',
  styles: ['practice.css'],
  scripts: ['practice.js'],
  content: `
    <section class="wrap practice-page" aria-labelledby="practice-heading">
      <div class="practice-intro">
        <h1 class="page-heading" id="practice-heading">Thực hành</h1>
        <p>Khám phá các tình huống thực tế</p>
      </div>
      <article class="practice-card" data-game-id="${call917Game.id}" aria-labelledby="practice-game-title">
        <div class="practice-card-copy">
          <h2 id="practice-game-title">${call917.title}</h2>
          <p>${call917.description}</p>
        </div>
        <div class="practice-card-actions">
          <div class="practice-status"><span>Tiến độ</span><output id="practice-progress">Chưa bắt đầu</output></div>
          <a class="button button-primary" href="/${call917Game.id}.html" id="practice-play">Bắt đầu</a>
        </div>
        <div class="practice-message" id="practice-sync-panel" hidden>
          <p role="status" id="practice-sync-status"></p>
          <button class="button practice-secondary" type="button" id="practice-sync">Thử đồng bộ</button>
        </div>
      </article>
      <section class="practice-transfer" id="progress-transfer" aria-labelledby="transfer-title" hidden>
        <div>
          <h2 id="transfer-title">Tiến độ của khách</h2>
          <p id="practice-guest-progress"></p>
        </div>
        <button class="button practice-secondary" type="button" id="practice-transfer">Chuyển tiến độ</button>
      </section>
    </section>
  `,
};
