import { GraduationCap, MapPin, Globe, Phone, Mail, BookOpen, Building2, Users, ExternalLink } from 'lucide-react';

export default function Campus() {
  return (
    <div>
      <div className="page-header">
        <div>
          <p className="tiny" style={{ color: 'var(--green)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>
            À propos
          </p>
          <h1>Campus FST Sidi Bouzid</h1>
          <p>Informations utiles sur la Faculté des Sciences et Techniques de Sidi Bouzid.</p>
        </div>
      </div>

      <div className="campus-hero">
        <div className="campus-hero-kicker">Université de Kairouan</div>
        <h2>Faculté des Sciences et Techniques de Sidi Bouzid</h2>
        <p>
          La FSTSB est un établissement universitaire créé en 2012, implanté au Campus Universitaire – Cité Agricole à Sidi Bouzid.
          Elle contribue au développement de la formation scientifique et technologique dans la région, avec des parcours en licences
          et une ouverture progressive vers de nouveaux cycles.
        </p>
        <div className="quick-links">
          <a className="quick-link-pill" href="https://fstsbz.rnu.tn" target="_blank" rel="noreferrer"><Globe size={15} /> Site officiel FSTSB <ExternalLink size={13} /></a>
          <a className="quick-link-pill" href="https://univ-k.rnu.tn" target="_blank" rel="noreferrer"><Building2 size={15} /> Université de Kairouan <ExternalLink size={13} /></a>
        </div>
      </div>

      <div className="info-card-grid">
        <div className="card info-tile">
          <div className="info-tile-icon" style={{ background: 'var(--green-soft)', color: 'var(--green)' }}><GraduationCap size={22} /></div>
          <h3>Présentation</h3>
          <p>
            La Faculté des Sciences et Techniques de Sidi Bouzid (FSTSB) fait partie de l'Université de Kairouan.
            Elle accueille des étudiants en sciences fondamentales et appliquées et accompagne la vie académique du campus.
          </p>
          <div style={{ marginTop: 14, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <span className="badge badge-green">Créée en 2012</span>
            <span className="badge badge-gray">Établissement public</span>
          </div>
        </div>

        <div className="card info-tile">
          <div className="info-tile-icon" style={{ background: 'var(--blue-soft)', color: 'var(--blue)' }}><BookOpen size={22} /></div>
          <h3>Domaines & formations</h3>
          <p style={{ marginBottom: 10 }}>La FSTSB propose des formations dans plusieurs domaines, notamment :</p>
          <ul>
            <li>Informatique (Sciences de l'informatique, TIC)</li>
            <li>Mathématiques</li>
            <li>Physique & Chimie</li>
            <li>Biologie & Biotechnologie</li>
            <li>Sciences & technologies appliquées</li>
          </ul>
        </div>

        <div className="card info-tile">
          <div className="info-tile-icon" style={{ background: 'var(--amber-soft)', color: '#cf8a1d' }}><MapPin size={22} /></div>
          <h3>Contact & accès</h3>
          <div className="contact-list">
            <div className="contact-item"><MapPin size={15} /><span>Campus Universitaire, Cité Agricole, 9100 Sidi Bouzid, Tunisie</span></div>
            <div className="contact-item"><Phone size={15} /><span>+216 76 636 260</span></div>
            <div className="contact-item"><Mail size={15} /><span>fstsidibouzid@yahoo.fr</span></div>
            <div className="contact-item"><Globe size={15} /><a href="https://fstsbz.rnu.tn" target="_blank" rel="noreferrer">fstsbz.rnu.tn</a></div>
          </div>
        </div>
      </div>

      <div className="grid-2 section">
        <div className="card">
          <div className="card-header">
            <div>
              <h3>Services sur Mon Campus</h3>
              <p>Ce que la plateforme vous apporte</p>
            </div>
          </div>
          <div className="list">
            <div className="list-row">
              <div className="list-row-icon" style={{ background: 'var(--green-soft)', color: 'var(--green)' }}><BookOpen size={18} /></div>
              <div className="list-row-body">
                <div className="list-row-title">Emploi du temps & examens</div>
                <div className="list-row-desc">Consultez vos séances et examens, avec mises à jour en temps réel par l'administration.</div>
              </div>
            </div>
            <div className="list-row">
              <div className="list-row-icon" style={{ background: 'var(--blue-soft)', color: 'var(--blue)' }}><Users size={18} /></div>
              <div className="list-row-body">
                <div className="list-row-title">Annonces & clubs</div>
                <div className="list-row-desc">Suivez les annonces de la scolarité et des clubs, ciblées pour votre groupe ou pour tous.</div>
              </div>
            </div>
            <div className="list-row">
              <div className="list-row-icon" style={{ background: 'var(--amber-soft)', color: '#cf8a1d' }}><Building2 size={18} /></div>
              <div className="list-row-body">
                <div className="list-row-title">Salles libres</div>
                <div className="list-row-desc">Trouvez rapidement une salle disponible selon la date et le créneau.</div>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3>Accès rapide</h3>
              <p>Liens utiles</p>
            </div>
          </div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <a className="btn btn-ghost" href="https://fstsbz.rnu.tn" target="_blank" rel="noreferrer" style={{ justifyContent: 'space-between' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}><Globe size={16} /> Site officiel FSTSB</span>
              <ExternalLink size={15} />
            </a>
            <a className="btn btn-ghost" href="https://univ-k.rnu.tn" target="_blank" rel="noreferrer" style={{ justifyContent: 'space-between' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}><Building2 size={16} /> Université de Kairouan</span>
              <ExternalLink size={15} />
            </a>
            <a className="btn btn-ghost" href="https://www.facebook.com/people/Facult%C3%A9-des-Sciences-et-Techniques-de-Sidi-Bouzid/100063482571862/" target="_blank" rel="noreferrer" style={{ justifyContent: 'space-between' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}><Users size={16} /> Page Facebook FSTSB</span>
              <ExternalLink size={15} />
            </a>
            <div className="auth-note" style={{ marginTop: 6 }}>
              <MapPin size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>Campus Universitaire, Cité Agricole, 9100 Sidi Bouzid — Tunisie.</span>
            </div>
          </div>
        </div>
      </div>

      <div className="app-footer">
        <span>© {new Date().getFullYear()} Mon Campus — FST Sidi Bouzid (Université de Kairouan)</span>
        <span>Développé pour le Hackathon Tech Day</span>
      </div>
    </div>
  );
}
