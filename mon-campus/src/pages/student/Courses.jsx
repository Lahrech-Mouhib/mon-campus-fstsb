import { useState, useMemo } from 'react';
import { BookOpen, FileText, Link2, Search } from 'lucide-react';
import { useApp } from '../../App';
import * as store from '../../store';

export default function Courses() {
  const { user } = useApp();
  const [type, setType] = useState('all');
  const [q, setQ] = useState('');
  const all = store.getCours({ groupeId: user?.groupeId });

  const items = useMemo(() => all.filter(c => {
    if (type !== 'all' && c.type !== type) return false;
    if (q.trim()) {
      const s = q.toLowerCase();
      return (c.titre||'').toLowerCase().includes(s) || (c.matiere||'').toLowerCase().includes(s) || (c.description||'').toLowerCase().includes(s);
    }
    return true;
  }), [all, type, q]);

  return (
    <div>
      <div className="page-header">
        <div>
          <p className="tiny" style={{ color: 'var(--green)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>
            Ressources
          </p>
          <h1>Cours & exercices</h1>
          <p>Les cours et exercices publiés par vos professeurs pour votre groupe.</p>
        </div>
      </div>

      <div className="filter-bar">
        <div className="search-input-wrap">
          <Search size={16} className="search-input-icon" />
          <input className="input" placeholder="Rechercher un cours, une matière..." value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {[['all','Tous'],['cours','Cours'],['exercice','Exercices']].map(([v,l]) => (
            <button key={v} className={`btn btn-sm ${type===v ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setType(v)}>{l}</button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {items.length === 0 ? (
          <div className="card"><div className="list-empty"><div className="list-empty-icon"><BookOpen size={24} /></div><h4>Aucun contenu</h4><p>Les cours et exercices publiés par vos professeurs apparaîtront ici.</p></div></div>
        ) : items.map((c) => (
          <div className="card" key={c.id}>
            <div className="card-body" style={{ padding: 22, display: 'flex', gap: 16, alignItems: 'flex-start' }}>
              <div className="list-row-icon" style={{ background: c.type === 'exercice' ? 'var(--amber-soft)' : 'var(--green-soft)', color: c.type === 'exercice' ? '#cf8a1d' : 'var(--green)', width: 46, height: 46, borderRadius: 12 }}>
                {c.type === 'exercice' ? <FileText size={22} /> : <BookOpen size={22} />}
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 6 }}>
                  <span className={`badge ${c.type === 'exercice' ? 'badge-amber' : 'badge-green'}`}>{c.type === 'exercice' ? 'Exercice' : 'Cours'}</span>
                  {c.matiere && <span className="badge badge-gray">{c.matiere}</span>}
                  <span className="tiny muted">{store.formatDateTime(c.date)}</span>
                </div>
                <h3 style={{ fontSize: 17, fontWeight: 700, color: 'var(--ink)', marginBottom: 6 }}>{c.titre}</h3>
                {c.description && <p className="small muted" style={{ lineHeight: 1.75, marginBottom: 10 }}>{c.description}</p>}
                <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
                  <span className="tiny muted">Par <strong style={{ color: 'var(--ink)' }}>{c.auteurNom}</strong></span>
                  {c.fichierNom && <span className="pill"><FileText size={13} /> {c.fichierNom}</span>}
                  {c.lien && <a className="pill" href={c.lien} target="_blank" rel="noreferrer" style={{ color: 'var(--green)' }}><Link2 size={13} /> Ouvrir le lien</a>}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
