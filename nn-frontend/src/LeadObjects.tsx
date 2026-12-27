import { useEffect, useState } from 'react';
import axios from 'axios';
import './LeadObjects.css';

interface LeadObject {
  id: number;
  title: string;
  address: string;
  description: string;
  created_at: string;
}

interface LeadObjectsProps {
  leadId: number;
  userId: string;
  onOpenObject: (objectId: number) => void;
}

export default function LeadObjects({ leadId, userId, onOpenObject }: LeadObjectsProps) {
  const [objects, setObjects] = useState<LeadObject[]>([]);
  const [title, setTitle] = useState('');
  const [address, setAddress] = useState('');
  const [description, setDescription] = useState('');

  const load = () => {
    axios.get(`https://nad-net.ru/api/leads/${leadId}/objects`)
      .then(res => setObjects(res.data))
      .catch(err => console.error('Objects load error:', err));
  };

  useEffect(() => { load(); }, [leadId]);

  const handleAdd = async () => {
    if (!title.trim() && !address.trim()) return;
    try {
      await axios.post(`https://nad-net.ru/api/leads/${leadId}/objects`, {
        userId, title, address, description
      });
      setTitle(''); setAddress(''); setDescription('');
      load();
    } catch (err) {
      console.error('Object add error:', err);
    }
  };

  return (
    <div className="objects-section">
      <h3>Объекты для рассмотрения</h3>

      {objects.length === 0 && <p>Пока нет объектов</p>}

      {objects.map(obj => (
        <div key={obj.id} className="object-card" onClick={() => onOpenObject(obj.id)}>
          <div className="object-title">{obj.title || obj.address}</div>
          {obj.address && obj.title && <div className="object-address">{obj.address}</div>}
          <div className="object-arrow">›</div>
        </div>
      ))}

      <div className="object-add">
        <input placeholder="Название (например, ЖК «Символ»)" value={title} onChange={e => setTitle(e.target.value)} />
        <input placeholder="Адрес" value={address} onChange={e => setAddress(e.target.value)} />
        <textarea placeholder="Описание объекта" value={description} onChange={e => setDescription(e.target.value)} />
        <button onClick={handleAdd}>Добавить объект</button>
      </div>
    </div>
  );
}