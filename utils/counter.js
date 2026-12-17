const { EmbedBuilder, escapeMarkdown } = require('discord.js');
const db = require('../database');

const timeoutMs = 5 * 60 * 1000;
const applyingTimeout = new Set();

db.exec(`
    CREATE TABLE IF NOT EXISTS counter_scores (
        guild_id TEXT NOT NULL,
        player_id TEXT NOT NULL,
        points INTEGER NOT NULL DEFAULT 0,
        mistakes INTEGER NOT NULL DEFAULT 0,
        PRIMARY KEY (guild_id, player_id)
    );
    CREATE TABLE IF NOT EXISTS counter_records (
        guild_id TEXT PRIMARY KEY,
        best INTEGER NOT NULL
    );
`);

const setCount = db.prepare("UPDATE games SET count = ?, last_player = ? WHERE guild_id = ? AND kind = 'contador'");
const saveRecord = db.prepare(`
    INSERT INTO counter_records (guild_id, best) VALUES (?, ?)
    ON CONFLICT(guild_id) DO UPDATE SET best = MAX(best, excluded.best)
    RETURNING best
`);
const saveScore = db.prepare(`
    INSERT INTO counter_scores (guild_id, player_id, points, mistakes) VALUES (?, ?, ?, ?)
    ON CONFLICT(guild_id, player_id) DO UPDATE SET
        points = points + excluded.points, mistakes = mistakes + excluded.mistakes
    RETURNING points, mistakes
`);
const top = db.prepare(`
    SELECT player_id, points FROM counter_scores
    WHERE guild_id = ? AND points > 0
    ORDER BY points DESC, mistakes ASC, player_id ASC LIMIT 10
`);
const status = db.prepare(`
    SELECT g.count, MAX(g.count, COALESCE(r.best, 0)) AS best
    FROM games g LEFT JOIN counter_records r USING (guild_id)
    WHERE g.guild_id = ? AND g.kind = 'contador'
`);

const takeTurn = db.transaction((game, player, input) => {
    const expected = game.count + 1;
    const repeated = game.last_player === player;
    const valid = !repeated && input === String(expected);
    setCount.run(valid ? expected : 0, valid ? player : null, game.guild_id);
    const { best } = saveRecord.get(game.guild_id, valid ? expected : game.count);
    const score = saveScore.get(game.guild_id, player, Number(valid), Number(!valid));
    return { expected, repeated, valid, best, ...score };
});

async function playCounter(message, game, react) {
    const key = `${game.guild_id}:${message.author.id}`;
    if (applyingTimeout.has(key) || message.member.isCommunicationDisabled()) return;

    const input = message.content.trim();
    const result = takeTurn(game, message.author.id, input);
    if (result.valid) return react(message, true);

    applyingTimeout.add(key);
    let timeout = 'No aplicado. Revisa los permisos y la jerarquía del bot.';
    try {
        if (message.member.moderatable) {
            await message.member.timeout(timeoutMs, 'Contador: cadena rota');
            timeout = '5 minutos';
        }
    } catch (error) {
        console.error('[Contador] No se pudo aplicar el timeout:', error.message);
    } finally {
        applyingTimeout.delete(key);
    }

    const entry = input ? escapeMarkdown(input.slice(0, 80)) : '(sin texto)';
    const embed = new EmbedBuilder()
        .setColor(0xe95767)
        .setTitle('Cadena rota')
        .setDescription(`<@${message.author.id}> envió **${entry}**. Se esperaba **${result.expected}**.${
            result.repeated ? '\nDebías esperar el turno de otra persona.' : ''
        }`)
        .addFields(
            { name: 'Llegaron hasta', value: String(game.count), inline: true },
            { name: 'Récord', value: String(result.best), inline: true },
            { name: 'Timeout', value: timeout, inline: true },
            { name: 'Infracciones', value: String(result.mistakes), inline: true },
            { name: 'Aciertos', value: String(result.points), inline: true }
        )
        .setFooter({ text: 'El contador vuelve a 1. Respeta el turno.' })
        .setTimestamp();
    await Promise.all([
        react(message, false),
        message.channel.send({ embeds: [embed], allowedMentions: { parse: [] } })
    ]);
}

function ranking(guildId) {
    const current = status.get(guildId);
    if (!current) return null;
    const players = top.all(guildId);
    return new EmbedBuilder()
        .setColor(0xe7ad49)
        .setTitle('Ranking del Contador')
        .setDescription(players.length
            ? players.map(({ player_id, points }, index) => `**${index + 1}.** <@${player_id}> · **${points}** aciertos`).join('\n')
            : 'Todavía no se han registrado aciertos.')
        .addFields(
            { name: 'Cadena actual', value: String(current.count), inline: true },
            { name: 'Récord', value: String(current.best), inline: true }
        );
}

module.exports = { playCounter, ranking };
