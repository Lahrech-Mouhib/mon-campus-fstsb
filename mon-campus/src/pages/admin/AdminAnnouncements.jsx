import { useState } from 'react';
import { Plus, Trash2, Megaphone, Send } from 'lucide-react';
import { useApp } from '../../App';
import * as store from '../../store';
import { Modal, CategoryBadge } from '../../components/ui';

export default function AdminAnnouncements() {
  const { user, notify } = useApp();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const groups = store.getGroups();
  const isClub = user?.role === 'club';

  const [form, setForm] = useState({
    titre: '',
    texte: '',
    categorie: isClub ? 'Club' : 'Scolarité',
    cible: 'all',
  });

  const annonces = store.getAnnonces();

  function onChange(field, value) { setForm((p) => ({ ...p, [field]: value })); }

  function reset() {
    setForm({ titre: '', texte: '', categorie: isClub ? 'Club' : 'Scolarité', cible: 'all' });
  }

  function submit(e) {
    e.preventDefault();
    if (!form.titre.trim() || !form.texte.trim()) { notify('Veuillez remplir le titre et le message.', 'error'); return; }
    setSaving(true);
    const res = store.saveAnnonce(form, user);
    setSaving(false);
    if (res?.error) { notify(res.error, 'error'); return; }
    notify('Annonce publiée. Notification envoyée.', 'success');
    setOpen(false);
    reset();
  }

  function handleDelete(id) {
    if (!confirm("Supprimer cette annonce ?")) return;
    store.deleteAnnonce(id);
    notify('Annonce supprimée.', 'success');
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <p className="tiny" style={{ color: 'var(--green)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>
            Communication
          </p>
          <h1>Annonces</h1>
          <p>Publiez des annonces pour tous les étudiants ou un groupe spécifique.</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary" onClick={() => setOpen(true)}><Plus size={16} /> Nouvelle annonce</button>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {annonces.length === 0 ? (
          <div className="card">
            <div className="list-empty">
              <div className="list-empty-icon"><Megaphone size={24} /></div>
              <h4>Aucune annonce</h4>
              <p>Publiez votre première annonce pour informer les étudiants.</p>
            </div>
          </div>
        ) : annonces.map((a) => (
          <article className="card" key={a.id}>
            <div className="card-body" style={{ padding: 22 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10, flexWrap: 'wrap' }}>
                    <CategoryBadge category={a.categorie} />
                    <span className="tiny muted">{a.cible === 'all' ? 'Pour tous' : `Pour ${store.getGroup(a.cible)?.nom || 'un groupe'}`}</span>
                    <span className="tiny muted">· {store.formatDateTime(a.date)}</span>
                  </div>
                  <h3 style={{ fontSize: 17, fontWeight: 700, color: 'var(--ink)', marginBottom: 6 }}>{a.titre}</h3>
                  <p style={{ fontSize: 14, color: '#4e6360', lineHeight: 1.75, whiteSpace: 'pre-wrap' }}>{a.texte}</p>
                  <div className="tiny muted" style={{ marginTop: 12 }}>Par {a.auteurNom || '—'}</div>
                </div>
                <button className="btn-icon" onClick={() => handleDelete(a.id)} aria-label="Supprimer" title="Supprimer" style={{ color: '#c45a5a' }}>
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {open && (
        <Modal
          title="Publier une annonce"
          description="L'annonce sera enregistrée et une notification sera envoyée à la cible choisie."
          onClose={() => { setOpen(false); }}
          footer={
            <>
              <button className="btn btn-ghost" type="button" onClick={() => setOpen(false)}>Annuler</button>
              <button className="btn btn-primary" onClick={submit} disabled={saving}><Send size={15} /> {saving ? 'Publication...' : 'Publier'}</button>
            </>
          }
        >
          <form className="form-grid" onSubmit={submit}>
            <div className="field full">
              <label>Titre</label>
              <input className="input" value={form.titre} onChange={(e) => onChange('titre', e.target.value)} placeholder="Ex. Remise du projet PFE" required />
            </div>
            <div className="field">
              <label>Catégorie</label>
              <select className="input" value={form.categorie} onChange={(e) => onChange('categorie', e.target.value)}>
                <option value="Scolarité">Scolarité</option>
                <option value="Club">Club</option>
                <option value="Événement">Événement</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>
            <div className="field">
              <label>Cible</label>
              <select className="input" value={form.cible} onChange={(e) => onChange('cible', e.target.value)}>
                <option value="all">Tous les étudiants</option>
                {groups.map((g) => <option key={g.id} value={g.id}>{g.nom} uniquement</option>)}
              </select>
            </div>
            <div className="field full">
              <label>Message</label>
              <textarea className="input" value={form.texte} onChange={(e) => onChange('texte', e.target.value)} placeholder="Écrivez votre annonce..." rows={5} required />
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
