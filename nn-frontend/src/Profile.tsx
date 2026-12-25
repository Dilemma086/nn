import { useEffect, useState } from 'react';
import axios from 'axios';
import './Profile.css';

interface ProfileData {
  userId: string;
  firstName: string;
  username: string;
  role: string;
  avatarUrl: string | null;
}

interface Lead {
  id: number;
  type: string;
  description: string;
  status: string;
  created_at: string;
}

interface ProfileProps {
  onBack: () => void;
  onOpenLead?: (leadId: number) => void;
}

export default function Profile({ onBack, onOpenLead }: ProfileProps) {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const userId =
      params.get('userId') ||
      window.Telegram?.WebApp?.initDataUnsafe?.user?.id?.toString() ||
      '756458415';

    Promise.all([
      axios.get(`https://nad-net.ru/api/profile/${userId}`),
      axios.get(`https://nad-net.ru/api/leads/${userId}`)
    ])
      .then(([profileRes, leadsRes]) => {
        setProfile(profileRes.data);
        setLeads(leadsRes.data);
      })
      .catch(err => console.error('Profile/Leads load error:', err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="profile-page"><p>Загрузка...</p></div>;
  if (!profile) return <div className="profile-page"><p>Не удалось загрузить профиль</p></div>;

  return (
    <div className="profile-page">
      <div className="profile-header">
        <button className="back-btn" onClick={onBack}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <h1>Личный кабинет</h1>
      </div>

      <div className="profile-card">
        {profile.avatarUrl ? (
          <img src={`https://nad-net.ru${profile.avatarUrl}`} alt="Аватар" className="profile-avatar" />
        ) : (
          <div className="profile-avatar placeholder">{profile.firstName.charAt(0).toUpperCase()}</div>
        )}
        <h2>{profile.firstName}</h2>
        {profile.username && <p>@{profile.username}</p>}
        <p className="profile-role">
          {profile.role === 'client' ? 'Клиент' :
           profile.role === 'manager' ? 'Менеджер' :
           profile.role === 'lawyer' ? 'Юрист' : 'Администратор'}
        </p>
      </div>

      <h2 style={{ margin: '24px 0 12px' }}>Мои заявки</h2>
      {leads.length === 0 && <p>У вас пока нет заявок.</p>}
      <div className="leads-list">
        {leads.map(lead => (
          <div
            key={lead.id}
            className="lead-card"
            onClick={() => onOpenLead?.(lead.id)}
          >
            <div className="lead-header">
              <strong>Заявка №{lead.id}</strong>
              <span className={`lead-status ${lead.status}`}>{lead.status}</span>
            </div>
            <p>{lead.type}</p>
            <p className="lead-date">{new Date(lead.created_at).toLocaleString()}</p>
          </div>
        ))}
      </div>
    </div>
  );
}