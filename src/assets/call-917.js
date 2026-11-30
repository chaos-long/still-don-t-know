window.labCall917 = {
  reflections: [
    ['Một nỗi lo', 'Ban đầu mình chỉ muốn kiểm tra xem tiền có an toàn không.'],
    ['Một tờ giấy', 'Họ biết thông tin của mình và còn đưa ra cả một thông báo xác minh.'],
    ['Một lần chuyển máy', 'Người bên ngân hàng đã chuyển máy cho họ. Có lẽ đây là quy trình thật.'],
    ['Một chút nghi ngờ', 'Mình vẫn thấy hơi lạ. Nhưng nếu dừng lại bây giờ, nhỡ tài khoản thực sự gặp vấn đề thì sao?'],
    ['Bước cuối', 'Mình chỉ cần làm xong bước cuối, rồi mọi chuyện sẽ ổn.'],
  ],
  quiet: new Set(['intro', 'brief', 'sent', 'reflect', 'result', 'stopped', 'debrief', 'advice']),
  balance: ['20.000.000 đồng', '15.000.000 đồng', '8.000.000 đồng', '0 đồng'],
};

(() => {
  const speech = window.speechSynthesis;
  const stage = document.querySelector('#bs-stage');
  if (!speech || !stage) return;

  function localVoices() {
    return speech.getVoices().filter(voice => voice.localService && /^vi(-|$)/i.test(voice.lang));
  }

  function prepareNarration() {
    const lines = [...stage.querySelectorAll('.call-line')];
    stage.querySelector('.call-narration')?.remove();
    const voices = localVoices();
    if (!lines.length || !voices.length) return;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'call-narration';
    button.textContent = 'Nghe lời thoại';
    button.addEventListener('click', () => {
      const wasSpeaking = speech.speaking || speech.pending;
      speech.cancel();
      if (wasSpeaking) return;
      lines.forEach(line => {
        const speaker = line.querySelector('strong').textContent;
        const spoken = new SpeechSynthesisUtterance(line.querySelector('p').textContent);
        const isAuthority = speaker === 'Người tự xưng là cán bộ';
        spoken.voice = voices[isAuthority && voices.length > 1 ? 1 : 0];
        spoken.lang = spoken.voice.lang;
        spoken.pitch = isAuthority ? .83 : speaker === 'Bạn' ? 1.08 : 1;
        spoken.rate = isAuthority ? .9 : .98;
        speech.speak(spoken);
      });
    });

    stage.querySelector('h1').after(button);
  }

  new MutationObserver(() => {
    speech.cancel();
    prepareNarration();
  }).observe(stage, { attributes: true, attributeFilter: ['data-chapter'] });
  speech.addEventListener('voiceschanged', prepareNarration);
  window.addEventListener('pagehide', () => speech.cancel());
})();
