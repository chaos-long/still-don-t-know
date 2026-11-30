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
  const stage = document.querySelector('#bs-stage');
  const sound = document.querySelector('#bs-sound');
  if (!stage || !sound) return;

  const speech = window.speechSynthesis;
  let callStarted;
  let currentSpeech;
  let cleanup = () => {};

  function narrate() {
    speech?.cancel();
    if (!speech || !currentSpeech || sound.getAttribute('aria-pressed') !== 'true') return false;

    const voices = speech.getVoices().filter(voice => voice.localService && /^vi(-|$)/i.test(voice.lang));
    if (!voices.length) return false;

    const { speaker, words, isPlayer } = currentSpeech;
    const spoken = new SpeechSynthesisUtterance(words);
    const isAuthority = speaker === 'Người tự xưng là cán bộ';
    spoken.voice = voices[isAuthority && voices.length > 1 ? 1 : 0];
    spoken.lang = spoken.voice.lang;
    spoken.pitch = isAuthority ? .83 : isPlayer ? 1.08 : 1;
    spoken.rate = isAuthority ? .9 : .98;
    speech.speak(spoken);
    return true;
  }

  function stopNarration() {
    currentSpeech = undefined;
    speech?.cancel();
  }

  function playScene() {
    cleanup();
    stopNarration();
    cleanup = () => {};
    const chapter = stage.dataset.chapter;
    if (chapter === 'intro') callStarted = undefined;
    if (chapter === 'bank') callStarted = Date.now();

    const dialogue = [...stage.querySelectorAll('.call-line')];
    const actions = stage.querySelector('.bs-actions');
    const heading = stage.querySelector('h1');
    if (!dialogue.length || !actions || !heading) return;
    callStarted ??= Date.now();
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
        stopNarration();
        actions.hidden = false;
        stage.classList.add('call-awaiting');
        return;
      }
      const speaker = line.querySelector('strong').textContent;
      const words = line.querySelector('p').textContent;
      const isPlayer = line.hasAttribute('data-player-line');
      if (chapter === 'form' || index >= 2) stage.classList.add('call-prop-ready');

      const wrapper = document.createElement('div');
      const label = document.createElement('strong');
      label.textContent = speaker;
      const wordsElement = document.createElement('p');
      wordsElement.textContent = words;
      wrapper.append(label);
      caption.replaceChildren(wrapper);
      const delay = Math.min(8400, Math.max(1900, words.split(/\s+/).length * 235));
      const speakLine = () => {
        currentSpeech = { speaker, words, isPlayer };
        return narrate();
      };

      stage.classList.toggle('call-reply-pending', isPlayer);
      if (isPlayer) {
        stopNarration();
        const reply = document.createElement('button');
        reply.type = 'button';
        reply.className = 'call-reply';
        reply.textContent = words;
        wrapper.append(reply);
        reply.focus({ preventScroll: true });
        reply.addEventListener('click', () => {
          const returnFocus = document.activeElement === reply;
          stage.classList.remove('call-reply-pending');
          reply.replaceWith(wordsElement);
          if (returnFocus) heading.focus({ preventScroll: true });
          captionTimer = setTimeout(() => showLine(index + 1), speakLine() ? delay : 450);
        }, { once: true });
        return;
      }

      wrapper.append(wordsElement);
      speakLine();
      captionTimer = setTimeout(() => showLine(index + 1), delay);
    }

    updateClock();
    const clockTimer = setInterval(updateClock, 500);
    captionTimer = setTimeout(() => showLine(0), chapter === 'authority' ? 540 : 220);
    cleanup = () => {
      clearInterval(clockTimer);
      clearTimeout(captionTimer);
      stage.classList.remove('call-cinematic', 'call-prop-ready', 'call-awaiting', 'call-reply-pending');
    };
  }

  const observer = new MutationObserver(playScene);
  observer.observe(stage, { attributes: true, attributeFilter: ['data-chapter'] });
  new MutationObserver(narrate).observe(sound, { attributes: true, attributeFilter: ['aria-pressed'] });
  window.addEventListener('pagehide', stopNarration);
})();
