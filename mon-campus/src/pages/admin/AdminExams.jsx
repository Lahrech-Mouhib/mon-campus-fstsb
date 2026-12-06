import { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, GraduationCap, Search } from 'lucide-react';
import { useApp } from '../../App';
import * as store from '../../store';
import { Modal } from '../../components/ui';

const empty = () => ({
  groupeId: store.getGroups()[0]?.id || '',
  matiere: '',
  date: store.getTodayISO(),
  debut: '09:00',
  fin: '11:00',
  salleId: store.getRooms()[0]?.id || '',
});

export default function AdminExams() {
  const { notify } = useApp();
  const [q, setQ] = useState('');
  const [groupFilter, setGroupFilter] = useState('all');
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const groups = store.getGroups();
  const rooms = store.getRooms();
  const examens = store.getExamens();

  const items = useMemo(() => {
    return examens.filter((e) => {
      if (groupFilter !== 'all' && e.groupeId !== groupFilter) return false;
      if (q.trim()) {
        const t = q.toLowerCase();
        const g = store.getGroup(e.groupeId)?.nom?.toLowerCase() || '';
        const r = store.getRoom(e.salleId)?.nom?.toLowerCase() || '';
        return e.matiere.toLowerCase().includes(t) || g.includes(t) || r.includes(t);
      }
      return true;
    }).sort((a,b) => (b.date + b.debut).localeCompare(a.date + a.debut));
  }, [examens, q, groupFilter]);

  function openNew() { setEditing({ ...empty() }); }
  function openEdit(e) { setEditing({ ...e }); }
  function close() { setEditing(null); }
  function onChange(field, value) { setEditing((p) => ({ ...p, [field]: value })); }

  function submit(e) {
    e.preventDefault();
    setSaving(true);
    const payload = { ...editing };
    if (!payload.matiere.trim()) { notify('Veuillez entrer la matière.', 'error'); setSaving(false); return; }
    if (payload.fin <= payload.debut) { notify("L'heure de fin doit être après l'heure de début.", 'error'); setSaving(false); return; }
    const res = store.saveExamen(payload);
    setSaving(false);
    if (res.error) { notify(res.error, 'error'); return; }
    notify(payload.id ? 'Examen mis à jour. Notification envoyée.' : 'Examen planifié. Notification envoyée au groupe.', 'success');
    close();
  }

  function handleDelete(id) {
    if (!confirm('Supprimer cet examen ? Le groupe sera notifié.')) return;
    store.deleteExamen(id);
    notify('Examen supprimé. Notification envoyée.', 'success');
  }

  const today = store.getTodayISO();

  return (
    <div>
      <div className="page-header">
        <div>
          <p className="tiny" style={{ color: 'var(--green)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>
            Gestion
          </p>
          <h1>Examens</h1>
          <p>Planifiez les examens et attribuez les salles. Le groupe concerné est notifié.</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary" onClick={openNew}><Plus size={16} /> Planifier un examen</button>
        </div>
      </div>

      <div className="filter-bar">
        <div className="search-input-wrap">
          <Search size={16} className="search-input-icon" />
          <input className="input" placeholder="Rechercher un examen..." value={q} onChange={(e) => setQ(e.target.value)} />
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
                <th>Date</th>
                <th>Horaire</th>
                <th>Salle</th>
                <th>État</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr><td colSpan={7} style={{ padding: 0 }}><div className="list-empty"><div className="list-empty-icon" style={{ background: 'var(--amber-soft)', color: '#cf8a1d' }}><GraduationCap size={24} /></div><h4>Aucun examen</h4><p>Planifiez un examen pour commencer.</p></div></td></tr>
              ) : items.map((ex) => {
                const past = ex.date < today;
                return (
                  <tr key={ex.id} style={past ? { opacity: 0.72 } : {}}>
                    <td style={{ fontWeight: 600, color: 'var(--ink)' }}>{ex.matiere}</td>
                    <td><span className="badge badge-gray">{store.getGroup(ex.groupeId)?.nom || '—'}</span></td>
                    <td>
                      <div style={{ textTransform: 'capitalize' }}>{store.formatDateShort(ex.date)}</div>
                      <div className="tiny muted" style={{ marginTop: 2 }}>{ex.date}</div>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>{ex.debut} – {ex.fin}</td>
                    <td>{store.getRoom(ex.salleId)?.nom || '—'}</td>
                    <td>{past ? <span className="badge badge-gray">Passé</span> : store.isTomorrow(ex.date) ? <span className="badge badge-red">Demain</span> : <span className="badge badge-green">À venir</span>}</td>
                    <td>
                      <div className="table-actions">
                        <button className="btn-icon" onClick={() => openEdit(ex)} aria-label="Modifier" title="Modifier"><Pencil size={16} /></button>
                        <button className="btn-icon" onClick={() => handleDelete(ex.id)} aria-label="Supprimer" title="Supprimer" style={{ color: '#c45a5a' }}><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <Modal
          title={editing.id ? "Modifier l'examen" : 'Planifier un examen'}
          description={editing.id ? "Modifiez l'examen. Le groupe concerné sera notifié." : "Planifiez un examen et attribuez une salle."}
          onClose={close}
          footer={
            <>
              <button className="btn btn-ghost" onClick={close} type="button">Annuler</button>
              <button className="btn btn-primary" onClick={submit} disabled={saving}>{saving ? 'Enregistrement...' : (editing.id ? 'Enregistrer' : "Créer l'examen")}</button>
            </>
          }
        >
          <form className="form-grid" onSubmit={submit}>
            <div className="field full">
              <label>Matière</label>
              <input className="input" value={editing.matiere} onChange={(e) => onChange('matiere', e.target.value)} placeholder="Ex. Bases de données" required />
            </div>
            <div className="field">
              <label>Groupe</label>
              <select className="input" value={editing.groupeId} onChange={(e) => onChange('groupeId', e.target.value)}>
                {groups.map((g) => <option key={g.id} value={g.id}>{g.nom}</option>)}
              </select>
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
            <div className="field" style={{ visibility: 'hidden' }} aria-hidden="true"><label>.</label><input className="input" /></div>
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
