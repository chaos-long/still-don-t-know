(async () => {
  const stage = document.querySelector('#silence-stage');
  if (!stage) return;

  const [
    { silentCallArtwork, silentCallCheckpoint, silentCallLoss, silentCallScenes },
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
  let ringDelay, clock, unbindTransfer;
  let callStarted;
  let changing = false;
  const scene = () => silentCallScenes[index];

  const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const art = (name, alt = '') => `<img class="silence-art" src="/assets/${silentCallArtwork[name]}" alt="${alt}" decoding="async">`;
  const title = label => `<h1 tabindex="-1" data-focus-scene>${label}</h1>`;
  const phoneIcon = '<span class="silence-call-icon" aria-hidden="true">☎</span>';
  const next = (label, className = 'silence-primary') => `<button type="button" class="${className}" data-action="next">${label}</button>`;
  const action = (label, className) => `<div class="silence-actions">${next(label, className)}</div>`;
  const miss = '<div class="silence-missed"><span aria-hidden="true">↙</span><div><strong>Mẹ</strong><small>3 cuộc gọi nhỡ</small></div></div>';
  const coveredPhoto = '<span class="silence-covered" aria-hidden="true"><span>▧</span></span>';

  const views = {
    intro: ({ action: label }) => `${art('school')}
      <div class="silence-intro-copy">
        ${title('Cuộc gọi trong im lặng')}
        <p>Tan học. Mẹ đang chờ con về ăn cơm.</p>
        <p class="silence-content-note">Câu chuyện hư cấu có nội dung về lừa đảo và đe dọa. Bạn có thể thoát bất cứ lúc nào.</p>
        ${action(label)}
      </div>`,
    school: ({ action: label }) => `${art('school')}
      <div class="silence-lock">
        <p class="silence-date">Sau giờ học</p>
        ${title('16:47')}
        <div class="silence-notification"><span aria-hidden="true">M</span><div><strong>Mẹ</strong><p>Về chưa con? Cơm mẹ nấu xong rồi.</p></div></div>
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
        <div class="silence-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
      </div>
      ${action(current.action)}`,
    hotel: ({ action: label }) => `${art('hotel', 'Phòng khách sạn nhỏ với chiếc cặp cạnh cửa')}
      <div class="silence-location"><time>17:16</time>${title('Khách sạn')}</div>
      <div class="silence-hotel-copy">
        ${miss}
        <p>Em đã đến đây theo lời người gọi. Em nghĩ gửi tiền xong là được về.</p>
        ${action(label)}
      </div>`,
    bank: current => `
      <div class="silence-wallet">
        <span class="silence-tag">Giao dịch mô phỏng</span>
        ${title(current.role === 'parent' ? 'Tiền tiết kiệm của gia đình' : 'Tiền tiết kiệm của em')}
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
          <button type="button" class="silence-primary" aria-pressed="false" aria-describedby="silence-hold-instructions" data-hold-transfer>Nhấn giữ để chuyển</button>
          <button type="button" class="silence-secondary" data-run-transfer>Chạm để chạy mô phỏng</button>
        </div>`}`,
    photo: ({ action: label }) => `${art('hotel')}
      <div class="silence-photo-copy">
        ${title('Một tấm ảnh gửi về nhà')}
        <p>Người gọi ép em dàn dựng một tấm ảnh cầu cứu để gửi về cho mẹ.</p>
        <div class="silence-camera-mask" aria-hidden="true"><span>▧</span></div>
        ${action(label)}
      </div>`,
    chat: current => {
      const sending = current.role !== 'parent';
      const contact = sending ? 'Mẹ' : 'Con';
      const message = 'Mẹ ơi, con sợ quá. Họ đòi tiền. Mẹ giúp con với.';
      const avatar = `<span class="sp-avatar" style="--avatar:${sending ? '#f0dfb7' : '#d4e0e8'}" aria-hidden="true">${contact[0]}</span>`;
      return `<div class="sp-player silence-messages">
        <div class="sp-shell" data-view="chat">
          <aside class="sp-inbox">
            <div class="sp-inbox-heading"><div><h1>Tin nhắn</h1><p>Cuộc gọi trong im lặng</p></div><a href="/practice.html">Thoát</a></div>
            <div class="sp-rows">
              <button type="button" class="sp-row active" data-action="open-chat" aria-current="true">${avatar}
                <span class="sp-row-copy"><strong>${contact}</strong><small>${sending ? 'Về chưa con?' : message}</small></span>
                <span class="sp-row-tail"><time>${sending ? '16:47' : '17:26'}</time></span>
              </button>
            </div>
          </aside>
          <section class="sp-conversation" aria-label="Cuộc trò chuyện ${contact}">
            <header class="sp-header">
              <button type="button" class="sp-back" data-action="inbox" aria-label="Về danh sách tin nhắn">‹</button>
              ${avatar}<div class="sp-header-copy"><strong tabindex="-1" data-focus-scene>${contact}</strong></div>
              <a class="sp-exit" href="/practice.html">Thoát</a>
            </header>
            <div class="sp-history" aria-label="Lịch sử tin nhắn" tabindex="0">
              <div class="sp-time-label">16:47</div>
              <div class="sp-message ${sending ? '' : 'mine'}"><div class="sp-bubble">Về chưa con? Cơm mẹ nấu xong rồi.</div></div>
              <div class="sp-time-label">17:26</div>
              <div class="sp-message ${sending ? 'mine' : ''}"><div class="sp-bubble">${message}</div></div>
              <div class="sp-message grouped ${sending ? 'mine' : ''}">
                ${sending ? `<div class="silence-attachment">${coveredPhoto}<span>Ảnh đã che</span></div>` :
                  `<button type="button" class="silence-attachment" data-action="open-photo">${coveredPhoto}<span>Xem ảnh đã che</span></button>`}
                <span class="sp-message-time">${sending ? 'Chưa gửi' : '17:26'}</span>
              </div>
            </div>
            <div class="sp-action-tray"><button type="button" data-action="next">${current.action}</button></div>
          </section>
        </div>
        ${sending ? '' : `<dialog class="sp-dialog" aria-label="Ảnh trong tin nhắn"><div class="sp-modal-content">
          <h2>Ảnh đã che</h2>${coveredPhoto}<p>Mẹ nghĩ con đang gặp nguy hiểm khi nhìn thấy tấm ảnh dàn dựng.</p>
          <form method="dialog"><button type="submit" class="sp-modal-done">Đóng</button></form>
        </div></dialog>`}
      </div>`;
    },
    reunion: ({ action: label }) => `
      <div class="silence-reunion-copy">
        <p class="silence-time">Tối hôm đó</p>
        ${title('Con về rồi.')}
        <p>Gia đình đón em về. Em an toàn. Hai mẹ con ngồi cạnh nhau hồi lâu mới nói được thành lời.</p>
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
      <p>Tiền đã bị kẻ lừa đảo lấy mất. Em được an toàn, nhưng các khoản chuyển tiền không tự quay lại.</p>
      ${action(label)}`,
    debrief: () => `
      ${title('Nhìn lại hai chiếc điện thoại')}
      <ol class="silence-lessons">
        <li><strong>Cuộc gọi.</strong> Sắc phục trong video và người gọi biết tên em đều chưa chứng minh người đó là công an.</li>
        <li><strong>Những cuộc gọi nhỡ.</strong> Khi em bị tách khỏi gia đình, cả hai bên khó kiểm tra chuyện gì đang xảy ra.</li>
        <li><strong>Tin nhắn cầu cứu.</strong> Ảnh và tin nhắn từ tài khoản quen thuộc vẫn cần được xác minh qua một kênh khác.</li>
      </ol>
      <h2>Nếu chuyện này xảy ra với bạn</h2>
      <ul class="silence-lessons">
        <li>Ngắt cuộc gọi gây áp lực. Gọi cho cha mẹ, thầy cô hoặc người lớn mà bạn tin tưởng.</li>
        <li>Khi nhận tin cầu cứu, thử liên hệ qua số quen thuộc, hỏi trường hoặc người thân và báo công an để xác minh trước khi chuyển tiền.</li>
        <li>Nếu đã chuyển tiền, liên hệ ngay với ngân hàng và báo công an. Giữ lại tin nhắn và chứng từ giao dịch.</li>
      </ul>
      <p class="silence-reassure">Bị lừa không phải lỗi của nạn nhân. Bạn có thể nhờ người khác giúp, kể cả khi đã làm theo lời người gọi.</p>
      <p class="silence-source">Câu chuyện hư cấu dựa trên <a href="https://www.vietnam.vn/canh-bao-thu-doan-lua-dao-gia-danh-cong-an-dan-dung-bat-coc-hoc-sinh-de-chiem-doat-tien" target="_blank" rel="noopener noreferrer">bản tin của Báo An Giang</a>. Trong vụ được đưa tin, gia đình báo công an trước khi chuyển tiền.</p>
      <div class="silence-actions"><button type="button" class="silence-primary" data-action="restart">Chơi lại</button><a class="silence-secondary" href="/practice.html">Về Thực hành</a></div>`,
  };

  function scheduleRing() {
    clearTimeout(ringDelay);
    if (scene().kind === 'school' && !document.hidden) {
      ringDelay = setTimeout(() => advance(), 2200);
    }
  }

  function render({ previous, focus = true, save = true } = {}) {
    const current = scene();
    clearInterval(clock);
    unbindTransfer?.();
    unbindTransfer = undefined;
    const onCall = current.kind === 'call' || current.kind === 'reply';
    if (onCall && callStarted == null) callStarted = Date.now();
    if (current.kind === 'intro' || current.kind === 'school') callStarted = undefined;

    stage.dataset.scene = current.id;
    stage.dataset.kind = current.kind;
    stage.dataset.role = current.role === 'parent' ? 'parent' : 'student';
    const transitions = { incoming: 'answer', photo: 'shutter', 'student-chat': 'message' };
    stage.dataset.transition = transitions[previous] || '';
    phone.querySelector('.silence-brand').textContent = current.role === 'parent' ? 'MẸ · MÔ PHỎNG' : 'MÔ PHỎNG';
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
      history.scrollTop = history.scrollHeight;
    }
    audio.show(current, previous === 'student-chat' ? 'message' : previous === 'photo' ? 'photo' : undefined);
    scheduleRing();
  }

  function advance() {
    if (changing || index >= silentCallScenes.length - 1) return;
    const previous = scene().id;
    const update = () => {
      index++;
      render({ previous });
      changing = false;
    };
    if (previous === 'student-chat' && !document.hidden && !reducedMotion.matches && document.startViewTransition) {
      changing = true;
      document.startViewTransition(update);
    } else {
      update();
    }
  }

  stage.addEventListener('click', event => {
    const control = event.target.closest('[data-action]');
    if (!control) return;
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
    unbindTransfer?.();
    audio.reset();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) render({ save: false, focus: false });
  });
  render({ save: false, focus: false });
})();
