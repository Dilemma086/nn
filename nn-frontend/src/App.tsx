import { useEffect, useState } from 'react'; // Добавили useState
import './App.css';
import Chat from './Chat'; // Импортировали компонент чата

function App() {
  const [showChat, setShowChat] = useState(false); // Состояние для отображения чата

  useEffect(() => {
  if (window.Telegram?.WebApp) {
    window.Telegram.WebApp.ready();
    window.Telegram.WebApp.expand();
    const bgColor = window.Telegram.WebApp.themeParams?.bg_color;
    if (bgColor) {
      document.body.style.backgroundColor = bgColor;
    }
  }
}, []);

  const menuItems = [
    { id: 'buy', label: 'Покупка', icon: '🏠' },
    { id: 'rent', label: 'Аренда', icon: '🔑' },
    { id: 'reviews', label: 'Отзывы', icon: '⭐' },
    { id: 'new', label: 'Новостройки', icon: '🏗️' },
    { id: 'secondary', label: 'Вторичка', icon: '🏢' },
    { id: 'egrn', label: 'Получить ЕГРН', icon: '📄' },
  ];

  return (
    <div className="app-container">
      <header className="header">
        <h1>Ю - Надежная недвижимость</h1>
        <p>Выберите интересующий раздел</p>
      </header>

      <main className="menu-grid">
        {menuItems.map((item) => (
          <button 
            key={item.id} 
            className="menu-button"
            onClick={() => console.log(`Нажато: ${item.id}`)}
          >
            <span className="menu-icon">{item.icon}</span>
            <span className="menu-label">{item.label}</span>
          </button>
        ))}
        
        <button 
          className="menu-button ai-button" 
          onClick={() => setShowChat(true)} // Открываем чат
        >
          <span className="menu-icon">🤖</span>
          <span className="menu-label">Подобрать с ИИ</span>
        </button>
      </main>

      {/* Условный рендеринг чата */}
      {showChat && <Chat onClose={() => setShowChat(false)} />}
    </div>
  );
}

export default App;