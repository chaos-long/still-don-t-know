(async () => {
  const stage = document.querySelector('#silence-stage');
  const musicButton = document.querySelector('#silence-music');
  const voiceButton = document.querySelector('#silence-voice');
  const playAudioButton = document.querySelector('#silence-play-audio');
  const audioStatus = document.querySelector('#silence-audio-status');
  if (!stage) return;

  // Every interaction advances the same story. No real phone calls or payments are made.
  const scenes = [
    { id: 'intro', type: 'intro', eyebrow: 'MỘT TÌNH HUỐNG GIẢ LẬP', title: 'Cuộc gọi trong im lặng', text: 'Một cuộc gọi đến với học sinh. Một cuộc gọi khác đến với gia đình. Giữa hai cuộc gọi là sự im lặng mà kẻ lừa đảo tạo ra.', action: 'Bắt đầu câu chuyện' },
    { id: 'incoming', type: 'ring', role: 'HỌC SINH', eyebrow: 'SAU GIỜ HỌC', title: 'Số không xác định', text: 'Cuộc gọi đến', action: 'Nghe máy' },
    { id: 'student-1', type: 'call', role: 'HỌC SINH', speaker: 'Người tự xưng là công an', title: 'Một cuộc gọi bất ngờ', text: 'Chào cháu. Chú gọi để xác minh một việc liên quan đến thông tin cá nhân của cháu. Cháu hãy bình tĩnh nghe chú nói.', action: 'Lắng nghe' },
    { id: 'student-2', type: 'call', role: 'HỌC SINH', speaker: 'Người tự xưng là công an', title: 'Một chuyện nghiêm trọng?', text: 'Thông tin của cháu có liên quan đến một vụ việc đang được xác minh. Chú cần cháu hợp tác để chứng minh mình không liên quan.', action: 'Tiếp tục' },
    { id: 'thought-1', type: 'thought', role: 'HỌC SINH', eyebrow: 'ĐIỀU EM NGHĨ', title: '“Mình đã làm gì sai sao?”', text: 'Mình không hiểu chuyện gì đang xảy ra. Nhưng người gọi biết tên mình và nói rất chắc chắn.', action: 'Đọc tiếp' },
    { id: 'student-3', type: 'call', role: 'HỌC SINH', speaker: 'Người tự xưng là công an', title: 'Một yêu cầu giữ kín', text: 'Đây là chuyện cần bảo mật. Cháu đừng kể cho ai lúc này, kể cả gia đình. Làm theo hướng dẫn sẽ giúp mọi việc được giải quyết.', action: 'Tiếp tục' },
    { id: 'student-4', type: 'call', role: 'HỌC SINH', speaker: 'Em', title: 'Muốn hỏi mẹ', text: 'Nhưng cháu muốn gọi cho mẹ. Mẹ sẽ lo nếu cháu không về nhà.', action: 'Nghe câu trả lời' },
    { id: 'thought-2', type: 'thought', role: 'HỌC SINH', eyebrow: 'ĐIỀU EM TỰ NHỦ', title: '“Chỉ cần làm xong…”', text: 'Mình sợ người nhà bị liên lụy. Có lẽ nếu mình nghe theo, mọi chuyện sẽ sớm kết thúc.', action: 'Tiếp tục câu chuyện' },
    { id: 'student-5', type: 'call', role: 'HỌC SINH', speaker: 'Người tự xưng là công an', title: 'Bị tách khỏi gia đình', text: 'Cháu cần ở một mình và tạm thời không liên lạc với người nhà. Chú sẽ nói khi nào cháu được về.', action: 'Tiếp tục' },
    { id: 'transition', type: 'transition', role: 'GIA ĐÌNH', eyebrow: 'CÙNG LÚC ĐÓ', title: 'Ở một nơi khác, điện thoại của mẹ rung lên.', text: 'Một tin nhắn cầu cứu xuất hiện từ tài khoản của con. Mẹ gọi lại nhưng không có câu trả lời.', action: 'Chuyển sang phía gia đình' },
    { id: 'parent-incoming', type: 'ring', role: 'PHỤ HUYNH', eyebrow: 'MỘT CUỘC GỌI KHÁC', title: 'Số không xác định', text: 'Cuộc gọi đến', action: 'Nghe máy' },
    { id: 'parent-1', type: 'call', role: 'PHỤ HUYNH', speaker: 'Người gọi lạ', title: 'Tin dữ qua điện thoại', text: 'Con của chị đang gặp nguy hiểm. Nếu muốn con an toàn, chị phải làm theo lời tôi và chuẩn bị tiền ngay.', action: 'Tiếp tục' },
    { id: 'parent-2', type: 'call', role: 'PHỤ HUYNH', speaker: 'Mẹ', title: 'Không liên lạc được', text: 'Cho tôi nói chuyện với con! Tôi vừa gọi nhưng không liên lạc được. Con tôi đang ở đâu?', action: 'Nghe câu trả lời' },
    { id: 'parent-thought', type: 'thought', role: 'PHỤ HUYNH', eyebrow: 'ĐIỀU MẸ NGHĨ', title: '“Chỉ cần con được an toàn.”', text: 'Mình không biết con đang ở đâu. Điện thoại của con không trả lời. Nhỡ chậm một chút thì sao?', action: 'Tiếp tục câu chuyện' },
    { id: 'parent-3', type: 'call', role: 'PHỤ HUYNH', speaker: 'Người gọi lạ', title: 'Áp lực tăng lên', text: 'Đừng mất thời gian. Chị phải chuyển tiền ngay nếu muốn gặp lại con. Đừng báo cho ai.', action: 'Tiếp tục' },
    { id: 'transfer', type: 'transfer', role: 'PHỤ HUYNH', eyebrow: 'GIAO DỊCH GIẢ LẬP', title: 'Một quyết định trong hoảng sợ', text: 'Mẹ làm theo yêu cầu vì chỉ mong con được an toàn. Trong tình huống giả lập này, tiền của gia đình đã được chuyển đi.', action: 'Xem chuyện gì xảy ra' },
    { id: 'aftermath', type: 'aftermath', role: 'GIA ĐÌNH', eyebrow: 'SAU CUỘC GỌI', title: 'Đầu dây bên kia im lặng.', text: 'Sau khi nhận tiền, người lạ không còn trả lời. Số tiền gia đình dành dụm đã mất, còn mẹ vẫn chưa biết con ở đâu.', action: 'Tiếp tục' },
    { id: 'safe', type: 'aftermath', role: 'GIA ĐÌNH', eyebrow: 'SAU ĐÓ', title: 'Em đã an toàn.', text: 'Gia đình tìm được em. Không ai bắt cóc em: kẻ lừa đảo đã khiến em im lặng, rồi lợi dụng nỗi sợ của gia đình. Cả hai đều cần được hỗ trợ, không phải bị trách móc.', action: 'Nhìn lại câu chuyện' },
    { id: 'debrief', type: 'debrief', role: 'NHÌN LẠI', eyebrow: 'DỪNG LẠI · KIỂM TRA · CHIA SẺ', title: 'Điều gì vừa xảy ra?', text: 'Hai người cùng bị đặt dưới áp lực, nhưng không ai nhìn thấy toàn bộ câu chuyện.', action: '' },
  ];
  const escape = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  const checkpoint = await window.labProgress.open('cuoc-goi-im-lang');
  let index = Math.max(0, scenes.findIndex(scene => scene.id === checkpoint.state?.scene));
  const { read, write } = window.labLearning;
  const preferencesKey = 'lab-an-toan-so:cuoc-goi-im-lang:audio';
  const preferences = read(preferencesKey);
  let musicOn = preferences?.music !== false;
  let voiceOn = preferences?.voice !== false;
  let audioStarted = false;
  let audio, bus, musicTimer, clockTimer;
  let callStarted = Date.now();
  let callRole = '';
  let narrationVersion = 0;
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  const speech = window.speechSynthesis;
  const recording = new Audio();
  musicButton.disabled = !AudioEngine;

  function updateAudioControls() {
    for (const [button, name, enabled] of [
      [musicButton, 'Nhạc', Boolean(AudioEngine && musicOn)],
      [voiceButton, 'Giọng', voiceOn],
    ]) {
      button.textContent = name + (enabled ? ': Bật' : ': Tắt');
      button.setAttribute('aria-pressed', String(enabled));
    }
    playAudioButton.hidden = audioStarted || index === 0 || !(voiceOn || (AudioEngine && musicOn));
  }

  function note(frequency, delay, duration, volume, wave = 'sine') {
    const start = audio.currentTime + delay;
    const oscillator = audio.createOscillator();
    const envelope = audio.createGain();
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(frequency, start);
    envelope.gain.setValueAtTime(.0001, start);
    envelope.gain.exponentialRampToValueAtTime(volume, start + .2);
    envelope.gain.exponentialRampToValueAtTime(.0001, start + duration);
    oscillator.connect(envelope).connect(bus);
    oscillator.start(start);
    oscillator.stop(start + duration);
  }

  function syncMusic() {
    if (!audio) return;
    const audible = audioStarted && musicOn && !document.hidden && index !== 0 && audio.state === 'running';
    const quiet = ['debrief', 'safe'].includes(scenes[index].id);
    bus.gain.setTargetAtTime(audible ? (quiet ? .26 : .75) : 0, audio.currentTime, .08);
    if (!audible) {
      clearInterval(musicTimer);
      musicTimer = undefined;
      return;
    }
    if (musicTimer !== undefined) return;
    const cue = () => {
      note(98, 0, 3.8, .065);
      note(146.83, 0, 3.6, .035);
      [196, 233.08, 220, 174.61].forEach((frequency, i) => note(frequency, i * .85, 1.2, .04, 'triangle'));
    };
    cue();
    musicTimer = setInterval(cue, 4000);
  }

  function stopNarration() {
    narrationVersion += 1;
    speech?.cancel();
    recording.pause();
    stage.classList.remove('is-speaking');
  }

  function speak(scene) {
    stopNarration();
    if (!audioStarted || !voiceOn || scene.type !== 'call' || document.hidden) return;
    const version = narrationVersion;
    const stillCurrent = () => version === narrationVersion;
    const playRecording = async () => {
      if (!stillCurrent()) return;
      recording.src = '/assets/silence-' + scene.id + '.mp3';
      try {
        await recording.play();
        if (stillCurrent() && !recording.paused) stage.classList.add('is-speaking');
      } catch {
        if (stillCurrent()) audioStatus.textContent = 'Chưa phát được giọng đọc. Phụ đề vẫn hiển thị đầy đủ.';
      }
    };
    const voice = speech?.getVoices().find(item => item.localService && /^vi(?:-|$)/i.test(item.lang));
    if (!voice || !window.SpeechSynthesisUtterance) return void playRecording();
    const utterance = new SpeechSynthesisUtterance(scene.text);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = .92;
    utterance.pitch = scene.speaker.includes('công an') ? .86 : 1;
    utterance.onstart = () => { if (stillCurrent()) stage.classList.add('is-speaking'); };
    utterance.onend = () => { if (stillCurrent()) stage.classList.remove('is-speaking'); };
    utterance.onerror = () => {
      if (stillCurrent()) {
        stage.classList.remove('is-speaking');
        void playRecording();
      }
    };
    try {
      speech.speak(utterance);
    } catch {
      void playRecording();
    }
  }
  recording.addEventListener('ended', () => {
    if (recording.ended) stage.classList.remove('is-speaking');
  });

  async function startMusic() {
    if (!AudioEngine || !audioStarted || !musicOn || index === 0) {
      syncMusic();
      return;
    }
    try {
      if (!audio) {
        audio = new AudioEngine();
        bus = audio.createGain();
        bus.gain.value = 0;
        bus.connect(audio.destination);
      }
      if (audio.state !== 'running') await audio.resume();
      syncMusic();
    } catch {
      if (musicOn) audioStatus.textContent = 'Chưa phát được nhạc nền. Bạn có thể bật lại nhạc ở phía trên.';
    }
  }

  function beginAudio() {
    audioStarted = true;
    audioStatus.textContent = '';
    updateAudioControls();
    void startMusic();
  }

  function saveAudioPreferences() {
    write(preferencesKey, { music: musicOn, voice: voiceOn });
    audioStatus.textContent = '';
    updateAudioControls();
  }

  musicButton.addEventListener('click', () => {
    musicOn = !musicOn;
    saveAudioPreferences();
    void startMusic();
  });

  voiceButton.addEventListener('click', () => {
    voiceOn = !voiceOn;
    saveAudioPreferences();
    speak(scenes[index]);
  });

  playAudioButton.addEventListener('click', () => {
    beginAudio();
    speak(scenes[index]);
    stage.querySelector('h1')?.focus({ preventScroll: true });
  });

  const avatar = '<div class="silence-avatar" aria-hidden="true"><span>☎</span></div>';
  const waveform = '<div class="silence-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>';
  const label = scene => `<p class="silence-eyebrow">${escape(scene.eyebrow || scene.role)}</p>`;
  const title = scene => `<h1 tabindex="-1">${escape(scene.title)}</h1>`;
  const copy = scene => `<p class="silence-copy">${escape(scene.text)}</p>`;
  const next = scene => `<div class="silence-actions"><button type="button" class="silence-primary" data-action="next">${escape(scene.action)} <span aria-hidden="true">→</span></button></div>`;
  const debrief = `
    <ol class="silence-lessons">
      <li><strong>Mượn danh công an.</strong> Một giọng nói tự tin hay thông tin cá nhân không xác nhận được danh tính người gọi.</li>
      <li><strong>Tạo sự im lặng.</strong> Yêu cầu giữ bí mật và không liên lạc khiến học sinh và gia đình không thể kiểm tra với nhau.</li>
      <li><strong>Lợi dụng tài khoản quen thuộc.</strong> Tin nhắn từ tài khoản của con cũng cần được xác minh bằng một cách liên lạc khác.</li>
      <li><strong>Thúc ép bằng nỗi sợ.</strong> Tin con gặp nguy hiểm khiến mẹ chỉ muốn hành động thật nhanh.</li>
    </ol>
    <h2>Nếu gặp tình huống tương tự</h2>
    <ul class="silence-lessons">
      <li>Ngắt cuộc gọi gây áp lực. Không chuyển tiền hoặc cung cấp mật khẩu, mã xác thực.</li>
      <li>Học sinh: liên hệ ngay với cha mẹ, thầy cô hoặc một người lớn đáng tin cậy. Không làm theo yêu cầu giữ bí mật hay tự cô lập.</li>
      <li>Phụ huynh: bình tĩnh liên hệ con, nhà trường và người thân qua những cách liên lạc quen thuộc; xác minh với cơ quan công an qua kênh chính thức do mình tự tìm.</li>
      <li>Nếu đã chuyển tiền, liên hệ ngân hàng ngay để nhờ hỗ trợ và trình báo công an, giữ lại thông tin cuộc gọi và giao dịch.</li>
    </ul>
    <p class="silence-reassure">Bị lừa không phải lỗi của nạn nhân. Kẻ lừa đảo cố ý khai thác sự tin tưởng và nỗi lo cho người thân.</p>
    <p class="silence-source">Tình huống hư cấu lấy cảm hứng từ <a href="https://baoangiang.com.vn/canh-bao-thu-doan-lua-dao-gia-danh-cong-an-dan-dung-bat-coc-hoc-sinh-de-chiem-doat-tien-a424392.html" target="_blank" rel="noopener noreferrer">cảnh báo của Báo An Giang</a>.</p>
    <div class="silence-actions"><button type="button" class="silence-primary" data-action="restart">Chơi lại <span aria-hidden="true">↺</span></button><a class="silence-secondary" href="/practice.html">Về Thực hành</a></div>`;

  function render(save = true, focus = true) {
    const scene = scenes[index];
    clearInterval(clockTimer);
    const role = scene.role || '';
    if (['call', 'ring'].includes(scene.type) && role !== callRole) { callRole = role; callStarted = Date.now(); }
    let content;
    if (scene.type === 'intro') {
      content = `${label(scene)}<div class="silence-intro-mark" aria-hidden="true">◌</div>${title(scene)}${copy(scene)}<p class="silence-content-note">Câu chuyện hư cấu có nội dung gây lo lắng về lừa đảo và gia đình. Bạn có thể thoát bất cứ lúc nào. Không có cuộc gọi hay giao dịch thật.</p><p class="silence-audio-hint">Nhạc và giọng đọc phát khi bạn bắt đầu. Bạn có thể tắt từng mục ở phía trên. Phụ đề luôn hiển thị.</p>${next(scene)}`;
    } else if (scene.type === 'ring') {
      content = `${label(scene)}<div class="silence-ring">${avatar}</div>${title(scene)}<p class="silence-ring-label">${escape(scene.text)}</p>${next(scene)}`;
    } else if (scene.type === 'call') {
      content = `<div class="silence-call-head">${avatar}<div><p>${escape(scene.role)} · CUỘC GỌI GIẢ LẬP</p><strong>${escape(scene.speaker)}</strong><span data-clock>00:00</span></div></div>${waveform}<div class="silence-caption">${title(scene)}<p class="silence-speaker">${escape(scene.speaker)}</p>${copy(scene)}</div>${next(scene)}`;
    } else if (scene.type === 'thought') {
      content = `${label(scene)}<div class="silence-thought-mark" aria-hidden="true">“</div>${title(scene)}<div class="silence-thought">${copy(scene)}</div><p class="silence-hint">Một suy nghĩ trong câu chuyện</p>${next(scene)}`;
    } else if (scene.type === 'transfer') {
      content = `${label(scene)}${title(scene)}${copy(scene)}<div class="silence-receipt"><span>GIAO DỊCH MÔ PHỎNG</span><strong>50.000.000 ₫</strong><span>Đã chuyển · Số tiền hư cấu</span></div><p class="silence-hint">Không có giao dịch thật.</p>${next(scene)}`;
    } else if (scene.type === 'debrief') {
      content = `${label(scene)}${title(scene)}${copy(scene)}${debrief}`;
    } else {
      content = `${label(scene)}<div class="silence-rule" aria-hidden="true"></div>${title(scene)}${copy(scene)}${next(scene)}`;
    }
    stage.dataset.scene = scene.id;
    stage.dataset.kind = scene.type;
    stage.dataset.role = role;
    stage.innerHTML = `<div class="silence-scene">${content}</div>`;
    stage.setAttribute('aria-busy', 'false');
    stage.scrollTop = 0;
    updateAudioControls();
    if (save) checkpoint.save({ scene: scene.id });
    if (focus) stage.querySelector('h1')?.focus({ preventScroll: true });
    if (scene.type === 'call') {
      const tick = () => {
        const elapsed = Math.floor((Date.now() - callStarted) / 1000);
        const clock = stage.querySelector('[data-clock]');
        if (clock) clock.textContent = String(Math.floor(elapsed / 60)).padStart(2, '0') + ':' + String(elapsed % 60).padStart(2, '0');
      };
      tick();
      clockTimer = setInterval(tick, 1000);
    }
    syncMusic();
    speak(scene);
  }

  stage.addEventListener('click', event => {
    const action = event.target.closest('[data-action]')?.dataset.action;
    if (action === 'next' && index < scenes.length - 1) {
      index += 1;
      if (!audioStarted) beginAudio();
      render();
    }
    if (action === 'restart') {
      index = 0;
      callRole = '';
      audioStarted = false;
      audioStatus.textContent = '';
      render();
    }
  });
  document.addEventListener('visibilitychange', () => {
    syncMusic();
    if (document.hidden) stopNarration();
  });
  window.addEventListener('pagehide', () => {
    audioStarted = false;
    syncMusic();
    clearInterval(clockTimer);
    stopNarration();
  });
  window.addEventListener('pageshow', event => { if (event.persisted) { render(false, false); } });
  render(false, false);
})();
