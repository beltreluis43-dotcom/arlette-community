const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const { ranking } = require('../../utils/counter');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('rankcontador')
        .setDescription('Muestra el top 10 de jugadores del Contador.'),
    async execute(interaction) {
        const embed = ranking(interaction.guildId);
        if (!embed) {
            return interaction.reply({
                content: 'El Contador todavía no tiene un canal configurado.',
                flags: MessageFlags.Ephemeral
            });
        }
        await interaction.reply({ embeds: [embed], allowedMentions: { parse: [] } });
    }
};
