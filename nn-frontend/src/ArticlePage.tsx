import './InfoPage.css';
import type { Article } from './articles';
import type { Block } from './content';

interface ArticlePageProps {
  article: Article;
  onBack: () => void;
}

function renderBlock(block: Block, index: number) {
  switch (block.type) {
    case 'heading': {
      const Tag = block.level === 2 ? 'h2' : 'h3';
      return <Tag key={index}>{block.text}</Tag>;
    }
    case 'text':
      return <p key={index} dangerouslySetInnerHTML={{ __html: block.html }} />;
    case 'list':
      return (
        <ul key={index}>
          {block.items.map((item, i) => (
            <li key={i} dangerouslySetInnerHTML={{ __html: item }} />
          ))}
        </ul>
      );
    case 'image':
      return (
        <figure key={index} className="info-figure">
          <img src={block.src} alt={block.alt || ''} />
          {block.caption && <figcaption>{block.caption}</figcaption>}
        </figure>
      );
    default:
      return null;
  }
}

export default function ArticlePage({ article, onBack }: ArticlePageProps) {
  return (
    <div className="info-page">
      <div className="info-header">
        <button className="back-btn" onClick={onBack}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <h1 className="info-title">{article.title}</h1>
      </div>
      
      <div className="info-content">
        {article.subtitle && <p className="info-subtitle">{article.subtitle}</p>}
        {article.blocks.map(renderBlock)}
      </div>
    </div>
  );
}