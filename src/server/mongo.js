import { MongoClient } from 'mongodb';

export class DatabaseUnavailable extends Error {
  name = 'DatabaseUnavailable';
}

export function createMongoStore({ uri, name = 'lab_an_toan_so' } = {}) {
  let connection;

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
      return { client, users, sessions, attempts };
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

  return {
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
      await opened?.client.close();
    },
  };
}
