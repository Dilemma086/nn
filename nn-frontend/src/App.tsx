import { useEffect, useState } from 'react';
import './App.css';
import Chat from './Chat';
import InfoPage from './InfoPage';
import ArticlesListPage from './ArticlesListPage';
import ArticlePage from './ArticlePage';
import { sectionsData } from './content';
import { articlesData } from './articles';
import Profile from './Profile';

function App() {
  const [showChat, setShowChat] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const [showArticles, setShowArticles] = useState(false);
  const [activeArticleId, setActiveArticleId] = useState<string | null>(null);
  const [showProfile, setShowProfile] = useState(false);
  

  useEffect(() => {
    if (window.Telegram?.WebApp) {
      window.Telegram.WebApp.ready();
      window.Telegram.WebApp.expand();
      const { bg_color, text_color } = window.Telegram.WebApp.themeParams || {};
      if (bg_color) document.body.style.backgroundColor = bg_color;
      if (text_color) document.body.style.color = text_color;
    }
  }, []);

  const menuItems = [
    ...sectionsData.map(s => ({ id: s.id, label: s.title, icon: s.icon })),
    { id: 'articles', label: 'Статьи', icon: '📰' },
    { id: 'profile', label: 'Личный кабинет', icon: '👤' },
  ];

  const handleMenuClick = (id: string) => {
    if (id === 'articles') { setShowArticles(true); return; }
    if (id === 'profile') { setShowProfile(true); return; }
    const section = sectionsData.find(s => s.id === id);
    if (section) setActiveSectionId(id);
  };

  // 👇 Проверки рендера — здесь, в теле компонента, а НЕ в handleMenuClick
  if (showProfile) {
    return <Profile onBack={() => setShowProfile(false)} />;
  }

  if (showArticles) {
    if (activeArticleId) {
      const article = articlesData.find(a => a.id === activeArticleId);
      if (article) {
        return <ArticlePage article={article} onBack={() => setActiveArticleId(null)} />;
      }
    }
    return (
      <ArticlesListPage
        onBack={() => setShowArticles(false)}
        onOpenArticle={(id) => setActiveArticleId(id)}
      />
    );
  }

  if (activeSectionId) {
    const section = sectionsData.find(s => s.id === activeSectionId);
    if (section) {
      return (
        <InfoPage
          data={section}
          onBack={() => setActiveSectionId(null)}
          onApply={() => {
            setActiveSectionId(null);
            setShowChat(true);
          }}
        />
      );
    }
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
          {/* <span className="menu-icon">🤖</span> */}
          <span className="menu-label">Подать заявку</span>
        </button>
      </main>

      {showChat && <Chat onClose={() => setShowChat(false)} />}
    </div>
  );
}

export default App;