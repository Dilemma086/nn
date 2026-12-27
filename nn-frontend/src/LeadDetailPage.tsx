import { useEffect, useState } from 'react';
import axios from 'axios';
import './LeadDetailPage.css';
import LeadObjects from './LeadObjects';
import ObjectDetailPage from './ObjectDetailPage';


interface Comment {
  id: number;
  user_id: string;
  author_role: string;
  author_name: string;
  text: string;
  created_at: string;
}

interface Attachment {
  id: number;
  filename: string;
  path: string;
  author_role: string;
  created_at: string;
}

interface LeadDetail {
  id: number;
  user_id: string;
  username: string;
  first_name: string;
  type: string;
  description: string;
  status: string;
  created_at: string;
}

interface LeadDetailPageProps {
  leadId: number;
  userId: string;
  onBack: () => void;
}

export default function LeadDetailPage({ leadId, userId, onBack }: LeadDetailPageProps) {
  const [lead, setLead] = useState<LeadDetail | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [sending, setSending] = useState(false);
  const [currentStatus, setCurrentStatus] = useState<string>('');
  const [activeObjectId, setActiveObjectId] = useState<number | null>(null);

  const loadData = () => {
    axios.get(`https://nad-net.ru/api/leads/${leadId}/details`)
      .then(res => {
        setLead(res.data.lead);
        setCurrentStatus(res.data.lead.status);
        setComments(res.data.comments || []);
        setAttachments(res.data.attachments || []);
      })
      .catch(err => console.error('Lead details load error:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [leadId]);

  const handleSendComment = async () => {
    if (!commentText.trim() || sending) return;
    setSending(true);
    try {
      await axios.post(`https://nad-net.ru/api/leads/${leadId}/comments`, {
        userId,
        text: commentText.trim()
      });
      setCommentText('');
      loadData();
    } catch (err) {
      console.error('Comment send error:', err);
    } finally {
      setSending(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('userId', userId);

    try {
      await axios.post(`https://nad-net.ru/api/leads/${leadId}/attachments`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      loadData();
    } catch (err) {
      console.error('File upload error:', err);
    }
  };
  
  const handleStatusChange = async (newStatus: string) => {
    try {
      await axios.patch(`https://nad-net.ru/api/leads/${leadId}/status`, {
        userId,
        status: newStatus
      });
      setCurrentStatus(newStatus);
    } catch (err) {
      console.error('Status change error:', err);
      alert('Не удалось изменить статус');
    }
  };

  if (loading) return <div className="lead-detail-page"><p>Загрузка...</p></div>;
  if (!lead) return <div className="lead-detail-page"><p>Заявка не найдена</p></div>;

  let parsedDesc: any = {};
  try { parsedDesc = JSON.parse(lead.description); } catch {}
 
  if (activeObjectId !== null) {
    return (
      <ObjectDetailPage
        objectId={activeObjectId}
        userId={userId}
        onBack={() => setActiveObjectId(null)}
      />
    );
  }

  return (
    <div className="lead-detail-page">
      <div className="lead-detail-header">
        <button className="back-btn" onClick={onBack}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <h1>Заявка №{lead.id}</h1>
      </div>

      <div className="lead-info-card">
        <p><b>Клиент:</b> {lead.first_name} (@{lead.username || 'нет'})</p>
        <p><b>Тип:</b> {lead.type}</p>
        <p><b>Статус:</b> {lead.status}</p>
        <p><b>Создана:</b> {new Date(lead.created_at).toLocaleString()}</p>
        {parsedDesc.region && <p><b>Регион:</b> {parsedDesc.region}</p>}
        {parsedDesc.district && <p><b>Район/Метро:</b> {parsedDesc.district}</p>}
        {parsedDesc.rooms && <p><b>Комнат:</b> {parsedDesc.rooms}</p>}
        {parsedDesc.budget && <p><b>Бюджет:</b> {parsedDesc.budget}</p>}
        {parsedDesc.phone && <p><b>Телефон:</b> {parsedDesc.phone}</p>}
        {parsedDesc.comment && <p><b>Пожелания:</b> {parsedDesc.comment}</p>}
      </div>
      <div className="status-selector">
        <label>Статус:</label>
        <select value={currentStatus} onChange={e => handleStatusChange(e.target.value)}>
          <option value="new">Новая</option>
          <option value="in_progress">В работе</option>
          <option value="done">Завершена</option>
        </select>
      </div>
      <LeadObjects
        leadId={leadId}
        userId={userId}
        onOpenObject={(id) => setActiveObjectId(id)}
      />
      <h2>Комментарии</h2>
      <div className="comments-list">
        {comments.length === 0 && <p>Комментариев пока нет</p>}
        {comments.map(c => (
          <div key={c.id} className={`comment ${c.author_role}`}>
            <div className="comment-header">
              <b>{c.author_name}</b>
              <span className="comment-role">{c.author_role}</span>
            </div>
            <p>{c.text}</p>
            <span className="comment-date">{new Date(c.created_at).toLocaleString()}</span>
          </div>
        ))}
      </div>

      <div className="comment-input">
        <textarea
          value={commentText}
          onChange={e => setCommentText(e.target.value)}
          placeholder="Написать комментарий..."
        />
        <button onClick={handleSendComment} disabled={sending || !commentText.trim()}>
          {sending ? 'Отправка...' : 'Отправить'}
        </button>
      </div>

      <h2>Вложения</h2>
      <div className="attachments-list">
        {attachments.length === 0 && <p>Вложений нет</p>}
        {attachments.map(a => (
          <a key={a.id} href={`https://nad-net.ru${a.path}`} target="_blank" rel="noreferrer" className="attachment-item">
            📎 {a.filename}
          </a>
        ))}
      </div>

      <label className="upload-btn">
        Прикрепить файл
        <input type="file" onChange={handleFileUpload} hidden />
      </label>
    </div>
  );
}