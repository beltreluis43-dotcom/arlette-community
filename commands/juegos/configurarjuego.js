const { ChannelType, MessageFlags, PermissionFlagsBits, SlashCommandBuilder } = require('discord.js');
const { lookup, configure } = require('../../utils/games');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('configurarjuego')
        .setDescription('Asigna un canal al contador o a las palabras encadenadas.')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        .addStringOption(option => option.setName('juego').setDescription('Juego que quieres activar')
            .setRequired(true).addChoices(
                { name: 'Contador', value: 'contador' },
                { name: 'Palabras encadenadas', value: 'palabras' }
            ))
        .addChannelOption(option => option.setName('canal').setDescription('Canal de texto del juego')
            .setRequired(true).addChannelTypes(ChannelType.GuildText)),

    async execute(interaction) {
        if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild)) {
            return interaction.reply({ content: 'Necesitas el permiso Gestionar servidor.', flags: MessageFlags.Ephemeral });
        }

        const kind = interaction.options.getString('juego', true);
        const channel = await interaction.guild.channels.fetch(interaction.options.getChannel('canal', true).id);
        if (!channel) return interaction.reply({ content: 'Ese canal ya no está disponible.', flags: MessageFlags.Ephemeral });
        const current = lookup.get(interaction.guildId, channel.id);
        const permissions = channel.permissionsFor(interaction.guild.members.me);

        let content;
        if (current && current.kind !== kind) {
            content = 'Ese canal ya está asignado al otro juego.';
        } else if (!permissions?.has([
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.ReadMessageHistory,
            PermissionFlagsBits.AddReactions
        ])) {
            content = 'Necesito ver el canal, leer su historial y añadir reacciones.';
        } else {
            configure.run(interaction.guildId, kind, channel.id);
            content = kind === 'contador'
                ? `🎮 Contador activado en ${channel}. Empieza por 1 si el juego es nuevo.`
                : `🔠 Palabras encadenadas activadas en ${channel}.`;
        }

        await interaction.reply({ content, flags: MessageFlags.Ephemeral });
    }
};
