import { useState } from 'react';
import { LogOut, Mail, Shield, Users, BookOpen, RefreshCw, BadgeCheck, IdCard, MapPin, Globe, Camera, Save, Phone, Pencil, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../App';
import * as store from '../../store';

export default function Profile() {
  const { user, notify } = useApp();
  const navigate = useNavigate();
  const group = store.getGroup(user?.groupeId);

  const [editing, setEditing] = useState(false);
  const [nom, setNom] = useState(user?.nom || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [carteEtudiant, setCarteEtudiant] = useState(user?.carteEtudiant || '');
  const [photoPreview, setPhotoPreview] = useState(user?.photoDataUrl || user?.cartePhotoDataUrl || '');
  const [saving, setSaving] = useState(false);

  function handleLogout() {
    store.logout();
    navigate('/login');
  }

  function handleReset() {
    if (confirm('Réinitialiser les données de démonstration ? Vos modifications seront perdues.')) {
      store.resetDemo();
      notify('Données de démonstration réinitialisées.', 'success');
      navigate('/login');
    }
  }

  function onPhotoChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { notify('Veuillez choisir une image.', 'error'); return; }
    if (file.size > 2 * 1024 * 1024) { notify('Image trop volumineuse (max 2 Mo).', 'error'); return; }
    const reader = new FileReader();
    reader.onload = () => setPhotoPreview(String(reader.result || ''));
    reader.readAsDataURL(file);
  }

  function removePhoto() {
    setPhotoPreview('');
  }

  function startEdit() {
    setNom(user?.nom || '');
    setPhone(user?.phone || '');
    setBio(user?.bio || '');
    setCarteEtudiant(user?.carteEtudiant || '');
    setPhotoPreview(user?.photoDataUrl || user?.cartePhotoDataUrl || '');
    setEditing(true);
  }

  function saveProfile(e) {
    e.preventDefault();
    setSaving(true);
    const res = store.updateProfile(user.id, {
      nom,
      phone,
      bio,
      carteEtudiant: user.role === 'student' ? carteEtudiant : undefined,
      photoDataUrl: photoPreview || null,
    });
    setSaving(false);
    if (res.error) { notify(res.error, 'error'); return; }
    notify('Profil mis à jour. La photo de profil et la carte étudiant sont synchronisées.', 'success');
    setEditing(false);
  }

  const roleLabel = user?.role === 'admin' ? 'Administrateur' : user?.role === 'club' ? 'Club' : 'Étudiant';
  const initials = (user?.nom || 'U').split(' ').filter(Boolean).slice(0,2).map(p=>p[0].toUpperCase()).join('');
  const photo = user?.photoDataUrl || user?.cartePhotoDataUrl || '';

  return (
    <div>
      <div className="page-header">
        <div>
          <p className="tiny" style={{ color: 'var(--green)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>
            Mon compte
          </p>
          <h1>Profil</h1>
          <p>Gérez vos informations personnelles et votre photo (synchronisée avec la carte étudiant).</p>
        </div>
        <div className="page-actions">
          {!editing ? (
            <button className="btn btn-primary" onClick={startEdit}><Pencil size={15} /> Modifier le profil</button>
          ) : (
            <button className="btn btn-ghost" onClick={() => setEditing(false)}><X size={15} /> Annuler</button>
          )}
        </div>
      </div>

      <div className="grid-2-1">
        <div className="card">
          <div className="profile-hero">
            <div className="profile-avatar" style={{ position: 'relative', overflow: 'hidden', padding: 0 }}>
              {photo ? (
                <img src={photo} alt={user?.nom} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
              ) : (
                initials
              )}
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div className="profile-name">{user?.nom}</div>
              <div className="profile-email">{user?.email}</div>
              <div className="profile-meta">
                <span className="badge badge-green">{roleLabel}</span>
                {group && <span className="badge badge-blue">{group.nom}</span>}
                {user?.carteVerifiee && <span className="badge badge-green"><BadgeCheck size={11} /> Carte vérifiée</span>}
              </div>
            </div>
          </div>

          {!editing ? (
            <div style={{ borderTop: '1px solid var(--line-light)', padding: '20px 28px 28px' }}>
              <div className="info-row">
                <span className="info-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><Mail size={15} /> Email</span>
                <span className="info-value">{user?.email}</span>
              </div>
              <div className="info-row">
                <span className="info-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><Phone size={15} /> Téléphone</span>
                <span className="info-value">{user?.phone || '—'}</span>
              </div>
              <div className="info-row">
                <span className="info-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><Shield size={15} /> Rôle</span>
                <span className="info-value">{roleLabel}</span>
              </div>
              <div className="info-row">
                <span className="info-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><Users size={15} /> Groupe</span>
                <span className="info-value">{group ? `${group.nom} (${group.filiere} ${group.niveau})` : '—'}</span>
              </div>
              {user?.role === 'student' && (
                <div className="info-row">
                  <span className="info-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><IdCard size={15} /> Carte étudiant</span>
                  <span className="info-value" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    {user?.carteEtudiant || '—'}
                    {user?.carteVerifiee && <span className="badge badge-green"><BadgeCheck size={11} /> Vérifiée</span>}
                  </span>
                </div>
              )}
              <div className="info-row">
                <span className="info-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><BookOpen size={15} /> Bio</span>
                <span className="info-value" style={{ maxWidth: 360 }}>{user?.bio || '—'}</span>
              </div>
              <div className="info-row">
                <span className="info-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><BookOpen size={15} /> Établissement</span>
                <span className="info-value">FST Sidi Bouzid (Université de Kairouan)</span>
              </div>
            </div>
          ) : (
            <form onSubmit={saveProfile} style={{ borderTop: '1px solid var(--line-light)', padding: '22px 28px 28px' }}>
              <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start', marginBottom: 22, flexWrap: 'wrap' }}>
                <div style={{ width: 96, height: 96, borderRadius: 22, background: '#e6efe9', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--green)', fontWeight: 700, fontSize: 28, flexShrink: 0, border: '1px solid var(--line)' }}>
                  {photoPreview ? <img src={photoPreview} alt="Aperçu" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : initials}
                </div>
                <div style={{ flex: 1, minWidth: 220 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--ink)', marginBottom: 6 }}>Photo de profil</div>
                  <p className="small muted" style={{ marginBottom: 12, lineHeight: 1.7 }}>
                    Cette photo sera utilisée comme <strong>photo de profil</strong> et comme <strong>photo de carte étudiant</strong> (la même image).
                  </p>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <label className="btn btn-soft btn-sm" style={{ cursor: 'pointer' }}>
                      <Camera size={14} /> Choisir une photo
                      <input type="file" accept="image/*" onChange={onPhotoChange} style={{ display: 'none' }} />
                    </label>
                    {photoPreview && <button type="button" className="btn btn-ghost btn-sm" onClick={removePhoto}>Supprimer</button>}
                  </div>
                </div>
              </div>

              <div className="form-grid">
                <div className="field">
                  <label>Nom complet</label>
                  <input className="input" value={nom} onChange={(e) => setNom(e.target.value)} />
                </div>
                <div className="field">
                  <label>Téléphone</label>
                  <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+216 ..." />
                </div>
                {user?.role === 'student' && (
                  <div className="field">
                    <label>Numéro carte étudiant</label>
                    <input className="input" value={carteEtudiant} onChange={(e) => setCarteEtudiant(e.target.value)} />
                    <span className="field-hint">Doit rester unique (un seul compte par carte).</span>
                  </div>
                )}
                <div className="field">
                  <label>Email</label>
                  <input className="input" type="email" value={user?.email || ''} disabled style={{ background: '#f7f9f8', color: 'var(--ink-muted)' }} />
                </div>
                <div className="field full">
                  <label>Bio</label>
                  <textarea className="input" value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Ex. Étudiant L2 Informatique à la FST Sidi Bouzid..." rows={3} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setEditing(false)}>Annuler</button>
                <button type="submit" className="btn btn-primary" disabled={saving}><Save size={15} /> {saving ? 'Enregistrement...' : 'Enregistrer'}</button>
              </div>
            </form>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card">
            <div className="card-header">
              <div>
                <h3>Session</h3>
                <p>Gérez votre connexion</p>
              </div>
            </div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <button className="btn btn-ghost" onClick={handleLogout} style={{ justifyContent: 'flex-start' }}>
                <LogOut size={16} /> Se déconnecter
              </button>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <div>
                <h3>Démo</h3>
                <p>Réinitialiser les données locales</p>
              </div>
            </div>
            <div className="card-body">
              <p className="small muted" style={{ marginBottom: 14, lineHeight: 1.7 }}>
                Cette action restaure les séances, examens, annonces et comptes de démonstration.
              </p>
              <button className="btn btn-ghost" onClick={handleReset} style={{ justifyContent: 'flex-start' }}>
                <RefreshCw size={16} /> Réinitialiser la démo
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="fst-banner">
        <div className="fst-banner-left">
          <div className="fst-banner-icon"><GraduationCapIcon /></div>
          <div>
            <h3>Faculté des Sciences et Techniques de Sidi Bouzid</h3>
            <p>
              Établissement de l'Université de Kairouan, la FSTSB a été créée en 2012 pour renforcer l'enseignement supérieur dans la région.
              Elle propose des formations en Informatique, Mathématiques, Physique, Chimie, Biologie et Biotechnologie.
            </p>
            <div className="fst-banner-tags">
              <span className="badge badge-green">Université de Kairouan</span>
              <span className="badge badge-gray">Créée en 2012</span>
              <span className="badge badge-blue">Campus Cité Agricole, 9100 Sidi Bouzid</span>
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

function GraduationCapIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c0 0 2.5 2 6 2s6-2 6-2v-5"/>
    </svg>
  );
}
