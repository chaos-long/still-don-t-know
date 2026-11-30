(() => {
  const { id: account, storageKey } = window.labAccount;
  const { request, read, write, keys, choose, newId } = window.labLearning;
  const catalog = import('/assets/game-progress-data.js');
  const gamesOpen = new Map();
  const guestKey = game => 'lab-an-toan-so:guest:' + game.key;
  const date = value => value ? new Date(value).toLocaleString('vi-VN') : 'không rõ thời điểm';

  function sameState(left, right) {
    if (left === right) return true;
    if (!left || !right || typeof left !== 'object' || typeof right !== 'object') return false;
    return Object.keys(left).length === Object.keys(right).length &&
      Object.keys(left).every(key => Object.hasOwn(right, key) && sameState(left[key], right[key]));
  }

  function notice(message, label, action) {
    let node = document.getElementById('game-save-notice');
    if (!node && !message) return;
    if (!node) {
      node = document.createElement('aside');
      node.id = 'game-save-notice';
      node.className = 'learning-notice';
      document.body.append(node);
    }
    if (!node.hidden && message && node.firstChild?.textContent === message && node.lastChild?.textContent === (label || message)) return;
    const content = document.createElement('span');
    content.setAttribute('role', 'status');
    content.textContent = message;
    node.replaceChildren(content);
    if (action) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'button';
      button.textContent = label;
      button.addEventListener('click', action);
      node.append(button);
    }
    node.hidden = !message;
  }

  async function createCheckpoint(gameId, { forGame, records }) {
    const { gameById, normalizeProgress, progressStatus } = await catalog;
    const game = gameById.get(gameId);
    const normalize = state => normalizeProgress(gameId, state);
    const guest = () => normalize(read(guestKey(game), gameId === 'exercise'));
    const storage = storageKey('progress:' + gameId);
    const endpoint = '/api/progress/' + gameId;
    const pendingPrefix = storage + ':outbox:';
    let record = account ? read(storage) : null;
    let pending = account ? keys(pendingPrefix).map(key => read(key)).filter(item =>
      typeof item?.updatedAt === 'string' && normalize(item.state))
      .sort((first, second) => second.updatedAt.localeCompare(first.updatedAt))[0] : null;
    let ready = false;
    let busy = false;
    let timer;
    let problem = '';
    let local = guest();
    let usableStorage = true;

    function notify() {
      if (!forGame) return;
      if (problem === 'conflict') {
        notice('Có hai bản tiến độ khác nhau.', 'Chọn bản lưu', () => void resolveConflict());
      } else if (problem === 'offline') {
        const message = pending ? 'Đang giữ tiến độ trên thiết bị này. Chưa đồng bộ.' : 'Chưa kết nối được để kiểm tra tiến độ.';
        notice(usableStorage ? message : 'Thiết bị chưa lưu được tiến độ. Hãy giữ trang này mở và thử đồng bộ.',
          'Thử lại', () => void refresh());
      } else if (!usableStorage) notice('Trình duyệt chưa lưu được tiến độ. Hãy giữ trang này mở.');
      else notice('');
    }
    function storePending(item) {
      pending = item;
      usableStorage = write(pendingPrefix + item.id, item);
    }
    function clearPending(saved) {
      const key = pendingPrefix + saved.id;
      const stored = read(key);
      if (stored?.version === saved.version) write(key, null);
      if (pending?.version === saved.version) pending = null;
    }
    function setRecord(value) {
      record = value;
      write(storage, value);
    }
    function remember(state, revision = record?.revision || 0) {
      const latest = pending && read(pendingPrefix + pending.id);
      const id = pending && latest?.version === pending.version ? pending.id : newId();
      storePending({ id, revision, state, version: newId(), updatedAt: new Date().toISOString() });
    }
    function migrateLegacy() {
      if (pending || read(storage + ':legacy-handled')) return;
      const legacy = normalize(read(storageKey(game.key), gameId === 'exercise'));
      if (!legacy) return;
      if (!sameState(legacy, record?.state)) remember(legacy, 0);
      if (usableStorage) write(storage + ':legacy-handled', true);
    }
    function reconcile() {
      if (pending && sameState(record?.state, pending.state)) clearPending(pending);
      problem = pending && pending.revision !== (record?.revision || 0) ? 'conflict' : '';
      notify();
    }
    async function flush() {
      if (!account || !pending || busy || problem === 'conflict') return;
      busy = true;
      const outgoing = pending;
      try {
        const result = await request(endpoint, { method: 'PUT', body: { state: outgoing.state, revision: outgoing.revision } });
        setRecord(result.record);
        clearPending(outgoing);
        if (pending?.id === outgoing.id) storePending({ ...pending, revision: record.revision });
        reconcile();
      } catch (error) {
        if (error.data?.code === 'save_conflict') {
          setRecord(error.data.record);
          reconcile();
          if (pending && sameState(record?.state, outgoing.state)) {
            storePending({ ...pending, revision: record.revision });
            reconcile();
          }
        } else {
          problem = 'offline';
          notify();
        }
      } finally {
        busy = false;
      }
      if (!problem && pending) void flush();
    }
    async function refresh(initial = false) {
      if (!account || busy) return;
      if (initial && records === null) {
        migrateLegacy();
        problem = 'offline';
        notify();
        return;
      }
      try {
        setRecord(initial && records ? records.get(gameId) || null : (await request(endpoint)).record);
        if (initial) migrateLegacy();
        reconcile();
      } catch {
        if (initial) migrateLegacy();
        problem = 'offline';
        notify();
        return;
      }
      await flush();
    }
    async function resolveConflict() {
      if (problem !== 'conflict' || !pending) return;
      const label = state => progressStatus(gameId, state) === 'completed' ? 'Đã hoàn thành' :
        state ? 'Đang chơi' : 'Chưa bắt đầu';
      const remote = record;
      const selected = await choose(game.title,
        'Tiến độ trên máy chủ và trên thiết bị khác nhau. Hãy chọn bản để tiếp tục.',
        [['cloud', `Máy chủ · ${label(remote?.state)} · ${date(remote?.updatedAt)}`],
          ['local', `Thiết bị · ${label(pending.state)} · ${date(pending.updatedAt)}`], ['', 'Để sau']]);
      if (!pending) return;
      if (selected === 'local') {
        remember(pending.state, remote?.revision || 0);
        reconcile();
        await flush();
      }
      if (selected === 'cloud') {
        clearPending(pending);
        reconcile();
      }
      if (selected && forGame && !problem && navigator.onLine) location.reload();
    }
    async function transfer() {
      const state = guest();
      if (!ready || !state || busy) return;
      if (problem === 'conflict') return resolveConflict();
      await refresh();
      if (problem) return;
      const previous = record;
      if (!sameState(state, previous?.state)) {
        const picked = await choose(game.title, previous ?
          'Tài khoản đã có tiến độ của trò chơi này. Hãy chọn bản muốn tiếp tục.' :
          'Chuyển tiến độ của khách vào tài khoản đang đăng nhập?',
        [['guest', 'Dùng tiến độ của khách'], ['', previous ? 'Giữ bản tài khoản' : 'Để sau']]);
        if (picked !== 'guest') return;
        remember(state, previous?.revision || 0);
        await flush();
        if (problem) return;
      }
      write(storage + ':transferred', state);
    }

    if (account) {
      await refresh(true);
      ready = true;
      if (forGame) {
        window.addEventListener('online', () => void refresh());
        window.addEventListener('pagehide', () => { clearTimeout(timer); void flush(); });
      }
    }

    return {
      game,
      get state() { return account ? pending?.state ?? record?.state ?? null : local; },
      get status() { return progressStatus(gameId, this.state); },
      get guestStatus() {
        const current = guest();
        return account && !sameState(current, read(storage + ':transferred')) ? progressStatus(gameId, current) : null;
      },
      get problem() { return problem; },
      get pending() { return Boolean(pending); },
      save(state) {
        const next = normalize(state);
        if (!next || sameState(next, this.state)) return;
        if (!account) {
          local = next;
          usableStorage = write(guestKey(game), next, gameId === 'exercise');
          notify();
          return;
        }
        remember(next, pending?.revision);
        notify();
        clearTimeout(timer);
        timer = setTimeout(() => void flush(), 180);
      },
      resolveConflict, refresh, transfer,
    };
  }

  function open(gameId, settings = { forGame: true }) {
    if (!gamesOpen.has(gameId)) gamesOpen.set(gameId, createCheckpoint(gameId, settings));
    return gamesOpen.get(gameId);
  }
  async function overview() {
    const { games } = await catalog;
    let records;
    if (account) {
      try { records = new Map((await request('/api/progress')).records.map(record => [record.gameId, record])); }
      catch { records = null; }
    }
    return Promise.all(games.map(game => open(game.id, { forGame: false, records })));
  }
  window.labProgress = Object.freeze({ open, overview, catalog });

  const transferLink = document.getElementById('home-guest-transfer');
  if (account && transferLink) void catalog.then(({ games, normalizeProgress }) => {
    transferLink.hidden = !games.some(game => {
      const guest = normalizeProgress(game.id, read(guestKey(game), game.id === 'exercise'));
      return guest && !sameState(guest, read(storageKey('progress:' + game.id + ':transferred')));
    });
    if (games.some(game => keys(storageKey('progress:' + game.id + ':outbox:')).length ||
        (!read(storageKey('progress:' + game.id + ':legacy-handled')) && read(storageKey(game.key), game.id === 'exercise')))) {
      void overview();
    }
  });
})();
