const { EmbedBuilder } = require('discord.js');
const db = require('../database');
const { isBlocked, applyTimeout } = require('./gameTimeout');
const { playCounter } = require('./counter');

const lookup = db.prepare('SELECT * FROM games WHERE guild_id = ? AND channel_id = ?');
const configure = db.prepare(`
    INSERT INTO games(guild_id, kind, channel_id) VALUES (?, ?, ?)
    ON CONFLICT(guild_id, kind) DO UPDATE SET channel_id = excluded.channel_id
`);
const addWord = db.prepare('INSERT OR IGNORE INTO game_words(guild_id, word) VALUES (?, ?)');
const updateWord = db.prepare('UPDATE games SET last_word = ?, last_player = ? WHERE guild_id = ? AND kind = ?');

function normalizeWord(word) {
    return word.toLowerCase().normalize('NFC').replace(/[áéíóúü]/g, c => ({
        á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u', ü: 'u'
    })[c]);
}

const clearWords = db.prepare('DELETE FROM game_words WHERE guild_id = ?');

const play = db.transaction((game, playerId, input) => {
    const word = normalizeWord(input);
    const expected = game.last_word?.at(-1);
    let error;
    if (game.last_player === playerId) error = 'Debías esperar el turno de otra persona.';
    else if (!/^[a-zñ]{2,40}$/.test(word)) error = 'Escribe una sola palabra de 2 a 40 letras.';
    else if (expected && word[0] !== expected) error = `La palabra debía empezar por **${expected.toUpperCase()}**.`;
    else if (!addWord.run(game.guild_id, word).changes) error = 'Esa palabra ya se había usado.';

    if (error) {
        clearWords.run(game.guild_id);
        updateWord.run(null, null, game.guild_id, game.kind);
    } else {
        updateWord.run(word, playerId, game.guild_id, game.kind);
    }
    return error;
});

async function handleMessage(message) {
    const game = lookup.get(message.guildId, message.channelId);
    if (!game) return;
    if (game.kind === 'contador') return playCounter(message, game, react);
    if (isBlocked(message)) return;

    const error = play(game, message.author.id, message.content.trim());
    if (!error) return react(message, true);

    const timeout = await applyTimeout(message, 'Palabras encadenadas: cadena rota');
    const embed = new EmbedBuilder()
        .setColor(0xe95767)
        .setTitle('Cadena rota · Palabras encadenadas')
        .setDescription(`<@${message.author.id}> · ${error}`)
        .addFields({ name: 'Timeout', value: timeout })
        .setFooter({ text: 'Cadena reiniciada. La primera palabra es libre.' })
        .setTimestamp();

    await Promise.all([
        react(message, false),
        message.channel.send({ embeds: [embed], allowedMentions: { parse: [] } })
    ]);
}

async function react(message, accepted) {
    if (accepted) {
        try {
            await message.react('1523074185105117294');
            return;
        } catch (error) {
            console.warn('[Juegos] No se pudo usar el emoji personalizado:', error.message);
        }
    }
    return message.react(accepted ? '✅' : '❌').catch(error => {
        console.error('[Juegos] No se pudo reaccionar:', error.message);
    });
}

module.exports = { lookup, configure, handleMessage };
