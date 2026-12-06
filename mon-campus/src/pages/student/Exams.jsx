import { GraduationCap, Clock, MapPin, CalendarDays } from 'lucide-react';
import { useApp } from '../../App';
import * as store from '../../store';

export default function Exams() {
  const { user } = useApp();
  const group = store.getGroup(user?.groupeId);
  const all = store.getExamens({ groupeId: user?.groupeId });
  const today = store.getTodayISO();
  const upcoming = all.filter((e) => e.date >= today);
  const past = all.filter((e) => e.date < today).reverse();

  return (
    <div>
      <div className="page-header">
        <div>
          <p className="tiny" style={{ color: 'var(--green)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>
            {group?.nom || 'Mon groupe'}
          </p>
          <h1>Examens</h1>
          <p>Consultez vos examens planifiés. Vous recevrez un rappel la veille.</p>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h3>Examens à venir</h3>
            <p>{upcoming.length} examen{upcoming.length > 1 ? 's' : ''} planifié{upcoming.length > 1 ? 's' : ''}</p>
          </div>
        </div>
        {upcoming.length === 0 ? (
          <div className="list-empty">
            <div className="list-empty-icon" style={{ background: 'var(--amber-soft)', color: '#cf8a1d' }}><GraduationCap size={24} /></div>
            <h4>Aucun examen à venir</h4>
            <p>Les examens planifiés par l'administration apparaîtront ici.</p>
          </div>
        ) : (
          <div className="list">
            {upcoming.map((e, idx) => {
              const room = store.getRoom(e.salleId);
              const isNext = idx === 0;
              return (
                <div className="list-row" key={e.id} style={isNext ? { background: '#fffcf5' } : {}}>
                  <div className="list-row-icon" style={{ background: isNext ? 'var(--amber-soft)' : 'var(--green-soft)', color: isNext ? '#cf8a1d' : 'var(--green)' }}>
                    <GraduationCap size={20} />
                  </div>
                  <div className="list-row-body">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4, flexWrap: 'wrap' }}>
                      <div className="list-row-title" style={{ fontSize: 15 }}>{e.matiere}</div>
                      {isNext && <span className="badge badge-amber">Prochain</span>}
                      {store.isTomorrow(e.date) && <span className="badge badge-red">Demain</span>}
                    </div>
                    <div className="list-row-desc" style={{ textTransform: 'capitalize' }}>{store.formatDate(e.date)}</div>
                    <div className="list-row-meta">
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><Clock size={13} /> {e.debut} – {e.fin}</span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><MapPin size={13} /> {room?.nom || 'Salle à confirmer'}{room?.batiment ? ` (${room.batiment})` : ''}</span>
                    </div>
                  </div>
                  <div className="list-row-side">
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink)' }}>{store.formatDateShort(e.date)}</div>
                      <div style={{ fontSize: 12, color: 'var(--ink-faint)', marginTop: 2 }}>{e.debut}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {past.length > 0 && (
        <div className="card section">
          <div className="card-header">
            <div>
              <h3>Examens passés</h3>
              <p>Historique</p>
            </div>
          </div>
          <div className="list">
            {past.map((e) => {
              const room = store.getRoom(e.salleId);
              return (
                <div className="list-row" key={e.id} style={{ opacity: 0.75 }}>
                  <div className="list-row-icon" style={{ background: '#f0f3f2', color: '#7a8e8b' }}>
                    <GraduationCap size={20} />
                  </div>
                  <div className="list-row-body">
                    <div className="list-row-title">{e.matiere}</div>
                    <div className="list-row-meta">
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><CalendarDays size={13} /> {store.formatDate(e.date)}</span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><MapPin size={13} /> {room?.nom || '—'}</span>
                    </div>
                  </div>
                  <span className="badge badge-gray">Terminé</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
