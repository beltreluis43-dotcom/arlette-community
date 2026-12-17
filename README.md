# αяℓєттє ¢σммυиιту

Bot de Discord con automoderación, registros, advertencias, lista de excepciones y dos minijuegos en español.

## Veltramon

1. Crea una aplicación y su bot en [Discord Developer Portal](https://discord.com/developers/applications). En **Bot**, activa **Message Content Intent** y **Server Members Intent**.
2. Invita la aplicación a tu servidor con los ámbitos `bot` y `applications.commands`. Dale permisos para ver canales, leer historial, enviar mensajes, añadir reacciones y enviar enlaces insertados. Para automoderación, dale también **Gestionar mensajes** y **Moderar miembros**. Su rol debe estar por encima de los roles a los que pueda aplicar moderación.
3. Descomprime el ZIP y sube su contenido a un repositorio Git privado. Deja `package.json` y `package-lock.json` en la raíz.
4. Conecta el repositorio en [Veltramon](https://veltramon.com/discord-bot-hosting/javascript-bot-hosting). Usa Node.js 24 y el comando de inicio `npm start`.
5. Añade estas variables de entorno en el panel y arranca el bot.

| Variable | Valor |
| --- | --- |
| `DISCORD_TOKEN` | Token del bot de Discord |
| `DISCORD_CLIENT_ID` | Application ID del Developer Portal |
| `DISCORD_GUILD_ID` | ID del servidor de Discord |
| `DISCORD_REGISTER_COMMANDS` | `true` para registrar los comandos al arrancar |
| `DATABASE_PATH` | Ruta de un archivo SQLite dentro del almacenamiento persistente del servicio, si está disponible |

Guarda el token únicamente en las variables del servicio. El registro de comandos sustituye la lista de comandos de esta aplicación en el servidor indicado. Para conservar las partidas entre despliegues, usa `DATABASE_PATH` en un directorio persistente con permiso de escritura y guarda copias de la base de datos. Por defecto se crea `arlette.db` al lado de `index.js`.

## Activar los juegos

- `/configurarjuego juego:Contador canal:#contador`. Empieza en 1. Se cuenta de uno en uno y deben alternarse los participantes.
- `/configurarjuego juego:Palabras encadenadas canal:#palabras-encadenadas`. La primera palabra es libre. La siguiente debe empezar por la última letra de la anterior. Se aceptan tildes y ñ. Se alternan participantes y cada palabra se puede jugar una vez. El juego comprueba el formato y las letras, sin consultar un diccionario.

✅ acepta el turno. ❌ indica que debe repetirse con una entrada válida. Configurar los juegos requiere **Gestionar servidor**. `/setlogs` configura el canal de registros.

En Contador, equivocarse o jugar dos veces seguidas reinicia la cadena a 1 y aplica cinco minutos de timeout en Discord cuando el bot puede moderar al miembro. El récord y los aciertos se conservan. Usa `/rankcontador` para ver los diez jugadores con más aciertos. Los aciertos individuales se registran desde esta actualización.
En Palabras encadenadas, equivocarse o repetir turno también aplica cinco minutos de timeout y reinicia la cadena. La palabra inicial vuelve a ser libre.
