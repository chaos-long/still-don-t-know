(() => {
  const { storageKey } = window.labAccount;
  const { read, write, keys, request, choose, newId } = window.labLearning;
  const data = import('/assets/quiz-set-data.js');
  const pendingPrefix = storageKey('quiz-set-pending:');
  const detail = id => '/api/quiz/sets/' + id;
  const pendingFor = id => read(pendingPrefix + id);

  function renderMessage(root, question) {
    for (const target of root.querySelectorAll('[data-message]')) {
      const field = target.dataset.message;
      target.textContent = field === 'initial' ? Array.from(question.sender)[0] || '•' : question[field];
      if (field === 'context') target.hidden = !question.context;
    }
  }

  function queue(id, revision, set) {
    const pending = { id, revision, set, version: newId() };
    pending.stored = write(pendingPrefix + id, pending);
    return pending;
  }

  function clear(pending) {
    if (pendingFor(pending.id)?.version === pending.version) write(pendingPrefix + pending.id, null);
  }

  async function submit(pending) {
    const { id, revision, set } = pending;
    try {
      const saved = (await request(detail(id), { method: 'PUT', body: { revision, set } })).set;
      clear(pending);
      return saved;
    } catch (error) {
      const remote = error.data?.record;
      if (!remote) {
        error.savedOnDevice = pending.stored !== false;
        throw error;
      }
      const { validateQuizSet } = await data;
      if (JSON.stringify(validateQuizSet(remote)) !== JSON.stringify(set)) throw error;
      clear(pending);
      return remote;
    }
  }

  async function save(id, revision, set) {
    let pending = queue(id, revision, set);
    for (;;) {
      try {
        return await submit(pending);
      } catch (error) {
        const remote = error.data?.record;
        if (!remote) throw error;
        const answer = await choose('Chọn bản bộ câu hỏi', 'Có thay đổi trên thiết bị và máy chủ. Hãy chọn bản muốn giữ.',
          [['cloud', `Máy chủ · ${remote.title} · ${remote.questionCount} câu`],
            ['local', `Thiết bị · ${set.title} · ${set.questions.length} câu`], ['', 'Để sau']]);
        if (answer === 'cloud') {
          clear(pending);
          return remote;
        }
        if (answer !== 'local') return null;
        pending = queue(id, remote.revision, set);
      }
    }
  }

  async function library() {
    const { validateQuizSet } = await data;
    const legacy = read(storageKey('quiz-sets:v1'));
    const base = new Map();
    let offline = false;
    for (const old of Array.isArray(legacy) ? legacy : []) {
      if (typeof old?.id !== 'string' || !/^[a-f0-9]{32}$/.test(old.id)) continue;
      const checkedKey = storageKey('quiz-set-migrated:' + old.id);
      if (read(checkedKey)) continue;
      try {
        if (!pendingFor(old.id)) queue(old.id, 0, validateQuizSet(old));
        write(checkedKey, true);
      } catch { /* Leave the invalid legacy copy untouched. */ }
    }
    try {
      const { sets } = await request('/api/quiz/sets');
      for (const set of sets) base.set(set.id, set);
    } catch { offline = true; }
    for (const key of keys(pendingPrefix)) {
      const pending = read(key);
      if (!pending || !pending.set) continue;
      if (!offline) {
        try {
          base.set(pending.id, await submit(pending));
          continue;
        } catch (error) {
          if (!error.data?.record) offline = true;
        }
      }
      base.set(pending.id, { ...base.get(pending.id), id: pending.id, title: pending.set.title, pending: true });
    }
    return { sets: [...base.values()], offline };
  }

  async function openSet(id) {
    const pending = pendingFor(id);
    if (pending) return { id, revision: pending.revision, ...pending.set, pending: true };
    return (await request(detail(id))).set;
  }

  window.labQuiz = Object.freeze({ data, renderMessage, library, openSet, save, pendingFor });
})();
