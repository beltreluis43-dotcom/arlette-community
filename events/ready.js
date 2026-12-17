const { guildId } = require("../config/runtime");
const { ActivityType } = require("discord.js");

module.exports = {

    name: "clientReady",

    once: true,

    async execute(client) {

        console.log(`✅ ${client.user.tag} conectado.`);

        client.user.setPresence({
            activities: [
                {
                    name: "αяℓєттє ¢σммυиιту",
                    type: ActivityType.Playing
                }
            ],
            status: "online"
        });


        if (process.env.DISCORD_REGISTER_COMMANDS === "true") {
            try {
                await client.application.commands.set(
                    client.commands.map(command => command.data.toJSON()),
                    guildId
                );
                console.log("Comandos registrados en el servidor.");
            } catch (error) {
                console.error("Error al registrar los comandos:", error.message);
            }
        }
    }

};