const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    ChannelType
} = require("discord.js");

const db = require("../../database");

module.exports = {

    data: new SlashCommandBuilder()
        .setName("setlogs")
        .setDescription("Configura el canal de logs.")
        .setDefaultMemberPermissions(
            PermissionFlagsBits.Administrator
        )
        .addChannelOption(option =>
            option
                .setName("canal")
                .setDescription("Canal de logs")
                .addChannelTypes(ChannelType.GuildText)
                .setRequired(true)
        ),

    async execute(interaction) {

        const channel = interaction.options.getChannel("canal");

        db.prepare(`
            INSERT INTO config(guildId, logsChannel)
            VALUES(?, ?)
            ON CONFLICT(guildId)
            DO UPDATE SET
            logsChannel = excluded.logsChannel
        `).run(
            interaction.guild.id,
            channel.id
        );

        await interaction.reply({
            content: `✅ Canal de logs configurado en ${channel}.`,
            ephemeral: true
        });

    }

};