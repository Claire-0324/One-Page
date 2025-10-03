import Database from 'better-sqlite3';
import { resolve } from 'node:path';

const dbPath = process.env.SQLITE_PATH || './messages.db';
const db = new Database(resolve(process.cwd(), dbPath));

const initSQL = `
CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  ip_hash TEXT,
  user_agent TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
`;
db.exec(initSQL);

export const insertMessage = db.prepare(`
  INSERT INTO messages (name, email, message, ip_hash, user_agent)
  VALUES (@name, @email, @message, @ip_hash, @user_agent)
`);

export default db;
