import { useMemo, useState } from 'react';
import { Megaphone, Search } from 'lucide-react';
import { useApp } from '../../App';
import * as store from '../../store';
import { CategoryBadge } from '../../components/ui';

const CATEGORIES = ['Toutes', 'Scolarité', 'Club', 'Événement'];

export default function Announcements() {
  const { user } = useApp();
  const [cat, setCat] = useState('Toutes');
  const [q, setQ] = useState('');
  const all = store.getAnnonces({ groupeId: user?.groupeId });

  const items = useMemo(() => {
    return all.filter((a) => {
      if (cat !== 'Toutes' && a.categorie !== cat) return false;
      if (q.trim()) {
        const s = q.toLowerCase();
        return a.titre.toLowerCase().includes(s) || a.texte.toLowerCase().includes(s) || (a.auteurNom || '').toLowerCase().includes(s);
      }
      return true;
    });
  }, [all, cat, q]);

  return (
    <div>
      <div className="page-header">
        <div>
          <p className="tiny" style={{ color: 'var(--green)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>
            Fil d'actualités
          </p>
          <h1>Annonces</h1>
          <p>Les annonces de l'administration et des clubs, pour vous et pour tous.</p>
        </div>
      </div>

      <div className="filter-bar">
        <div className="search-input-wrap">
          <Search size={16} className="search-input-icon" />
          <input className="input" placeholder="Rechercher une annonce..." value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {CATEGORIES.map((c) => (
            <button
              key={c}
              className={`btn btn-sm ${cat === c ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setCat(c)}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {items.length === 0 ? (
          <div className="card">
            <div className="list-empty">
              <div className="list-empty-icon"><Megaphone size={24} /></div>
              <h4>Aucune annonce trouvée</h4>
              <p>Essayez un autre filtre ou revenez plus tard.</p>
            </div>
          </div>
        ) : items.map((a) => (
          <article className="card" key={a.id}>
            <div className="card-body" style={{ padding: 22 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <CategoryBadge category={a.categorie} />
                  {a.cible === 'all' ? (
                    <span className="tiny muted">Pour tous</span>
                  ) : (
                    <span className="tiny muted">Pour {store.getGroup(a.cible)?.nom || 'un groupe'}</span>
                  )}
                </div>
                <span className="tiny muted" style={{ whiteSpace: 'nowrap' }}>{store.formatDateTime(a.date)}</span>
              </div>
              <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--ink)', marginBottom: 8, letterSpacing: '-0.01em' }}>{a.titre}</h3>
              <p style={{ fontSize: 14, color: '#4e6360', lineHeight: 1.75, whiteSpace: 'pre-wrap' }}>{a.texte}</p>
              <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--line-light)', display: 'flex', alignItems: 'center', gap: 10 }}>
                <div className="avatar" style={{ width: 28, height: 28, fontSize: 10, borderRadius: 8 }}>{(a.auteurNom || 'A').split(' ').filter(Boolean).slice(0,2).map(p=>p[0]).join('')}</div>
                <span className="tiny muted">Publié par <span style={{ color: 'var(--ink)', fontWeight: 600 }}>{a.auteurNom || 'Administration'}</span></span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
