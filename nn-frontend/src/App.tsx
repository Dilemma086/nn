import { useEffect, useState } from 'react';
import './App.css';
import Chat from './Chat';
import InfoPage from './InfoPage';

interface SectionData {
  title: string;
  content: string;
}

const sections: Record<string, SectionData> = {
  about: {
    title: 'О нас',
    content: `Мы — команда профессионалов в сфере недвижимости.\nНаша миссия — помочь вам найти идеальный дом.\nРаботаем с новостройками и вторичным рынком Москвы и области.`
  },
  achievements: {
    title: 'Наши заслуги',
    content: `• Более 10 лет на рынке недвижимости\n• 500+ успешных сделок\n• Партнёрство с ведущими застройщиками\n• Индивидуальный подход к каждому клиенту`
  },
  history: {
    title: 'История',
    content: `Наша компания была основана в 2014 году.\nМы начинали с небольших консультаций и выросли в полноценное агентство.\nЗа это время мы помогли сотням семей обрести свой дом.`
  },
  reviews: {
    title: 'Отзывы',
    content: `«Очень довольны работой агентства! Помогли подобрать квартиру мечты» — Анна, Москва.\n«Профессионалы своего дела. Всё чётко и по делу» — Иван, Химки.\n«Спасибо за терпение и внимание к нашим пожеланиям» — Елена, Мытищи.`
  },
  staff: {
    title: 'Сотрудники',
    content: `• Иван Петров — ведущий риелтор, стаж 8 лет\n• Мария Сидорова — специалист по новостройкам\n• Алексей Кузнецов — ипотечный брокер\n• Ольга Смирнова — юрист по сделкам`
  }
};

function App() {
  const [showChat, setShowChat] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);

  useEffect(() => {
    if (window.Telegram?.WebApp) {
      window.Telegram.WebApp.ready();
      window.Telegram.WebApp.expand();
      const bgColor = window.Telegram.WebApp.themeParams?.bg_color;
      if (bgColor) document.body.style.backgroundColor = bgColor;
    }
  }, []);

  const menuItems = [
    { id: 'buy', label: 'Покупка', icon: '🏠' },
    { id: 'rent', label: 'Аренда', icon: '🔑' },
    { id: 'new', label: 'Новостройки', icon: '🏗️' },
    { id: 'secondary', label: 'Вторичка', icon: '🏢' },
    { id: 'about', label: 'О нас', icon: 'ℹ️' },
    { id: 'achievements', label: 'Наши заслуги', icon: '🏆' },
    { id: 'history', label: 'История', icon: '📜' },
    { id: 'reviews', label: 'Отзывы', icon: '⭐' },
    { id: 'staff', label: 'Сотрудники', icon: '👥' },
  ];

  const handleMenuClick = (id: string) => {
    if (sections[id]) {
      setActiveSection(id);
    } else {
      console.log(`Нажато: ${id}`);
    }
  };

  if (activeSection) {
    const data = sections[activeSection];
    return (
      <InfoPage
        title={data.title}
        content={data.content}
        onBack={() => setActiveSection(null)}
        onApply={() => {
          setActiveSection(null);
          setShowChat(true);
        }}
      />
    );
  }

  return (
    <div className="app-container">
      <header className="header">
        <h1>Агентство недвижимости</h1>
        <p>Выберите интересующий раздел</p>
      </header>

      <main className="menu-grid">
        {menuItems.map((item) => (
          <button
            key={item.id}
            className="menu-button"
            onClick={() => handleMenuClick(item.id)}
          >
            {/* <span className="menu-icon">{item.icon}</span> */}
            <span className="menu-label">{item.label}</span>
          </button>
        ))}

        <button
          className="menu-button ai-button"
          onClick={() => setShowChat(true)}
        >
          <span className="menu-icon">🤖</span>
          <span className="menu-label">Подобрать с ИИ</span>
        </button>
      </main>

      {showChat && <Chat onClose={() => setShowChat(false)} />}
    </div>
  );
}

export default App;