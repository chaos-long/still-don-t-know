(async () => {
  const stage = document.querySelector('#bs-stage');
  const sound = document.querySelector('#bs-sound');
  if (!stage || !sound) return;

  const callStory = window.labCall917;
  const firstChapter = stage.dataset.start || 'call';
  stage.inert = true;
  const checkpoint = await window.labProgress.open(callStory ? 'call-917' : 'backstage');
  stage.inert = false;
  const holdDuration = Number(stage.dataset.holdDuration) || 1500;
  let { answered = false, verified = false, shared = false } = checkpoint.state || {};
  let chapter = firstChapter;
  let sceneTimer;
  let holdTimer;
  let holdSteps = [];
  let audio, bus, beat;
  let soundOn = false;
  const AudioEngine = window.AudioContext || window.webkitAudioContext;

  function note(hz, offset, length, volume) {
    const start = audio.currentTime + offset;
    const oscillator = audio.createOscillator();
    const envelope = audio.createGain();
    oscillator.frequency.value = hz;
    envelope.gain.setValueAtTime(.001, start);
    envelope.gain.exponentialRampToValueAtTime(volume, start + .045);
    envelope.gain.exponentialRampToValueAtTime(.001, start + length);
    oscillator.connect(envelope).connect(bus);
    oscillator.start(start);
    oscillator.stop(start + length);
  }

  function syncSound() {
    clearInterval(beat);
    if (!audio) return;
    const audible = soundOn && !document.hidden && chapter !== 'result' && !callStory?.quiet.has(chapter);
    bus.gain.value = audible ? 1 : 0;
    if (!audible || audio.state !== 'running') return;

    if (chapter === 'transfer') {
      note(425, .18, .34, .045);
      note(425, .73, .34, .045);
      note(590, 2.58, .16, .035);
      return;
    }

    const ring = chapter === 'call';
    const cue = () => {
      note(ring ? 622 : 73, 0, .25, .065);
      note(ring ? 466 : 55, .22, .31, .045);
    };
    cue();
    beat = setInterval(cue, ring ? 2200 : 1700);
  }

  if (AudioEngine) {
    sound.hidden = false;
    sound.addEventListener('click', async () => {
      soundOn = !soundOn;
      sound.setAttribute('aria-pressed', String(soundOn));
      if (!soundOn) {
        syncSound();
        return;
      }
      try {
        if (!audio) {
          audio = new AudioEngine();
          bus = audio.createGain();
          bus.connect(audio.destination);
        }
        await audio.resume();
      } catch {
        soundOn = false;
        sound.setAttribute('aria-pressed', 'false');
      }
      syncSound();
    });
    document.addEventListener('visibilitychange', syncSound);
    window.addEventListener('pagehide', () => {
      clearInterval(beat);
      if (bus) bus.gain.value = 0;
    });
    window.addEventListener('pageshow', syncSound);
  }

  function reflections() {
    const cards = callStory?.reflections || [
      ['Người gọi', 'Họ nhắc đúng tên sự kiện. Tên đó cũng xuất hiện trên áp phích công khai ở trường.'],
      ['Người giữ thẻ', 'Bạn muốn giúp nhóm kịp giờ. Chính cảm giác vội dễ khiến bạn bỏ qua việc kiểm tra quyền truy cập.'],
      ['Ban tổ chức', verified
        ? 'Bảng tin chính thức xác nhận thẻ chỉ được kiểm tra tại cửa hậu trường.'
        : 'Bạn chưa mở bảng tin. Trước khi chia sẻ, bạn có thể kiểm chứng qua trường hoặc gặp người trực cửa.'],
    ];
    const card = stage.querySelector('#bs-reflection');
    const previous = stage.querySelector('#bs-prev');
    const next = stage.querySelector('#bs-next');
    let index = 0;
    let swipe;

    function move(delta) {
      index = Math.max(0, Math.min(cards.length - 1, index + delta));
      card.querySelector('#bs-card-count').textContent = (index + 1) + ' / ' + cards.length;
      const title = card.querySelector('#bs-card-title');
      if (title) title.textContent = cards[index][0];
      card.querySelector('#bs-card-copy').textContent = cards[index][1];
      previous?.setAttribute('aria-disabled', String(index === 0));
      next?.setAttribute('aria-disabled', String(index === cards.length - 1));
      const continueDiary = stage.querySelector('#call-after-diary');
      if (continueDiary && index === cards.length - 1) continueDiary.hidden = false;
    }

    previous?.addEventListener('click', () => move(-1));
    next?.addEventListener('click', () => move(1));
    card.addEventListener('keydown', event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      move(event.key === 'ArrowRight' ? 1 : -1);
    });
    card.addEventListener('pointerdown', event => {
      if (event.button === 0 && event.isPrimary && (callStory || event.pointerType !== 'mouse')) {
        swipe = { id: event.pointerId, x: event.clientX, y: event.clientY };
        card.setPointerCapture(event.pointerId);
      }
    });
    card.addEventListener('pointerup', event => {
      if (swipe?.id !== event.pointerId) return;
      const dx = event.clientX - swipe.x;
      const dy = event.clientY - swipe.y;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1);
      swipe = null;
    });
    card.addEventListener('pointercancel', () => { swipe = null; });
    move(0);
  }

  function clearHold() {
    clearTimeout(holdTimer);
    holdTimer = undefined;
    holdSteps.forEach(clearTimeout);
    holdSteps = [];
  }

  function bindHold() {
    const button = stage.querySelector('#bs-hold');
    const balance = stage.querySelector('#call-balance');
    function cancel() {
      clearHold();
      button.classList.remove('is-holding');
      if (balance) balance.textContent = callStory.balance[0];
    }
    function begin() {
      if (holdTimer !== undefined) return;
      button.classList.add('is-holding');
      if (balance) {
        holdSteps = callStory.balance.slice(1).map((amount, index) =>
          setTimeout(() => { balance.textContent = amount; }, holdDuration * (index + 1) / 3.4));
      }
      holdTimer = setTimeout(() => {
        cancel();
        shared = true;
        show('result');
      }, holdDuration);
    }
    button.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      button.setPointerCapture(event.pointerId);
      begin();
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) {
      button.addEventListener(type, cancel);
    }
    button.addEventListener('keydown', event => {
      if (event.key !== ' ' && event.key !== 'Enter') return;
      event.preventDefault();
      if (!event.repeat) begin();
    });
    button.addEventListener('keyup', cancel);
    button.addEventListener('contextmenu', event => event.preventDefault());
  }

  function show(id, focus = true, save = true) {
    clearTimeout(sceneTimer);
    clearHold();
    chapter = id;
    stage.dataset.chapter = id;
    stage.replaceChildren(document.querySelector('#bs-' + id).content.cloneNode(true));
    if (save) checkpoint.save({ scene: id, answered, verified, shared });

    if (!callStory && id === 'request') {
      stage.querySelector('#bs-request-context').textContent = answered
        ? 'Người gọi tự giới thiệu là thành viên đội sân khấu. Họ nói cần xem thẻ hậu trường của nhóm trước giờ mở cửa.'
        : 'Bạn từ chối cuộc gọi. Một lời nhắn thoại để lại yêu cầu cho người gọi xem thẻ hậu trường trước giờ mở cửa.';
    }
    if (id === 'reflect') reflections();
    if (id === 'confirm') bindHold();
    if (!callStory && id === 'result') {
      stage.dataset.outcome = shared ? 'shared' : 'kept';
      stage.querySelector('#bs-result-title').textContent = shared ? 'Thẻ đã bị chia sẻ' : 'Thẻ vẫn ở trong nhóm';
      stage.querySelector('#bs-result-copy').textContent = shared
        ? 'Người lạ có thể xem thẻ giả lập. Trong tình huống thật, hãy thu hồi quyền truy cập nếu có thể và báo ngay cho ban tổ chức.'
        : verified
          ? 'Bạn đã kiểm chứng qua bảng tin chính thức rồi giữ thẻ. Nhóm vẫn là bên duy nhất có quyền xem thẻ.'
          : 'Bạn giữ quyền truy cập trong nhóm. Kiểm tra qua kênh của trường là bước tiếp theo nếu lời nhắn khiến bạn lo lắng.';
    } else {
      delete stage.dataset.outcome;
    }
    if (focus) stage.querySelector('h1').focus();
    const advance = callStory?.advance[id];
    if (advance) {
      const [next, delay] = advance;
      sceneTimer = setTimeout(() => show(next), delay);
    }
    syncSound();
  }

  stage.addEventListener('click', event => {
    const button = event.target.closest('button[data-go]');
    if (!button) return;
    if (button.dataset.call) answered = button.dataset.call === 'answer';
    if (button.dataset.verify) verified = button.dataset.verify === 'yes';
    if (button.dataset.result) shared = button.dataset.result === 'shared';
    if (button.dataset.go === 'call') answered = verified = shared = false;
    show(button.dataset.go);
  });

  show(checkpoint.state?.scene || firstChapter, false, false);
})();
