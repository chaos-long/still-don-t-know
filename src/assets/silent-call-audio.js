import { silentCallScore, silentCallVoice } from './silent-call-data.js';

export function createSilentCallAudio(stage) {
  const musicButton = document.querySelector('#silence-music');
  const voiceButton = document.querySelector('#silence-voice');
  const playButton = document.querySelector('#silence-play-audio');
  const status = document.querySelector('#silence-audio-status');
  const { read, write } = window.labLearning;
  const key = 'lab-an-toan-so:cuoc-goi-im-lang:audio';
  const preferences = read(key);
  let musicOn = preferences?.music !== false;
  let voiceOn = preferences?.voice !== false;
  let enabled = false;
  let scene;
  let speaking = false;
  let narrationVersion = 0;
  let voiceDeadline;

  const music = new Audio('/assets/' + silentCallScore);
  music.loop = true;
  music.preload = 'auto';
  const recording = new Audio();
  const speech = window.speechSynthesis;
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  let effects, ringTimer;
  const effectsPlaying = new Set();

  function updateControls() {
    for (const [button, name, on] of [[musicButton, 'Nhạc', musicOn], [voiceButton, 'Giọng', voiceOn]]) {
      button.textContent = name + (on ? ': Bật' : ': Tắt');
      button.setAttribute('aria-pressed', String(on));
    }
    playButton.hidden = enabled || scene?.kind === 'intro' || !((scene?.music && musicOn) || (scene?.kind === 'call' && voiceOn));
  }

  const canPlayMusic = () => enabled && musicOn && !document.hidden && Boolean(scene?.music);
  const canSpeak = () => enabled && voiceOn && !document.hidden && scene?.kind === 'call';

  function mix() {
    music.volume = (scene?.music || 0) * (speaking ? .42 : 1);
  }

  function syncMusic() {
    mix();
    if (!canPlayMusic()) {
      music.pause();
    } else if (music.paused) {
      void music.play().catch(error => {
        if (error.name !== 'AbortError' && canPlayMusic()) {
          status.textContent = 'Chưa phát được nhạc nền. Hãy thử bật lại nút Nhạc.';
        }
      });
    }
  }

  function markSpeaking(value) {
    speaking = value;
    stage.classList.toggle('is-speaking', value);
    mix();
  }

  function waitForVoice(waiting) {
    const button = stage.querySelector('[data-call-continue]');
    if (!button) return;
    button.disabled = waiting;
    button.textContent = waiting ? 'Đang nghe…' : scene.action;
  }

  function finishVoice() {
    clearTimeout(voiceDeadline);
    markSpeaking(false);
    waitForVoice(false);
  }

  function stopVoice() {
    narrationVersion++;
    speech?.cancel();
    recording.onerror = null;
    recording.pause();
    finishVoice();
  }

  function speak() {
    stopVoice();
    if (!canSpeak()) return;
    const version = narrationVersion;
    const isCurrent = () => version === narrationVersion;
    function unavailable() {
      if (!isCurrent()) return;
      status.textContent = 'Chưa phát được giọng đọc. Bạn vẫn có thể đọc phụ đề.';
      stopVoice();
    }
    waitForVoice(true);
    voiceDeadline = setTimeout(unavailable, 16000);
    const playRecording = async () => {
      if (!isCurrent()) return;
      recording.onerror = unavailable;
      recording.src = '/assets/' + silentCallVoice(scene);
      try {
        await recording.play();
        if (isCurrent() && !recording.paused) markSpeaking(true);
      } catch {
        unavailable();
      }
    };
    const voice = speech?.getVoices().find(item => item.localService && /^vi(?:-|$)/i.test(item.lang));
    if (!voice || !window.SpeechSynthesisUtterance) {
      void playRecording();
      return;
    }
    const line = new SpeechSynthesisUtterance(scene.line);
    line.voice = voice;
    line.lang = voice.lang;
    line.pitch = .86;
    line.rate = .92;
    line.onstart = () => { if (isCurrent()) markSpeaking(true); };
    line.onend = () => { if (isCurrent()) finishVoice(); };
    line.onerror = () => {
      if (!isCurrent()) return;
      markSpeaking(false);
      void playRecording();
    };
    try {
      speech.speak(line);
    } catch {
      void playRecording();
    }
  }

  recording.addEventListener('ended', () => {
    if (recording.ended) finishVoice();
  });

  function tone(frequency, offset, duration, volume) {
    const start = effects.currentTime + offset;
    const oscillator = effects.createOscillator();
    const envelope = effects.createGain();
    oscillator.type = 'triangle';
    oscillator.frequency.value = frequency;
    envelope.gain.setValueAtTime(.001, start);
    envelope.gain.exponentialRampToValueAtTime(volume, start + .016);
    envelope.gain.exponentialRampToValueAtTime(.001, start + duration);
    oscillator.connect(envelope).connect(effects.destination);
    effectsPlaying.add(oscillator);
    oscillator.onended = () => {
      effectsPlaying.delete(oscillator);
      envelope.disconnect();
    };
    oscillator.start(start);
    oscillator.stop(start + duration);
  }

  function stopEffects() {
    clearInterval(ringTimer);
    ringTimer = undefined;
    for (const oscillator of effectsPlaying) oscillator.stop();
    effectsPlaying.clear();
  }

  function startRing() {
    if (ringTimer !== undefined || !canPlayMusic() || scene.kind !== 'ring' || effects?.state !== 'running') return;
    const ring = () => {
      for (const offset of [0, .32]) {
        tone(520, offset, .17, .13);
        tone(660, offset, .17, .07);
      }
    };
    ring();
    ringTimer = setInterval(ring, 2100);
  }

  function cue(name) {
    if (!canPlayMusic() || effects?.state !== 'running') return;
    if (name === 'photo') {
      tone(940, 0, .06, .12);
      tone(290, .05, .09, .085);
    }
    if (name === 'message') {
      tone(660, 0, .13, .09);
      tone(880, .085, .18, .09);
    }
  }

  function unlockEffects() {
    if (!AudioEngine || !musicOn) return;
    try {
      effects ??= new AudioEngine();
      if (effects.state === 'running') startRing();
      else void effects.resume().then(startRing, () => {});
    } catch { /* Music can play even when short sound effects are unavailable. */ }
  }

  function enable() {
    if (enabled) return;
    enabled = true;
    status.textContent = '';
    unlockEffects();
  }

  function show(next, sound) {
    scene = next;
    stopEffects();
    speak();
    syncMusic();
    startRing();
    cue(sound);
    updateControls();
  }

  function remember() {
    write(key, { music: musicOn, voice: voiceOn });
    status.textContent = '';
    updateControls();
  }

  musicButton.addEventListener('click', () => {
    musicOn = !musicOn;
    remember();
    if (scene?.music && musicOn && !enabled) {
      enable();
      speak();
      updateControls();
    }
    if (!musicOn) stopEffects();
    else if (enabled) unlockEffects();
    syncMusic();
  });
  voiceButton.addEventListener('click', () => {
    voiceOn = !voiceOn;
    remember();
    if (scene?.kind === 'call' && voiceOn && !enabled) enable();
    speak();
    syncMusic();
    updateControls();
  });
  playButton.addEventListener('click', () => {
    enable();
    show(scene);
    stage.querySelector('[data-focus-scene]')?.focus({ preventScroll: true });
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopEffects();
      stopVoice();
    } else {
      startRing();
    }
    syncMusic();
  });

  function reset() {
    enabled = false;
    stopEffects();
    stopVoice();
    music.pause();
    music.currentTime = 0;
    status.textContent = '';
  }

  return { cue, enable, reset, show };
}
