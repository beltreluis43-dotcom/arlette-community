const db = require('../database');

db.exec(`
    CREATE TABLE IF NOT EXISTS games (
        guild_id TEXT NOT NULL,
        kind TEXT NOT NULL,
        channel_id TEXT NOT NULL,
        last_player TEXT,
        count INTEGER NOT NULL DEFAULT 0,
        last_word TEXT,
        PRIMARY KEY (guild_id, kind),
        UNIQUE (guild_id, channel_id)
    );
    CREATE TABLE IF NOT EXISTS game_words (
        guild_id TEXT NOT NULL,
        word TEXT NOT NULL,
        PRIMARY KEY (guild_id, word)
    );
`);

const lookup = db.prepare('SELECT * FROM games WHERE guild_id = ? AND channel_id = ?');
const configure = db.prepare(`
    INSERT INTO games(guild_id, kind, channel_id) VALUES (?, ?, ?)
    ON CONFLICT(guild_id, kind) DO UPDATE SET channel_id = excluded.channel_id
`);
const updateCount = db.prepare('UPDATE games SET count = ?, last_player = ? WHERE guild_id = ? AND kind = ?');
const addWord = db.prepare('INSERT OR IGNORE INTO game_words(guild_id, word) VALUES (?, ?)');
const updateWord = db.prepare('UPDATE games SET last_word = ?, last_player = ? WHERE guild_id = ? AND kind = ?');

function normalizeWord(word) {
    return word.toLowerCase().normalize('NFC').replace(/[áéíóúü]/g, c => ({
        á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u', ü: 'u'
    })[c]);
}

const play = db.transaction((game, playerId, input) => {
    if (game.last_player === playerId) return false;

    if (game.kind === 'contador') {
        const next = game.count + 1;
        if (input !== String(next)) return false;
        updateCount.run(next, playerId, game.guild_id, game.kind);
        return true;
    }

    const word = normalizeWord(input);
    if (!/^[a-zñ]{2,40}$/.test(word)) return false;
    if (game.last_word && word[0] !== game.last_word.at(-1)) return false;
    if (!addWord.run(game.guild_id, word).changes) return false;
    updateWord.run(word, playerId, game.guild_id, game.kind);
    return true;
});

function handleMessage(message) {
    const game = lookup.get(message.guildId, message.channelId);
    if (!game) return Promise.resolve();
    const accepted = play(game, message.author.id, message.content.trim());
    return message.react(accepted ? '✅' : '❌').catch(error => {
        console.error('[Juegos] No se pudo reaccionar:', error.message);
    });
}

module.exports = { lookup, configure, handleMessage };
