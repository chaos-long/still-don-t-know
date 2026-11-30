(() => {
  const root = document.documentElement;
  const accountId = root.dataset.accountId;
  window.labAccount = Object.freeze({
    id: accountId || null,
    storageKey: key => `lab-an-toan-so:${accountId ? `account:${accountId}` : 'guest'}:${key}`,
  });
  const channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel('lab-an-toan-so:auth') : null;
  if (root.hasAttribute('data-auth-changed')) {
    channel?.postMessage({ id: window.labAccount.id });
    const url = new URL(location.href);
    url.searchParams.delete('signed-in');
    url.searchParams.delete('logged-out');
    history.replaceState(null, '', url);
  }
  channel?.addEventListener('message', ({ data }) => {
    if (data?.id !== window.labAccount.id) location.reload();
    else if (accountId) void checkSession(true);
  });
  if (!accountId) return;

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
        location.reload();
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
      if (!checkAgain) delete root.dataset.checkingSession;
    } finally {
      checking = false;
      if (checkAgain) {
        checkAgain = false;
        void checkSession();
      }
    }
  }

  watchExpiration(Number(root.dataset.sessionMs));
  window.addEventListener('pagehide', () => { root.dataset.checkingSession = ''; });
  window.addEventListener('pageshow', event => { if (event.persisted) void checkSession(true); });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) void checkSession(true);
  });
})();
