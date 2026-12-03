import { call917Game, silentCallGame, tragedyGame } from '../assets/game-progress-data.js';
import tragedy from './mot-cuoc-goi-mot-bi-kich.js';
import call917 from './call-917.js';
import silentCall from './cuoc-goi-im-lang.js';

const card = (game, page, legacy = false) => `
  <article class="practice-card" data-game-id="${game.id}" aria-labelledby="${game.id}-title">
    <div class="practice-card-copy"><h2 id="${game.id}-title">${game.title}</h2><p>${page.description}</p></div>
    <div class="practice-card-actions">
      <div class="practice-status"><span>Tiến độ</span><output data-progress ${legacy ? 'id="practice-progress"' : ''}>Chưa bắt đầu</output></div>
      <a class="button button-primary" href="/${game.id}.html" data-play ${legacy ? 'id="practice-play"' : ''}>Bắt đầu</a>
    </div>
    <div class="practice-message" data-sync-panel ${legacy ? 'id="practice-sync-panel"' : ''} hidden>
      <p role="status" data-sync-status ${legacy ? 'id="practice-sync-status"' : ''}></p>
      <button class="button practice-secondary" type="button" data-sync ${legacy ? 'id="practice-sync"' : ''}>Thử đồng bộ</button>
    </div>
  </article>`;

const transfer = (game, legacy = false) => `
  <div class="practice-transfer-item" data-transfer-game="${game.id}" hidden>
    <div><h3>${game.title}</h3><p data-guest-progress ${legacy ? 'id="practice-guest-progress"' : ''}></p></div>
    <button class="button practice-secondary" type="button" data-transfer ${legacy ? 'id="practice-transfer"' : ''}>Chuyển tiến độ</button>
  </div>`;

export default {
  title: 'Thực hành',
  description: 'Khám phá các tình huống thực tế và tiếp tục từ mốc đã lưu.',
  styles: ['practice.css'],
  scripts: ['practice.js'],
  content: `
    <section class="wrap practice-page" aria-labelledby="practice-heading">
      <div class="practice-intro"><h1 class="page-heading" id="practice-heading">Thực hành</h1><p>Khám phá các tình huống thực tế</p></div>
      <div class="practice-cards">${card(tragedyGame, tragedy)}${card(silentCallGame, silentCall)}${card(call917Game, call917, true)}</div>
      <section class="practice-transfer" id="progress-transfer" aria-labelledby="transfer-title" hidden>
        <h2 id="transfer-title">Tiến độ của khách</h2>${transfer(tragedyGame)}${transfer(silentCallGame)}${transfer(call917Game, true)}
      </section>
    </section>
  `,
};
