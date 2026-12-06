import { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, CalendarDays, Search } from 'lucide-react';
import { useApp } from '../../App';
import * as store from '../../store';
import { Modal, StatusBadge } from '../../components/ui';

const empty = () => ({
  groupeId: store.getGroups()[0]?.id || '',
  matiere: '',
  enseignant: '',
  salleId: store.getRooms()[0]?.id || '',
  date: store.getTodayISO(),
  debut: '08:30',
  fin: '10:00',
  statut: 'actif',
});

function jourFromDate(iso) {
  const names = ['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
  if (!iso) return 'Lundi';
  const d = new Date(iso + 'T00:00:00');
  return names[d.getDay()] || 'Lundi';
}

export default function AdminSchedule() {
  const { notify } = useApp();
  const [q, setQ] = useState('');
  const [groupFilter, setGroupFilter] = useState('all');
  const [editing, setEditing] = useState(null); // null | object (form)
  const [saving, setSaving] = useState(false);

  const groups = store.getGroups();
  const rooms = store.getRooms();
  const seances = store.getSeances();

  const items = useMemo(() => {
    return seances.filter((s) => {
      if (groupFilter !== 'all' && s.groupeId !== groupFilter) return false;
      if (q.trim()) {
        const t = q.toLowerCase();
        const g = store.getGroup(s.groupeId)?.nom?.toLowerCase() || '';
        const r = store.getRoom(s.salleId)?.nom?.toLowerCase() || '';
        return s.matiere.toLowerCase().includes(t) || s.enseignant.toLowerCase().includes(t) || g.includes(t) || r.includes(t);
      }
      return true;
    }).sort((a,b) => (b.date + b.debut).localeCompare(a.date + a.debut));
  }, [seances, q, groupFilter]);

  function openNew() { setEditing({ ...empty() }); }
  function openEdit(s) { setEditing({ ...s }); }

  function close() { setEditing(null); }

  function onChange(field, value) {
    setEditing((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'date') next.jour = jourFromDate(value);
      return next;
    });
  }

  function submit(e) {
    e.preventDefault();
    setSaving(true);
    const payload = { ...editing, jour: jourFromDate(editing.date) };
    if (!payload.matiere.trim() || !payload.enseignant.trim()) {
      notify('Veuillez remplir la matière et l\'enseignant.', 'error');
      setSaving(false); return;
    }
    if (payload.fin <= payload.debut) {
      notify("L'heure de fin doit être après l'heure de début.", 'error');
      setSaving(false); return;
    }
    const res = store.saveSeance(payload);
    setSaving(false);
    if (res.error) { notify(res.error, 'error'); return; }
    notify(payload.id ? 'Séance mise à jour. Notification envoyée.' : 'Séance créée. Notification envoyée au groupe.', 'success');
    close();
  }

  function handleDelete(id) {
    if (!confirm('Supprimer cette séance ? Le groupe sera notifié.')) return;
    store.deleteSeance(id);
    notify('Séance supprimée. Notification envoyée.', 'success');
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <p className="tiny" style={{ color: 'var(--green)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>
            Gestion
          </p>
          <h1>Emploi du temps</h1>
          <p>Créez, déplacez ou annulez des séances. Le groupe concerné est notifié.</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary" onClick={openNew}><Plus size={16} /> Nouvelle séance</button>
        </div>
      </div>

      <div className="filter-bar">
        <div className="search-input-wrap">
          <Search size={16} className="search-input-icon" />
          <input className="input" placeholder="Rechercher (matière, enseignant, salle...)" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="input" value={groupFilter} onChange={(e) => setGroupFilter(e.target.value)} style={{ width: 'auto', minWidth: 180 }}>
          <option value="all">Tous les groupes</option>
          {groups.map((g) => <option key={g.id} value={g.id}>{g.nom}</option>)}
        </select>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Matière</th>
                <th>Groupe</th>
                <th>Jour / Date</th>
                <th>Horaire</th>
                <th>Salle</th>
                <th>Statut</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr><td colSpan={7} style={{ padding: 0 }}><div className="list-empty"><div className="list-empty-icon"><CalendarDays size={24} /></div><h4>Aucune séance</h4><p>Créez une séance pour commencer.</p></div></td></tr>
              ) : items.map((s) => (
                <tr key={s.id}>
                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--ink)' }}>{s.matiere}</div>
                    <div className="tiny muted" style={{ marginTop: 3 }}>{s.enseignant}</div>
                  </td>
                  <td><span className="badge badge-gray">{store.getGroup(s.groupeId)?.nom || '—'}</span></td>
                  <td>
                    <div>{s.jour}</div>
                    <div className="tiny muted">{store.formatDateShort(s.date)}</div>
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>{s.debut} – {s.fin}</td>
                  <td>{store.getRoom(s.salleId)?.nom || '—'}</td>
                  <td><StatusBadge status={s.statut} /></td>
                  <td>
                    <div className="table-actions">
                      <button className="btn-icon" onClick={() => openEdit(s)} aria-label="Modifier" title="Modifier"><Pencil size={16} /></button>
                      <button className="btn-icon" onClick={() => handleDelete(s.id)} aria-label="Supprimer" title="Supprimer" style={{ color: '#c45a5a' }}><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <Modal
          title={editing.id ? 'Modifier la séance' : 'Nouvelle séance'}
          description={editing.id ? "Modifiez la séance. Le groupe concerné sera notifié." : "Ajoutez une séance à l'emploi du temps."}
          onClose={close}
          footer={
            <>
              <button className="btn btn-ghost" onClick={close} type="button">Annuler</button>
              <button className="btn btn-primary" onClick={submit} disabled={saving}>{saving ? 'Enregistrement...' : (editing.id ? 'Enregistrer' : 'Créer la séance')}</button>
            </>
          }
        >
          <form className="form-grid" onSubmit={submit}>
            <div className="field">
              <label>Groupe</label>
              <select className="input" value={editing.groupeId} onChange={(e) => onChange('groupeId', e.target.value)}>
                {groups.map((g) => <option key={g.id} value={g.id}>{g.nom}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Statut</label>
              <select className="input" value={editing.statut} onChange={(e) => onChange('statut', e.target.value)}>
                <option value="actif">Actif</option>
                <option value="deplace">Déplacé</option>
                <option value="annule">Annulé</option>
              </select>
            </div>
            <div className="field full">
              <label>Matière</label>
              <input className="input" value={editing.matiere} onChange={(e) => onChange('matiere', e.target.value)} placeholder="Ex. Programmation Web" required />
            </div>
            <div className="field">
              <label>Enseignant</label>
              <input className="input" value={editing.enseignant} onChange={(e) => onChange('enseignant', e.target.value)} placeholder="Ex. Dr. Mansour" required />
            </div>
            <div className="field">
              <label>Salle</label>
              <select className="input" value={editing.salleId} onChange={(e) => onChange('salleId', e.target.value)}>
                {rooms.map((r) => <option key={r.id} value={r.id}>{r.nom} ({r.batiment})</option>)}
              </select>
            </div>
            <div className="field">
              <label>Date</label>
              <input type="date" className="input" value={editing.date} onChange={(e) => onChange('date', e.target.value)} required />
            </div>
            <div className="field">
              <label>Jour</label>
              <input className="input" value={jourFromDate(editing.date)} readOnly style={{ background: '#f7f9f8', color: 'var(--ink-muted)' }} />
            </div>
            <div className="field">
              <label>Heure de début</label>
              <input type="time" className="input" value={editing.debut} onChange={(e) => onChange('debut', e.target.value)} required />
            </div>
            <div className="field">
              <label>Heure de fin</label>
              <input type="time" className="input" value={editing.fin} onChange={(e) => onChange('fin', e.target.value)} required />
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
