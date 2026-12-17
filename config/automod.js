module.exports = {

    enabled: true,

    punishments: {

        warnings: 3,

        timeout: 10 // minutos

    },

    spam: {

        enabled: true,

        maxMessages: 5,

        interval: 5000

    },

    links: {

        enabled: true,

        channels: [],

        whitelist: []

    },

    invites: {

        enabled: true,

        whitelist: []

    },

    everyone: {

        enabled: true

    },

    massMention: {

        enabled: true,

        limit: 5

    },

    ghostPing: {

        enabled: true

    },

    caps: {

        enabled: true,

        percent: 80,

        minimumLength: 15

    },

    emojis: {

        enabled: true,

        limit: 10

    },

    badWords: {

        enabled: true,

        words: [
            // Agrega palabras aquí
        ]

    },

    scam: {

        enabled: true

    }

};