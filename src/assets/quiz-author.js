(() => {
  const root = document.querySelector('#quiz-author');
  if (!root) return;
  const model = window.labQuiz;
  const { newId } = window.labLearning;
  const find = id => root.querySelector('#author-' + id);
  const fields = [...find('fields').querySelectorAll('[data-field]')];
  const list = find('list');
  const library = find('library');
  const name = find('name');
  const blank = () => ({channel:'', sender:'', context:'', message:'', answer:'', explanation:''});
  let sets = [];
  let id = '';
  let revision = 0;
  let questions = [blank()];
  let index = 0;
  let dirty = false;

  function notice(text) { find('notice').textContent = text; }

  function preview() {
    const item = questions[index];
    model.renderMessage(find('preview'), {
      ...item,
      channel: item.channel || 'Tin nhắn',
      sender: item.sender || 'Người gửi',
      message: item.message || 'Nội dung bạn viết sẽ hiện ở đây.',
    });
  }

  function label(i) { return (i + 1) + '. ' + (questions[i].sender.trim() || 'Câu hỏi mới'); }

  function renderQuestions() {
    list.replaceChildren(...questions.map((_, i) => {
      const row = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'quiz-button';
      button.textContent = label(i);
      if (i === index) button.setAttribute('aria-current', 'true');
      button.addEventListener('click', () => {
        index = i;
        renderQuestions();
        fields[0].focus();
      });
      row.append(button);
      return row;
    }));
    for (const field of fields) field.value = questions[index][field.dataset.field];
    find('remove').disabled = questions.length === 1;
    find('add').disabled = questions.length >= 50;
    find('question-title').textContent = 'Soạn câu hỏi ' + (index + 1);
    preview();
  }

  function renderLibrary() {
    library.replaceChildren(new Option('Bộ mới', ''), ...sets.map(set =>
      new Option(set.title + (set.pending ? ' · Chưa đồng bộ' : ''), set.id)));
    library.value = id;
  }

  function loadForm(set) {
    id = set?.id || '';
    revision = set?.revision || 0;
    name.value = set?.title || '';
    questions = set ? set.questions.map(item => ({...item})) : [blank()];
    index = 0;
    dirty = false;
    renderLibrary();
    renderQuestions();
  }

  async function openSet(nextId) {
    if (dirty && !window.confirm('Bạn có thay đổi chưa lưu. Chuyển bộ câu hỏi?')) {
      library.value = id;
      return;
    }
    try {
      const set = nextId ? await model.openSet(nextId) : null;
      loadForm(set);
      notice(set?.pending ? 'Bộ câu hỏi đang chờ đồng bộ. Bấm Lưu để thử lại.' : '');
    } finally {
      library.value = id;
    }
  }

  async function draft() {
    const { validateQuizSet } = await model.data;
    return validateQuizSet({ version: 1, title: name.value, questions });
  }

  async function save() {
    const clean = await draft();
    id ||= newId();
    let result;
    try { result = await model.save(id, revision, clean); }
    catch (error) {
      dirty = !error.savedOnDevice;
      throw error;
    }
    dirty = false;
    if (!result) {
      notice('Bộ câu hỏi đang chờ bạn chọn bản lưu.');
      return false;
    }
    sets = [result, ...sets.filter(set => set.id !== id)];
    if (JSON.stringify(result.questions) !== JSON.stringify(clean.questions) || result.title !== clean.title) loadForm(result);
    else {
      revision = result.revision;
      renderLibrary();
    }
    notice('Đã lưu bộ câu hỏi vào tài khoản.');
    return true;
  }

  async function handle(action) {
    if (root.inert) return;
    const focus = document.activeElement;
    root.inert = true;
    try { await action(); }
    catch (error) {
      notice(error.savedOnDevice ? 'Đã giữ bản trên thiết bị. Bấm Lưu để thử lại.' : error.message);
    } finally {
      root.inert = false;
      if (focus?.isConnected) focus.focus();
    }
  }

  name.addEventListener('input', () => { dirty = true; });
  for (const field of fields) field.addEventListener('input', () => {
    questions[index][field.dataset.field] = field.value;
    dirty = true;
    list.children[index].firstElementChild.textContent = label(index);
    preview();
  });
  library.addEventListener('change', () => void handle(() => openSet(library.value)));
  find('new').addEventListener('click', () => void handle(() => openSet('')));
  find('add').addEventListener('click', () => {
    questions.push(blank());
    index = questions.length - 1;
    dirty = true;
    renderQuestions();
    fields[0].focus();
  });
  find('remove').addEventListener('click', () => {
    questions.splice(index, 1);
    index = Math.min(index, questions.length - 1);
    dirty = true;
    renderQuestions();
    fields[0].focus();
  });
  find('save').addEventListener('click', () => handle(save));
  find('test').addEventListener('click', () => handle(async () => {
    if (await save()) location.href = 'kiem-tra-kien-thuc.html?set=' + encodeURIComponent(id);
  }));
  find('export').addEventListener('click', () => handle(async () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(await draft(), null, 2)], {type:'application/json'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'bo-cau-hoi.lab-quiz.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notice('Học sinh có thể nhập tệp này trên trang Kiểm tra kiến thức.');
  }));

  renderLibrary();
  renderQuestions();
  root.hidden = false;
  void handle(async () => {
    const loaded = await model.library();
    sets = loaded.sets;
    renderLibrary();
    if (loaded.offline) notice('Chưa tải được thư viện. Bạn có thể soạn bộ mới và lưu lại khi có mạng.');
    else if (sets.some(set => set.pending)) notice('Chọn bộ chưa đồng bộ trong danh sách để xử lý bản lưu.');
  });
})();
