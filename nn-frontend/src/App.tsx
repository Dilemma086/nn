import { useEffect, useState } from 'react';
import './App.css';
import Chat from './Chat';
import InfoPage from './InfoPage';
import ArticlesListPage from './ArticlesListPage';
import ArticlePage from './ArticlePage';
import axios from 'axios';
import { sectionsData } from './content';
import { articlesData } from './articles';
import Profile from './Profile';
import LeadDetailPage from './LeadDetailPage';

interface Lead {
  id: number;
  type: string;
  description: string;
  status: string;
  created_at: string;
  objects_count: number;
}

function App() {
  const [showChat, setShowChat] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const [showArticles, setShowArticles] = useState(false);
  const [activeArticleId, setActiveArticleId] = useState<string | null>(null);
  const [showProfile, setShowProfile] = useState(false);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(true);
  const [activeLeadId, setActiveLeadId] = useState<number | null>(null);
  

  useEffect(() => {
    if (window.Telegram?.WebApp) {
      window.Telegram.WebApp.ready();
      window.Telegram.WebApp.expand();
      const { bg_color, text_color } = window.Telegram.WebApp.themeParams || {};
      if (bg_color) document.body.style.backgroundColor = bg_color;
      if (text_color) document.body.style.color = text_color;
    }

    // Загружаем заявки пользователя
    const params = new URLSearchParams(window.location.search);
    const userId =
      params.get('userId') ||
      window.Telegram?.WebApp?.initDataUnsafe?.user?.id?.toString() ||
      '756458415';

    axios.get(`https://nad-net.ru/api/leads/${userId}`)
      .then(res => setLeads(res.data))
      .catch(err => console.error('Leads load error:', err))
      .finally(() => setLoadingLeads(false));

  }, []);

  const menuItems = [
    ...sectionsData
      .map(s => ({ id: s.id, label: s.title, icon: s.icon })),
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
  if (activeLeadId !== null) {
  const params = new URLSearchParams(window.location.search);
  const userId =
    params.get('userId') ||
    window.Telegram?.WebApp?.initDataUnsafe?.user?.id?.toString() ||
    '756458415';

  return (
    <LeadDetailPage
      leadId={activeLeadId}
      userId={userId}
      onBack={() => setActiveLeadId(null)}
    />
  );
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
       {/* 🔹 Блок «Мои задачи» */}
      <section className="tasks-section">
        <div className="tasks-header">
          <div className="tasks-title">
            <span>Мои задачи</span>
            <span className="tasks-count">{leads.length}</span>
          </div>
        </div>

        {loadingLeads && <p>Загрузка...</p>}

        {!loadingLeads && leads.length === 0 && (
          <p className="no-tasks">У вас пока нет задач</p>
        )}

        {leads.map(lead => (
          <div key={lead.id} className="task-card" onClick={() => setActiveLeadId(lead.id)}>
            <div className="task-card-header">
              <div className="task-title">Заявка №{lead.id}</div>
              <div className={`task-status ${lead.status}`}>
                {lead.status === 'new' ? 'Новая' : lead.status === 'in_progress' ? 'В работе' : 'Завершена'}
              </div>
            </div>
            <div className="task-meta">
              <span>{lead.type}</span>
              {lead.objects_count > 0 && (
                <span className="task-objects-count">
                  Объектов: {lead.objects_count}
                </span>
              )}
            </div>            
            <div className="task-footer">
              <span>{new Date(lead.created_at).toLocaleDateString()}</span>
              <span className="task-arrow">›</span>
            </div>
          </div>
        ))}
      </section>

      {showChat && <Chat onClose={() => setShowChat(false)} />}
    </div>
  );
}

export default App;