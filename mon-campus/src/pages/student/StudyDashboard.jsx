import { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Clock, Target, Flame, Music2, MonitorPlay, Volume2, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../App';

const PRESETS = [
  { label: 'Pomodoro', min: 25 },
  { label: 'Focus', min: 45 },
  { label: 'Deep work', min: 60 },
];

const CATEGORIES = ['Révision', 'TD / Exercices', 'Projet', 'Lecture', 'Préparation examen', 'Cours'];

const AMBIENCES = [
  { id: 'lofi', label: 'Lofi', url: 'https://www.youtube.com/embed/jfKfPfyJRdk', note: 'Lofi Girl (live)' },
  { id: 'piano', label: 'Piano', url: 'https://www.youtube.com/embed/77ZozI0rw7w', note: 'Piano relax' },
  { id: 'rain', label: 'Pluie', url: 'https://www.youtube.com/embed/mPZkdNFkNps', note: 'Rain sounds' },
  { id: 'cafe', label: 'Café', url: 'https://www.youtube.com/embed/h2zkV-l_TbY', note: 'Coffee shop ambience' },
];

const KEY = 'moncampus_study_v1';

function emptyStats() {
  return { totalSeconds: 0, sessions: 0, todaySeconds: 0, todayDate: new Date().toISOString().slice(0,10), history: [] };
}
function loadStats(userId) {
  try {
    // migrate old global key once
    const perKey = `${KEY}_${userId}`;
    const raw = localStorage.getItem(perKey);
    if (raw) return JSON.parse(raw);
    const old = localStorage.getItem(KEY);
    if (old) {
      const parsed = JSON.parse(old);
      localStorage.setItem(perKey, JSON.stringify(parsed));
      return parsed;
    }
    return emptyStats();
  } catch { return emptyStats(); }
}
function saveStats(userId, s) { localStorage.setItem(`${KEY}_${userId}`, JSON.stringify(s)); }

function loadAllStudentStats() {
  // reads all known student users from app store via window-less access pattern by scanning localStorage keys
  const result = [];
  try {
    const raw = localStorage.getItem('moncampus_v1');
    const app = raw ? JSON.parse(raw) : null;
    const users = (app?.users || []).filter(u => u.role === 'student');
    for (const u of users) {
      const sRaw = localStorage.getItem(`${KEY}_${u.id}`);
      const s = sRaw ? JSON.parse(sRaw) : emptyStats();
      const today = new Date().toISOString().slice(0,10);
      const todaySeconds = s.todayDate === today ? (s.todaySeconds || 0) : 0;
      result.push({
        id: u.id,
        nom: u.nom,
        groupeId: u.groupeId,
        photoDataUrl: u.photoDataUrl || u.cartePhotoDataUrl || null,
        totalSeconds: s.totalSeconds || 0,
        sessions: s.sessions || 0,
        todaySeconds,
      });
    }
  } catch {}
  return result.sort((a,b) => b.totalSeconds - a.totalSeconds);
}

function fmt(sec) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2,'0')}m`;
  return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}
function fmtHM(sec) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  return h > 0 ? `${h}h ${m}m` : `${m} min`;
}

function youtubeEmbed(input) {
  if (!input) return '';
  try {
    const u = new URL(input);
    if (u.hostname.includes('youtu.be')) return `https://www.youtube.com/embed/${u.pathname.slice(1)}`;
    if (u.searchParams.get('v')) return `https://www.youtube.com/embed/${u.searchParams.get('v')}`;
    if (u.pathname.startsWith('/embed/')) return input;
  } catch {}
  return '';
}

export default function StudyDashboard() {
  const { user } = useApp();
  const userId = user?.id || 'anon';
  const [category, setCategory] = useState('Révision');
  const [minutes, setMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [stats, setStats] = useState(() => {
    const s = loadStats(userId);
    const today = new Date().toISOString().slice(0,10);
    if (s.todayDate !== today) { s.todayDate = today; s.todaySeconds = 0; saveStats(userId, s); }
    return s;
  });
  const [ytInput, setYtInput] = useState('');
  const [ytEmbed, setYtEmbed] = useState(AMBIENCES[0].url);
  const [ambienceLabel, setAmbienceLabel] = useState('Lofi');
  const [completedMsg, setCompletedMsg] = useState('');
  const tickRef = useRef(null);

  useEffect(() => {
    if (!running) return;
    tickRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(tickRef.current);
          setRunning(false);
          onComplete();
          return 0;
        }
        setStats((s) => {
          const today = new Date().toISOString().slice(0,10);
          const base = s.todayDate === today ? s : { ...s, todayDate: today, todaySeconds: 0 };
          const next = { ...base, totalSeconds: (base.totalSeconds || 0) + 1, todaySeconds: (base.todaySeconds || 0) + 1 };
          if (next.totalSeconds % 5 === 0) saveStats(userId, next);
          return next;
        });
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(tickRef.current);
  }, [running]);

  useEffect(() => () => { saveStats(userId, stats); }, [stats]);

  function onComplete() {
    setStats((s) => {
      const next = { ...s, sessions: (s.sessions || 0) + 1, history: [{ date: new Date().toISOString(), category, minutes }, ...(s.history || [])].slice(0, 20) };
      saveStats(userId, next);
      return next;
    });
    setCompletedMsg(`Session terminée ! Bravo pour votre session de ${category.toLowerCase()}.`);
  }

  function applyPreset(min) {
    setMinutes(min);
    setSecondsLeft(min * 60);
    setRunning(false);
    setCompletedMsg('');
  }

  function reset() {
    setRunning(false);
    setSecondsLeft(minutes * 60);
    setCompletedMsg('');
  }

  function applyYoutube() {
    const embed = youtubeEmbed(ytInput);
    if (!embed) { setCompletedMsg('Lien YouTube invalide. Collez un lien YouTube valide.'); return; }
    setYtEmbed(embed);
    setAmbienceLabel('YouTube');
    setCompletedMsg('Ambiance YouTube appliquée.');
  }

  const progress = minutes > 0 ? Math.max(0, Math.min(100, ((minutes * 60 - secondsLeft) / (minutes * 60)) * 100)) : 0;
  const goal = 120 * 60; // 2h daily goal
  const goalPct = Math.min(100, Math.round((stats.todaySeconds / goal) * 100));

  return (
    <div>
      <div className="page-header">
        <div>
          <p className="tiny" style={{ color: 'var(--green)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>
            Espace étude
          </p>
          <h1>Dashboard d'étude</h1>
          <p>Concentrez-vous, suivez votre temps d'étude et travaillez avec une ambiance qui vous motive.</p>
        </div>
        <div className="page-actions">
          <span className="pill"><Flame size={14} style={{ color: '#e07a3a' }} /> {stats.sessions || 0} session(s) terminée(s)</span>
        </div>
      </div>

      <div className="grid-4">
        <div className="stat-card"><div className="stat-icon green"><Clock size={22} /></div><div><div className="stat-label">Temps aujourd'hui</div><div className="stat-value" style={{ fontSize: 24 }}>{fmtHM(stats.todaySeconds || 0)}</div><div className="stat-meta">Objectif: 2h</div></div></div>
        <div className="stat-card"><div className="stat-icon amber"><Target size={22} /></div><div><div className="stat-label">Objectif du jour</div><div className="stat-value">{goalPct}%</div><div className="stat-meta">{goalPct >= 100 ? 'Objectif atteint !' : 'Continuez comme ça'}</div></div></div>
        <div className="stat-card"><div className="stat-icon blue"><CheckCircle2 size={22} /></div><div><div className="stat-label">Sessions</div><div className="stat-value">{stats.sessions || 0}</div><div className="stat-meta">sessions terminées</div></div></div>
        <div className="stat-card"><div className="stat-icon green"><Flame size={22} /></div><div><div className="stat-label">Total cumulé</div><div className="stat-value" style={{ fontSize: 24 }}>{fmtHM(stats.totalSeconds || 0)}</div><div className="stat-meta">sur cette application</div></div></div>
      </div>

      <div className="grid-2-1 section">
        <div className="card" style={{ overflow: 'hidden' }}>
          <div className="card-header">
            <div>
              <h3>Minuteur de focus</h3>
              <p>Choisissez une catégorie et lancez votre session.</p>
            </div>
            <span className={`badge ${running ? 'badge-green' : 'badge-gray'}`}>{running ? 'En cours' : 'En pause'}</span>
          </div>
          <div className="card-body">
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 18 }}>
              {PRESETS.map(p => (
                <button key={p.min} className={`btn btn-sm ${minutes === p.min ? 'btn-primary' : 'btn-ghost'}`} onClick={() => applyPreset(p.min)}>{p.label} {p.min}m</button>
              ))}
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginLeft: 6 }}>
                <span className="tiny muted">Perso:</span>
                <input className="input" type="number" min="1" max="180" value={minutes} onChange={(e) => { const v = Math.max(1, Math.min(180, Number(e.target.value)||25)); setMinutes(v); if (!running) setSecondsLeft(v*60); }} style={{ width: 90, minHeight: 38, padding: '8px 10px' }} />
                <span className="tiny muted">min</span>
              </div>
            </div>

            <div style={{ marginBottom: 18 }}>
              <label className="small" style={{ fontWeight: 600, display: 'block', marginBottom: 8 }}>Catégorie</label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {CATEGORIES.map(c => (
                  <button key={c} className={`btn btn-sm ${category === c ? 'btn-soft' : 'btn-ghost'}`} onClick={() => setCategory(c)}>{c}</button>
                ))}
              </div>
            </div>

            <div style={{ textAlign: 'center', padding: '26px 10px 18px', background: 'linear-gradient(180deg, #f7fbf9 0%, #ffffff 100%)', border: '1px solid var(--line)', borderRadius: 20, marginBottom: 18 }}>
              <div style={{ fontSize: 13, color: 'var(--ink-muted)', marginBottom: 10, fontWeight: 600 }}>{category}</div>
              <div style={{ fontSize: 64, fontWeight: 800, letterSpacing: '-0.04em', color: 'var(--ink)', lineHeight: 1, fontFamily: "'Plus Jakarta Sans','DM Sans',sans-serif" }}>{fmt(secondsLeft)}</div>
              <div style={{ marginTop: 18, maxWidth: 420, marginLeft: 'auto', marginRight: 'auto' }}>
                <div style={{ height: 10, background: '#e9efed', borderRadius: 999, overflow: 'hidden' }}>
                  <div style={{ width: `${progress}%`, height: '100%', background: 'linear-gradient(90deg, #2aa37d, #1a7a5c)', borderRadius: 999, transition: 'width 300ms linear' }} />
                </div>
                <div className="tiny muted" style={{ marginTop: 8 }}>{Math.round(progress)}% de la session</div>
              </div>
            </div>

            {completedMsg && <div className="auth-note" style={{ marginBottom: 16 }}><CheckCircle2 size={16} style={{ color: 'var(--green)', flexShrink: 0 }} /><span>{completedMsg}</span></div>}

            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
              {!running ? (
                <button className="btn btn-primary" onClick={() => { setCompletedMsg(''); if (secondsLeft === 0) setSecondsLeft(minutes*60); setRunning(true); }}><Play size={16} /> Démarrer</button>
              ) : (
                <button className="btn btn-ghost" onClick={() => { setRunning(false); saveStats(userId, stats); }}><Pause size={16} /> Pause</button>
              )}
              <button className="btn btn-ghost" onClick={reset}><RotateCcw size={16} /> Réinitialiser</button>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card">
            <div className="card-header">
              <div>
                <h3>Ambiance d'étude</h3>
                <p>Lofi, pluie, ou votre lien YouTube</p>
              </div>
              <Music2 size={18} style={{ color: 'var(--ink-faint)' }} />
            </div>
            <div className="card-body">
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
                {AMBIENCES.map(a => (
                  <button key={a.id} className={`btn btn-sm ${ytEmbed === a.url ? 'btn-primary' : 'btn-ghost'}`} onClick={() => { setYtEmbed(a.url); setAmbienceLabel(a.label); setCompletedMsg(''); }}>{a.label}</button>
                ))}
              </div>

              <div className="field" style={{ marginBottom: 12 }}>
                <label>Coller un lien YouTube</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input className="input" placeholder="https://www.youtube.com/watch?v=..." value={ytInput} onChange={(e) => setYtInput(e.target.value)} />
                  <button className="btn btn-soft" onClick={applyYoutube} type="button"><MonitorPlay size={16} /></button>
                </div>
                <span className="field-hint">Collez un lien YouTube (lofi, musique, cours) et lancez-le dans le lecteur.</span>
              </div>

              {ytEmbed ? (
                <div style={{ borderRadius: 14, overflow: 'hidden', border: '1px solid var(--line)', background: '#000', aspectRatio: '16/9' }}>
                  <iframe
                    src={ytEmbed}
                    title="Ambiance étude"
                    style={{ width: '100%', height: '100%', border: 0 }}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div className="list-empty" style={{ padding: 24 }}><p>Choisissez une ambiance ou collez un lien YouTube.</p></div>
              )}
              <p className="tiny muted" style={{ marginTop: 10 }}><Volume2 size={12} style={{ display: 'inline', verticalAlign: '-2px' }} /> Ambiance active : {ambienceLabel}</p>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <div>
                <h3>Conseil</h3>
                <p>Petit rappel</p>
              </div>
            </div>
            <div className="card-body">
              <p className="small muted" style={{ lineHeight: 1.8 }}>
                Utilise la technique Pomodoro : 25 minutes de focus, puis 5 minutes de pause. Pour les examens de la FST, planifie tes sessions par matière.
              </p>
            </div>
          </div>
        </div>
      </div>

      <StudyLeaderboard currentUserId={userId} />
    </div>
  );
}

function StudyLeaderboard({ currentUserId }) {
  const rows = loadAllStudentStats();
  const totalUsers = rows.length;
  const activeUsers = rows.filter(r => (r.totalSeconds || 0) > 0).length;
  const totalTime = rows.reduce((a, r) => a + (r.totalSeconds || 0), 0);

  return (
    <div className="card section">
      <div className="card-header">
        <div>
          <h3>Classement des étudiants</h3>
          <p>Temps d'étude et utilisation de l'application (tous les étudiants)</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <span className="pill"><UsersIcon /> {totalUsers} étudiant(s)</span>
          <span className="pill">Actifs: {activeUsers}</span>
        </div>
      </div>
      <div style={{ padding: '14px 22px', borderBottom: '1px solid var(--line-light)', display: 'flex', gap: 18, flexWrap: 'wrap' }}>
        <span className="small muted">Temps total cumulé: <strong style={{ color: 'var(--ink)' }}>{fmtHM(totalTime)}</strong></span>
      </div>
      <div className="table-wrap">
        <table className="table" style={{ minWidth: 620 }}>
          <thead>
            <tr>
              <th>#</th>
              <th>Étudiant</th>
              <th>Groupe</th>
              <th>Temps aujourd'hui</th>
              <th>Temps total</th>
              <th>Sessions</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr><td colSpan={6}><div className="list-empty"><p>Aucun étudiant pour le moment.</p></div></td></tr>
            ) : rows.map((r, i) => (
              <tr key={r.id} style={r.id === currentUserId ? { background: '#f6fbf9' } : {}}>
                <td style={{ fontWeight: 700, color: i < 3 ? 'var(--green)' : 'var(--ink-muted)' }}>{i + 1}</td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 32, height: 32, borderRadius: 9, overflow: 'hidden', background: 'var(--green-soft)', color: 'var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, flexShrink: 0 }}>
                      {r.photoDataUrl ? <img src={r.photoDataUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : (r.nom || 'U').slice(0,1).toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, color: 'var(--ink)' }}>{r.nom} {r.id === currentUserId ? <span className="tiny muted">(vous)</span> : ''}</div>
                    </div>
                  </div>
                </td>
                <td><span className="badge badge-gray">{(JSON.parse(localStorage.getItem('moncampus_v1')||'{}').groups||[]).find(g=>g.id===r.groupeId)?.nom || '—'}</span></td>
                <td>{fmtHM(r.todaySeconds || 0)}</td>
                <td style={{ fontWeight: 600 }}>{fmtHM(r.totalSeconds || 0)}</td>
                <td>{r.sessions || 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function UsersIcon() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline', verticalAlign: '-2px' }}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>;
}
