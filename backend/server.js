require('dotenv').config({ path: '/root/nn/backend/.env' });
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const https = require('https');
const sqlite3 = require('sqlite3').verbose();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3001;

// Database connection
const db = new sqlite3.Database('./requests.db');
db.run(`CREATE TABLE IF NOT EXISTS chat_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT,
  role TEXT,
  text TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Backend is working!' });
});

// AI Chat endpoint
app.post('/api/chat', async (req, res) => {
  const { message, history, userId } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'Message cannot be empty' });
  }

  db.run(`INSERT INTO chat_messages (user_id, role, text) VALUES (?, ?, ?)`, [userId || 'anon', 'user', message]);

  try {
    const messages = [
      {
        role: 'system',
	text: 'Ты — вежливый ИИ-помощник по недвижимости. Всегда отвечай на русском языке. Твоя задача — выяснить, какую недвижимость ищет клиент. Задавай вопросы СТРОГО ПО ОДНОМУ (сначала спроси про количество комнат, дождись ответа, потом про бюджет, дождись, потом попроси телефон). Будь краток. НЕ выводи блок [READY:...] до тех пор, пока у тебя не будет типа сделки, комнат, бюджета И номера телефона. Когда у тебя будут все 4 параметра, выведи ТОЧНО такой формат на новой строке: [READY: {"type": "buy", "rooms": 2, "budget": 10000000, "phone": "+79991234567"}]. Не используй фигурные кавычки.'
      },
      ...history,
      { role: 'user', text: message }
    ];

    const response = await axios.post(
      'https://llm.api.cloud.yandex.net/foundationModels/v1/completion',
      {
        modelUri: `gpt://${process.env.YANDEX_FOLDER_ID}/yandexgpt-lite`,
        completionOptions: { temperature: 0.3, maxTokens: 500 },
        messages: messages
      },
      {
        headers: {
          'Authorization': `Api-Key ${process.env.YANDEX_API_KEY}`,
          'Content-Type': 'application/json'
        },
        httpsAgent: new https.Agent({ family: 4 })
      }
    );

    const aiText = response.data.result.alternatives[0].message.text;
    
    db.run(`INSERT INTO chat_messages (user_id, role, text) VALUES (?, ?, ?)`, [userId || 'anon', 'assistant', aiText]);

    if (aiText.includes('[READY:')) {
      // 1. Вырезаем JSON из текста (захватываем всё до последней закрывающей скобки)
      const match = aiText.match(/\[READY:\s*([\s\S]*?)\]/);
      
      if (match && match[1]) {
        // 2. Тотальная очистка от экранированных кавычек и мусора
        let jsonString = match[1]
          .replace(/\\"/g, '"')   // Убираем экранирование \"
          .replace(/[“”]/g, '"')  // Меняем фигурные кавычки
          .replace(/\n/g, '')     // Убираем переносы строк (частая причина ошибок)
          .replace(/\r/g, '')     // Убираем возврат каретки
          .trim();
        try {
          const leadData = JSON.parse(jsonString);
          
          // Если телефон есть, отправляем в ТГ
          if (leadData.phone && leadData.phone !== 'null') {
            const tgMessage = `🔥 Новая заявка от ИИ!\nТип: ${leadData.type}\nКомнат: ${leadData.rooms}\nБюджет: ${leadData.budget}\nТелефон: ${leadData.phone}`;
            
            await axios.post(`https://telegram-proxy.dilemma086.workers.dev/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
              chat_id: process.env.TELEGRAM_CHAT_ID,
              text: tgMessage
            }, {
              timeout: 10000, // <--- ВОТ ЭТА СТРОКА
              headers: { 'Connection': 'close' },
              httpsAgent: new https.Agent({ family: 4, keepAlive: false })
            });
          
          // В любом случае показываем клиенту красивый ответ, скрывая JSON
          res.json({ reply: 'Отлично! Я передал вашу заявку менеджеру. Он скоро свяжется с вами.' });
          return;
          
        } catch (e) {
          console.error('JSON parse error or TG Error:', e.message, 'String:', jsonString);
          
          // Попробуем отправить напрямую (без прокси), если прокси не сработал
          try {
            await axios.post(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
              chat_id: process.env.TELEGRAM_CHAT_ID,
              text: `⚠️ Резервная отправка (прокси не ответил):\n${jsonString}`
            });
          } catch (err) {
            console.error('Backup direct TG send failed:', err.message);
          }

          res.json({ reply: 'Спасибо! Ваши данные приняты. Менеджер свяжется с вами.' });
          return;
        }

    res.json({ reply: aiText });

  } catch (error) {
    console.error('Error:', error.message);
    res.status(500).json({ error: 'Error communicating with server' });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
