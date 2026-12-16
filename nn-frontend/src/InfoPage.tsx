import './InfoPage.css';
import type { SectionContent } from './content';

interface InfoPageProps {
  data: SectionContent;
  onBack: () => void;
  onApply: () => void;
}

export default function InfoPage({ data, onBack, onApply }: InfoPageProps) {
  return (
    <div className="info-page">
      <div className="info-header">
        <button className="back-btn" onClick={onBack}>← Назад</button>
        <h1 className="info-title">{data.title}</h1>
      </div>
      
      {data.subtitle && <h2 className="info-subtitle">{data.subtitle}</h2>}
      {data.image && (
        <img src={data.image} alt={data.title} className="info-image" />
      )}
      <div className="info-content">
        {data.paragraphs.map((text, i) => (
          <p key={i}>{text}</p>
        ))}
      </div>
      <div className="info-footer">
        <button className="apply-btn" onClick={onApply}>
          Подать заявку
        </button>
      </div>
    </div>
  );
}