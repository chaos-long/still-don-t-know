window.labCall917 = {
  reflections: [
    ['', 'Ban đầu mình chỉ muốn kiểm tra xem tiền có an toàn không.'],
    ['', 'Họ biết thông tin của mình và còn đưa ra cả một thông báo xác minh.'],
    ['', 'Người bên ngân hàng đã chuyển máy cho họ. Có lẽ đây là quy trình thật.'],
    ['', 'Mình vẫn thấy hơi lạ. Nhưng nếu dừng lại bây giờ, nhỡ tài khoản thực sự gặp vấn đề thì sao?'],
    ['', 'Mình chỉ cần làm xong bước cuối, rồi mọi chuyện sẽ ổn.'],
  ],
  quiet: new Set(['intro', 'brief', 'sent', 'reflect', 'result', 'debrief', 'advice']),
  advance: {
    brief: ['call', 6500],
    transfer: ['authority', 3100],
    sent: ['reflect', 1350],
  },
  balance: ['20.000.000 đồng', '15.000.000 đồng', '8.000.000 đồng', '0 đồng'],
};

(() => {
  const speech = window.speechSynthesis;
  const stage = document.querySelector('#bs-stage');
  const sound = document.querySelector('#bs-sound');
  if (!speech || !stage || !sound) return;

  let spokenChapter;
  function narrate() {
    if (sound.getAttribute('aria-pressed') !== 'true') {
      speech.cancel();
      spokenChapter = undefined;
      return;
    }

    const chapter = stage.dataset.chapter;
    if (spokenChapter === chapter) return;
    speech.cancel();
    const lines = [...stage.querySelectorAll('.call-line')];
    const voices = speech.getVoices().filter(voice => voice.localService && /^vi(-|$)/i.test(voice.lang));
    if (!voices.length) return;
    spokenChapter = chapter;
    for (const line of lines) {
      const speaker = line.querySelector('strong').textContent;
      const spoken = new SpeechSynthesisUtterance(line.querySelector('p').textContent);
      const isAuthority = speaker === 'Người tự xưng là cán bộ';
      spoken.voice = voices[isAuthority && voices.length > 1 ? 1 : 0];
      spoken.lang = spoken.voice.lang;
      spoken.pitch = isAuthority ? .83 : speaker === 'Bạn' ? 1.08 : 1;
      spoken.rate = isAuthority ? .9 : .98;
      speech.speak(spoken);
    }
  }

  const observer = new MutationObserver(narrate);
  observer.observe(stage, { attributes: true, attributeFilter: ['data-chapter'] });
  observer.observe(sound, { attributes: true, attributeFilter: ['aria-pressed'] });
  speech.addEventListener('voiceschanged', narrate);
  window.addEventListener('pagehide', () => speech.cancel());
})();

(() => {
  const stage = document.querySelector('#bs-stage');
  if (!stage) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let callStarted;
  let cleanup = () => {};

  function playScene() {
    cleanup();
    cleanup = () => {};
    const chapter = stage.dataset.chapter;
    if (chapter === 'intro') callStarted = undefined;
    if (chapter === 'bank') callStarted = Date.now();
    if (reduced.matches || !['bank', 'authority'].includes(chapter)) return;

    const dialogue = [...stage.querySelectorAll('.call-line')];
    const actions = stage.querySelector('.bs-actions');
    const heading = stage.querySelector('h1');
    if (!dialogue.length || !actions || !heading) return;
    stage.classList.add('call-cinematic');
    actions.hidden = true;

    const hud = document.createElement('div');
    hud.className = 'call-hud';
    hud.setAttribute('aria-hidden', 'true');
    const meter = document.createElement('div');
    meter.className = 'call-signal';
    for (let i = 0; i < 7; i++) meter.append(document.createElement('i'));
    const clock = document.createElement('span');
    hud.append(meter, clock);
    stage.prepend(hud);

    const caption = document.createElement('div');
    caption.className = 'call-caption';
    caption.setAttribute('aria-live', 'polite');
    (stage.querySelector('.call-connected') || heading).after(caption);

    function updateClock() {
      const seconds = Math.floor((Date.now() - callStarted) / 1000);
      const minutes = String(Math.floor(seconds / 60)).padStart(2, '0');
      const remainder = String(seconds % 60).padStart(2, '0');
      clock.textContent = minutes + ':' + remainder;
    }

    let captionTimer;
    function showLine(index) {
      const line = dialogue[index];
      if (!line) {
        actions.hidden = false;
        stage.classList.add('call-awaiting');
        return;
      }
      const speaker = line.querySelector('strong').textContent;
      const words = line.querySelector('p').textContent;
      if (index >= 2) stage.classList.add('call-prop-ready');
      const wrapper = document.createElement('div');
      const label = document.createElement('strong');
      label.textContent = speaker;
      const wordsElement = document.createElement('p');
      wordsElement.textContent = words;
      wrapper.append(label, wordsElement);
      caption.replaceChildren(wrapper);
      const delay = Math.min(8400, Math.max(1900, words.split(/\s+/).length * 235));
      captionTimer = setTimeout(() => showLine(index + 1), delay);
    }

    updateClock();
    const clockTimer = setInterval(updateClock, 500);
    captionTimer = setTimeout(() => showLine(0), chapter === 'authority' ? 540 : 220);
    cleanup = () => {
      clearInterval(clockTimer);
      clearTimeout(captionTimer);
      stage.classList.remove('call-cinematic', 'call-prop-ready', 'call-awaiting');
    };
  }

  new MutationObserver(playScene).observe(stage, { attributes: true, attributeFilter: ['data-chapter'] });
})();
