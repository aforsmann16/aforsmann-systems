// DATA LAYER
// Everything that touches the database lives in this file.
// The rest of the app only calls initDb(), saveMessage(), and getAllMessages().

const { DatabaseSync } = require("node:sqlite"); // SQLite is built into Node 22.5+
const path = require("node:path");

// The whole database is this one file. It is created the first time the app runs.
const DB_FILE = path.join(__dirname, "messages.db");

let db;

// Open the database and create the messages table if it does not exist yet.
function initDb() {
  try {
    db = new DatabaseSync(DB_FILE);
    db.exec(`
      CREATE TABLE IF NOT EXISTS messages (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        content    TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log(`Database ready at ${DB_FILE}`);
  } catch (err) {
    console.error("Could not open the database:", err.message);
    throw err;
  }
}

// Save one message and return the saved row (with its new id and created_at).
function saveMessage(content) {
  // The "?" is a placeholder. SQLite fills it in safely, which prevents SQL injection.
  const insert = db.prepare("INSERT INTO messages (content) VALUES (?)");
  const result = insert.run(content);
  return db
    .prepare("SELECT id, content, created_at FROM messages WHERE id = ?")
    .get(result.lastInsertRowid);
}

// Return every message, newest first.
function getAllMessages() {
  return db
    .prepare("SELECT id, content, created_at FROM messages ORDER BY id DESC")
    .all();
}

module.exports = { initDb, saveMessage, getAllMessages };
