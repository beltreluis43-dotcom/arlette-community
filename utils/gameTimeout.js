const pending = new Set();
const timeoutMs = 5 * 60 * 1000;

function keyFor(message) {
    return `${message.guildId}:${message.author.id}`;
}

function isBlocked(message) {
    return pending.has(keyFor(message)) || message.member.isCommunicationDisabled();
}

async function applyTimeout(message, reason) {
    const key = keyFor(message);
    pending.add(key);
    try {
        if (message.member.moderatable) {
            await message.member.timeout(timeoutMs, reason);
            return '5 minutos';
        }
    } catch (error) {
        console.error('[Juegos] No se pudo aplicar el timeout:', error.message);
    } finally {
        pending.delete(key);
    }
    return 'No aplicado. Revisa los permisos y la jerarquía del bot.';
}

module.exports = { isBlocked, applyTimeout };
