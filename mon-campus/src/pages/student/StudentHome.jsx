import { Link } from 'react-router-dom';
import { CalendarDays, GraduationCap, Megaphone, DoorOpen, Clock, MapPin, ArrowRight, BookOpen, Globe } from 'lucide-react';
import { useApp } from '../../App';
import * as store from '../../store';
import { CategoryBadge } from '../../components/ui';

export default function StudentHome() {
  const { user } = useApp();
  const group = store.getGroup(user?.groupeId);
  const seances = store.getSeances({ groupeId: user?.groupeId }).filter((s) => s.statut !== 'annule');
  const examens = store.getExamens({ groupeId: user?.groupeId });
  const annonces = store.getAnnonces({ groupeId: user?.groupeId }).slice(0, 3);

  const now = new Date();
  const todayISO = store.getTodayISO();
  const nowHM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  // next course: today with end > now, or next future day
  const upcomingCourses = seances
    .filter((s) => s.date > todayISO || (s.date === todayISO && s.fin > nowHM))
    .sort((a, b) => (a.date + a.debut).localeCompare(b.date + b.debut));
  const nextCourse = upcomingCourses[0];

  const upcomingExams = examens.filter((e) => e.date >= todayISO).sort((a, b) => (a.date + a.debut).localeCompare(b.date + b.debut));
  const nextExam = upcomingExams[0];

  const todayCourses = seances.filter((s) => s.date === todayISO).sort((a, b) => a.debut.localeCompare(b.debut));

  const firstName = user?.nom?.split(' ')[0] || 'Étudiant';

  return (
    <div>
      <div className="page-header">
        <div>
          <p className="tiny" style={{ color: 'var(--green)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>
            {group ? `${group.nom} · ${group.filiere}` : 'Espace étudiant'}
          </p>
          <h1>Bonjour, {firstName} 👋</h1>
          <p>Voici ce qui vous attend sur votre campus aujourd'hui.</p>
        </div>
        <div className="page-actions">
          <Link to="/emploi-du-temps" className="btn btn-primary"><CalendarDays size={16} /> Voir l'emploi du temps</Link>
        </div>
      </div>

      <div className="grid-4">
        <div className="stat-card">
          <div className="stat-icon green"><CalendarDays size={22} /></div>
          <div>
            <div className="stat-label">Cours aujourd'hui</div>
            <div className="stat-value">{todayCourses.length}</div>
            <div className="stat-meta">{todayCourses.length > 0 ? `Prochain à ${todayCourses.find(c => c.fin > nowHM)?.debut || todayCourses[0].debut}` : 'Aucun cours prévu'}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon amber"><GraduationCap size={22} /></div>
          <div>
            <div className="stat-label">Examens à venir</div>
            <div className="stat-value">{upcomingExams.length}</div>
            <div className="stat-meta">{nextExam ? `Prochain le ${store.formatDateShort(nextExam.date)}` : 'Aucun examen planifié'}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue"><Megaphone size={22} /></div>
          <div>
            <div className="stat-label">Annonces</div>
            <div className="stat-value">{store.getAnnonces({ groupeId: user?.groupeId }).length}</div>
            <div className="stat-meta">Pour votre groupe & tous</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green"><DoorOpen size={22} /></div>
          <div>
            <div className="stat-label">Salles libres</div>
            <div className="stat-value">{store.getFreeRooms({ date: todayISO, debut: '08:00', fin: '10:00' }).length}</div>
            <div className="stat-meta">Sur le créneau 08:00–10:00</div>
          </div>
        </div>
      </div>

      <div className="grid-2-1 section">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Next course */}
          <div className="card">
            <div className="card-header">
              <div>
                <h3>Prochain cours</h3>
                <p>Votre prochaine séance programmée</p>
              </div>
              <Link to="/emploi-du-temps" className="section-link">Emploi du temps <ArrowRight size={14} /></Link>
            </div>
            {nextCourse ? (
              <div className="card-body" style={{ display: 'flex', gap: 20, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                <div style={{ width: 56, height: 56, borderRadius: 16, background: 'var(--green-soft)', color: 'var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <BookOpen size={26} />
                </div>
                <div style={{ flex: 1, minWidth: 220 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6, flexWrap: 'wrap' }}>
                    <h4 style={{ fontSize: 18, fontWeight: 700, color: 'var(--ink)' }}>{nextCourse.matiere}</h4>
                    {nextCourse.statut === 'deplace' && <span className="badge badge-amber">Déplacé</span>}
                  </div>
                  <p className="muted" style={{ fontSize: 14, marginBottom: 14 }}>Avec {nextCourse.enseignant}</p>
                  <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                    <span className="pill"><CalendarDays size={14} /> {store.relativeDay(nextCourse.date)}</span>
                    <span className="pill"><Clock size={14} /> {nextCourse.debut} – {nextCourse.fin}</span>
                    <span className="pill"><MapPin size={14} /> {store.getRoom(nextCourse.salleId)?.nom || 'Salle à confirmer'}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="list-empty">
                <div className="list-empty-icon"><CalendarDays size={24} /></div>
                <h4>Aucun cours à venir</h4>
                <p>Votre emploi du temps est libre pour le moment.</p>
              </div>
            )}
          </div>

          {/* Next exam */}
          <div className="card">
            <div className="card-header">
              <div>
                <h3>Prochain examen</h3>
                <p>Préparez-vous à l'avance</p>
              </div>
              <Link to="/examens" className="section-link">Tous les examens <ArrowRight size={14} /></Link>
            </div>
            {nextExam ? (
              <div className="card-body" style={{ display: 'flex', gap: 20, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                <div style={{ width: 56, height: 56, borderRadius: 16, background: 'var(--amber-soft)', color: '#cf8a1d', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <GraduationCap size={26} />
                </div>
                <div style={{ flex: 1, minWidth: 220 }}>
                  <h4 style={{ fontSize: 18, fontWeight: 700, color: 'var(--ink)', marginBottom: 6 }}>{nextExam.matiere}</h4>
                  <p className="muted" style={{ fontSize: 14, marginBottom: 14, textTransform: 'capitalize' }}>{store.formatDate(nextExam.date)}</p>
                  <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                    <span className="pill"><Clock size={14} /> {nextExam.debut} – {nextExam.fin}</span>
                    <span className="pill"><MapPin size={14} /> {store.getRoom(nextExam.salleId)?.nom || 'Salle à confirmer'}</span>
                  </div>
                </div>
                <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
                  <div style={{ fontSize: 12, color: 'var(--ink-faint)', marginBottom: 4 }}>Dans</div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--ink)' }}>{daysUntil(nextExam.date)}</div>
                  <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{daysUntil(nextExam.date) === 1 ? 'jour' : 'jours'}</div>
                </div>
              </div>
            ) : (
              <div className="list-empty">
                <div className="list-empty-icon" style={{ background: 'var(--amber-soft)', color: '#cf8a1d' }}><GraduationCap size={24} /></div>
                <h4>Aucun examen à venir</h4>
                <p>Vous serez notifié dès qu'un examen sera planifié.</p>
              </div>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Announcements */}
          <div className="card">
            <div className="card-header">
              <div>
                <h3>Annonces</h3>
                <p>Les dernières nouvelles</p>
              </div>
              <Link to="/annonces" className="section-link">Voir tout <ArrowRight size={14} /></Link>
            </div>
            <div className="list">
              {annonces.length === 0 ? (
                <div className="list-empty"><p>Aucune annonce pour le moment.</p></div>
              ) : annonces.map((a) => (
                <div className="list-row" key={a.id}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
                      <CategoryBadge category={a.categorie} />
                      <span className="tiny muted">{store.formatDateTime(a.date)}</span>
                    </div>
                    <div className="list-row-title" style={{ marginBottom: 4 }}>{a.titre}</div>
                    <div className="list-row-desc" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{a.texte}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Free rooms shortcut */}
          <div className="card" style={{ background: 'linear-gradient(160deg, #1a7a5c 0%, #156a51 100%)', border: 'none', color: '#fff' }}>
            <div className="card-body" style={{ padding: 24 }}>
              <div style={{ width: 46, height: 46, borderRadius: 12, background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                <DoorOpen size={22} />
              </div>
              <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8, color: '#fff' }}>Besoin d'une salle ?</h3>
              <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.82)', lineHeight: 1.7, marginBottom: 18 }}>
                Trouvez instantanément une salle libre selon le créneau qui vous convient.
              </p>
              <Link to="/salles-libres" className="btn" style={{ background: '#fff', color: '#176a52' }}>
                Chercher une salle <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="fst-banner">
        <div className="fst-banner-left">
          <div className="fst-banner-icon"><GraduationCap size={22} /></div>
          <div>
            <h3>FST Sidi Bouzid — Université de Kairouan</h3>
            <p>
              La Faculté des Sciences et Techniques de Sidi Bouzid (FSTSB), créée en 2012 au Campus Universitaire – Cité Agricole (9100 Sidi Bouzid),
              offre des formations en Licence dans les domaines de l'Informatique, Mathématiques, Physique, Chimie, Biologie et Biotechnologie.
            </p>
            <div className="fst-banner-tags">
              <span className="badge badge-green">FSTSB</span>
              <span className="badge badge-gray">Fondée en 2012</span>
              <span className="badge badge-blue">3 départements</span>
            </div>
          </div>
        </div>
        <div className="fst-banner-links">
          <a className="fst-link" href="https://fstsbz.rnu.tn" target="_blank" rel="noreferrer"><Globe size={15} /> fstsbz.rnu.tn</a>
          <span className="fst-link" style={{ cursor: 'default' }}><MapPin size={15} /> Sidi Bouzid, Tunisie</span>
        </div>
      </div>
    </div>
  );
}

function daysUntil(isoDate) {
  const today = new Date(); today.setHours(0,0,0,0);
  const target = new Date(isoDate + 'T00:00:00');
  const diff = Math.round((target - today) / (1000 * 60 * 60 * 24));
  return Math.max(0, diff);
}
