(async () => {
  const stage = document.querySelector('#silence-stage');
  if (!stage) return;

  const [
    {
      silentCallArtwork, silentCallCheckpoint, silentCallDistressMessage, silentCallHomeMessage,
      silentCallLoss, silentCallMumReplies, silentCallNotifications, silentCallScenes, silentCallThoughts,
    },
    { createSilentCallAudio },
    { bindSilentTransfer, money, transferBalance },
    checkpoint,
  ] = await Promise.all([
    import('/assets/silent-call-data.js'),
    import('/assets/silent-call-audio.js'),
    import('/assets/silent-call-transfer.js'),
    window.labProgress.open('cuoc-goi-im-lang'),
  ]);
  const audio = createSilentCallAudio(stage);
  const phone = stage.closest('.silence-phone');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const saved = silentCallCheckpoint(checkpoint.state?.scene);
  let index = Math.max(0, silentCallScenes.findIndex(scene => scene.id === saved));
  let ringDelay, clock, unbindTransfer, stopBeats;
  let callStarted;
  const scene = () => silentCallScenes[index];

  const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const art = (name, alt = '') => `<img class="silence-art" src="/assets/${silentCallArtwork[name]}" alt="${alt}" decoding="async">`;
  const title = label => `<h1 tabindex="-1" data-focus-scene>${label}</h1>`;
  const phoneIcon = '<span class="silence-call-icon" aria-hidden="true">☎</span>';
  const next = (label, className = 'silence-primary', attributes = '') =>
    `<button type="button" class="${className}" data-action="next" ${attributes}>${label}</button>`;
  const action = (label, className, attributes) => `<div class="silence-actions">${next(label, className, attributes)}</div>`;
  const coveredPhoto = '<span class="silence-covered" aria-hidden="true"><span>▧</span></span>';
  const mumPaidMessage = { text: 'Mẹ chuyển rồi. Làm ơn nhắn cho mẹ biết con vẫn ổn.', time: '17:34' };

  function transferView(current, heading, holdLabel = 'Nhấn giữ để chuyển') {
    return `
      <div class="silence-wallet">
        <span class="silence-tag">Giao dịch mô phỏng</span>
        ${title(heading)}
        <div class="silence-ledger">
          <span>Số dư</span>
          ${transferBalance(current.paid ? 0 : current.amount)}
          <hr>
          <div class="silence-ledger-row"><span>${current.paid ? 'Đã chuyển' : 'Số tiền chuyển'}</span><strong>${money(current.amount)}</strong></div>
        </div>
        ${current.paid ? '<p class="silence-bank-state" role="status">Giao dịch mô phỏng đã hoàn tất</p>' : `
          <progress max="1" value="0" aria-hidden="true"></progress>
          <p class="silence-bank-state" id="silence-hold-instructions">Thả tay để tạm dừng. Giữ tiếp để đếm tiếp.</p>`}
      </div>
      ${current.paid ? action(current.action) : `
        <div class="silence-actions silence-transfer-actions">
          <button type="button" class="silence-primary" aria-pressed="false" aria-describedby="silence-hold-instructions" data-hold-transfer>${holdLabel}</button>
          <button type="button" class="silence-secondary" data-run-transfer>Chạm để chạy mô phỏng</button>
        </div>`}`;
  }

  function replyBubble({ text, time, missed }, revealing) {
    return `<div class="sp-message silence-mum-reply" ${revealing ? 'data-story-beat hidden' : ''}>
      <div class="sp-bubble${missed ? ' silence-missed-call' : ''}">${missed ? '<span aria-hidden="true">↙</span> ' : ''}${escape(text)}</div>
      <time class="sp-message-time">${time}</time>
    </div>`;
  }

  const views = {
    intro: ({ action: label }) => `${art('school')}
      <div class="silence-intro-copy">
        ${title('Cuộc gọi trong im lặng')}
        <p>Chiều đó, mình chỉ định về nhà như mọi ngày.</p>
        <p class="silence-content-note">Câu chuyện hư cấu có nội dung về lừa đảo và đe dọa. Bạn có thể thoát bất cứ lúc nào.</p>
        ${action(label)}
      </div>`,
    school: ({ action: label }) => `${art('school')}
      <div class="silence-lock">
        <p class="silence-date">Sau giờ học</p>
        ${title('16:47')}
        <div class="silence-notification"><span aria-hidden="true">M</span><div><strong>Mẹ</strong><p>${escape(silentCallHomeMessage)}</p></div></div>
      </div>
      ${action(label, 'silence-secondary')}`,
    ring: ({ action: label }) => `${art('school')}
      <div class="silence-ring-info">
        <div class="silence-ring-icon">${phoneIcon}</div>
        ${title('Số không xác định')}
        <p>Cuộc gọi đến</p>
      </div>
      ${action(label, 'silence-answer')}`,
    call: current => `
      <header class="silence-call-head">
        <div class="silence-connection" aria-hidden="true"></div>
        <strong>Số không xác định</strong>
        <time data-clock aria-label="Thời lượng cuộc gọi">00:00</time>
      </header>
      <div class="silence-camera-feed">${art('caller', 'Hình ảnh mô phỏng của người gọi trong trang phục kiểu sắc phục')}<span>VIDEO</span></div>
      <div class="silence-dialogue">
        <h1 class="silence-sr">Cuộc gọi đang diễn ra</h1>
        <p class="silence-caption" tabindex="-1" data-focus-scene>${escape(current.line)}</p>
        ${current.context ? `<p class="silence-call-context">${escape(current.context)}</p>` : ''}
        <div class="silence-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
      </div>
      ${action(current.action, undefined, current.kind === 'call' ? 'data-call-continue' : '')}`,
    hotel: ({ action: label }) => `${art('hotel', 'Phòng khách sạn nhỏ với chiếc cặp cạnh cửa')}
      <div class="silence-location"><time>17:16</time>${title('Trong phòng khách sạn')}</div>
      <div class="silence-hotel-copy">
        <p>Ông ấy bảo mình tới đây một mình và giữ kín chuyện này. Mình nhìn điện thoại sáng lên mấy lần mà chẳng dám mở tin nào.</p>
        <ul class="silence-notice-stack" aria-label="Thông báo chưa đọc" aria-live="polite">
          ${silentCallNotifications.map(({ from, initial, text }) => `
            <li class="silence-notification" data-story-beat data-unread="true" hidden>
              <span aria-hidden="true">${initial}</span>
              <div><strong>${from}</strong><p>${escape(text)}</p></div>
              <small>Chưa đọc</small>
            </li>`).join('')}
        </ul>
        ${action(label, undefined, 'data-reveal-next disabled')}
      </div>`,
    bank: current => transferView(current, 'Tiền tiết kiệm của mình'),
    thoughts: ({ action: label }) => `${art('hotel')}
      <section class="silence-thought-deck" data-thought-deck aria-labelledby="silence-thought-label">
        <h1 id="silence-thought-label" tabindex="-1" data-focus-scene>Trong đầu mình</h1>
        <div class="silence-thought-card" data-thought-card tabindex="0" aria-describedby="silence-thought-help">
          <div role="status" aria-atomic="true"><span class="silence-thought-position" data-thought-position>1 / ${silentCallThoughts.length}</span>
            <p data-thought-copy>${escape(silentCallThoughts[0])}</p>
          </div>
        </div>
        <div class="silence-thought-nav">
          <button type="button" data-thought-step="-1" aria-label="Suy nghĩ trước" aria-disabled="true">←</button>
          <p id="silence-thought-help">Vuốt hoặc dùng phím mũi tên</p>
          <button type="button" data-thought-step="1" aria-label="Suy nghĩ tiếp theo" aria-disabled="false">→</button>
        </div>
        ${action(label, undefined, 'data-thought-next hidden')}
      </section>`,
    photo: ({ action: label }) => `${art('hotel')}
      <div class="silence-photo-copy">
        ${title('Ảnh sắp gửi')}
        <div class="silence-camera-mask"><span aria-hidden="true">▧</span><p>Ảnh mô phỏng đã che</p></div>
        ${action(label)}
      </div>`,
    chat: current => {
      const sending = !current.sent;
      const showingTransfer = current.amount !== undefined;
      const avatar = '<span class="sp-avatar" style="--avatar:#f0dfb7" aria-hidden="true">M</span>';
      const replies = sending ? '' : silentCallMumReplies.map(reply => replyBubble(reply, current.revealReplies)).join('');
      return `<div class="sp-player silence-messages" ${showingTransfer ? 'inert' : ''}>
        <div class="sp-shell" data-view="chat">
          <aside class="sp-inbox">
            <div class="sp-inbox-heading"><div><h1>Tin nhắn</h1><p>Cuộc gọi trong im lặng</p></div><a href="/practice.html">Thoát</a></div>
            <div class="sp-rows">
              <button type="button" class="sp-row active" data-action="open-chat" aria-current="true">${avatar}
                <span class="sp-row-copy"><strong>Mẹ</strong><small>${escape(sending ? silentCallHomeMessage : silentCallDistressMessage)}</small></span>
                <span class="sp-row-tail"><time>${sending ? '16:47' : '17:26'}</time></span>
              </button>
            </div>
          </aside>
          <section class="sp-conversation" aria-label="Cuộc trò chuyện với mẹ">
            <header class="sp-header">
              <button type="button" class="sp-back" data-action="inbox" aria-label="Về danh sách tin nhắn">‹</button>
              ${avatar}<div class="sp-header-copy"><strong tabindex="-1" ${showingTransfer ? '' : 'data-focus-scene'}>Mẹ</strong></div>
              <a class="sp-exit" href="/practice.html">Thoát</a>
            </header>
            <div class="sp-history" role="log" aria-label="Lịch sử tin nhắn" tabindex="0">
              <div class="sp-time-label">16:47</div>
              <div class="sp-message"><div class="sp-bubble">${escape(silentCallHomeMessage)}</div></div>
              <div class="sp-time-label">17:26</div>
              <div class="sp-message mine"><div class="sp-bubble">${escape(silentCallDistressMessage)}</div></div>
              <div class="sp-message grouped mine">
                ${sending || showingTransfer ? `<div class="silence-attachment">${coveredPhoto}<span>Ảnh đã che</span></div>` :
                  `<button type="button" class="silence-attachment" data-action="open-photo">${coveredPhoto}<span>Xem ảnh đã che</span></button>`}
                <span class="sp-message-time">${sending ? 'Chưa gửi' : '17:26'}</span>
              </div>
              ${replies}
              ${current.paid ? replyBubble(mumPaidMessage) : ''}
            </div>
            ${showingTransfer ? '' : `<div class="sp-action-tray">${next(current.action, '', current.revealReplies ? 'data-reveal-next disabled' : '')}</div>`}
          </section>
        </div>
        ${sending || showingTransfer ? '' : `<dialog class="sp-dialog" aria-label="Ảnh trong tin nhắn"><div class="sp-modal-content">
          <h2>Ảnh đã che</h2>${coveredPhoto}<p>Ảnh này thuộc tình huống mô phỏng.</p>
          <form method="dialog"><button type="submit" class="sp-modal-done">Đóng</button></form>
        </div></dialog>`}
      </div>
      ${showingTransfer ? `<div class="silence-transfer-layer">
        <section class="silence-transfer-phone" aria-label="Giao dịch của mẹ">
          ${transferView(current, 'Giao dịch của mẹ', 'Nhấn giữ để xem giao dịch')}
        </section>
      </div>` : ''}`;
    },
    reunion: ({ action: label }) => `
      <div class="silence-reunion-copy">
        <p class="silence-time">Tối hôm đó</p>
        ${title('Con về rồi.')}
        <p>Mẹ đón mình về nhà. Mãi đến lúc ngồi cạnh mẹ, mình mới kể được chuyện đã xảy ra trong căn phòng đó.</p>
        ${action(label)}
      </div>`,
    loss: ({ action: label }) => `
      <span class="silence-tag">Hai giao dịch mô phỏng</span>
      ${title('Tiền đã đi đâu?')}
      <div class="silence-ledger silence-loss-ledger">
        <div class="silence-ledger-row"><span>Từ em</span><strong>${money(silentCallLoss.student)}</strong></div>
        <div class="silence-ledger-row"><span>Từ gia đình</span><strong>${money(silentCallLoss.parent)}</strong></div>
        <hr>
        <span>Tổng số tiền đã mất</span>
        <strong class="silence-total">${money(silentCallLoss.student + silentCallLoss.parent)}</strong>
      </div>
      <p>Mình đã về nhà an toàn. Hai khoản tiền đã vào tay kẻ lừa đảo.</p>
      ${action(label)}`,
    debrief: () => `
      ${title('Nhìn lại cuộc gọi')}
      <ol class="silence-lessons">
        <li><strong>Lời cáo buộc.</strong> Người gọi nhắc đến một vụ án để mình thấy phải làm gì đó ngay. Một bộ sắc phục trong video không chứng minh được danh tính.</li>
        <li><strong>Ba tin chưa đọc.</strong> Bạn, cô giáo và mẹ đều đang tìm mình. Khi không dám trả lời, mình cũng mất cơ hội hỏi ý kiến người khác.</li>
        <li><strong>Tấm ảnh gửi về.</strong> Mẹ sợ con gặp nguy hiểm nên không còn nhiều thời gian để nghĩ. Tin nhắn từ tài khoản quen thuộc vẫn cần được kiểm tra qua một kênh khác.</li>
      </ol>
      <h2>Nếu chuyện này xảy ra với bạn</h2>
      <ul class="silence-lessons">
        <li>Công an không yêu cầu chuyển tiền để chứng minh vô tội. Hãy ngắt cuộc gọi gây áp lực và liên hệ một người lớn mà bạn tin tưởng.</li>
        <li>Khi nhận tin cầu cứu, thử liên hệ qua số quen thuộc, hỏi trường hoặc người thân và báo công an để xác minh trước khi chuyển tiền.</li>
        <li>Nếu đã chuyển tiền, liên hệ ngay với ngân hàng và báo công an. Giữ lại tin nhắn và chứng từ giao dịch.</li>
      </ul>
      <p class="silence-reassure">Bị lừa không phải lỗi của nạn nhân. Bạn có thể nhờ người khác giúp, kể cả khi đã làm theo lời người gọi.</p>
      <p class="silence-source">Câu chuyện hư cấu dựa trên <a href="https://www.vietnam.vn/canh-bao-thu-doan-lua-dao-gia-danh-cong-an-dan-dung-bat-coc-hoc-sinh-de-chiem-doat-tien" target="_blank" rel="noopener noreferrer">bản tin của Báo An Giang</a>. Trong vụ được đưa tin, gia đình báo công an trước khi chuyển tiền. <a href="https://bocongan.gov.vn/bai-viet/canh-bao-thu-doan-lua-dao-bat-coc-online-nham-vao-nguoi-tre-1793524412" target="_blank" rel="noopener noreferrer">Xem cảnh báo của Bộ Công an.</a></p>
      <div class="silence-actions"><button type="button" class="silence-primary" data-action="restart">Chơi lại</button><a class="silence-secondary" href="/practice.html">Về Thực hành</a></div>`,
  };

  function scheduleRing() {
    clearTimeout(ringDelay);
    if (scene().kind === 'school' && !document.hidden) {
      ringDelay = setTimeout(() => advance(), 2200);
    }
  }

  function revealStoryBeats(delays) {
    const events = new AbortController();
    const beats = [...stage.querySelectorAll('[data-story-beat]')];
    const continueButton = stage.querySelector('[data-reveal-next]');
    const history = stage.querySelector('.sp-history');
    let cursor = 0;
    let timer;

    function schedule() {
      clearTimeout(timer);
      if (document.hidden || cursor >= beats.length) return;
      timer = setTimeout(() => {
        const stickToBottom = history && history.scrollHeight - history.scrollTop - history.clientHeight < 80;
        beats[cursor].hidden = false;
        if (stickToBottom) history.scrollTop = history.scrollHeight;
        audio.cue('message');
        cursor++;
        if (cursor === beats.length) continueButton.disabled = false;
        schedule();
      }, delays[cursor]);
    }

    document.addEventListener('visibilitychange', schedule, { signal: events.signal });
    schedule();
    return () => { clearTimeout(timer); events.abort(); };
  }

  function bindThoughtDeck() {
    const deck = stage.querySelector('[data-thought-deck]');
    const card = deck.querySelector('[data-thought-card]');
    const copy = card.querySelector('[data-thought-copy]');
    const position = card.querySelector('[data-thought-position]');
    const back = deck.querySelector('[data-thought-step="-1"]');
    const forward = deck.querySelector('[data-thought-step="1"]');
    const continueButton = deck.querySelector('[data-thought-next]');
    const last = silentCallThoughts.length - 1;
    let page = 0;
    let pointer;
    let animation;

    function move(step) {
      const target = Math.max(0, Math.min(last, page + step));
      if (target === page) return;
      page = target;
      copy.textContent = silentCallThoughts[page];
      position.textContent = (page + 1) + ' / ' + silentCallThoughts.length;
      back.setAttribute('aria-disabled', String(page === 0));
      forward.setAttribute('aria-disabled', String(page === last));
      continueButton.hidden = page !== last;
      if (!reducedMotion.matches) {
        animation?.cancel();
        animation = copy.animate([
          { transform: `translateX(${16 * step}px)`, opacity: .35 },
          { transform: 'translateX(0)', opacity: 1 },
        ], { duration: 240, easing: 'ease-out' });
      }
    }

    back.addEventListener('click', () => move(-1));
    forward.addEventListener('click', () => move(1));
    deck.addEventListener('keydown', event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      move(event.key === 'ArrowRight' ? 1 : -1);
      if (continueButton.hidden && document.activeElement === continueButton) card.focus();
    });
    card.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
      card.setPointerCapture(event.pointerId);
    });
    card.addEventListener('pointerup', event => {
      if (pointer?.id !== event.pointerId) return;
      const dx = event.clientX - pointer.x;
      const dy = event.clientY - pointer.y;
      pointer = undefined;
      if (Math.abs(dx) >= 36 && Math.abs(dx) > Math.abs(dy) * 1.2) move(dx < 0 ? 1 : -1);
    });
    for (const type of ['pointercancel', 'lostpointercapture']) {
      card.addEventListener(type, () => { pointer = undefined; });
    }
  }

  function render({ previous, focus = true, save = true } = {}) {
    const current = scene();
    clearTimeout(ringDelay);
    clearInterval(clock);
    stopBeats?.();
    stopBeats = undefined;
    unbindTransfer?.();
    unbindTransfer = undefined;
    const onCall = current.kind === 'call' || current.kind === 'reply';
    if (onCall && callStarted == null) callStarted = Date.now();
    if (current.kind === 'intro' || current.kind === 'school') callStarted = undefined;

    stage.dataset.scene = current.id;
    stage.dataset.kind = current.kind;
    stage.toggleAttribute('data-transfer-overlay', current.kind === 'chat' && current.amount !== undefined);
    const transitions = { incoming: 'answer', 'student-thoughts': 'shutter', 'student-chat': 'message' };
    stage.dataset.transition = transitions[previous] || '';
    phone.classList.toggle('is-ringing', current.kind === 'ring');
    const body = onCall ? views.call(current) : views[current.kind](current);
    stage.innerHTML = `<div class="silence-scene">${body}</div>`;
    stage.classList.toggle('is-reply', current.kind === 'reply');
    stage.setAttribute('aria-busy', 'false');
    stage.scrollTop = 0;
    if (save) checkpoint.save({ scene: current.id });
    if (focus) stage.querySelector('[data-focus-scene]')?.focus({ preventScroll: true });
    if (onCall) {
      const timer = stage.querySelector('[data-clock]');
      const tick = () => {
        const elapsed = Math.floor((Date.now() - callStarted) / 1000);
        timer.textContent = [Math.floor(elapsed / 60), elapsed % 60].map(value => String(value).padStart(2, '0')).join(':');
      };
      tick();
      clock = setInterval(tick, 1000);
    }
    if (current.holdMs) unbindTransfer = bindSilentTransfer(stage, current, advance);
    if (current.kind === 'chat') {
      const history = stage.querySelector('.sp-history');
      if (current.amount === undefined) history.scrollTop = history.scrollHeight;
    }
    if (current.kind === 'thoughts') bindThoughtDeck();
    audio.show(current, previous === 'student-chat' ? 'message' : previous === 'student-thoughts' ? 'photo' : undefined);
    if (current.kind === 'hotel') stopBeats = revealStoryBeats([650, 950, 1150]);
    if (current.revealReplies) stopBeats = revealStoryBeats([1350, 1850, 2000]);
    scheduleRing();
  }

  function advance() {
    if (index >= silentCallScenes.length - 1) return;
    const previous = scene().id;
    index++;
    render({ previous });
  }

  stage.addEventListener('click', event => {
    const control = event.target.closest('[data-action]');
    if (!control || control.disabled || control.hidden) return;
    switch (control.dataset.action) {
      case 'next':
        audio.enable();
        advance();
        break;
      case 'restart':
        index = 0;
        audio.reset();
        render();
        break;
      case 'inbox':
        stage.querySelector('.sp-shell').dataset.view = 'list';
        stage.querySelector('.sp-row.active').focus();
        break;
      case 'open-chat':
        stage.querySelector('.sp-shell').dataset.view = 'chat';
        stage.querySelector('[data-focus-scene]').focus();
        break;
      case 'open-photo':
        stage.querySelector('.sp-dialog').showModal();
        break;
    }
  });

  document.addEventListener('visibilitychange', scheduleRing);
  window.addEventListener('pagehide', () => {
    clearTimeout(ringDelay);
    clearInterval(clock);
    stopBeats?.();
    unbindTransfer?.();
    audio.reset();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) render({ save: false, focus: false });
  });
  render({ save: false, focus: false });
})();
