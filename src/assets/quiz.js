(() => {
  const quiz = document.querySelector('#quiz');
  if (!quiz) return;
  const model = window.labQuiz;
  const find = id => quiz.querySelector('#quiz-' + id);
  const choices = find('choices');
  const feedback = find('feedback');
  const round = find('round');
  const result = find('result');
  const setup = find('setup');
  const select = find('set');
  const sets = new Map(model.read().map(set => [set.id, set]));
  let rounds = [];
  let index = 0;
  let score = 0;

  for (const set of sets.values()) select.add(new Option(set.title, set.id));
  const requested = new URLSearchParams(location.search).get('set');
  if (sets.has(requested)) select.value = requested;

  find('import').addEventListener('change', async event => {
    const input = event.target;
    const file = input.files[0];
    if (!file) return;
    try {
      if (file.size > 512_000) throw new Error('Tệp quá lớn.');
      const set = model.validate(JSON.parse(await file.text()));
      const id = 'imported';
      sets.set(id, set);
      select.querySelector('option[value="imported"]')?.remove();
      select.add(new Option(set.title, id));
      select.value = id;
      find('notice').textContent = 'Đã nhập bộ câu hỏi. Bấm Bắt đầu kiểm tra để làm bài.';
    } catch (error) {
      find('notice').textContent = error instanceof SyntaxError ? 'Tệp không phải JSON hợp lệ.' : error.message;
    } finally {
      input.value = '';
    }
  });

  function showQuestion() {
    find('position').textContent = 'Câu ' + (index + 1) + ' / ' + rounds.length;
    find('progress').max = rounds.length;
    find('progress').value = index + 1;
    model.renderMessage(round, rounds[index]);
    feedback.hidden = true;
    choices.hidden = false;
    find('question').focus();
  }

  function start() {
    rounds = sets.get(select.value)?.questions || model.sample();
    index = 0;
    score = 0;
    setup.hidden = true;
    result.hidden = true;
    round.hidden = false;
    showQuestion();
  }

  choices.addEventListener('click', event => {
    const option = event.target.closest('[data-answer]');
    if (!option || choices.hidden) return;
    const {answer, explanation} = rounds[index];
    const correct = option.dataset.answer === answer;
    score += Number(correct);
    find('verdict').textContent = (correct ? 'Chính xác' : 'Đáp án đúng') + ' · ' + (answer === 'scam' ? 'Lừa đảo' : 'An toàn');
    find('explanation').textContent = explanation;
    find('next').textContent = index + 1 === rounds.length ? 'Xem kết quả' : 'Câu tiếp theo';
    choices.hidden = true;
    feedback.hidden = false;
    find('verdict').focus();
  });

  find('next').addEventListener('click', () => {
    index += 1;
    if (index < rounds.length) return showQuestion();
    find('score').textContent = score + ' / ' + rounds.length + ' câu đúng · ' + Math.round(score / rounds.length * 100) + '%';
    round.hidden = true;
    result.hidden = false;
    find('result-title').focus();
  });

  find('start').addEventListener('click', start);
  find('retry').addEventListener('click', start);
  find('other').addEventListener('click', () => {
    result.hidden = true;
    setup.hidden = false;
    select.focus();
  });
  quiz.hidden = false;
})();
