const automod = require('../automod');
const { handleMessage } = require('../utils/games');
const { guildId } = require('../config/runtime');

module.exports = {
    name: 'messageCreate',

    async execute(message) {
        if (message.author.bot || message.guildId !== guildId || !message.member) return;
        try {
            if (await automod(message)) return;
            await handleMessage(message);
        } catch (error) {
            console.error('[Mensajes]', error.message);
        }
    }
};
