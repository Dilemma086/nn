import './InfoPage.css';
import type { SectionContent, Block } from './content';
import { useEffect } from 'react';

interface InfoPageProps {
  data: SectionContent;
  onBack: () => void;
  onApply: () => void;
}

function renderBlock(block: Block, index: number) {
  switch (block.type) {
    case 'heading':
      const Tag = block.level === 2 ? 'h2' : 'h3';
      return <Tag key={index}>{block.text}</Tag>;

    case 'text':
      return (
        <p key={index} dangerouslySetInnerHTML={{ __html: block.html }} />
      );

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

export default function InfoPage({ data, onBack, onApply }: InfoPageProps) {
  useEffect(() => {
    if (window.Telegram?.WebApp) {
      window.Telegram.WebApp.ready();
      window.Telegram.WebApp.expand();
      const scheme = window.Telegram.WebApp.colorScheme;
      document.body.classList.toggle('dark-theme', scheme === 'dark');
    }
  }, []);

  return (
    <div className="info-page">
      <div className="info-header">
        <button className="back-btn" onClick={onBack}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <h1 className="info-title">{data.title}</h1>
      </div>

      
      {data.cover && <img src={data.cover} alt={data.title} className="info-cover" />}

      <div className="info-content">
        {data.subtitle && <p className="info-subtitle">{data.subtitle}</p>}
        {data.blocks.map(renderBlock)}
      </div>

      <div className="info-footer">
        <button className="apply-btn" onClick={onApply}>+ Подать заявку</button>
      </div>
    </div>
  );
}