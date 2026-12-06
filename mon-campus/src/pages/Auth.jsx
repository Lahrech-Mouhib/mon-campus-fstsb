import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CalendarDays, Bell, DoorOpen, GraduationCap, ArrowRight, ShieldCheck, MapPin, Globe, BadgeCheck } from 'lucide-react';
import * as store from '../store';
import { useApp } from '../App';

export default function AuthPage() {
  const [mode, setMode] = useState('login'); // login | register
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nom, setNom] = useState('');
  const [groupeId, setGroupeId] = useState(store.getGroups()[0]?.id || '');
  const [carteEtudiant, setCarteEtudiant] = useState('');
  const [carteFile, setCarteFile] = useState(null);
  const [cartePhotoDataUrl, setCartePhotoDataUrl] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { notify } = useApp();
  const groups = store.getGroups();
  const from = location.state?.from?.pathname;

  function redirectFor(user) {
    if (from) return from;
    if (user.role === 'student') return '/';
    if (user.role === 'prof') return '/prof';
    return '/admin';
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    setTimeout(() => {
      let res;
      if (mode === 'login') {
        res = store.login(email.trim(), password);
      } else {
        if (!nom.trim()) { setError('Veuillez entrer votre nom complet.'); setLoading(false); return; }
        if (!email.trim()) { setError('Veuillez entrer votre email.'); setLoading(false); return; }
        if (password.length < 4) { setError('Le mot de passe doit contenir au moins 4 caractères.'); setLoading(false); return; }
        if (!groupeId) { setError('Veuillez choisir votre groupe.'); setLoading(false); return; }
        if (!carteEtudiant.trim()) { setError('Le numéro de carte étudiant est obligatoire pour vérifier votre identité.'); setLoading(false); return; }
        if (!carteFile) { setError('Veuillez importer une photo/scan de votre carte étudiant.'); setLoading(false); return; }
        res = store.register({
          nom: nom.trim(),
          email: email.trim(),
          password,
          groupeId,
          carteEtudiant: carteEtudiant.trim(),
          cartePhotoName: carteFile?.name || null,
          cartePhotoDataUrl,
        });
      }
      setLoading(false);
      if (res.error) { setError(res.error); return; }
      notify(mode === 'login' ? 'Connexion réussie.' : 'Compte créé. Carte étudiant vérifiée.', 'success');
      navigate(redirectFor(res.user), { replace: true });
    }, 250);
  }

  function fillDemo(type) {
    if (type === 'student') { setEmail('aya@fstsb.tn'); setPassword('etu123'); setMode('login'); }
    if (type === 'prof') { setEmail('prof@fstsb.tn'); setPassword('prof123'); setMode('login'); }
    if (type === 'admin') { setEmail('admin@fstsb.tn'); setPassword('admin123'); setMode('login'); }
    if (type === 'club') { setEmail('club@fstsb.tn'); setPassword('club123'); setMode('login'); }
    setError('');
  }

  function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) { setCarteFile(null); setCartePhotoDataUrl(''); return; }
    const okType = file.type.startsWith('image/') || file.type === 'application/pdf';
    if (!okType) { setError('Format non supporté. Utilisez une image ou un PDF.'); e.target.value = ''; return; }
    if (file.size > 2 * 1024 * 1024) { setError('Fichier trop volumineux (max 2 Mo pour la démo).'); e.target.value = ''; return; }
    setError('');
    setCarteFile(file);
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => setCartePhotoDataUrl(String(reader.result || ''));
      reader.onerror = () => setCartePhotoDataUrl('');
      reader.readAsDataURL(file);
    } else {
      setCartePhotoDataUrl('');
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-side">
        <div className="auth-side-top">
          <div className="auth-side-brand">
            <div className="brand-mark brand-mark-logo"><img src="/logo.png" alt="Mon Campus" /></div>
            <div>
              <div className="brand-name">Mon Campus</div>
              <div className="brand-sub">FST Sidi Bouzid</div>
            </div>
          </div>

          <div className="auth-hero">
            <div className="auth-hero-kicker"><span className="kicker-line" /> Portail numérique FSTSB</div>
            <h1>Votre campus,<br />plus connecté.</h1>
            <p>La plateforme officielle pour les étudiants de la Faculté des Sciences et Techniques de Sidi Bouzid : emploi du temps, examens, annonces et salles libres — en temps réel.</p>

            <div className="auth-features">
              <div className="auth-feature"><div className="auth-feature-icon"><CalendarDays size={18} /></div><span>Emploi du temps & examens synchronisés</span></div>
              <div className="auth-feature"><div className="auth-feature-icon"><Bell size={18} /></div><span>Notifications lors des changements</span></div>
              <div className="auth-feature"><div className="auth-feature-icon"><DoorOpen size={18} /></div><span>Recherche de salles libres par créneau</span></div>
              <div className="auth-feature"><div className="auth-feature-icon"><ShieldCheck size={18} /></div><span>Inscription vérifiée par carte étudiant</span></div>
            </div>
          </div>
        </div>

        <div className="auth-fst-card">
          <div className="auth-fst-card-title">
            <GraduationCap size={16} />
            <span>À propos de la FST Sidi Bouzid</span>
          </div>
          <p className="auth-fst-card-text">
            La Faculté des Sciences et Techniques de Sidi Bouzid (FSTSB), créée en 2012, est un établissement de l'Université de Kairouan. Elle forme des étudiants en Informatique, Mathématiques, Physique, Chimie, Biologie et Biotechnologie.
          </p>
          <div className="auth-fst-meta">
            <span><MapPin size={13} /> Campus Universitaire, Cité Agricole — 9100 Sidi Bouzid</span>
            <a href="https://fstsbz.rnu.tn" target="_blank" rel="noreferrer"><Globe size={13} /> fstsbz.rnu.tn</a>
          </div>
        </div>
      </div>

      <div className="auth-main">
        <div className="auth-card">
          <div className="auth-card-header">
            <p className="tiny" style={{ color: 'var(--green)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10 }}>
              {mode === 'login' ? 'Connexion' : 'Inscription étudiant'}
            </p>
            <h2>{mode === 'login' ? 'Content de vous revoir' : 'Créer votre compte'}</h2>
            <p>{mode === 'login'
              ? 'Connectez-vous pour accéder à votre espace Mon Campus.'
              : 'Inscrivez-vous avec votre carte étudiant. Un seul compte est autorisé par carte.'}</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            {mode === 'register' && (
              <div className="field">
                <label htmlFor="nom">Nom complet</label>
                <input id="nom" className="input" placeholder="Ex. Aya Ben Ali" value={nom} onChange={(e) => setNom(e.target.value)} autoComplete="name" />
              </div>
            )}

            <div className="field">
              <label htmlFor="email">Adresse email</label>
              <input id="email" className="input" type="email" placeholder="vous@fstsb.tn" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
            </div>

            <div className="field">
              <label htmlFor="password">Mot de passe</label>
              <input id="password" className="input" type="password" placeholder={mode === 'login' ? 'Votre mot de passe' : 'Créez un mot de passe'} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required />
            </div>

            {mode === 'register' && (
              <>
                <div className="field">
                  <label htmlFor="groupe">Groupe</label>
                  <select id="groupe" className="input" value={groupeId} onChange={(e) => setGroupeId(e.target.value)}>
                    {groups.map((g) => <option key={g.id} value={g.id}>{g.nom} — {g.filiere} ({g.niveau})</option>)}
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="carte">Numéro de carte étudiant <span style={{ color: '#d45a5a' }}>*</span></label>
                  <input id="carte" className="input" placeholder="Ex. FSTSB-2024-00127" value={carteEtudiant} onChange={(e) => setCarteEtudiant(e.target.value)} autoCapitalize="characters" />
                  <span className="field-hint">Ce numéro sera vérifié. Un seul compte par carte étudiant.</span>
                </div>

                <div className="field">
                  <label htmlFor="cartePhoto">Photo / scan de la carte étudiant <span style={{ color: '#d45a5a' }}>*</span></label>
                  <input id="cartePhoto" className="input" type="file" accept="image/*,.pdf" onChange={handleFile} style={{ paddingTop: 9 }} />
                  <span className="field-hint">
                    {carteFile ? <span style={{ color: 'var(--green)', fontWeight: 600 }}><BadgeCheck size={12} style={{ display: 'inline', verticalAlign: '-2px' }} /> {carteFile.name} — cette photo sera aussi utilisée comme photo de profil.</span> : 'Importez une photo de votre carte (image recommandée, max 2 Mo). Elle sera utilisée aussi comme photo de profil.'}
                  </span>
                </div>

                <div className="auth-note">
                  <ShieldCheck size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                  <span>Votre carte est utilisée uniquement pour vérifier votre statut d'étudiant FSTSB. Aucune duplication de compte n'est autorisée.</span>
                </div>
              </>
            )}

            {error && <div className="error-msg" role="alert">{error}</div>}

            <button type="submit" className="btn btn-primary btn-block" disabled={loading} style={{ marginTop: 6, padding: '12px 18px' }}>
              {loading ? 'Chargement...' : (mode === 'login' ? 'Se connecter' : 'Vérifier & créer mon compte')}
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>

          <div className="auth-divider">ou</div>

          <p className="auth-switch">
            {mode === 'login' ? (
              <>Pas encore de compte ? <button type="button" onClick={() => { setMode('register'); setError(''); }}>S'inscrire</button></>
            ) : (
              <>Déjà un compte ? <button type="button" onClick={() => { setMode('login'); setError(''); }}>Se connecter</button></>
            )}
          </p>

          <div className="auth-demo">
            <div className="auth-demo-title">Comptes de démonstration</div>
            <div className="auth-demo-accounts">
              <div className="auth-demo-account">
                <span><strong>Étudiant</strong> · aya@fstsb.tn</span>
                <button type="button" onClick={() => fillDemo('student')}>Utiliser</button>
              </div>
              <div className="auth-demo-account">
                <span><strong>Professeur</strong> · prof@fstsb.tn</span>
                <button type="button" onClick={() => fillDemo('prof')}>Utiliser</button>
              </div>
              <div className="auth-demo-account">
                <span><strong>Admin</strong> · admin@fstsb.tn</span>
                <button type="button" onClick={() => fillDemo('admin')}>Utiliser</button>
              </div>
              <div className="auth-demo-account">
                <span><strong>Club</strong> · club@fstsb.tn</span>
                <button type="button" onClick={() => fillDemo('club')}>Utiliser</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
