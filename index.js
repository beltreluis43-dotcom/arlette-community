const {
    Client,
    GatewayIntentBits,
    Collection,
    Partials
} = require("discord.js");

const config = require("./config/runtime");

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ],
    partials: [
        Partials.Message,
        Partials.Channel,
        Partials.GuildMember
    ]
});

client.commands = new Collection();

require("./handlers/commandHandler")(client);
require("./handlers/eventHandler")(client);

client.login(config.token).catch(error => {
    console.error("Error al conectar con Discord:", error.message);
    process.exitCode = 1;
    client.destroy();
});