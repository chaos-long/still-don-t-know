(() => {
  const quiz = document.querySelector('#quiz');
  if (!quiz) return;
  const model = window.labQuiz;
  const { storageKey } = window.labAccount;
  const { request, read, write, choose, newId } = window.labLearning;
  const find = id => quiz.querySelector('#quiz-' + id);
  const choices = find('choices');
  const feedback = find('feedback');
  const round = find('round');
  const result = find('result');
  const setup = find('setup');
  const select = find('set');
  const shell = round.querySelector('.sp-shell');
  const base = '/api/quiz/attempts';
  const startKey = storageKey('quiz-start-pending');
  const keyFor = id => storageKey('quiz-answer-pending:' + id);
  const label = choice => choice === 'scam' ? 'Lừa đảo' : 'An toàn';
  const pages = { active: 0, completed: 0 };
  let attempt;
  let locked = false;
  let retrySetup;

  function setupMessage(message, retry) {
    find('notice').textContent = message;
    retrySetup = retry;
    find('retry-sync').hidden = !retry;
  }

  function mode(panel) {
    setup.hidden = panel !== setup;
    result.hidden = panel !== result;
    round.hidden = panel !== round;
  }

  function showQuestion(question, position) {
    mode(round);
    shell.dataset.view = 'chat';
    find('round-title').textContent = attempt.title;
    find('position').textContent = 'Câu ' + (position + 1) + ' / ' + attempt.total;
    find('progress').max = attempt.total;
    find('progress').value = position;
    const arrived = find('arrived');
    arrived.dateTime = attempt.updatedAt;
    arrived.textContent = new Date(attempt.updatedAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    model.renderMessage(round, question);
    find('reply').hidden = true;
    feedback.hidden = true;
    choices.hidden = false;
    find('retry-answer').hidden = true;
    find('sync-status').textContent = '';
    find('question').focus();
  }

  function showResult() {
    mode(result);
    find('score').textContent = attempt.score + ' / ' + attempt.total + ' câu đúng · ' + Math.round(attempt.score / attempt.total * 100) + '%';
    find('retry').hidden = Boolean(attempt.setId && !Array.from(select.options).some(option => option.value === attempt.setId));
    const list = find('review');
    list.replaceChildren(...attempt.review.map(item => {
      const li = document.createElement('li');
      const details = document.createElement('details');
      const heading = document.createElement('summary');
      heading.textContent = item.question.sender + (item.correct ? ' · Đúng' : ' · Sai');
      const text = document.createElement('p');
      text.textContent = item.question.message;
      const explanation = document.createElement('p');
      explanation.textContent = 'Bạn chọn ' + label(item.choice) + '. Đáp án ' + label(item.answer) + '. ' + item.explanation;
      details.append(heading, text, explanation);
      li.append(details);
      return li;
    }));
    find('result-title').focus();
  }

  function showAttempt() {
    if (attempt.status === 'completed') showResult();
    else showQuestion(attempt.question, attempt.answered);
  }

  async function exclusive(action, fail = message => setupMessage(message, refresh)) {
    if (locked) return;
    locked = true;
    const active = document.activeElement;
    setup.inert = true;
    if (active instanceof HTMLButtonElement) active.disabled = true;
    try { await action(); }
    catch (error) { fail(error.message); }
    finally {
      locked = false;
      setup.inert = false;
      if (active instanceof HTMLButtonElement) active.disabled = false;
    }
  }

  async function showHistory(status, reset = false) {
    const page = reset ? 0 : pages[status];
    const { attempts, more } = await request(base + '?status=' + status + '&page=' + page);
    const list = find(status);
    if (reset) list.replaceChildren();
    pages[status] = page + 1;
    find(status + '-more').hidden = !more;
    find(status + '-empty').hidden = !reset || attempts.length !== 0;
    const ids = new Set([...list.children].map(item => item.dataset.attempt));
    for (const item of attempts) {
      if (ids.has(item.id)) continue;
      const li = document.createElement('li');
      li.dataset.attempt = item.id;
      const title = document.createElement('p');
      const strong = document.createElement('strong');
      strong.textContent = item.title;
      const info = document.createElement('small');
      const score = (status === 'completed' ? item.score : item.answered) + ' / ' + item.total;
      info.textContent = score + (status === 'completed' ? ' câu đúng' : ' câu đã trả lời') +
        ' · ' + new Date(item.updatedAt).toLocaleString('vi-VN');
      title.append(strong, info);
      const go = document.createElement('button');
      go.type = 'button';
      go.className = 'button';
      go.textContent = status === 'completed' ? 'Xem kết quả' : 'Tiếp tục';
      go.addEventListener('click', () => void exclusive(() => open(item.id)));
      li.append(title, go);
      list.append(li);
    }
  }

  async function refresh() {
    const selected = select.value || new URLSearchParams(location.search).get('set');
    setupMessage('Đang tải bộ câu hỏi và các lượt đã lưu…');
    const [sets, active, completed] = await Promise.allSettled([
      model.library(), showHistory('active', true), showHistory('completed', true),
    ]);
    if (sets.status === 'fulfilled') {
      const available = sets.value.sets.filter(item => !item.pending);
      select.replaceChildren(new Option('Ngân hàng gốc · 10 câu mỗi lượt', ''), ...available.map(item => new Option(item.title, item.id)));
      if (available.some(item => item.id === selected)) select.value = selected;
    }
    if (sets.status !== 'fulfilled' || sets.value.offline || active.status !== 'fulfilled' || completed.status !== 'fulfilled') {
      setupMessage('Chưa tải được toàn bộ dữ liệu. Hãy thử lại khi có mạng.', refresh);
    } else if (sets.value.sets.some(item => item.pending)) {
      setupMessage('Có bộ câu hỏi chờ đồng bộ. Mở trang Tạo bộ câu hỏi để chọn bản lưu.');
    } else if (selected && !select.value) setupMessage('Bộ câu hỏi này hiện không có trong tài khoản.');
    else setupMessage('');
  }

  async function start(setId) {
    const body = read(startKey) || { id: newId(), setId };
    write(startKey, body);
    try {
      ({ attempt } = await request(base, { method: 'POST', body }));
      write(startKey, null);
      showAttempt();
    } catch (error) {
      if (error.status === 400 || error.status === 404) write(startKey, null);
      throw error;
    }
  }

  async function refreshAndResume() {
    await refresh();
    if (read(startKey)) await start(null);
  }

  async function open(id) {
    ({ attempt } = await request(base + '/' + id));
    const pending = read(keyFor(id));
    if (!pending) return showAttempt();
    if (attempt.status === 'active') showQuestion(attempt.question, attempt.answered);
    else showQuestion(attempt.review[pending.index].question, pending.index);
    await retryAnswer(pending);
  }

  function showFeedback(receipt, question) {
    showQuestion(question, receipt.index);
    find('progress').value = receipt.index + 1;
    find('reply').querySelector('.sp-bubble').textContent = label(receipt.choice);
    find('reply').hidden = false;
    find('verdict').textContent = (receipt.correct ? 'Chính xác' : 'Đáp án đúng') + ' · ' + label(receipt.answer);
    find('explanation').textContent = receipt.explanation;
    find('next').textContent = attempt.status === 'completed' ? 'Xem kết quả' : 'Câu tiếp theo';
    choices.hidden = true;
    feedback.hidden = false;
    find('verdict').focus();
  }

  async function retryAnswer(pending) {
    if (!pending) return;
    const key = keyFor(attempt.id);
    choices.hidden = true;
    find('retry-answer').hidden = true;
    find('sync-status').textContent = 'Đang lưu câu trả lời…';
    try {
      if (pending.forkId) {
        const body = { id: pending.forkId, from: attempt.id, index: pending.index, choice: pending.choice };
        ({ attempt } = await request(base, { method: 'POST', body }));
        write(key, null);
        return showAttempt();
      }
      const { index, revision, choice } = pending;
      const response = await request(base + '/' + attempt.id + '/answer', { method: 'PUT', body: { index, revision, choice } });
      attempt = response.attempt;
      write(key, null);
      showFeedback(response.feedback, pending.question);
    } catch (error) {
      const remote = error.data?.attempt;
      if (remote) {
        const selected = await choose('Câu này đã có câu trả lời', 'Lượt làm đã thay đổi trên thiết bị khác. Bạn có thể tiếp tục lượt đó hoặc giữ câu vừa chọn trong một lượt riêng.',
          [['cloud', 'Tiếp tục lượt đã lưu'], ['local', 'Tạo lượt riêng'], ['', 'Để sau']]);
        if (selected === 'cloud') {
          write(key, null);
          attempt = remote;
          return showAttempt();
        }
        if (selected === 'local') {
          const next = { ...pending, forkId: newId() };
          write(key, next);
          return retryAnswer(next);
        }
      }
      find('sync-status').textContent = remote ? 'Hãy chọn cách tiếp tục để giữ câu trả lời.' :
        'Chưa đồng bộ được câu trả lời. Hãy thử lại khi có mạng.';
      find('retry-answer').hidden = false;
      find('retry-answer').focus();
    }
  }

  choices.addEventListener('click', event => {
    const button = event.target.closest('[data-answer]');
    if (!button || choices.hidden) return;
    void exclusive(async () => {
      const pending = { index: attempt.answered, revision: attempt.revision, choice: button.dataset.answer, question: attempt.question };
      write(keyFor(attempt.id), pending);
      await retryAnswer(pending);
    });
  });

  find('retry-answer').addEventListener('click', () => void exclusive(() => retryAnswer(read(keyFor(attempt.id)))));
  find('next').addEventListener('click', showAttempt);
  find('back').addEventListener('click', () => {
    shell.dataset.view = 'list';
    find('open-chat').focus();
  });
  find('open-chat').addEventListener('click', () => {
    shell.dataset.view = 'chat';
    find('question').focus();
  });
  find('start').addEventListener('click', () => void exclusive(() => start(select.value || null), message => setupMessage(message, () => start(select.value || null))));
  find('retry').addEventListener('click', () => {
    mode(setup);
    void exclusive(() => start(attempt.setId), message => setupMessage(message, () => start(attempt.setId)));
  });
  find('other').addEventListener('click', () => {
    mode(setup);
    select.focus();
    void exclusive(refresh);
  });
  find('retry-sync').addEventListener('click', () => { if (retrySetup) void exclusive(retrySetup); });
  for (const status of Object.keys(pages)) {
    find(status + '-more').addEventListener('click', () => void exclusive(() => showHistory(status)));
  }
  find('import').addEventListener('change', event => {
    const input = event.target;
    const file = input.files[0];
    if (!file) return;
    void exclusive(async () => {
      if (file.size > 512_000) throw new Error('Tệp quá lớn.');
      const { validateQuizSet } = await model.data;
      let parsed;
      try { parsed = JSON.parse(await file.text()); }
      catch { throw new Error('Tệp không phải JSON hợp lệ.'); }
      const set = validateQuizSet(parsed);
      const id = newId();
      try {
        const saved = await model.save(id, 0, set);
        if (!saved) return;
        select.add(new Option(saved.title, saved.id));
        select.value = saved.id;
        setupMessage('Đã nhập bộ câu hỏi vào tài khoản.');
      } catch (error) {
        setupMessage(error.savedOnDevice ? 'Bộ đã nhập đang chờ đồng bộ. Hãy thử lại khi có mạng.' : error.message, refresh);
      }
    }, message => setupMessage(message)).finally(() => { input.value = ''; });
  });
  window.addEventListener('online', () => {
    if (!round.hidden && attempt && read(keyFor(attempt.id))) void exclusive(() => retryAnswer(read(keyFor(attempt.id))));
    else if (!setup.hidden) void exclusive(() => read(startKey) ? start(null) : refresh());
  });
  quiz.hidden = false;
  void exclusive(refreshAndResume, message => setupMessage(message, refreshAndResume));
})();
