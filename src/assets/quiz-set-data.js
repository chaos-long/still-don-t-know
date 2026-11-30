export const limits = { channel: 50, sender: 80, context: 300, message: 600, explanation: 450 };

export function validateQuizSet(value) {
  const title = typeof value?.title === 'string' ? value.title.trim() : '';
  if (value?.version !== 1 || !title || title.length > 100 ||
      !Array.isArray(value.questions) || value.questions.length < 1 || value.questions.length > 50) {
    throw new Error('Bộ câu hỏi cần có tên và từ 1 đến 50 câu.');
  }
  const questions = value.questions.map((question, index) => {
    const clean = {};
    for (const [field, limit] of Object.entries(limits)) {
      const text = typeof question?.[field] === 'string' ? question[field].trim() : '';
      if ((!text && field !== 'context') || text.length > limit) {
        throw new Error('Câu ' + (index + 1) + ' có nội dung thiếu hoặc quá dài.');
      }
      clean[field] = text;
    }
    if (!['safe', 'scam'].includes(question?.answer)) throw new Error('Câu ' + (index + 1) + ' chưa có đáp án hợp lệ.');
    return { ...clean, answer: question.answer };
  });
  return { version: 1, title, questions };
}
