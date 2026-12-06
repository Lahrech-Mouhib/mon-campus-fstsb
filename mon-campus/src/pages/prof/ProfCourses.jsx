import { useState } from 'react';
import { Plus, Trash2, BookOpen, FileText, Link2, Send } from 'lucide-react';
import { useApp } from '../../App';
import * as store from '../../store';
import { Modal } from '../../components/ui';

export default function ProfCourses() {
  const { user, notify } = useApp();
  const groups = store.getGroups();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ titre: '', type: 'cours', matiere: '', description: '', lien: '', fichierNom: '', groupeId: groups[0]?.id || '' });
  const items = store.getCours({ auteurId: user.id });

  function onChange(k, v) { setForm(p => ({ ...p, [k]: v })); }

  function onFile(e) {
    const f = e.target.files?.[0];
    if (!f) { onChange('fichierNom', ''); return; }
    onChange('fichierNom', f.name);
  }

  function submit(e) {
    e.preventDefault();
    if (!form.titre.trim()) { notify('Le titre est obligatoire.', 'error'); return; }
    if (!form.groupeId) { notify('Choisissez un groupe.', 'error'); return; }
    store.saveCours(form, user);
    notify(form.type === 'exercice' ? 'Exercice publié. Le groupe est notifié.' : 'Cours publié. Le groupe est notifié.', 'success');
    setOpen(false);
    setForm({ titre: '', type: 'cours', matiere: '', description: '', lien: '', fichierNom: '', groupeId: groups[0]?.id || '' });
  }

  function remove(id) {
    if (!confirm('Supprimer ce contenu ?')) return;
    store.deleteCours(id);
    notify('Contenu supprimé.', 'success');
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <p className="tiny" style={{ color: 'var(--green)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>
            Espace professeur
          </p>
          <h1>Cours & exercices</h1>
          <p>Publiez des cours et des exercices pour vos groupes. Les étudiants seront notifiés.</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary" onClick={() => setOpen(true)}><Plus size={16} /> Publier un contenu</button>
        </div>
      </div>

      <div className="grid-4" style={{ marginBottom: 24 }}>
        <div className="stat-card"><div className="stat-icon green"><BookOpen size={22} /></div><div><div className="stat-label">Total contenus</div><div className="stat-value">{items.length}</div></div></div>
        <div className="stat-card"><div className="stat-icon blue"><FileText size={22} /></div><div><div className="stat-label">Cours</div><div className="stat-value">{items.filter(i=>i.type==='cours').length}</div></div></div>
        <div className="stat-card"><div className="stat-icon amber"><FileText size={22} /></div><div><div className="stat-label">Exercices</div><div className="stat-value">{items.filter(i=>i.type==='exercice').length}</div></div></div>
        <div className="stat-card"><div className="stat-icon green"><UsersIcon /></div><div><div className="stat-label">Groupes</div><div className="stat-value">{groups.length}</div></div></div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {items.length === 0 ? (
          <div className="card"><div className="list-empty"><div className="list-empty-icon"><BookOpen size={24} /></div><h4>Aucun contenu publié</h4><p>Publiez votre premier cours ou exercice.</p></div></div>
        ) : items.map((c) => (
          <div className="card" key={c.id}>
            <div className="card-body" style={{ padding: 22, display: 'flex', gap: 16, alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', flex: 1, minWidth: 0 }}>
                <div className="list-row-icon" style={{ background: c.type === 'exercice' ? 'var(--amber-soft)' : 'var(--green-soft)', color: c.type === 'exercice' ? '#cf8a1d' : 'var(--green)' }}>
                  {c.type === 'exercice' ? <FileText size={20} /> : <BookOpen size={20} />}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 6 }}>
                    <span className={`badge ${c.type === 'exercice' ? 'badge-amber' : 'badge-green'}`}>{c.type === 'exercice' ? 'Exercice' : 'Cours'}</span>
                    <span className="badge badge-gray">{store.getGroup(c.groupeId)?.nom || 'Groupe'}</span>
                    {c.matiere && <span className="tiny muted">{c.matiere}</span>}
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--ink)', marginBottom: 4 }}>{c.titre}</div>
                  {c.description && <div className="small muted" style={{ lineHeight: 1.7 }}>{c.description}</div>}
                  <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 10 }} className="tiny muted">
                    {c.fichierNom && <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><FileText size={13} /> {c.fichierNom}</span>}
                    {c.lien && <a href={c.lien} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Link2 size={13} /> Lien</a>}
                    <span>{store.formatDateTime(c.date)}</span>
                  </div>
                </div>
              </div>
              <button className="btn-icon" onClick={() => remove(c.id)} aria-label="Supprimer" style={{ color: '#c45a5a' }}><Trash2 size={16} /></button>
            </div>
          </div>
        ))}
      </div>

      {open && (
        <Modal title="Publier un cours / exercice" description="Le contenu sera visible par le groupe sélectionné et une notification sera envoyée." onClose={() => setOpen(false)}
          footer={<><button className="btn btn-ghost" onClick={() => setOpen(false)}>Annuler</button><button className="btn btn-primary" onClick={submit}><Send size={15} /> Publier</button></>}>
          <form className="form-grid" onSubmit={submit}>
            <div className="field">
              <label>Type</label>
              <select className="input" value={form.type} onChange={e => onChange('type', e.target.value)}>
                <option value="cours">Cours</option>
                <option value="exercice">Exercice / TD</option>
              </select>
            </div>
            <div className="field">
              <label>Groupe cible</label>
              <select className="input" value={form.groupeId} onChange={e => onChange('groupeId', e.target.value)}>
                {groups.map(g => <option key={g.id} value={g.id}>{g.nom}</option>)}
              </select>
            </div>
            <div className="field full">
              <label>Titre</label>
              <input className="input" value={form.titre} onChange={e => onChange('titre', e.target.value)} placeholder="Ex. Chapitre 2 — SQL" required />
            </div>
            <div className="field">
              <label>Matière</label>
              <input className="input" value={form.matiere} onChange={e => onChange('matiere', e.target.value)} placeholder="Ex. Bases de données" />
            </div>
            <div className="field">
              <label>Lien (optionnel)</label>
              <input className="input" value={form.lien} onChange={e => onChange('lien', e.target.value)} placeholder="https://..." />
            </div>
            <div className="field full">
              <label>Description / consignes</label>
              <textarea className="input" rows={4} value={form.description} onChange={e => onChange('description', e.target.value)} placeholder="Décrivez le contenu ou les consignes..." />
            </div>
            <div className="field full">
              <label>Fichier (nom, démo)</label>
              <input className="input" type="file" onChange={onFile} />
              <span className="field-hint">{form.fichierNom ? `Fichier sélectionné : ${form.fichierNom}` : 'Optionnel. En démo, le nom du fichier est enregistré.'}</span>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

function UsersIcon() {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>;
}
