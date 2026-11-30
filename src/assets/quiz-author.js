(() => {
  const root = document.querySelector('#quiz-author');
  if (!root) return;
  const model = window.labQuiz;
  const find = id => root.querySelector('#author-' + id);
  const fields = [...find('fields').querySelectorAll('[data-field]')];
  const list = find('list');
  const library = find('library');
  const name = find('name');
  const blank = () => ({channel:'', sender:'', context:'', message:'', answer:'', explanation:''});
  let sets = model.read();
  let id = '';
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
    library.replaceChildren(new Option('Bộ mới', ''), ...sets.map(set => new Option(set.title, set.id)));
    library.value = id;
  }

  function openSet(nextId) {
    if (dirty && !window.confirm('Bạn có thay đổi chưa lưu. Chuyển bộ câu hỏi?')) {
      library.value = id;
      return;
    }
    const set = sets.find(item => item.id === nextId);
    id = set?.id || '';
    name.value = set?.title || '';
    questions = set ? set.questions.map(item => ({...item})) : [blank()];
    index = 0;
    dirty = false;
    notice('');
    renderLibrary();
    renderQuestions();
  }

  function draft() { return model.validate({version:1, title:name.value, questions}); }

  function save() {
    const clean = draft();
    const nextId = id || Array.from(crypto.getRandomValues(new Uint32Array(4)), value => value.toString(16).padStart(8, '0')).join('');
    const updated = {id:nextId, ...clean};
    const previous = model.read();
    const next = previous.some(item => item.id === nextId)
      ? previous.map(item => item.id === nextId ? updated : item)
      : [...previous, updated];
    model.save(next);
    sets = next;
    id = nextId;
    dirty = false;
    renderLibrary();
    notice('Đã lưu bộ câu hỏi trên trình duyệt này.');
  }

  function handle(action) {
    try { action(); }
    catch (error) { notice(error.name === 'QuotaExceededError' ? 'Trình duyệt đã hết chỗ lưu. Bạn vẫn có thể xuất tệp.' : error.message); }
  }

  name.addEventListener('input', () => { dirty = true; });
  for (const field of fields) field.addEventListener('input', () => {
    questions[index][field.dataset.field] = field.value;
    dirty = true;
    list.children[index].firstElementChild.textContent = label(index);
    preview();
  });
  library.addEventListener('change', () => openSet(library.value));
  find('new').addEventListener('click', () => openSet(''));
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
  find('test').addEventListener('click', () => handle(() => {
    save();
    location.href = 'kiem-tra-kien-thuc.html?set=' + encodeURIComponent(id);
  }));
  find('export').addEventListener('click', () => handle(() => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(draft(), null, 2)], {type:'application/json'}));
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
})();
