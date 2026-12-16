import './InfoPage.css';

interface InfoPageProps {
  title: string;
  content: string;
  onBack: () => void;
  onApply: () => void;
}

export default function InfoPage({ title, content, onBack, onApply }: InfoPageProps) {
  return (
    <div className="info-page">
      <div className="info-header">
        <button className="back-btn" onClick={onBack}>← Назад</button>
        <h1>{title}</h1>
      </div>
      <div className="info-content">
        {content.split('\n').map((line, i) => (
          <p key={i}>{line}</p>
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