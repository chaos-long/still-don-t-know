(async () => {
  const stage = document.querySelector('#dc-stage');
  const data = document.querySelector('#dc-scenes');
  const sound = document.querySelector('#dc-sound');
  if (!stage || !data || !sound) return;

  stage.inert = true;
  const checkpoint = await window.labProgress.open('delivery-call');
  stage.inert = false;
  const scenes = JSON.parse(data.textContent);
  const endings = new Set(['safe', 'dismissed', 'loss']);
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  let audio;
  let loop;
  let soundOn = false;
  let currentId = 'call';

  function tone(frequency, delay, duration, volume) {
    const start = audio.currentTime + delay;
    const note = audio.createOscillator();
    const gain = audio.createGain();
    note.type = 'sine';
    note.frequency.value = frequency;
    gain.gain.setValueAtTime(.001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + .045);
    gain.gain.exponentialRampToValueAtTime(.001, start + duration);
    note.connect(gain).connect(audio.destination);
    note.start(start);
    note.stop(start + duration);
  }

  function cue() {
    if (currentId === 'call') {
      tone(520, 0, .28, .065);
      tone(410, .31, .27, .055);
    } else {
      tone(61, 0, .24, .08);
      tone(54, .23, .33, .055);
    }
  }

  function syncAudio() {
    clearInterval(loop);
    if (!soundOn || document.hidden || endings.has(currentId) || audio.state !== 'running') return;
    cue();
    loop = setInterval(cue, currentId === 'call' ? 2250 : 1650);
  }

  if (AudioEngine) {
    sound.hidden = false;
    sound.addEventListener('click', async () => {
      soundOn = !soundOn;
      sound.setAttribute('aria-pressed', String(soundOn));
      try {
        if (soundOn) {
          audio ??= new AudioEngine();
          await audio.resume();
        } else {
          await audio.suspend();
        }
      } catch {
        soundOn = false;
        sound.setAttribute('aria-pressed', 'false');
      }
      syncAudio();
    });
    document.addEventListener('visibilitychange', syncAudio);
    window.addEventListener('pagehide', () => clearInterval(loop));
    window.addEventListener('pageshow', syncAudio);
  }

  function element(tag, text, style) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (style) node.className = style;
    return node;
  }

  function show(id, focus, save = true) {
    const scene = scenes[id];
    currentId = id;
    const screen = element('div', '', 'dc-screen');
    const heading = element('h1', scene.title);
    heading.id = 'dc-title';
    heading.tabIndex = -1;

    screen.append(element('p', scene.chapter, 'dc-chapter'));
    if (id === 'call') {
      const icon = element('span', '☎', 'dc-ring');
      icon.setAttribute('aria-hidden', 'true');
      screen.append(icon);
    }
    screen.append(heading, element('p', scene.copy, 'dc-copy'));

    if (scene.evidence) {
      const receipt = element('dl', '', 'dc-evidence');
      for (const [label, value] of scene.evidence) {
        receipt.append(element('dt', label), element('dd', value));
      }
      screen.append(receipt);
    }

    if (endings.has(id)) {
      const recap = element('div', '', 'dc-recap');
      recap.append(
        element('h2', 'Dấu hiệu cần nhớ'),
        element('p', 'Việc bị thúc giục xử lý ngay và một khoản phí không có trong đơn là lý do để dừng lại. Tự mở ứng dụng đã dùng để kiểm tra.'),
      );
      screen.append(recap);
    }

    const actions = element('div', '', 'dc-actions');
    for (const [label, next] of scene.choices || [['Chơi lại', 'call']]) {
      const button = element('button', label);
      button.type = 'button';
      button.addEventListener('click', () => show(next, true));
      actions.append(button);
    }
    screen.append(actions);
    stage.replaceChildren(screen);
    stage.dataset.scene = id;
    if (save) checkpoint.save({ scene: id });
    if (focus) heading.focus();
    syncAudio();
  }

  show(checkpoint.state?.scene || 'call', false, false);
})();
