import { useEffect, useState } from 'react';
import axios from 'axios';
import './LeadDetailPage.css';

interface ObjectDetail {
  id: number;
  title: string;
  address: string;
  description: string;
  created_at: string;
}

interface Comment {
  id: number;
  author_role: string;
  author_name: string;
  text: string;
  created_at: string;
}

interface Attachment {
  id: number;
  filename: string;
  path: string;
}

interface ObjectDetailPageProps {
  objectId: number;
  userId: string;
  onBack: () => void;
}

function renderEgrn(data: any) {
  if (!data) return null;

  const items = data.list || data.result?.list || [];
  if (!Array.isArray(items) || items.length === 0) {
    return <p>По заданному номеру ничего не найдено.</p>;
  }

  return (
    <div className="egrn-list">
      {items.map((item: any, idx: number) => (
        <div key={idx} className="egrn-item">
          <div className="egrn-row"><b>Кадастровый номер:</b> {item.cad_num || '—'}</div>
          <div className="egrn-row"><b>Тип объекта:</b> {item.obj_type || '—'}</div>
          {item.oks_type && <div className="egrn-row"><b>Вид ОКС:</b> {item.oks_type}</div>}
          {item.oks_type_more && <div className="egrn-row"><b>Уточнение:</b> {item.oks_type_more}</div>}
          {item.oks_purpose && <div className="egrn-row"><b>Назначение:</b> {item.oks_purpose}</div>}
          <div className="egrn-row"><b>Адрес:</b> {item.address || '—'}</div>
          <div className="egrn-row"><b>Площадь:</b> {item.area ? `${item.area} ${item.unit || 'кв.м'}` : '—'}</div>
          {item.floor && <div className="egrn-row"><b>Этаж:</b> {item.floor}</div>}
          <div className="egrn-row"><b>Статус:</b> {item.status || '—'}</div>
          {item.reg_date && <div className="egrn-row"><b>Дата регистрации:</b> {item.reg_date}</div>}
          <div className="egrn-row"><b>Кадастровая стоимость:</b> {item.cad_cost || '—'}</div>
          {item.cost_definition_date && (
            <div className="egrn-row"><b>Дата определения стоимости:</b> {item.cost_definition_date}</div>
          )}
          {item.ownersheep_type && <div className="egrn-row"><b>Тип собственности:</b> {item.ownersheep_type}</div>}
          {item.refresh_date && <div className="egrn-row"><b>Дата обновления:</b> {item.refresh_date}</div>}
          {item.update_date && <div className="egrn-row"><b>Дата актуализации:</b> {item.update_date}</div>}

          {Array.isArray(item.rights) && item.rights.length > 0 && (
            <div className="egrn-row">
              <b>Права:</b>
              <ul>
                {item.rights.map((r: any, i: number) => (
                  <li key={i}>
                    {r.right}{r.restriction ? ` (ограничение: ${r.restriction})` : ''}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {Array.isArray(item.prev_nums) && item.prev_nums.length > 0 && (
            <div className="egrn-row">
              <b>Предыдущие номера:</b>
              <ul>
                {item.prev_nums.map((p: any, i: number) => (
                  <li key={i}>{p.type}: {p.value}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export default function ObjectDetailPage({ objectId, userId, onBack }: ObjectDetailPageProps) {
  const [object, setObject] = useState<ObjectDetail | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);

  const [cadastralNumber, setCadastralNumber] = useState('');
  const [egrnData, setEgrnData] = useState<any>(null);
  const [checking, setChecking] = useState(false);

  const [egrnOrderId, setEgrnOrderId] = useState<string>('');
  const [egrnOrderStatus, setEgrnOrderStatus] = useState<string>('');
  const [egrnPdfUrl, setEgrnPdfUrl] = useState<string>('');
  const [orderLoading, setOrderLoading] = useState(false);

  const load = () => {
    axios.get(`https://nad-net.ru/api/objects/${objectId}/details`)
      .then(res => {
        setObject(res.data.object);
        if (res.data.object.egrn_data) {
          try { setEgrnData(JSON.parse(res.data.object.egrn_data)); } catch {}
        };
        setComments(res.data.comments || []);
        setAttachments(res.data.attachments || []);
        setEgrnOrderId(res.data.object.egrn_order_id || '');
        setEgrnOrderStatus(res.data.object.egrn_order_status || '');
        setEgrnPdfUrl(res.data.object.egrn_pdf_path || '');
      })
      .catch(err => console.error('Object details error:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [objectId]);

  const handleComment = async () => {
    if (!text.trim()) return;
    await axios.post(`https://nad-net.ru/api/objects/${objectId}/comments`, { userId, text: text.trim() });
    setText('');
    load();
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('userId', userId);
    await axios.post(`https://nad-net.ru/api/objects/${objectId}/attachments`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    load();
  };

  const handleCheckEgrn = async () => {
    if (!cadastralNumber.trim()) return;
    setChecking(true);
    try {
      const res = await axios.post(`https://nad-net.ru/api/objects/${objectId}/check-egrn`, {
        userId,
        cadastralNumber: cadastralNumber.trim()
      });
      setEgrnData(res.data.data);
    } catch (err) {
      console.error('EGRN check error:', err);
      alert('Не удалось проверить ЕГРН');
    } finally {
      setChecking(false);
    }
  };

  const handleCreateOrder = async () => {
  if (!cadastralNumber.trim()) return alert('Введите кадастровый номер');
  setOrderLoading(true);
  try {
    const res = await axios.post(`https://nad-net.ru/api/objects/${objectId}/egrn-order`, {
      userId, cadastralNumber: cadastralNumber.trim()
    });
    setEgrnOrderId(res.data.order_id);
    setEgrnOrderStatus('Создан');
  } catch (err) {
    alert('Ошибка заказа выписки');
  } finally {
    setOrderLoading(false);
  }
};

  const handleCheckOrder = async () => {
    if (!egrnOrderId) return;
    setOrderLoading(true);
    try {
      const res = await axios.post(`https://nad-net.ru/api/objects/${objectId}/egrn-order/check`, {
        userId, orderId: egrnOrderId
      });
      setEgrnOrderStatus(res.data.status);
    } catch (err) {
      alert('Ошибка проверки статуса');
    } finally {
      setOrderLoading(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!egrnOrderId) return;
    setOrderLoading(true);
    try {
      const res = await axios.post(`https://nad-net.ru/api/objects/${objectId}/egrn-order/download`, {
        userId, orderId: egrnOrderId
      });
      setEgrnPdfUrl(res.data.pdf_url);
      window.open(`https://nad-net.ru${res.data.pdf_url}`, '_blank');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Документ ещё не готов');
    } finally {
      setOrderLoading(false);
    }
  };

  if (loading) return <div className="lead-detail-page"><p>Загрузка...</p></div>;
  if (!object) return <div className="lead-detail-page"><p>Объект не найден</p></div>;

  return (
    <div className="lead-detail-page">
      <div className="lead-detail-header">
        <button className="back-btn" onClick={onBack}>←</button>
        <h1>{object.title || 'Объект'}</h1>
      </div>

      <div className="lead-info-card">
        {object.address && <p><b>Адрес:</b> {object.address}</p>}
        {object.description && <p><b>Описание:</b> {object.description}</p>}
        <p><b>Создан:</b> {new Date(object.created_at).toLocaleString()}</p>
      </div>
      <div className="egrn-section">
        <h3>Проверка ЕГРН</h3>
        <input
          placeholder="Кадастровый номер (например, 77:01:0001001:1234)"
          value={cadastralNumber}
          onChange={e => setCadastralNumber(e.target.value)}
        />
        <button onClick={handleCheckEgrn} disabled={checking}>
          {checking ? 'Проверка...' : 'Проверить ЕГРН'}
        </button>

        {egrnData && (
          <div className="egrn-result">
            <h4>Результат проверки</h4>
            {renderEgrn(egrnData)}
          </div>
        )}
      </div>
      
      <div className="egrn-order-section">
        <h3>Заказ выписки ЕГРН (PDF)</h3>

        {!egrnOrderId ? (
          <button onClick={handleCreateOrder} disabled={orderLoading}>
            {orderLoading ? 'Создание...' : 'Заказать выписку'}
          </button>
        ) : (
          <>
            <p><b>ID заказа:</b> {egrnOrderId}</p>
            <p><b>Статус:</b> {egrnOrderStatus || '—'}</p>
            <button onClick={handleCheckOrder} disabled={orderLoading}>Проверить статус</button>
            <button onClick={handleDownloadPdf} disabled={orderLoading}>Скачать PDF</button>
            {egrnPdfUrl && (
              <p><a href={`https://nad-net.ru${egrnPdfUrl}`} target="_blank" rel="noreferrer">Открыть PDF</a></p>
            )}
          </>
        )}
      </div>

      <h2>Комментарии</h2>
      <div className="comments-list">
        {comments.length === 0 && <p>Комментариев нет</p>}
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
        <textarea value={text} onChange={e => setText(e.target.value)} placeholder="Комментарий..." />
        <button onClick={handleComment} disabled={!text.trim()}>Отправить</button>
      </div>

      <h2>Вложения</h2>
      <div className="attachments-list">
        {attachments.length === 0 && <p>Вложений нет</p>}
        {attachments.map(a => (
          <a key={a.id} href={`https://nad-net.ru${a.path}`} target="_blank" rel="noreferrer" className="attachment-item">📎 {a.filename}</a>
        ))}
      </div>

      <label className="upload-btn">
        Прикрепить файл
        <input type="file" onChange={handleFile} hidden />
      </label>
    </div>
  );
}