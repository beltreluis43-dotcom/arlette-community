const token = process.env.DISCORD_TOKEN;
const clientId = process.env.DISCORD_CLIENT_ID;
const guildId = process.env.DISCORD_GUILD_ID;

if (!token || !/^\d{17,22}$/.test(clientId || '') || !/^\d{17,22}$/.test(guildId || '')) {
    throw new Error('Configura DISCORD_TOKEN, DISCORD_CLIENT_ID y DISCORD_GUILD_ID.');
}

module.exports = { token, clientId, guildId };
