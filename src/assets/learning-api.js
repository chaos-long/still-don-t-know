(() => {
  const { id } = window.labAccount;

  async function request(path, { method = 'GET', body } = {}) {
    const headers = {};
    if (id) headers['X-Lab-Account'] = id;
    const payload = body === undefined ? undefined : JSON.stringify(body);
    if (payload) headers['Content-Type'] = 'application/json';
    let response;
    try {
      response = await fetch(path, {
        method, headers, body: payload, cache: 'no-store',
        signal: AbortSignal.timeout(method === 'GET' ? 4500 : 7500),
        keepalive: Boolean(payload && payload.length < 12000),
      });
    } catch {
      throw new Error('Không thể kết nối. Hãy thử lại khi có mạng.');
    }
    const data = await response.json();
    if (!response.ok) {
      throw Object.assign(new Error(data.message || 'Không thể đồng bộ dữ liệu.'), { status: response.status, data });
    }
    return data;
  }

  const fallback = new Map();
  function read(key, raw = false) {
    let value = fallback.get(key);
    if (value === undefined) {
      try { value = localStorage.getItem(key); }
      catch { return null; }
    }
    try { return raw ? value : JSON.parse(value); }
    catch { return null; }
  }
  function write(key, value, raw = false) {
    const stored = raw ? value : JSON.stringify(value);
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, stored);
      fallback.delete(key);
      return true;
    } catch {
      fallback.set(key, value === null ? null : stored);
      return false;
    }
  }
  function keys(prefix) {
    const names = new Set(fallback.keys());
    try {
      for (let index = 0; index < localStorage.length; index += 1) names.add(localStorage.key(index));
    } catch { /* The browser can disable local storage. */ }
    return [...names].filter(key => key?.startsWith(prefix));
  }
  function choose(title, message, options) {
    const dialog = document.createElement('dialog');
    dialog.className = 'learning-dialog';
    dialog.setAttribute('aria-label', title);
    const form = document.createElement('form');
    form.method = 'dialog';
    const heading = document.createElement('h2');
    heading.textContent = title;
    const close = document.createElement('button');
    close.className = 'learning-dialog-close';
    close.setAttribute('aria-label', 'Đóng');
    close.value = '';
    close.textContent = '×';
    const description = document.createElement('p');
    description.textContent = message;
    const actions = document.createElement('div');
    actions.className = 'learning-actions';
    for (const [value, label] of options) {
      const button = document.createElement('button');
      button.className = 'button';
      button.value = value;
      button.textContent = label;
      actions.append(button);
    }
    form.append(heading, close, description, actions);
    dialog.append(form);
    document.body.append(dialog);
    return new Promise(resolve => {
      dialog.addEventListener('close', () => {
        dialog.remove();
        resolve(dialog.returnValue);
      }, { once: true });
      dialog.showModal();
    });
  }
  const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('');
  window.labLearning = Object.freeze({ request, read, write, keys, choose, newId });
})();
