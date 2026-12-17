const fs = require("fs");
const path = require("path");

const { REST, Routes } = require("discord.js");

const config = require("./config/runtime");

const commands = [];

const commandsPath = path.join(__dirname, "commands");

const folders = fs.readdirSync(commandsPath);

for (const folder of folders) {

    const folderPath = path.join(commandsPath, folder);

    const files = fs
        .readdirSync(folderPath)
        .filter(file => file.endsWith(".js"));

    for (const file of files) {

        const command = require(path.join(folderPath, file));

        commands.push(command.data.toJSON());

    }

}

const rest = new REST({
    version: "10"
}).setToken(config.token);

(async () => {

    try {

        console.log("⏳ Registrando Slash Commands...");

        await rest.put(
            Routes.applicationGuildCommands(
                config.clientId,
                config.guildId
            ),
            {
                body: commands
            }
        );

        console.log("✅ Slash Commands registrados.");

    } catch (err) {

        console.error(err);
        process.exitCode = 1;

    }

})();