(() => {
  const root = document.documentElement;
  const accountId = root.dataset.accountId;
  const channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel('lab-an-toan-so:auth') : null;
  if (root.hasAttribute('data-auth-changed')) {
    channel?.postMessage('session-changed');
    const url = new URL(location.href);
    url.searchParams.delete('signed-in');
    url.searchParams.delete('logged-out');
    history.replaceState(null, '', url);
  }
  if (!accountId) {
    channel?.close();
    return;
  }

  window.labAccount = Object.freeze({
    storageKey: key => `lab-an-toan-so:account:${accountId}:${key}`,
  });

  let expiresTimer;
  let checking = false;
  let checkAgain = false;

  function watchExpiration(expiresInMs) {
    clearTimeout(expiresTimer);
    expiresTimer = setTimeout(() => checkSession(true), expiresInMs);
  }

  async function checkSession(hide = false) {
    if (hide) root.dataset.checkingSession = '';
    if (checking) {
      checkAgain ||= hide;
      return;
    }
    checking = true;
    try {
      const response = await fetch('/api/auth/session', { cache: 'no-store', signal: AbortSignal.timeout(10000) });
      if (checkAgain) return;
      if (response.status === 401) {
        location.replace('/login.html');
        return;
      }
      if (!response.ok) throw new Error('Không thể kiểm tra phiên đăng nhập.');
      const { user, expiresInMs } = await response.json();
      if (checkAgain) return;
      if (user.id !== accountId) {
        location.reload();
        return;
      }
      watchExpiration(expiresInMs);
      delete root.dataset.checkingSession;
    } catch {
      if (!checkAgain && root.hasAttribute('data-checking-session')) location.reload();
    } finally {
      checking = false;
      if (checkAgain) {
        checkAgain = false;
        void checkSession();
      }
    }
  }

  watchExpiration(Number(root.dataset.sessionMs));
  channel?.addEventListener('message', () => checkSession(true));
  window.addEventListener('pagehide', () => { root.dataset.checkingSession = ''; });
  window.addEventListener('pageshow', event => { if (event.persisted) void checkSession(true); });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) void checkSession(true);
  });
})();
