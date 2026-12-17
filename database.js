const Database = require("better-sqlite3");

const db = new Database(process.env.DATABASE_PATH || require("node:path").join(__dirname, "arlette.db"));

db.prepare(`
CREATE TABLE IF NOT EXISTS warnings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guildId TEXT,
    userId TEXT,
    moderatorId TEXT,
    reason TEXT,
    date TEXT
)
`).run();

db.prepare(`
CREATE TABLE IF NOT EXISTS config (
    guildId TEXT PRIMARY KEY,
    logsChannel TEXT,
    serverUpChannel TEXT
)
`).run();

// Nueva tabla para la Whitelist
db.prepare(`
CREATE TABLE IF NOT EXISTS whitelist (
    guildId TEXT NOT NULL,
    userId TEXT NOT NULL,
    addedBy TEXT NOT NULL,
    date TEXT NOT NULL,
    PRIMARY KEY (guildId, userId)
)
`).run();

// Añadir columnas nuevas automáticamente si no existen
const columns = db.prepare("PRAGMA table_info(config)").all();

if (!columns.some(col => col.name === "serverUpChannel")) {
    db.prepare(`
        ALTER TABLE config
        ADD COLUMN serverUpChannel TEXT
    `).run();
}

module.exports = db;