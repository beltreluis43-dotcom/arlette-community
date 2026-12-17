const config = require("../config/automod");
const { addWarning } = require("../utils/warnings");

const regex =
    /https?:\/\/|www\.|discord\.gg\/|discord\.com\/invite\/|discordapp\.com\/invite\//i;

module.exports = async (message) => {

    if (!config.enabled) return false;

    if (!config.links.enabled) return false;

    if (message.author.bot) return false;

    if (!message.guild) return false;

    // Solo bloquear enlaces en los canales configurados
    if (
        config.links.channels &&
        !config.links.channels.includes(message.channel.id)
    ) {
        return false;
    }

    if (!regex.test(message.content))
        return false;

    const text = message.content.toLowerCase();

    const allowed = config.links.whitelist.some(domain =>
        text.includes(domain.toLowerCase())
    );

    if (allowed)
        return false;

    await message.delete().catch(() => {});

    const warns = await addWarning(
        message.member,
        "Enlace no permitido"
    );

    console.log(
        `[AUTOMOD] Link bloqueado -> ${message.author.tag} (${warns} warns)`
    );

    return true;

};