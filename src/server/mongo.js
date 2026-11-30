import { MongoClient } from 'mongodb';
import { defaultBank } from './quiz-bank.js';

export class DatabaseUnavailable extends Error {
  name = 'DatabaseUnavailable';
}

export function createMongoStore({ uri, name = 'lab_an_toan_so' } = {}) {
  let connection;
  let learning;

  async function connect() {
    if (!uri) throw new DatabaseUnavailable('Cần cấu hình MONGODB_URI.');
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      waitQueueTimeoutMS: 5000,
      socketTimeoutMS: 5000,
    });
    try {
      await client.connect();
      const db = client.db(name);
      const users = db.collection('users');
      const sessions = db.collection('sessions');
      const attempts = db.collection('auth_attempts');
      await Promise.all([
        users.createIndex({ username: 1 }, { unique: true }),
        sessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
        attempts.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
      ]);
      return { client, db, users, sessions, attempts };
    } catch (error) {
      await client.close().catch(() => {});
      throw error;
    }
  }

  function collections() {
    connection ??= connect().catch(error => {
      connection = undefined;
      throw error;
    });
    return connection;
  }

  async function setupLearning() {
    const { db } = await collections();
    const progress = db.collection('game_progress');
    const bank = db.collection('quiz_questions');
    const sets = db.collection('quiz_sets');
    const rounds = db.collection('quiz_attempts');
    await Promise.all([
      progress.createIndex({ userId: 1, gameId: 1 }, { unique: true }),
      sets.createIndex({ userId: 1, id: 1 }, { unique: true }),
      rounds.createIndexes([
        { key: { userId: 1, id: 1 }, unique: true },
        { key: { userId: 1, status: 1, updatedAt: -1, _id: -1 } },
      ]),
      bank.bulkWrite(defaultBank.map(question => ({
        updateOne: { filter: { _id: question._id }, update: { $setOnInsert: question }, upsert: true },
      })), { ordered: false }).catch(error => {
        // Two Vercel instances can seed the same fixed IDs on their first request.
        if (!error.writeErrors?.length || error.writeErrors.some(item => item.code !== 11000)) throw error;
      }),
    ]);
    return { progress, bank, sets, rounds };
  }

  return {
    learningCollections() {
      learning ??= setupLearning().catch(error => {
        learning = undefined;
        throw error;
      });
      return learning;
    },
    async createUser(username, passwordHash) {
      const { users } = await collections();
      const now = new Date();
      try {
        await users.insertOne({ username, passwordHash, credentialVersion: 1, createdAt: now, updatedAt: now });
        return true;
      } catch (error) {
        if (error.code === 11000) return false;
        throw error;
      }
    },
    async findUser(username) {
      const { users } = await collections();
      return users.findOne({ username }, { projection: { username: 1, passwordHash: 1, credentialVersion: 1 } });
    },
    async resetPassword(username, passwordHash) {
      const { users } = await collections();
      const result = await users.updateOne({ username }, {
        $set: { passwordHash },
        $inc: { credentialVersion: 1 },
        $currentDate: { updatedAt: true },
      });
      return result.matchedCount === 1;
    },
    async createSession(session) {
      const { sessions } = await collections();
      await sessions.insertOne(session);
    },
    async readSession(id, now) {
      const { users, sessions } = await collections();
      const session = await sessions.findOne({ _id: id, expiresAt: { $gt: now } });
      if (!session) return null;
      // A password reset also invalidates sessions created by a concurrent login with the old password.
      const user = await users.findOne({ _id: session.userId, credentialVersion: session.credentialVersion }, {
        projection: { username: 1 },
      });
      return user ? { user, expiresAt: session.expiresAt } : null;
    },
    async deleteSession(id) {
      const { sessions } = await collections();
      await sessions.deleteOne({ _id: id });
    },
    async countAttempt(id, expiresAt) {
      const { attempts } = await collections();
      const update = { $inc: { count: 1 }, $setOnInsert: { expiresAt } };
      const options = { returnDocument: 'after', projection: { count: 1 } };
      try {
        return (await attempts.findOneAndUpdate({ _id: id }, update, { ...options, upsert: true })).count;
      } catch (error) {
        if (error.code !== 11000) throw error;
        return (await attempts.findOneAndUpdate({ _id: id }, update, options)).count;
      }
    },
    async close() {
      const opened = await connection?.catch(() => null);
      connection = undefined;
      learning = undefined;
      await opened?.client.close();
    },
  };
}
