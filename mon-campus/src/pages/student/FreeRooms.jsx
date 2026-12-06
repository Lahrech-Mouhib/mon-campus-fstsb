import { useMemo, useState } from 'react';
import { DoorOpen, Search, Clock, MapPin, Users, CalendarDays, CheckCircle2 } from 'lucide-react';
import * as store from '../../store';

export default function FreeRooms() {
  const today = store.getTodayISO();
  const [date, setDate] = useState(today);
  const [debut, setDebut] = useState('08:30');
  const [fin, setFin] = useState('10:00');
  const [searched, setSearched] = useState(true);

  const rooms = store.getRooms();
  const freeRooms = useMemo(() => {
    if (!date || !debut || !fin) return [];
    if (fin <= debut) return [];
    return store.getFreeRooms({ date, debut, fin });
  }, [date, debut, fin, rooms]);

  const busyCount = rooms.length - freeRooms.length;
  const valid = date && debut && fin && fin > debut;

  return (
    <div>
      <div className="page-header">
        <div>
          <p className="tiny" style={{ color: 'var(--green)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>
            Disponibilité des salles
          </p>
          <h1>Salles libres</h1>
          <p>Choisissez un créneau pour voir les salles disponibles, sans séance ni examen.</p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-body">
          <div className="free-rooms-form">
            <div className="field">
              <label htmlFor="date">Date</label>
              <input id="date" type="date" className="input" value={date} onChange={(e) => { setDate(e.target.value); setSearched(true); }} />
            </div>
            <div className="field">
              <label htmlFor="debut">Heure de début</label>
              <input id="debut" type="time" className="input" value={debut} onChange={(e) => { setDebut(e.target.value); setSearched(true); }} />
            </div>
            <div className="field">
              <label htmlFor="fin">Heure de fin</label>
              <input id="fin" type="time" className="input" value={fin} onChange={(e) => { setFin(e.target.value); setSearched(true); }} />
            </div>
            <div className="field">
              <label style={{ opacity: 0 }}>.</label>
              <div className="btn btn-primary" style={{ justifyContent: 'center', pointerEvents: 'none', opacity: valid ? 1 : 0.6, minHeight: 44 }}>
                <Search size={16} /> Rechercher
              </div>
            </div>
          </div>
          {!valid && debut && fin && fin <= debut && (
            <p className="error-msg" style={{ marginTop: 12 }}>L'heure de fin doit être après l'heure de début.</p>
          )}
        </div>
      </div>

      {searched && valid && (
        <>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, marginBottom: 16, flexWrap: 'wrap' }}>
            <div>
              <h2 style={{ fontSize: 17, fontWeight: 700, color: 'var(--ink)' }}>
                {freeRooms.length} salle{freeRooms.length > 1 ? 's' : ''} libre{freeRooms.length > 1 ? 's' : ''}
              </h2>
              <p className="muted small" style={{ marginTop: 4, textTransform: 'capitalize' }}>
                {store.formatDate(date)} · {debut} – {fin}
              </p>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <span className="pill"><span style={{ width: 8, height: 8, borderRadius: 50, background: '#4caf87', display: 'inline-block' }} /> {freeRooms.length} libre(s)</span>
              <span className="pill"><span style={{ width: 8, height: 8, borderRadius: 50, background: '#e0a3a3', display: 'inline-block' }} /> {busyCount} occupée(s)</span>
            </div>
          </div>

          {freeRooms.length === 0 ? (
            <div className="card">
              <div className="list-empty">
                <div className="list-empty-icon"><DoorOpen size={24} /></div>
                <h4>Aucune salle libre</h4>
                <p>Toutes les salles sont occupées sur ce créneau. Essayez un autre horaire.</p>
              </div>
            </div>
          ) : (
            <div className="grid-3">
              {freeRooms.map((room) => (
                <div className="card" key={room.id} style={{ padding: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 16 }}>
                    <div style={{ width: 46, height: 46, borderRadius: 12, background: 'var(--green-soft)', color: 'var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <DoorOpen size={22} />
                    </div>
                    <span className="badge badge-green"><CheckCircle2 size={12} /> Libre</span>
                  </div>
                  <h3 style={{ fontSize: 17, fontWeight: 700, color: 'var(--ink)', marginBottom: 4 }}>{room.nom}</h3>
                  <p className="muted small" style={{ marginBottom: 16 }}>Disponible sur le créneau choisi</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--ink-muted)' }}>
                      <MapPin size={14} /> <span>{room.batiment}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--ink-muted)' }}>
                      <Users size={14} /> <span>{room.capacite} places</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--ink-muted)' }}>
                      <Clock size={14} /> <span>{debut} – {fin}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
