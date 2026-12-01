(async () => {
  const transferPanel = document.querySelector('#progress-transfer');
  const statusLabels = { active: 'Đang chơi', completed: 'Đã hoàn thành' };
  const cards = [...document.querySelectorAll('.practice-card')];
  const controllers = await Promise.all(cards.map(async card => {
    const checkpoint = await window.labProgress.open(card.dataset.gameId, { forGame: false });
    const transferItem = transferPanel.querySelector(`[data-transfer-game="${card.dataset.gameId}"]`);
    const syncPanel = card.querySelector('[data-sync-panel]');
    const sync = card.querySelector('[data-sync]');

    function render() {
      card.querySelector('[data-progress]').textContent = statusLabels[checkpoint.status] || 'Chưa bắt đầu';
      card.querySelector('[data-play]').textContent = { active: 'Tiếp tục', completed: 'Mở lại' }[checkpoint.status] || 'Bắt đầu';
      const conflict = checkpoint.problem === 'conflict';
      syncPanel.hidden = !checkpoint.problem;
      card.querySelector('[data-sync-status]').textContent = conflict ? 'Cần chọn bản lưu' : 'Chưa đồng bộ';
      sync.textContent = conflict ? 'Chọn bản lưu' : 'Thử đồng bộ';
      transferItem.hidden = !checkpoint.guestStatus;
      transferItem.querySelector('[data-guest-progress]').textContent = statusLabels[checkpoint.guestStatus] || '';
      transferPanel.hidden = !transferPanel.querySelector('[data-transfer-game]:not([hidden])');
    }

    function bind(button, action) {
      button.addEventListener('click', async () => {
        button.disabled = true;
        try { await action(); }
        finally { render(); button.disabled = false; }
      });
    }
    bind(sync, () => checkpoint.problem === 'conflict' ? checkpoint.resolveConflict() : checkpoint.refresh());
    bind(transferItem.querySelector('[data-transfer]'), checkpoint.transfer);
    render();
    return { checkpoint, render };
  }));
  window.addEventListener('online', async () => {
    await Promise.all(controllers.map(async ({ checkpoint, render }) => { await checkpoint.refresh(); render(); }));
  });
  if (!transferPanel.hidden && location.hash === '#progress-transfer') transferPanel.scrollIntoView();
})();
