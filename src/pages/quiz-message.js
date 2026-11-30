export function messageView({ heading = 'h2' } = {}) {
  return `
    <article class="quiz-chat">
      <header class="sp-header">
        <span class="sp-avatar" data-message="initial" aria-hidden="true" style="--avatar:#f3d095"></span>
        <div class="sp-header-copy">
          <${heading} data-message="sender"></${heading}>
          <small data-message="channel"></small>
        </div>
      </header>
      <div class="sp-history">
        <p class="sp-time-label" data-message="context"></p>
        <div class="sp-message theirs"><div class="sp-bubble" data-message="message"></div></div>
      </div>
    </article>`;
}
