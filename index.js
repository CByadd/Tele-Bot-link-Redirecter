const TelegramBot = require('node-telegram-bot-api');
const express = require('express');
const axios = require('axios');
const crypto = require('crypto');

const TOKEN = process.env.BOT_TOKEN;

const bot = new TelegramBot(TOKEN, {
    polling: true
});

const app = express();

const files = {};

bot.on('document', async (msg) => {

    const file = await bot.getFile(
        msg.document.file_id
    );

    const code =
      crypto.randomBytes(5).toString('hex');

    files[code] = file.file_path;

    const url =
      `${process.env.APP_URL}/d/${code}`;

    bot.sendMessage(
        msg.chat.id,
        `Download:\n${url}`
    );
});

app.get('/d/:id', async (req, res) => {

    const filePath = files[req.params.id];

    if (!filePath) {
        return res.status(404).send('Expired');
    }

    const tgUrl =
      `https://api.telegram.org/file/bot${TOKEN}/${filePath}`;

    const response = await axios({
        method: 'GET',
        url: tgUrl,
        responseType: 'stream'
    });

    res.setHeader(
        'Accept-Ranges',
        'bytes'
    );

    response.data.pipe(res);
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log('Running...');
});