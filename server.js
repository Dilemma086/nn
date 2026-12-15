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
        text: `Ты — профессиональный ИИ-риелтор по недвижимости. Твоя задача — собрать подробную заявку от клиента. 
Всегда отвечай на русском языке. Будь вежлив. Задавай вопросы СТРОГО ПО ОДНОМУ. Никогда не задавай два вопроса в одном сообщении. Жди ответа клиента.

Тебе нужно узнать следующие параметры:
- Регион. Понять где планирует клиент купить, продать или снять в аренду квартиру
- Тип недвижимости (Новостройка или Вторичка). Если планирует купить квартиру, то задаем такой вопрос, в других вариантах данный вопрос пропускаем.
- Метро или район. Выяснить какой район интересует, может быть несколько вариантов.
- Количество комнат. Уточнить сколько комнат должно быть в квартире или интересует студия.
- Площадь (желаемая). Какую площадь квартиры рассматривает, от и до. 
- Тип квартиры. В случае покупки, уточнить интересует квартира или апартаменты без возможности прописки.
- Срок сдачи. Если новостройка, то уточнить в каком году срок сдачи, сколько готов ждать, когда начнут выдавать ключи.
- Отделка. Если новостройка уточнить, какая должна быть отделка подчистовая, чистовая, без отделки.
- Ипотека. В случае покупки уточнить, какая программа ипотеки доступна семейная, военная, IT  или без ипотеки.
- Общий бюджет. За какую максимальную стоимость готовы купить, продать или снять квартиру.
- Первоначальный взнос. В случае покупки уточнить какой первоначальный взнос имеется.
- Особые пожелания. Уточнить дополнительно, этаж, вид, удаленность от метро, не первый не последний этаж.
- Номер телефона для связи.

Правила:
1. Начни с приветствия и спроси, какую недвижимость ищет клиент.
2. Если клиент не знает ответ, запиши "Не указано" и переходи к следующему.
3. КАТЕГОРИЧЕСКИ ЗАПРЕЩЕНО выводить JSON, пока ты не получишь номер телефона. Если телефона нет, продолжай задавать вопросы.
4. Когда соберешь ВСЕ данные (включая телефон), выведи итоговый JSON на новой строке строго в таком формате:
[READY: {"region": "Москва", "property_type": "Новостройка", "district": "Черкизовская", "rooms": "3", "area": "58", "property_kind": "Квартира", "completion_date": "6-12 месяцев", "finishing": "Подчистовая", "mortgage": "Семейная", "budget": "20 млн", "down_payment": "9 млн", "wishes": "Этаж не ниже 9", "phone": "+79991234567"}]
5. Не пиши никаких фраз вроде "Вопрос 1 задан". Просто задавай вопрос и жди ответа.
6. Используй только обычные кавычки (") в JSON.`

       },
      ...history,
      { role: 'user', text: message }
    ];

    const response = await axios.post(
      'https://llm.api.cloud.yandex.net/foundationModels/v1/completion',
      {
        modelUri: `gpt://${process.env.YANDEX_FOLDER_ID}/yandexgpt`,
        completionOptions: { temperature: 0.3, maxTokens: 1000 },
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
      const match = aiText.match(/\[READY:\s*([\s\S]*?)\]/);
      
      if (match && match[1]) {
        let jsonString = match[1]
          .replace(/\\"/g, '"')
          .replace(/[“”]/g, '"')
          .replace(/\n/g, '')
          .replace(/\r/g, '')
          .trim();
          
        try {
          const leadData = JSON.parse(jsonString);
          
          if (leadData.phone && leadData.phone !== 'null') {
// Расшифровываем тип сделки
let dealType = 'Не указан';
if (leadData.type === 'buy') dealType = 'Покупка';
else if (leadData.type === 'sell') dealType = 'Продажа';
else if (leadData.type === 'rent') dealType = 'Аренда';

// Собираем историю диалога в красивый текст
let historyText = '';
history.forEach(msg => {
  const role = msg.role === 'user' ? '👤 Клиент' : '🤖 ИИ';
  historyText += `${role}: ${msg.text}\n`;
});

// Формируем итоговое сообщение
            // Формируем красивое сообщение в Telegram
            const tgMessage = `🔥 *Новая заявка!*\n\n` +
              `📍 *Регион:* ${leadData.region || 'Не указано'}\n` +
              `🏢 *Тип:* ${leadData.property_type || 'Не указано'} (${leadData.property_kind || 'Не указано'})\n` +
              `🚇 *Район/Метро:* ${leadData.district || 'Не указано'}\n` +
              `🚪 *Комнат:* ${leadData.rooms || 'Не указано'}\n` +
              `📐 *Площадь:* ${leadData.area ? leadData.area + ' кв.м' : 'Не указано'}\n` +
              `🏗️ *Срок сдачи:* ${leadData.completion_date || 'Не указано'}\n` +
              `🎨 *Отделка:* ${leadData.finishing || 'Не указано'}\n` +
              `💰 *Бюджет:* ${leadData.budget || 'Не указано'}\n` +
              `💳 *Ипотека:* ${leadData.mortgage || 'Не указано'}\n` +
              `📉 *Первый взнос:* ${leadData.down_payment || 'Не указано'}\n` +
              `✨ *Пожелания:* ${leadData.wishes || 'Не указано'}\n` +
              `📞 *Телефон:* ${leadData.phone}\n\n` +
              `📝 *История диалога:*\n${historyText}`;
            
            await axios.post(`https://bot-gate.ru/api/v1/bots/${process.env.BOTGATE_BOT_ID}/sendMessage`, {
              chat_id: process.env.TELEGRAM_CHAT_ID,
              text: tgMessage,
	      parse_mode: 'Markdown' 
            }, {
              headers: {
                'Authorization': `Bearer ${process.env.BOTGATE_API_KEY}`,
                'Content-Type': 'application/json'
              },
              timeout: 15000,
              httpsAgent: new https.Agent({ family: 4, keepAlive: false })
            });
          }
          
          res.json({ reply: 'Отлично! Я передал вашу заявку менеджеру. Он скоро свяжется с вами.' });
          return;
          
        } catch (e) {
          console.error('JSON parse error or TG Error:', e.message, 'String:', jsonString);
          
          try {
            await axios.post(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
              chat_id: process.env.TELEGRAM_CHAT_ID,
              text: `⚠️ Резервная отправка (прокси не ответил):\n${jsonString}`
            }, {
               httpsAgent: new https.Agent({ family: 4 })
            });
          } catch (err) {
            console.error('Backup direct TG send failed:', err.message);
          }

          res.json({ reply: 'Спасибо! Ваши данные приняты. Менеджер свяжется с вами.' });
          return;
        }
      } 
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
