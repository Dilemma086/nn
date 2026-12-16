import './InfoPage.css';
import type { SectionContent } from './content';
import { useEffect } from 'react';

interface InfoPageProps {
  data: SectionContent;
  onBack: () => void;
  onApply: () => void;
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
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <h1 className="info-title">{data.title}</h1>
      </div>
      
      
      {data.image && (
        <img src={data.image} alt={data.title} className="info-image" />
      )}
      <div className="info-content">
        {data.subtitle && <h2 className="info-subtitle">{data.subtitle}</h2>}
        {data.paragraphs.map((text, i) => (
          <p key={i}>{text}</p>
        ))}
      </div>
      <div className="info-footer">
        <button className="apply-btn" onClick={onApply}>
          + Подать заявку
        </button>
      </div>
    </div>
  );
}