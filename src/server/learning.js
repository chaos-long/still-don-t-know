import express from 'express';
import { ObjectId } from 'mongodb';
import { randomInt } from 'node:crypto';
import { gameById, normalizeProgress } from '../assets/game-progress-data.js';
import { validateQuizSet } from '../assets/quiz-set-data.js';
import { AuthError } from './auth.js';

const idPattern = /^[0-9a-f]{32}$/;
const validChoice = value => value === 'safe' || value === 'scam';
const revisionIs = (value, minimum) => Number.isSafeInteger(value) && value >= minimum;
const invalid = (message = 'Dữ liệu gửi lên chưa hợp lệ.') => new AuthError(400, 'invalid_learning_data', message);
const missing = () => new AuthError(404, 'not_found', 'Không tìm thấy dữ liệu.');
const conflictMessage = 'Bản lưu đã được cập nhật trên một thiết bị khác.';

const progressView = doc => doc && ({ gameId: doc.gameId, state: doc.state, revision: doc.revision, updatedAt: doc.updatedAt });
const setSummary = doc => ({ id: doc.id, title: doc.title, questionCount: doc.questionCount, revision: doc.revision, updatedAt: doc.updatedAt });
const setView = doc => doc && ({ ...setSummary(doc), version: 1, questions: doc.questions });
const roundSummary = doc => ({
  id: doc.id, setId: doc.setId, title: doc.title, total: doc.total, answered: doc.answers.length,
  score: doc.score, status: doc.status, revision: doc.revision, updatedAt: doc.updatedAt,
});
const publicQuestion = ({ channel, sender, context, message }) => ({ channel, sender, context, message });

function feedback(doc, index) {
  const { answer, explanation } = doc.questions[index];
  const { choice, correct } = doc.answers[index];
  return { index, choice, correct, answer, explanation };
}

function roundView(doc) {
  const answered = doc.answers.length;
  const result = { ...roundSummary(doc) };
  if (doc.status === 'active') result.question = publicQuestion(doc.questions[answered]);
  else result.review = doc.answers.map((_, index) => ({
    question: publicQuestion(doc.questions[index]), ...feedback(doc, index),
  }));
  return result;
}

async function changedRecord(collection, identity, revision, data) {
  const now = new Date();
  if (revision === 0) {
    const doc = { ...identity, ...data, revision: 1, createdAt: now, updatedAt: now };
    try {
      await collection.insertOne(doc);
      return doc;
    } catch (error) {
      if (error.code === 11000) return null;
      throw error;
    }
  }
  return collection.findOneAndUpdate({ ...identity, revision }, {
    $set: { ...data, updatedAt: now }, $inc: { revision: 1 },
  }, { returnDocument: 'after' });
}

function shuffled(values) {
  const list = [...values];
  for (let index = list.length - 1; index > 0; index -= 1) {
    const other = randomInt(index + 1);
    [list[index], list[other]] = [list[other], list[index]];
  }
  return list;
}

async function getQuizSource({ bank, sets }, userId, setId) {
  if (setId !== null) {
    if (typeof setId !== 'string' || !idPattern.test(setId)) throw invalid();
    const doc = await sets.findOne({ userId, id: setId });
    if (!doc) throw missing();
    return { title: doc.title, questions: doc.questions };
  }
  const all = await bank.find({}, { projection: { _id: 0 } }).toArray();
  const sample = ['safe', 'scam'].flatMap(answer => shuffled(all.filter(question => question.answer === answer)).slice(0, 5));
  if (sample.length !== 10) throw new AuthError(503, 'quiz_unavailable', 'Ngân hàng câu hỏi chưa sẵn sàng.');
  return { title: 'Ngân hàng gốc', questions: shuffled(sample) };
}

function onlyJson(req, _res, next) {
  if (!req.is('application/json')) return next(new AuthError(415, 'unsupported_media_type', 'Định dạng yêu cầu không được hỗ trợ.'));
  next();
}

export function registerLearningRoutes(app, { auth, store, sessionToken, sameOrigin }) {
  const json = (limit) => [sameOrigin, onlyJson, express.json({ limit, inflate: false })];
  const quizJson = json('512kb');
  const smallJson = json('8kb');
  const progressJson = json('64kb');

  app.use(['/api/progress', '/api/quiz'], async (req, _res, next) => {
    const session = await auth.session(sessionToken(req));
    if (!session) throw new AuthError(401, 'not_signed_in', 'Bạn cần đăng nhập.');
    const account = req.get('X-Lab-Account');
    if (account && account !== session.user.id) {
      throw new AuthError(409, 'account_changed', 'Tài khoản đã thay đổi. Hãy mở lại trang.');
    }
    req.labUserId = new ObjectId(session.user.id);
    next();
  });

  app.get('/api/progress', async (req, res) => {
    const { progress } = await store.learningCollections();
    const records = await progress.find({ userId: req.labUserId }).toArray();
    res.json({ records: records.map(progressView) });
  });

  app.get('/api/progress/:gameId', async (req, res) => {
    const { gameId } = req.params;
    if (!gameById.has(gameId)) throw missing();
    const { progress } = await store.learningCollections();
    res.json({ record: progressView(await progress.findOne({ userId: req.labUserId, gameId })) });
  });

  app.put('/api/progress/:gameId', progressJson, async (req, res) => {
    const { gameId } = req.params;
    if (!gameById.has(gameId)) throw missing();
    const { state, revision } = req.body || {};
    const checkpoint = normalizeProgress(gameId, state);
    if (!checkpoint || !revisionIs(revision, 0)) throw invalid('Tiến độ gửi lên chưa hợp lệ.');
    const { progress } = await store.learningCollections();
    const identity = { userId: req.labUserId, gameId };
    const saved = await changedRecord(progress, identity, revision, { state: checkpoint });
    if (saved) return res.json({ record: progressView(saved) });
    const record = progressView(await progress.findOne(identity));
    res.status(409).json({ code: 'save_conflict', message: conflictMessage, record });
  });

  app.get('/api/quiz/sets', async (req, res) => {
    const { sets } = await store.learningCollections();
    const results = await sets.find({ userId: req.labUserId }, { projection: { questions: 0 } }).sort({ updatedAt: -1 }).toArray();
    res.json({ sets: results.map(setSummary) });
  });

  app.get('/api/quiz/sets/:id', async (req, res) => {
    const { id } = req.params;
    if (!idPattern.test(id)) throw missing();
    const { sets } = await store.learningCollections();
    const doc = await sets.findOne({ userId: req.labUserId, id });
    if (!doc) throw missing();
    res.json({ set: setView(doc) });
  });

  app.put('/api/quiz/sets/:id', quizJson, async (req, res) => {
    const { id } = req.params;
    const { revision, set } = req.body || {};
    if (!idPattern.test(id) || !revisionIs(revision, 0)) throw invalid();
    let clean;
    try { clean = validateQuizSet(set); }
    catch (error) { throw invalid(error.message); }
    const { sets } = await store.learningCollections();
    const identity = { userId: req.labUserId, id };
    const saved = await changedRecord(sets, identity, revision, { ...clean, questionCount: clean.questions.length });
    if (saved) return res.json({ set: setView(saved) });
    const record = setView(await sets.findOne(identity));
    if (!record) throw missing();
    res.status(409).json({ code: 'save_conflict', message: conflictMessage, record });
  });

  app.get('/api/quiz/attempts', async (req, res) => {
    const { status = 'active', page = '0' } = req.query;
    if (!['active', 'completed'].includes(status) || typeof page !== 'string' || !/^\d{1,5}$/.test(page)) throw invalid();
    const { rounds } = await store.learningCollections();
    const results = await rounds.find({ userId: req.labUserId, status }, { projection: { questions: 0 } })
      .sort({ updatedAt: -1, _id: -1 }).skip(Number(page) * 20).limit(21).toArray();
    res.json({ attempts: results.slice(0, 20).map(roundSummary), more: results.length > 20 });
  });

  app.get('/api/quiz/attempts/:id', async (req, res) => {
    const { id } = req.params;
    if (!idPattern.test(id)) throw missing();
    const { rounds } = await store.learningCollections();
    const doc = await rounds.findOne({ userId: req.labUserId, id });
    if (!doc) throw missing();
    res.json({ attempt: roundView(doc) });
  });

  app.post('/api/quiz/attempts', smallJson, async (req, res) => {
    const { id, setId = null, from, index, choice } = req.body || {};
    if (typeof id !== 'string' || !idPattern.test(id)) throw invalid();
    const db = await store.learningCollections();
    const userId = req.labUserId;
    const identity = { userId, id };
    const previous = await db.rounds.findOne(identity);
    if (previous) return res.json({ attempt: roundView(previous) });

    let source;
    let sourceId = setId;
    let answers = [];
    if (from === undefined) source = await getQuizSource(db, userId, setId);
    else {
      if (typeof from !== 'string' || !idPattern.test(from) || !revisionIs(index, 0) || !validChoice(choice)) throw invalid();
      const original = await db.rounds.findOne({ userId, id: from });
      if (!original) throw missing();
      if (index >= original.answers.length) throw invalid();
      source = { title: original.title, questions: original.questions };
      sourceId = original.setId;
      answers = [...original.answers.slice(0, index), { choice, correct: choice === original.questions[index].answer }];
    }
    const total = source.questions.length;
    const data = {
      ...source, setId: sourceId, total, answers, score: answers.filter(item => item.correct).length,
      status: answers.length === total ? 'completed' : 'active',
    };
    const saved = await changedRecord(db.rounds, identity, 0, data) || await db.rounds.findOne(identity);
    if (!saved) throw missing();
    res.status(201).json({ attempt: roundView(saved) });
  });

  app.put('/api/quiz/attempts/:id/answer', smallJson, async (req, res) => {
    const { id } = req.params;
    const { index, revision, choice } = req.body || {};
    if (!idPattern.test(id)) throw missing();
    if (!revisionIs(index, 0) || !revisionIs(revision, 1) || !validChoice(choice)) throw invalid();
    const { rounds } = await store.learningCollections();
    const identity = { userId: req.labUserId, id };
    let doc = await rounds.findOne(identity);
    if (!doc) throw missing();
    if (index >= doc.total) throw invalid();
    if (doc.revision === revision && doc.answers.length === index && doc.status === 'active') {
      const correct = doc.questions[index].answer === choice;
      const data = {
        answers: [...doc.answers, { choice, correct }], score: doc.score + Number(correct),
        status: index + 1 === doc.total ? 'completed' : 'active',
      };
      doc = await changedRecord(rounds, identity, revision, data) || await rounds.findOne(identity);
    }
    if (!doc) throw missing();
    if (doc.answers[index]?.choice === choice) return res.json({ attempt: roundView(doc), feedback: feedback(doc, index) });
    res.status(409).json({ code: 'answer_conflict', message: conflictMessage, attempt: roundView(doc) });
  });
}
