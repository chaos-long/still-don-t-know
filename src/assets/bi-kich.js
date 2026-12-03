(async () => {
  const stage = document.querySelector('#tragedy-stage');
  const player = stage.closest('.tragedy');
  const [{ tragedyChapters, tragedyId, tragedyThoughts }, { bindSilentTransfer, transferBalance }, checkpoint] = await Promise.all([
    import('/assets/bi-kich-data.js'),
    import('/assets/silent-call-transfer.js'),
    window.labProgress.open('mot-cuoc-goi-mot-bi-kich'),
  ]);
  const musicButton = player.querySelector('[data-music]');
  const voiceButton = player.querySelector('[data-voice]');
  const pauseButton = player.querySelector('[data-pause]');
  const status = player.querySelector('[data-audio-status]');
  const { read, write } = window.labLearning;
  const preferenceKey = 'lab-an-toan-so:' + tragedyId + ':audio';
  const { music: musicOn = true, voice: voiceOn = true } = read(preferenceKey) || {};
  const preferences = { music: musicOn, voice: voiceOn };
  const score = new Audio('/assets/silence-score.mp3');
  const voice = new Audio();
  score.loop = true;
  voice.preload = 'none';
  let index = Math.max(0, tragedyChapters.findIndex(chapter => chapter.id === checkpoint.state?.scene));
  let unlocked = false;
  let paused = false;
  let activeClip;
  let beat = 0;
  let timer, remaining, deadline, continueBeat, unbindTransfer;
  let effects, roomTone;
  const ringNotes = new Set();
  let reply, thoughtIndex, thoughtsSeen, swipeStart;
  const chapter = () => tragedyChapters[index];
  const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const button = (label, action = 'next') => `<button type="button" class="silence-primary" data-tragedy-action="${action}">${label}</button>`;
  const stopped = () => !unlocked || paused || document.hidden;
  const contacts = {
    'Mẹ': ['M', '#f0dfb7'], 'Bố': ['B', '#d3e2d5'],
    'Cô chủ nhiệm': ['C', '#dfd8ec'], 'Bạn cùng lớp': ['V', '#d4e3ef'],
  };

  function avatar(sender) {
    const [initial, color] = contacts[sender];
    return `<span class="sp-avatar" style="--avatar:${color}" aria-hidden="true">${initial}</span>`;
  }

  function pastContacts() {
    const entries = new Map();
    for (const earlier of tragedyChapters.slice(0, index)) {
      for (const [role, line, sender] of earlier.beats || []) {
        if (!['message', 'notice', 'missed'].includes(role)) continue;
        if (!entries.has(sender)) entries.set(sender, []);
        entries.get(sender).push({ line, time: earlier.time, role });
      }
    }
    return entries;
  }

  function cue(kind) {
    if (stopped() || !preferences.music || !effects || effects.state !== 'running') return;
    const tones = kind === 'knock' ? [0, .35, .7] : kind === 'ring' ? [0, .33] : [0];
    for (const delay of tones) {
      const time = effects.currentTime + delay;
      const oscillator = effects.createOscillator();
      const gain = effects.createGain();
      oscillator.type = kind === 'knock' ? 'triangle' : 'sine';
      oscillator.frequency.setValueAtTime(kind === 'knock' ? 110 : kind === 'ring' ? 485 : 192, time);
      gain.gain.setValueAtTime(kind === 'knock' ? .27 : .13, time);
      gain.gain.exponentialRampToValueAtTime(.001, time + .18);
      oscillator.connect(gain).connect(effects.destination);
      oscillator.start(time);
      oscillator.stop(time + .19);
      if (kind === 'ring') {
        ringNotes.add(oscillator);
        oscillator.addEventListener('ended', () => ringNotes.delete(oscillator), { once: true });
      }
    }
  }

  function syncAudio() {
    if (chapter().id !== 'ring' || stopped() || !preferences.music) {
      for (const note of ringNotes) note.stop();
      ringNotes.clear();
    }
    const quiet = ['intro', 'ring', 'unread', 'mum-unread', 'door', 'ending', 'debrief'].includes(chapter().id) ||
      stage.dataset.effect === 'disconnect';
    score.volume = activeClip && preferences.voice ? .13 : .32;
    if (stopped() || !preferences.music || quiet) score.pause();
    else if (score.paused) void score.play().catch(() => {});
    const inQuietRoom = ['unread', 'mum-unread', 'door'].includes(chapter().id) || stage.dataset.effect === 'disconnect';
    if (roomTone) roomTone.gain.setTargetAtTime(
      inQuietRoom && preferences.music && !stopped() ? .035 : 0, effects.currentTime, .15);
    if (stopped() || !preferences.voice || !activeClip) voice.pause();
    else {
      const clip = activeClip;
      const file = '/assets/' + clip + '.mp3';
      if (voice.getAttribute('src') !== file) voice.src = file;
      if (voice.paused && !voice.ended) {
        void voice.play().catch(error => {
          if (clip === activeClip && error.name !== 'AbortError' && !stopped()) {
            status.textContent = 'Giọng đọc chưa phát được. Phụ đề vẫn hiển thị.';
          }
        });
      }
    }
    for (const [control, name] of [[musicButton, 'music'], [voiceButton, 'voice']]) {
      control.setAttribute('aria-pressed', String(preferences[name]));
    }
  }

  function clearBeat() {
    clearTimeout(timer);
    timer = undefined;
    continueBeat = undefined;
    activeClip = undefined;
    voice.pause();
  }

  function schedule(delay, callback) {
    remaining = delay;
    continueBeat = callback;
    syncPlayback();
  }

  function syncPlayback() {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
      remaining = Math.max(0, deadline - performance.now());
    }
    syncAudio();
    if (stopped() || !continueBeat) return;
    deadline = performance.now() + remaining;
    timer = setTimeout(() => {
      timer = undefined;
      const next = continueBeat;
      continueBeat = undefined;
      next();
    }, remaining);
  }

  function addBeat(node) {
    const history = stage.querySelector('[data-beats]');
    const nearBottom = history.scrollHeight - history.scrollTop - history.clientHeight < 42;
    history.append(node);
    if (nearBottom) history.scrollTop = history.scrollHeight;
  }

  function addMessage(role, line, sender) {
    const node = document.createElement('div');
    node.className = 'sp-message' + (role === 'mine' ? ' mine' : '');
    node.innerHTML = `<small>${escape(sender)}</small><div class="sp-bubble">${escape(line)}</div>`;
    addBeat(node);
    const preview = stage.querySelector('[data-mum-preview]');
    if (preview) preview.textContent = line;
  }

  function addNotice(role, line, sender) {
    const card = document.createElement('article');
    card.className = 'tragedy-notification';
    card.dataset.noticeType = role;
    card.innerHTML = `${avatar(sender)}
      <div><small>${role === 'missed' ? 'Cuộc gọi' : 'Tin nhắn'}</small>
      <strong>${escape(sender)}</strong><p>${escape(line)}</p></div><time>${chapter().time}</time>`;
    addBeat(card);
  }

  function openContact(sender) {
    const dialog = stage.querySelector('[data-contact-dialog]');
    const entries = pastContacts().get(sender);
    if (!entries) return;
    dialog.querySelector('h2').textContent = sender;
    dialog.querySelector('[data-contact-history]').innerHTML = entries.map(({ line, time, role }) =>
      `<li><small>${time} · ${role === 'missed' ? 'Cuộc gọi' : 'Tin nhắn'}</small><p>${escape(line)}</p></li>`).join('');
    dialog.showModal();
  }

  function keepChatAtEnd(change) {
    const history = stage.querySelector('.sp-history');
    const nearBottom = history && history.scrollHeight - history.scrollTop - history.clientHeight < 42;
    change();
    if (nearBottom) history.scrollTop = history.scrollHeight;
  }

  function actionGate(markup) {
    const gate = stage.querySelector('[data-gate]');
    gate.innerHTML = markup;
    keepChatAtEnd(() => { gate.hidden = false; });
    pauseButton.hidden = true;
    gate.querySelector('button:not(:disabled)')?.focus({ preventScroll: true });
    syncAudio();
  }

  function showThought(index) {
    const deck = stage.querySelector('[data-thought-deck]');
    if (!deck || index < 0 || index >= tragedyThoughts.length) return;
    thoughtIndex = index;
    thoughtsSeen.add(index);
    deck.querySelector('[data-thought-text]').textContent = tragedyThoughts[index];
    deck.querySelector('[data-thought-count]').textContent = (index + 1) + ' / ' + tragedyThoughts.length;
    deck.querySelector('[data-tragedy-action="previous-thought"]').setAttribute('aria-disabled', String(index === 0));
    deck.querySelector('[data-tragedy-action="next-thought"]').setAttribute('aria-disabled', String(index === tragedyThoughts.length - 1));
    keepChatAtEnd(() => {
      deck.querySelector('[data-tragedy-action="leave-thoughts"]').hidden = thoughtsSeen.size !== tragedyThoughts.length;
    });
  }

  function playBeat(confirmedReply = false) {
    const { beats } = chapter();
    const item = beats[beat];
    clearBeat();
    delete stage.dataset.effect;
    if (!item) {
      finishChapter();
      return;
    }
    const [role, line, detail] = item;
    if (role === 'student' && !confirmedReply) {
      actionGate(`<span class="tragedy-reply-label">D. nói</span>
        <button type="button" class="tragedy-reply" data-tragedy-action="say-reply">${escape(line)}</button>`);
      return;
    }
    beat++;
    stage.dataset.effect = role;
    const names = { caller: 'Người gọi', student: 'D.', stranger: 'Ngoài cửa', thought: 'Trong đầu D.' };
    const history = stage.querySelector('[data-beats]');
    if (role === 'send') {
      reply = { line, sender: detail };
      actionGate(`<button type="button" class="tragedy-reply" data-tragedy-action="choose-reply" aria-pressed="false">${escape(line)}</button>
        <button type="button" class="silence-primary" data-tragedy-action="send-reply" disabled>Gửi</button>`);
      return;
    } else if (role === 'reflect') {
      thoughtsSeen = new Set();
      actionGate(`<section class="tragedy-thoughts" data-thought-deck aria-label="Trong đầu D.">
        <div class="tragedy-thought-card" data-thought-card tabindex="0" aria-label="Vuốt hoặc dùng phím mũi tên">
          <div role="status"><small data-thought-count></small><p data-thought-text></p></div>
        </div>
        <div class="tragedy-thought-nav">
          <button type="button" data-tragedy-action="previous-thought" aria-label="Suy nghĩ trước" aria-disabled="true">←</button>
          <span>Vuốt để xem suy nghĩ</span>
          <button type="button" data-tragedy-action="next-thought" aria-label="Suy nghĩ tiếp theo">→</button>
        </div>
        <button type="button" class="silence-primary" data-tragedy-action="leave-thoughts" hidden>Cất điện thoại</button>
      </section>`);
      showThought(0);
      stage.querySelector('[data-thought-card]').focus({ preventScroll: true });
      return;
    } else if (role === 'message') {
      addMessage(role, line, detail);
    } else if (role === 'notice' || role === 'missed') {
      addNotice(role, line, detail);
    } else if (role === 'ransom') {
      const note = document.createElement('article');
      note.className = 'tragedy-ending-message';
      note.innerHTML = `<strong>Tin nhắn gửi đến Mẹ</strong><p>${escape(line)}</p>
        <figure class="tragedy-ending-photo">
          <img src="/assets/bi-kich-d-attachment.webp" width="640" height="480"
            alt="D. ngồi trên ghế, hai tay khuất sau lưng. Một bóng người chắn cửa.">
          <figcaption>Ảnh đính kèm trong mô phỏng</figcaption>
        </figure>`;
      addBeat(note);
    } else if (role === 'draft' || role === 'erase') {
      const draft = stage.querySelector('[data-draft]');
      draft.querySelector('p').textContent = line;
      keepChatAtEnd(() => { draft.hidden = false; });
    } else {
      const node = document.createElement('div');
      node.className = 'tragedy-line';
      const content = `${names[role] ? '<strong>' + names[role] + '</strong>' : ''}<p>${escape(line)}</p>`;
      if (history.matches('.sp-history, .tragedy-notices')) {
        node.innerHTML = content;
        addBeat(node);
      } else {
        history.replaceChildren(node);
        node.innerHTML = content;
      }
    }
    if (role === 'caller') activeClip = detail;
    if (['knock', 'message', 'notice', 'missed', 'jolt'].includes(role)) cue(role);
    const reading = Math.max(1450, Math.min(7300, line.length * 55 + 500));
    const linger = { silence: 2500, knock: 1900, disconnect: 2300, erase: 3700, scan: 2100 };
    const next = () => {
      if (role === 'erase') stage.querySelector('[data-draft]').hidden = true;
      playBeat();
    };
    let waited = 0;
    function completeBeat() {
      if (activeClip && preferences.voice && !voice.paused && !voice.ended && waited < 10000) {
        waited += 200;
        schedule(200, completeBeat);
      } else next();
    }
    schedule(linger[role] || reading, completeBeat);
  }

  function finishChapter() {
    if (chapter().id === 'door') {
      stage.dataset.effect = 'blackout';
      schedule(540, advance);
      return;
    }
    if (chapter().id === 'wait') stage.dataset.effect = 'disconnect';
    syncAudio();
    pauseButton.hidden = true;
    const next = stage.querySelector('[data-chapter-next]');
    keepChatAtEnd(() => { next.hidden = false; });
    next.querySelector('button').focus({ preventScroll: true });
  }

  function sceneView(current) {
    const title = '<h1 tabindex="-1" data-heading>Một cuộc gọi, một bi kịch</h1>';
    if (current.mode === 'intro') return `<div class="tragedy-intro">${title}
      <p>D. vừa đi học về. Bố mẹ vẫn chưa về nhà.</p>
      <p class="tragedy-note">Câu chuyện hư cấu về lừa đảo, đe dọa và mất liên lạc.</p>${button('Bắt đầu câu chuyện')}</div>`;
    if (current.mode === 'ring') return `<div class="tragedy-ring">
      <div class="tragedy-ringing-phone">
        <div class="tragedy-ring-icon" aria-hidden="true"><span>☎</span></div>
        <div class="tragedy-ring-label"><h1 tabindex="-1" data-heading>Số không xác định</h1><p>Cuộc gọi đến</p></div>
        ${button('Nghe máy')}
        <button type="button" class="tragedy-ring-sound" data-tragedy-action="enable-ring"
          ${unlocked || !preferences.music ? 'hidden' : ''}>Bật tiếng chuông</button>
      </div></div>`;
    if (current.mode === 'bank') return `<div class="tragedy-bank">
      <p class="silence-tag">Giao dịch mô phỏng</p><h1 tabindex="-1" data-heading>Tiền học thêm của D.</h1>
      <div class="silence-ledger"><span>Số dư</span>${transferBalance(4800000)}</div>
      <progress max="1" value="0" aria-hidden="true"></progress>
      <p>Thả tay để tạm dừng.</p>
      <button class="silence-primary" type="button" data-hold-transfer aria-pressed="false">Nhấn giữ để chuyển</button>
      <button class="silence-secondary" type="button" data-run-transfer>Chạm để chạy mô phỏng</button></div>`;
    if (current.mode === 'debrief') return `<article class="tragedy-debrief"><h1 tabindex="-1" data-heading>Tin nhắn chưa được gửi</h1>
      <p>D. mất liên lạc với gia đình. Trong kết cục giả định này, em trở thành nạn nhân của một đường dây bắt cóc và mua bán người.</p>
      <dl><dt>15:42</dt><dd>Cuộc gọi từ số lạ</dd><dt>16:35</dt><dd>D. rời khỏi nhà</dd>
        <dt>18:06</dt><dd>D. đến khách sạn</dd><dt>19:02</dt><dd>D. mất 4.800.000 ₫</dd><dt>20:14</dt><dd>Gia đình mất liên lạc với D.</dd></dl>
      <p>D. không phạm tội. Kẻ gian dùng những điều đã biết về em và yêu cầu giữ bí mật để khiến em sợ tìm người giúp. Biết tên, lớp hay một phần số tài khoản không chứng minh người gọi là công an.</p>
      <p>Nếu gặp tình huống tương tự, hãy ngắt liên lạc, báo cho người lớn tin cậy và xác minh qua cơ quan công an. Nếu đang gặp nguy hiểm, gọi <strong>113</strong>.</p>
      ${button('Chơi lại', 'restart')}</article>`;
    const notifications = {
      secret: ['Mẹ · 16:10', 'Con về nhà chưa?'],
      wait: ['Điện thoại · 19:28', 'Thông báo chưa đọc'],
    }[current.id];
    const controls = !current.action ? '' : `<div class="tragedy-next" data-chapter-next hidden>${notifications ?
      `<button type="button" class="tragedy-alert" data-tragedy-action="next" aria-label="${current.action}">
        <span aria-hidden="true">▤</span><span><strong>${notifications[0]}</strong><small>${notifications[1]}</small></span>
      </button>` : button(current.action)}</div>`;
    const draft = `<div class="tragedy-draft" data-draft hidden><small>Chưa gửi</small><p></p></div>`;
    if (current.mode === 'chat') {
      const past = pastContacts();
      const mum = (past.get('Mẹ') || []).filter(entry => entry.role !== 'missed');
      const history = current.id === 'mum-unread' ? mum.filter(entry => entry.time === current.time) : [];
      const rows = Object.keys(contacts).filter(sender => sender === 'Mẹ' || past.has(sender)).map(sender => {
        const isMum = sender === 'Mẹ';
        const last = isMum ? mum.at(-1) : past.get(sender).at(-1);
        return `<button type="button" class="sp-row${isMum ? ' active' : ''}" data-tragedy-action="${isMum ? 'chat' : 'open-contact'}" data-contact="${sender}">
          ${avatar(sender)}<span class="sp-row-copy"><strong>${sender}</strong><small ${isMum ? 'data-mum-preview' : ''}>${last ? escape(last.line) : 'Cuộc trò chuyện với D.'}</small></span>
          ${last ? `<span class="sp-row-tail"><time>${last.time}</time></span>` : ''}</button>`;
      }).join('');
      return `<div class="sp-player tragedy-chat"><div class="sp-shell" data-view="chat">
      <aside class="sp-inbox" aria-label="Hộp thư"><div class="sp-inbox-heading"><h1>Tin nhắn</h1></div>
        <div class="sp-rows">${rows}</div></aside>
      <section class="sp-conversation" aria-label="Tin nhắn"><header class="sp-header">
        <button type="button" class="sp-back" data-tragedy-action="inbox" aria-label="Về hộp thư">‹</button>
        ${avatar('Mẹ')}<span class="sp-header-copy"><strong tabindex="-1" data-heading>Mẹ</strong></span></header>
        <div class="sp-history" role="log" data-beats><div class="sp-time-label">${current.time}</div>
          ${history.map(({ line }) => `<div class="sp-message"><div class="sp-bubble">${escape(line)}</div></div>`).join('')}</div>
        <div class="sp-action-tray tragedy-tray"><div class="tragedy-gate" data-gate hidden></div>${draft}${controls}</div></section></div>
        <dialog class="sp-dialog tragedy-contact-dialog" data-contact-dialog aria-labelledby="tragedy-contact-name">
          <div class="sp-modal-content"><form method="dialog"><button class="sp-close" aria-label="Đóng">×</button></form>
            <h2 id="tragedy-contact-name"></h2><ul data-contact-history></ul></div>
        </dialog></div>`;
    }
    const hasNotices = current.id === 'ride' || current.mode === 'notices';
    return `<div class="tragedy-story">
      <h1 tabindex="-1" data-heading>${{ call: 'Số không xác định', video: 'Cuộc gọi video', travel: { leave: 'Ở nhà', ride: 'Trên đường', receipt: 'Giao dịch hoàn tất' }[current.id], notices: 'Thông báo', door: 'Ngoài cửa' }[current.mode]}</h1>
      ${current.mode === 'video' ? `<div class="tragedy-video"><div class="tragedy-portrait">
        <img src="/assets/bi-kich-caller.webp" alt="Minh họa người gọi mặc trang phục giống sắc phục">
        <img class="tragedy-blink" src="/assets/bi-kich-caller-blink.webp" alt="" aria-hidden="true">
      </div></div>` : ''}
      <div class="tragedy-caption${hasNotices ? ' tragedy-notices' : ''}" role="log"
        aria-label="${hasNotices ? 'Thông báo đến' : 'Lời thoại'}" ${hasNotices ? 'tabindex="0"' : ''} data-beats></div>
      <div class="tragedy-gate" data-gate hidden></div>${controls}</div>`;
  }

  function render(save = true) {
    clearBeat();
    voice.removeAttribute('src');
    unbindTransfer?.();
    unbindTransfer = undefined;
    beat = 0;
    reply = undefined;
    swipeStart = undefined;
    const current = chapter();
    Object.assign(stage.dataset, { scene: current.id, setting: current.setting });
    delete stage.dataset.effect;
    stage.innerHTML = `<time class="tragedy-time">${current.time}</time>${sceneView(current)}`;
    const history = stage.querySelector('.sp-history');
    if (history) history.scrollTop = history.scrollHeight;
    stage.setAttribute('aria-busy', 'false');
    stage.querySelector('[data-heading]')?.focus({ preventScroll: true });
    if (save) checkpoint.save({ scene: current.id });
    stage.classList.toggle('is-paused', paused);
    pauseButton.hidden = !current.beats || !unlocked;
    pauseButton.textContent = paused ? 'Tiếp tục' : 'Tạm dừng';
    if (current.mode === 'bank') {
      unbindTransfer = bindSilentTransfer(stage, { amount: 4800000, holdMs: 3500, steadyReadout: true }, advance);
    }
    if (current.beats) {
      if (unlocked) schedule(300, playBeat);
      else stage.querySelector('[data-beats]').insertAdjacentHTML('beforeend',
        '<div class="tragedy-resume">' + button('Tiếp tục câu chuyện', 'resume') + '</div>');
    }
    if (current.id === 'ring') {
      schedule(80, function ring() { cue('ring'); schedule(2100, ring); });
    } else syncAudio();
  }

  function advance() {
    index++;
    render();
  }

  function unlock() {
    unlocked = true;
    const AudioEngine = window.AudioContext || window.webkitAudioContext;
    if (AudioEngine && !effects) {
      effects = new AudioEngine();
      const sound = effects.createBuffer(1, effects.sampleRate * 2, effects.sampleRate);
      const samples = sound.getChannelData(0);
      let airflow = 0;
      for (let i = 0; i < samples.length; i++) {
        airflow = airflow * .974 + (Math.random() * 2 - 1) * .026;
        samples[i] = airflow * Math.min(1, i / 2000, (samples.length - i) / 2000);
      }
      const fan = effects.createBufferSource();
      const hum = effects.createOscillator();
      roomTone = effects.createGain();
      roomTone.gain.value = 0;
      fan.buffer = sound;
      fan.loop = true;
      hum.frequency.value = 97;
      fan.connect(roomTone);
      hum.connect(roomTone);
      roomTone.connect(effects.destination);
      fan.start();
      hum.start();
    }
    if (effects?.state === 'suspended') void effects.resume().catch(() => {});
  }

  stage.addEventListener('click', event => {
    const control = event.target.closest('[data-tragedy-action]');
    const action = control?.dataset.tragedyAction;
    if (!action) return;
    if (action === 'enable-ring') {
      unlock();
      control.hidden = true;
      stage.querySelector('[data-tragedy-action="next"]').focus({ preventScroll: true });
      syncPlayback();
      return;
    }
    if (action === 'previous-thought' || action === 'next-thought') {
      showThought(thoughtIndex + (action === 'next-thought' ? 1 : -1));
      return;
    }
    if (action === 'say-reply') {
      if (chapter().beats[beat]?.[0] !== 'student') return;
      keepChatAtEnd(() => { stage.querySelector('[data-gate]').hidden = true; });
      pauseButton.hidden = false;
      playBeat(true);
      return;
    }
    if (action === 'choose-reply') {
      control.setAttribute('aria-pressed', 'true');
      const send = stage.querySelector('[data-tragedy-action="send-reply"]');
      send.disabled = false;
      send.focus();
      return;
    }
    if (action === 'send-reply') {
      if (!reply || control.disabled) return;
      addMessage('mine', reply.line, reply.sender);
      reply = undefined;
      stage.querySelector('[data-gate]').hidden = true;
      cue('message');
      pauseButton.hidden = false;
      pauseButton.focus({ preventScroll: true });
      schedule(850, playBeat);
      return;
    }
    if (action === 'chat' || action === 'inbox') {
      stage.querySelector('.sp-shell').dataset.view = action === 'chat' ? 'chat' : 'list';
      stage.querySelector(action === 'chat' ? '[data-heading]' : '.sp-row').focus();
      return;
    }
    if (action === 'open-contact') {
      openContact(control.dataset.contact);
      return;
    }
    unlock();
    paused = false;
    if (action === 'restart') {
      index = 0;
      render();
    } else if (action === 'resume') {
      render(false);
    } else advance();
  });
  stage.addEventListener('keydown', event => {
    if (!event.target.closest('[data-thought-deck]') || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    showThought(thoughtIndex + (event.key === 'ArrowRight' ? 1 : -1));
  });
  stage.addEventListener('pointerdown', event => {
    const card = event.target.closest('[data-thought-card]');
    if (!card || !event.isPrimary || event.button !== 0) return;
    swipeStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
    card.setPointerCapture(event.pointerId);
  });
  stage.addEventListener('pointerup', event => {
    if (swipeStart?.id !== event.pointerId) return;
    const dx = event.clientX - swipeStart.x;
    const dy = event.clientY - swipeStart.y;
    swipeStart = undefined;
    if (Math.abs(dx) >= 36 && Math.abs(dx) > Math.abs(dy) * 1.2) showThought(thoughtIndex + (dx < 0 ? 1 : -1));
  });
  stage.addEventListener('pointercancel', () => { swipeStart = undefined; });
  for (const [control, name] of [[musicButton, 'music'], [voiceButton, 'voice']]) {
    control.addEventListener('click', () => {
      preferences[name] = !preferences[name];
      write(preferenceKey, preferences);
      if (name === 'music' && chapter().id === 'ring') {
        if (preferences.music) unlock();
        stage.querySelector('[data-tragedy-action="enable-ring"]').hidden = true;
      }
      syncPlayback();
    });
  }
  pauseButton.addEventListener('click', () => {
    paused = !paused;
    pauseButton.textContent = paused ? 'Tiếp tục' : 'Tạm dừng';
    stage.classList.toggle('is-paused', paused);
    syncPlayback();
  });
  document.addEventListener('visibilitychange', syncPlayback);
  window.addEventListener('pagehide', () => {
    clearTimeout(timer);
    score.pause();
    voice.pause();
    if (effects?.state === 'running') void effects.suspend().catch(() => {});
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) { unlocked = false; paused = false; render(false); }
  });
  render(false);
})();
