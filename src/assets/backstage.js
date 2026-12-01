(async () => {
  const stage = document.querySelector('#bs-stage');
  const sound = document.querySelector('#bs-sound');
  const callStory = window.labCall917;
  if (!stage || !sound || !callStory) return;

  const firstChapter = stage.dataset.start || 'intro';
  stage.inert = true;
  const checkpoint = await window.labProgress.open('call-917');
  stage.inert = false;
  const holdDuration = Number(stage.dataset.holdDuration) || 1500;
  const { answered = false, verified = false } = checkpoint.state || {};
  let shared = checkpoint.state?.shared === true;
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
    const audible = soundOn && !document.hidden && !callStory.quiet.has(chapter);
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
    const cards = callStory.reflections;
    const card = stage.querySelector('#bs-reflection');
    const previous = stage.querySelector('#bs-prev');
    const next = stage.querySelector('#bs-next');
    let index = 0;
    let swipe;

    function move(delta) {
      index = Math.max(0, Math.min(cards.length - 1, index + delta));
      card.querySelector('#bs-card-count').textContent = (index + 1) + ' / ' + cards.length;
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
      if (event.button === 0 && event.isPrimary) {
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

    if (id === 'reflect') reflections();
    if (id === 'confirm') bindHold();
    if (focus) stage.querySelector('h1').focus();
    const advance = callStory.advance[id];
    if (advance) {
      const [next, delay] = advance;
      sceneTimer = setTimeout(() => show(next), delay);
    }
    syncSound();
  }

  stage.addEventListener('click', event => {
    const button = event.target.closest('button[data-go]');
    if (button) show(button.dataset.go);
  });

  show(checkpoint.state?.scene || firstChapter, false, false);
})();
