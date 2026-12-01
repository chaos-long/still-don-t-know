(async () => {
  const card = document.querySelector('.practice-card');
  const progress = document.querySelector('#practice-progress');
  const play = document.querySelector('#practice-play');
  const syncPanel = document.querySelector('#practice-sync-panel');
  const syncStatus = document.querySelector('#practice-sync-status');
  const sync = document.querySelector('#practice-sync');
  const transferPanel = document.querySelector('#progress-transfer');
  const guestProgress = document.querySelector('#practice-guest-progress');
  const transfer = document.querySelector('#practice-transfer');
  const statusLabels = { active: 'Đang chơi', completed: 'Đã hoàn thành' };
  const checkpoint = await window.labProgress.open(card.dataset.gameId, { forGame: false });

  function render() {
    progress.textContent = statusLabels[checkpoint.status] || 'Chưa bắt đầu';
    play.textContent = { active: 'Tiếp tục', completed: 'Mở lại' }[checkpoint.status] || 'Bắt đầu';
    const conflict = checkpoint.problem === 'conflict';
    syncPanel.hidden = !checkpoint.problem;
    syncStatus.textContent = conflict ? 'Cần chọn bản lưu' : 'Chưa đồng bộ';
    sync.textContent = conflict ? 'Chọn bản lưu' : 'Thử đồng bộ';
    const guestStatus = checkpoint.guestStatus;
    transferPanel.hidden = !guestStatus;
    guestProgress.textContent = guestStatus ? statusLabels[guestStatus] : '';
  }

  function onClick(button, action) {
    button.addEventListener('click', async () => {
      button.disabled = true;
      try { await action(); }
      finally {
        render();
        button.disabled = false;
      }
    });
  }

  onClick(sync, () => checkpoint.problem === 'conflict' ? checkpoint.resolveConflict() : checkpoint.refresh());
  onClick(transfer, checkpoint.transfer);
  window.addEventListener('online', async () => {
    await checkpoint.refresh();
    render();
  });
  render();
  if (!transferPanel.hidden && location.hash === '#progress-transfer') transferPanel.scrollIntoView();
})();
