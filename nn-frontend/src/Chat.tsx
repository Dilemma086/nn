import { useState, useEffect, useRef } from 'react';
import './Chat.css';
import axios from 'axios';

// Пропсы (чтобы можно было закрыть чат снаружи)
interface ChatProps {
  onClose: () => void;
}

export default function Chat({ onClose }: ChatProps) {
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; text: string }[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Автоскролл вниз при новых сообщениях
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Имитация приветствия от ИИ при открытии
  useEffect(() => {
    setMessages([
      { role: 'assistant', text: 'Здравствуйте!!! Я Ваш ИИ-помощник. Подскажите, какой вопрос Вас интересует? (Купить, продать, арендовать жилье)'}
    ]);
  }, []);

    const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    
    // Получаем данные пользователя из Telegram
    const tgUser = window.Telegram?.WebApp?.initDataUnsafe?.user;
    const userId = tgUser?.id?.toString() || 'test_user';
    const username = tgUser?.username || 'no_username';
    const firstName = tgUser?.first_name || 'Клиент';

    // Добавляем сообщение пользователя на экран
    const newHistory = [...messages, { role: 'user' as const, text: userMessage }];
    setMessages(newHistory);
    setIsLoading(true);

    try {
      // Отправляем на ваш сервер
      const response = await axios.post('https://nad-net.ru/api/chat', {
        message: userMessage,
        userId: userId,
        username: username,      
        firstName: firstName,     
        history: messages.slice(1).map(m => ({ role: m.role, text: m.text }))
      });

      const aiReply = response.data.reply;
      
      setMessages((prev) => [...prev, { role: 'assistant', text: aiReply }]);
    } catch (error) {
      console.error('Ошибка:', error);
      setMessages((prev) => [...prev, { role: 'assistant', text: 'Извините, произошла ошибка связи с сервером.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="chat-container">
      <div className="chat-header">
        <button className="close-btn" onClick={onClose}>← Назад</button>
        <span>ИИ-Помощник</span>
      </div>

      <div className="chat-messages">
        {messages.map((msg, index) => (
          <div key={index} className={`message ${msg.role}`}>
            <div className="message-bubble">{msg.text}</div>
          </div>
        ))}
        {isLoading && (
          <div className="message assistant">
            <div className="message-bubble typing">Печатает...</div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input-area">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Напишите сообщение..."
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          disabled={isLoading}
        />
        <button onClick={handleSend} disabled={!input.trim() || isLoading}>
          ➤
        </button>
      </div>
    </div>
  );
}