import { useMemo, useState } from 'react';
import { CalendarDays, Clock, MapPin, UserRound } from 'lucide-react';
import { useApp } from '../../App';
import * as store from '../../store';
import { StatusBadge } from '../../components/ui';

const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'];
const SLOTS = ['08:30', '10:15', '14:00', '16:00'];

function weekDates() {
  const today = new Date();
  const dow = today.getDay(); // 0 Sun
  const mondayOffset = dow === 0 ? -6 : 1 - dow;
  const monday = new Date(today);
  monday.setDate(today.getDate() + mondayOffset);
  monday.setHours(0,0,0,0);
  return DAYS.map((name, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return { name, date: d.toISOString().slice(0, 10), label: d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) };
  });
}

export default function Timetable() {
  const { user } = useApp();
  const group = store.getGroup(user?.groupeId);
  const seances = store.getSeances({ groupeId: user?.groupeId });
  const days = useMemo(() => weekDates(), []);
  const todayISO = store.getTodayISO();
  const [view, setView] = useState('week'); // week | list

  // group seances by day
  const byDay = {};
  days.forEach((d) => { byDay[d.name] = seances.filter((s) => s.jour === d.name).sort((a,b) => a.debut.localeCompare(b.debut)); });

  return (
    <div>
      <div className="page-header">
        <div>
          <p className="tiny" style={{ color: 'var(--green)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>
            {group?.nom || 'Mon groupe'}
          </p>
          <h1>Emploi du temps</h1>
          <p>Consultez vos séances de la semaine. Les changements apparaissent en temps réel.</p>
        </div>
        <div className="page-actions">
          <div style={{ display: 'flex', background: 'var(--white)', border: '1px solid var(--line)', borderRadius: 10, padding: 4, gap: 4 }}>
            <button className={`btn btn-sm ${view === 'week' ? 'btn-primary' : ''}`} style={view !== 'week' ? { border: 'none', background: 'transparent', color: 'var(--ink-muted)' } : {}} onClick={() => setView('week')}>Semaine</button>
            <button className={`btn btn-sm ${view === 'list' ? 'btn-primary' : ''}`} style={view !== 'list' ? { border: 'none', background: 'transparent', color: 'var(--ink-muted)' } : {}} onClick={() => setView('list')}>Liste</button>
          </div>
        </div>
      </div>

      {view === 'week' ? (
        <div className="card" style={{ overflow: 'hidden' }}>
          <div className="timetable">
            <div className="timetable-grid">
              <div className="tt-head">Horaire</div>
              {days.map((d) => (
                <div className="tt-head" key={d.name} style={d.date === todayISO ? { color: 'var(--green)', background: '#f2f9f7' } : {}}>
                  <div>{d.name}</div>
                  <div style={{ fontSize: 11, fontWeight: 500, color: d.date === todayISO ? 'var(--green)' : '#9aaaa6', marginTop: 3, textTransform: 'none', letterSpacing: 0 }}>{d.label}</div>
                </div>
              ))}

              {SLOTS.map((slot, i) => (
                <Row key={slot} slot={slot} slotIndex={i} days={days} byDay={byDay} todayISO={todayISO} />
              ))}
            </div>
          </div>
          <div style={{ padding: '14px 20px', borderTop: '1px solid var(--line)', display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            <span className="tiny muted" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: 3, background: 'var(--green)' }} /> Actif</span>
            <span className="tiny muted" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: 3, background: 'var(--amber)' }} /> Déplacé</span>
            <span className="tiny muted" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: 3, background: '#d9a0a0' }} /> Annulé</span>
          </div>
        </div>
      ) : (
        <div>
          {days.map((d) => {
            const items = byDay[d.name] || [];
            return (
              <div className="agenda-day" key={d.name}>
                <div className="agenda-day-header">
                  <span className="agenda-day-name" style={d.date === todayISO ? { color: 'var(--green)' } : {}}>{d.name}</span>
                  <span className="agenda-day-date">{d.label}{d.date === todayISO ? ' · Aujourd\'hui' : ''}</span>
                  <span className="agenda-day-line" />
                </div>
                {items.length === 0 ? (
                  <div style={{ padding: '14px 16px', fontSize: 13, color: 'var(--ink-faint)', background: '#fafcfb', border: '1px dashed var(--line)', borderRadius: 12 }}>
                    Aucune séance.
                  </div>
                ) : (
                  <div className="agenda-items">
                    {items.map((s) => (
                      <div className="agenda-card" key={s.id}>
                        <div className="agenda-time">
                          <span className="agenda-time-start">{s.debut}</span>
                          <span className="agenda-time-end">{s.fin}</span>
                        </div>
                        <div className={`agenda-bar ${s.statut === 'deplace' ? 'deplace' : s.statut === 'annule' ? 'annule' : ''}`} />
                        <div className="agenda-body">
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
                            <div className="agenda-title" style={{ marginBottom: 0 }}>{s.matiere}</div>
                            {s.statut !== 'actif' && <StatusBadge status={s.statut} />}
                          </div>
                          <div className="agenda-meta">
                            <span><UserRound size={13} /> {s.enseignant}</span>
                            <span><MapPin size={13} /> {store.getRoom(s.salleId)?.nom || '—'}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Row({ slot, slotIndex, days, byDay, todayISO }) {
  const slots = ['08:30', '10:15', '14:00', '16:00'];
  const next = slots[slotIndex + 1] || '23:59';
  const endFor = { '08:30': '10:00', '10:15': '11:45', '14:00': '15:30', '16:00': '17:30' };
  return (
    <>
      <div className="tt-time">
        <div style={{ color: 'var(--ink-muted)' }}>{slot}</div>
        <div style={{ marginTop: 4, fontWeight: 500 }}>{endFor[slot] || ''}</div>
      </div>
      {days.map((d) => {
        const items = (byDay[d.name] || []).filter((s) => s.debut >= slot && s.debut < next);
        // avoid duplicates in last slot (>= 16:00 catches all late ones, which is fine)
        return (
          <div className="tt-cell" key={d.name} style={d.date === todayISO ? { background: '#fbfefd' } : {}}>
            {items.map((s) => (
              <div key={s.id} className={`course-pill ${s.statut === 'deplace' ? 'deplace' : s.statut === 'annule' ? 'annule' : ''}`} style={{ marginBottom: items.length > 1 ? 6 : 0 }}>
                <div className="course-pill-title">{s.matiere}</div>
                <div className="course-pill-meta">{s.enseignant}</div>
                <div className="course-pill-meta">{s.debut} - {s.fin}</div>
                <span className="course-pill-room">{store.getRoom(s.salleId)?.nom || '—'}</span>
              </div>
            ))}
          </div>
        );
      })}
    </>
  );
}
