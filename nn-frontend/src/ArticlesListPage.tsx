import './Articles.css';
import { articlesData } from './articles';

interface ArticlesListPageProps {
  onBack: () => void;
  onOpenArticle: (id: string) => void;
}

export default function ArticlesListPage({ onBack, onOpenArticle }: ArticlesListPageProps) {
  return (
    <div className="articles-page">
      <div className="articles-header">
        <button className="back-btn" onClick={onBack}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <h1>Статьи</h1>
      </div>

      <div className="articles-list">
        {articlesData.map(article => (
          <button
            key={article.id}
            className="article-card"
            onClick={() => onOpenArticle(article.id)}
          >
            <h2>{article.title}</h2>
            {article.subtitle && <p>{article.subtitle}</p>}
          </button>
        ))}
      </div>
    </div>
  );
}