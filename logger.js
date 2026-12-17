const { EmbedBuilder } = require("discord.js");
const db = require("./database");

async function sendLog(guild, options = {}) {
    if (!guild) return;

    const config = db.prepare(
        "SELECT * FROM config WHERE guildId = ?"
    ).get(guild.id);

    if (!config?.logsChannel) return;

    const channel = guild.channels.cache.get(config.logsChannel);

    if (!channel) return;

    const embed = new EmbedBuilder()
        .setColor(options.color || 0x5865F2)
        .setTitle(options.title || "Registro")
        .setTimestamp()
        .setFooter({
            text: `Arlette Community • ${guild.name}`,
            iconURL: guild.iconURL({ dynamic: true }) || undefined
        });

    if (options.description) {
        embed.setDescription(options.description);
    }

    if (options.fields?.length) {
        embed.addFields(options.fields);
    }

    // Avatar automático si envías "user"
    if (options.user?.displayAvatarURL) {
        embed.setThumbnail(
            options.user.displayAvatarURL({ dynamic: true })
        );
    }
    // Compatibilidad con thumbnail manual
    else if (options.thumbnail) {
        embed.setThumbnail(options.thumbnail);
    }

    if (options.image) {
        embed.setImage(options.image);
    }

    if (options.author) {
        embed.setAuthor(options.author);
    }

    try {
        await channel.send({
            embeds: [embed]
        });
    } catch (err) {
        console.error("Error enviando log:", err);
    }
}

module.exports = {
    sendLog
};