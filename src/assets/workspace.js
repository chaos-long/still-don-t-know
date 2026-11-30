(async () => {
  const list = document.querySelector('#workspace-games');
  const status = document.querySelector('#workspace-status');
  const transferSection = document.querySelector('#progress-transfer');
  const guestList = document.querySelector('#guest-games');
  const statusLabels = { active: 'Đang chơi', completed: 'Đã hoàn thành' };
  const games = await window.labProgress.overview();

  function button(label, action) {
    const control = document.createElement('button');
    control.type = 'button';
    control.className = 'button';
    control.textContent = label;
    control.addEventListener('click', async () => {
      control.disabled = true;
      try { await action(); }
      finally { render(); }
    });
    return control;
  }
  function row(game, description) {
    const item = document.createElement('li');
    const copy = document.createElement('p');
    const title = document.createElement('strong');
    title.textContent = game.title;
    const detail = document.createElement('small');
    detail.textContent = description;
    copy.append(title, detail);
    item.append(copy);
    return item;
  }

  function render() {
    status.textContent = window.labAccount.id ? 'Tiến độ được đồng bộ với tài khoản.' :
      'Tiến độ của khách được lưu trên trình duyệt này.';
    list.replaceChildren();
    guestList.replaceChildren();
    for (const checkpoint of games) {
      const { game, problem } = checkpoint;
      const description = statusLabels[checkpoint.status] || 'Chưa bắt đầu';
      const pending = { conflict: 'Cần chọn bản lưu', offline: 'Chưa đồng bộ' }[problem];
      const item = row(game, pending ? description + ' · ' + pending : description);
      const actions = document.createElement('div');
      actions.className = 'learning-actions';
      const link = document.createElement('a');
      link.className = 'text-link';
      link.href = '/' + game.id + '.html';
      link.textContent = { active: 'Tiếp tục', completed: 'Mở lại' }[checkpoint.status] || 'Chơi';
      link.setAttribute('aria-label', link.textContent + ' ' + game.title);
      actions.append(link);
      if (problem === 'conflict') actions.append(button('Chọn bản lưu', checkpoint.resolveConflict));
      if (problem === 'offline') actions.append(button('Thử đồng bộ', () => checkpoint.refresh()));
      item.append(actions);
      list.append(item);
      if (checkpoint.guestStatus) {
        const guestItem = row(game, statusLabels[checkpoint.guestStatus]);
        guestItem.append(button('Chuyển tiến độ', checkpoint.transfer));
        guestList.append(guestItem);
      }
    }
    transferSection.hidden = !guestList.childElementCount;
  }
  render();
  if (!transferSection.hidden && location.hash === '#progress-transfer') transferSection.scrollIntoView();
  window.addEventListener('online', () => {
    void Promise.all(games.map(checkpoint => checkpoint.refresh())).then(render);
  });
})();
