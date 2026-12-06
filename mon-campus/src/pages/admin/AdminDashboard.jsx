import { Link } from 'react-router-dom';
import { CalendarDays, GraduationCap, Megaphone, DoorOpen, Users, Plus, ArrowRight, Bell, Globe, MapPin } from 'lucide-react';
import { useApp } from '../../App';
import * as store from '../../store';

export default function AdminDashboard() {
  const { user } = useApp();
  const seances = store.getSeances();
  const examens = store.getExamens();
  const annonces = store.getAnnonces();
  const rooms = store.getRooms();
  const groups = store.getGroups();
  const notifs = store.getNotificationsForUser(user).slice(0, 5);
  const isClub = user?.role === 'club';

  const today = store.getTodayISO();
  const upcomingExams = examens.filter(e => e.date >= today);

  return (
    <div>
      <div className="page-header">
        <div>
          <p className="tiny" style={{ color: 'var(--green)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>
            {isClub ? 'Espace club' : 'Espace administration'}
          </p>
          <h1>Tableau de bord</h1>
          <p>{isClub ? "Publiez les annonces de votre club et consultez les salles libres." : "Gérez les séances, examens, annonces et ressources du campus."}</p>
        </div>
        <div className="page-actions">
          {!isClub && <Link to="/admin/emploi-du-temps" className="btn btn-primary"><Plus size={16} /> Nouvelle séance</Link>}
          <Link to="/admin/annonces" className="btn btn-ghost"><Megaphone size={16} /> Publier une annonce</Link>
        </div>
      </div>

      <div className="grid-4">
        <div className="stat-card">
          <div className="stat-icon green"><CalendarDays size={22} /></div>
          <div>
            <div className="stat-label">Séances</div>
            <div className="stat-value">{seances.length}</div>
            <div className="stat-meta">dans l'emploi du temps</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon amber"><GraduationCap size={22} /></div>
          <div>
            <div className="stat-label">Examens à venir</div>
            <div className="stat-value">{upcomingExams.length}</div>
            <div className="stat-meta">planifiés</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue"><Megaphone size={22} /></div>
          <div>
            <div className="stat-label">Annonces</div>
            <div className="stat-value">{annonces.length}</div>
            <div className="stat-meta">publiées</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green"><DoorOpen size={22} /></div>
          <div>
            <div className="stat-label">Salles</div>
            <div className="stat-value">{rooms.length}</div>
            <div className="stat-meta">{groups.length} groupes</div>
          </div>
        </div>
      </div>

      <div className="grid-2-1 section">
        <div className="card">
          <div className="card-header">
            <div>
              <h3>Actions rapides</h3>
              <p>Accédez aux fonctionnalités principales</p>
            </div>
          </div>
          <div style={{ padding: 18, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
            {!isClub && <QuickAction to="/admin/emploi-du-temps" icon={CalendarDays} color="green" title="Gérer l'emploi du temps" desc="Créer, déplacer ou annuler une séance" />}
            {!isClub && <QuickAction to="/admin/examens" icon={GraduationCap} color="amber" title="Planifier un examen" desc="Ajouter un examen et sa salle" />}
            <QuickAction to="/admin/annonces" icon={Megaphone} color="blue" title="Publier une annonce" desc="Informer les étudiants ou un groupe" />
            {!isClub && <QuickAction to="/admin/ressources" icon={Users} color="green" title="Salles & groupes" desc="Gérer les ressources du campus" />}
            <QuickAction to="/salles-libres" icon={DoorOpen} color="green" title="Chercher une salle libre" desc="Vérifier la disponibilité par créneau" />
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3>Activité récente</h3>
              <p>Dernières notifications envoyées</p>
            </div>
            <Bell size={18} style={{ color: 'var(--ink-faint)' }} />
          </div>
          <div className="list">
            {notifs.length === 0 ? (
              <div className="list-empty"><p>Aucune activité récente.</p></div>
            ) : notifs.map((n) => (
              <div className="list-row" key={n.id} style={{ padding: '14px 20px' }}>
                <div style={{ minWidth: 0 }}>
                  <div className="list-row-title" style={{ fontSize: 13 }}>{n.title}</div>
                  <div className="list-row-desc" style={{ fontSize: 12 }}>{n.body}</div>
                  <div className="tiny muted" style={{ marginTop: 6 }}>{store.formatDateTime(n.date)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="fst-banner">
        <div className="fst-banner-left">
          <div className="fst-banner-icon"><GraduationCap size={22} /></div>
          <div>
            <h3>FST Sidi Bouzid — Université de Kairouan</h3>
            <p>
              Faculté des Sciences et Techniques de Sidi Bouzid (FSTSB), Campus Universitaire – Cité Agricole, 9100 Sidi Bouzid.
              Formations en Informatique, Mathématiques, Physique, Chimie, Biologie et Biotechnologie.
            </p>
            <div className="fst-banner-tags">
              <span className="badge badge-green">FSTSB</span>
              <span className="badge badge-gray">Créée en 2012</span>
              <span className="badge badge-blue">Université de Kairouan</span>
            </div>
          </div>
        </div>
        <div className="fst-banner-links">
          <a className="fst-link" href="https://fstsbz.rnu.tn" target="_blank" rel="noreferrer"><Globe size={15} /> Site web</a>
          <span className="fst-link" style={{ cursor: 'default' }}><MapPin size={15} /> +216 76 636 260</span>
        </div>
      </div>
    </div>
  );
}

function QuickAction({ to, icon: Icon, color, title, desc }) {
  const bg = { green: 'var(--green-soft)', amber: 'var(--amber-soft)', blue: 'var(--blue-soft)' }[color];
  const fg = { green: 'var(--green)', amber: '#cf8a1d', blue: 'var(--blue)' }[color];
  return (
    <Link to={to} className="card" style={{ padding: 18, textDecoration: 'none', display: 'flex', gap: 14, alignItems: 'flex-start', border: '1px solid var(--line)', boxShadow: 'none', transition: 'all 180ms ease' }}
      onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#c9d9d4'; e.currentTarget.style.background = '#fafcfb'; }}
      onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--line)'; e.currentTarget.style.background = 'var(--white)'; }}>
      <div style={{ width: 42, height: 42, borderRadius: 12, background: bg, color: fg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Icon size={20} />
      </div>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--ink)', marginBottom: 3 }}>{title}</div>
        <div style={{ fontSize: 12, color: 'var(--ink-muted)', lineHeight: 1.5 }}>{desc}</div>
      </div>
    </Link>
  );
}
