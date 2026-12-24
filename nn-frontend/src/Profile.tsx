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

interface ProfileProps {
  onBack: () => void;
}

export default function Profile({ onBack }: ProfileProps) {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Берём userId из URL (?userId=...), из Telegram, либо fallback
    const params = new URLSearchParams(window.location.search);
    const userId =
      params.get('userId') ||
      window.Telegram?.WebApp?.initDataUnsafe?.user?.id?.toString() ||
      '756458415';

    axios.get(`https://nad-net.ru/api/profile/${userId}`)
      .then(res => setProfile(res.data))
      .catch(err => console.error('Profile load error:', err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="profile-page"><p>Загрузка...</p></div>;
  if (!profile) return <div className="profile-page"><p>Не удалось загрузить профиль</p></div>;

  return (
    <div className="profile-page">
      <div className="profile-header">
        <button className="back-btn" onClick={onBack}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path
              d="M15 18L9 12L15 6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <h1>Личный кабинет</h1>
      </div>

      <div className="profile-card">
        {profile.avatarUrl ? (
          <img
            src={`https://nad-net.ru${profile.avatarUrl}`}
            alt="Аватар"
            className="profile-avatar"
          />
        ) : (
          <div className="profile-avatar placeholder">
            {profile.firstName.charAt(0).toUpperCase()}
          </div>
        )}
        <h2>{profile.firstName}</h2>
        {profile.username && <p>@{profile.username}</p>}
        <p className="profile-role">
          {profile.role === 'client' ? 'Клиент' :
           profile.role === 'manager' ? 'Менеджер' :
           profile.role === 'lawyer' ? 'Юрист' : 'Администратор'}
        </p>
      </div>
    </div>
  );
}