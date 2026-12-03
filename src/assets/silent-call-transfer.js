const formatter = new Intl.NumberFormat('vi-VN');
export const money = amount => formatter.format(amount) + ' ₫';

function digits(amount) {
  return [...formatter.format(amount)].map(character => character === '.' ?
    '<span class="silence-separator">.</span>' :
    `<span class="silence-digit" style="--digit:${character}"><span>${'0123456789'.split('').map(digit => `<b>${digit}</b>`).join('')}</span></span>`).join('');
}

export function transferBalance(amount) {
  return `<div class="silence-balance" data-amount="${amount}">
    <span class="silence-digits" aria-hidden="true">${digits(amount)}<span class="silence-currency">₫</span></span>
    <span class="silence-sr" data-balance-text>${money(amount)}</span>
  </div>`;
}

export function bindSilentTransfer(stage, { amount, holdMs, steadyReadout = false }, complete) {
  const events = new AbortController();
  const { signal } = events;
  const button = stage.querySelector('[data-hold-transfer]');
  const alternative = stage.querySelector('[data-run-transfer]');
  const balance = stage.querySelector('.silence-balance');
  const readout = stage.querySelector('[data-balance-text]');
  const columns = Array.from(stage.querySelector('.silence-digits').children).slice(0, -1);
  const bar = stage.querySelector('progress');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let elapsed = 0;
  let started = 0;
  let frame = 0;
  let input;
  let finished = false;

  function paint(fraction) {
    const remaining = Math.ceil(amount * (1 - fraction));
    if (reducedMotion.matches && fraction < 1 && !steadyReadout) return remaining;
    if (reducedMotion.matches && steadyReadout && fraction < 1) {
      const step = Math.floor(fraction * 20) / 20;
      if (bar.value === step) return Math.ceil(amount * (1 - step));
      fraction = step;
    }
    const displayed = Math.ceil(amount * (1 - fraction));
    if (balance.dataset.amount !== String(displayed)) {
      const value = formatter.format(displayed).padStart(columns.length);
      for (const [index, column] of columns.entries()) {
        const digit = value[index];
        // Separators are anchored at the units end, even as leading columns disappear.
        column.style.visibility = digit === ' ' ? 'hidden' : '';
        if (digit !== ' ' && digit !== '.') column.style.setProperty('--digit', digit);
      }
      balance.dataset.amount = displayed;
    }
    bar.value = fraction;
    return displayed;
  }

  function finish() {
    finished = true;
    cancelAnimationFrame(frame);
    paint(1);
    complete();
  }

  function step(now) {
    if (!input) return;
    const duration = elapsed + Math.max(0, now - started);
    if (duration >= holdMs) return finish();
    paint(duration / holdMs);
    frame = requestAnimationFrame(step);
  }

  function start(mode, key) {
    if (input || finished) return false;
    input = { mode, key };
    started = performance.now();
    button.setAttribute('aria-pressed', 'true');
    if (mode === 'tap') alternative.textContent = 'Tạm dừng';
    frame = requestAnimationFrame(step);
    return true;
  }

  function pause() {
    if (!input || finished) return;
    cancelAnimationFrame(frame);
    elapsed = Math.min(holdMs, elapsed + Math.max(0, performance.now() - started));
    input = undefined;
    if (elapsed === holdMs) return finish();
    button.setAttribute('aria-pressed', 'false');
    alternative.textContent = 'Chạm để tiếp tục';
    const remaining = paint(elapsed / holdMs);
    if (!reducedMotion.matches || steadyReadout) readout.textContent = money(remaining);
  }

  button.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || !start('pointer', event.pointerId)) return;
    button.setPointerCapture(event.pointerId);
  }, { signal });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    button.addEventListener(type, event => {
      if (input?.mode === 'pointer' && input.key === event.pointerId) pause();
    }, { signal });
  }
  button.addEventListener('contextmenu', event => event.preventDefault(), { signal });
  button.addEventListener('keydown', event => {
    if (event.key !== ' ' && event.key !== 'Enter') return;
    event.preventDefault();
    if (!event.repeat) start('keyboard', event.key);
  }, { signal });
  button.addEventListener('keyup', event => {
    if (input?.mode !== 'keyboard' || input.key !== event.key) return;
    event.preventDefault();
    pause();
  }, { signal });
  button.addEventListener('blur', () => {
    if (input?.mode === 'keyboard') pause();
  }, { signal });
  alternative.addEventListener('click', () => {
    if (input?.mode === 'tap') pause();
    else start('tap');
  }, { signal });
  window.addEventListener('blur', pause, { signal });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
  }, { signal });
  return () => {
    cancelAnimationFrame(frame);
    events.abort();
  };
}
