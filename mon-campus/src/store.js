// Simple localStorage-backed store with seed data for the Mon Campus demo.

const KEY = 'moncampus_v1';

function todayISO(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  d.setHours(0, 0, 0, 0);
  return d.toISOString().slice(0, 10);
}

function dayName(offsetDays = 0) {
  const names = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return names[d.getDay()];
}

function uid(prefix = 'id') {
  return prefix + '_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
}

const seed = () => {
  const groups = [
    { id: 'g1', filiere: 'Informatique', niveau: 'L2', nom: 'L2-INFO' },
    { id: 'g2', filiere: 'Informatique', niveau: 'L3', nom: 'L3-INFO' },
    { id: 'g3', filiere: 'Génie Électrique', niveau: 'L2', nom: 'L2-GEE' },
  ];

  const rooms = [
    { id: 'r1', nom: 'Amphi A', batiment: 'Bloc A', capacite: 120 },
    { id: 'r2', nom: 'Salle 101', batiment: 'Bloc B', capacite: 40 },
    { id: 'r3', nom: 'Salle 102', batiment: 'Bloc B', capacite: 40 },
    { id: 'r4', nom: 'Lab Info 1', batiment: 'Bloc C', capacite: 25 },
    { id: 'r5', nom: 'Lab Info 2', batiment: 'Bloc C', capacite: 25 },
    { id: 'r6', nom: 'Salle 201', batiment: 'Bloc B', capacite: 35 },
  ];

  // Seed users: one admin, one club, one student
  const users = [
    { id: 'u_admin', nom: 'Administration FST', email: 'admin@fstsb.tn', password: 'admin123', role: 'admin', groupeId: null, fcmToken: null },
    { id: 'u_prof', nom: 'Dr. Mansour', email: 'prof@fstsb.tn', password: 'prof123', role: 'prof', groupeId: null, fcmToken: null },
    { id: 'u_club', nom: 'Club Tech FST', email: 'club@fstsb.tn', password: 'club123', role: 'club', groupeId: null, fcmToken: null },
    { id: 'u_etu', nom: 'Aya Ben Ali', email: 'aya@fstsb.tn', password: 'etu123', role: 'student', groupeId: 'g1', carteEtudiant: 'FSTSB-2024-00127', cartePhotoName: 'carte-aya.jpg', carteVerifiee: true, fcmToken: null },
  ];

  // Build seances for this week (relative to today)
  const today = new Date();
  const dow = today.getDay(); // 0 Sun ... 6 Sat
  // map to Mon-Fri offsets relative to today
  const mondayOffset = dow === 0 ? 1 : dow === 6 ? 2 : 1 - dow; // next/this monday
  const seances = [
    { id: uid('s'), groupeId: 'g1', matiere: 'Programmation Web', enseignant: 'Dr. Mansour', salleId: 'r4', jour: 'Lundi', date: todayISO(mondayOffset), debut: '08:30', fin: '10:00', statut: 'actif' },
    { id: uid('s'), groupeId: 'g1', matiere: 'Bases de données', enseignant: 'Mme. Trabelsi', salleId: 'r2', jour: 'Lundi', date: todayISO(mondayOffset), debut: '10:15', fin: '11:45', statut: 'actif' },
    { id: uid('s'), groupeId: 'g1', matiere: 'Réseaux', enseignant: 'Dr. Kacem', salleId: 'r3', jour: 'Mardi', date: todayISO(mondayOffset + 1), debut: '09:00', fin: '10:30', statut: 'actif' },
    { id: uid('s'), groupeId: 'g1', matiere: 'Systèmes d\'exploitation', enseignant: 'Dr. Mansour', salleId: 'r1', jour: 'Mardi', date: todayISO(mondayOffset + 1), debut: '11:00', fin: '12:30', statut: 'actif' },
    { id: uid('s'), groupeId: 'g1', matiere: 'Programmation Web (TP)', enseignant: 'M. Gharbi', salleId: 'r4', jour: 'Mercredi', date: todayISO(mondayOffset + 2), debut: '14:00', fin: '16:00', statut: 'actif' },
    { id: uid('s'), groupeId: 'g1', matiere: 'Mathématiques', enseignant: 'Dr. Saidi', salleId: 'r2', jour: 'Jeudi', date: todayISO(mondayOffset + 3), debut: '08:30', fin: '10:00', statut: 'actif' },
    { id: uid('s'), groupeId: 'g1', matiere: 'Anglais', enseignant: 'Mme. Riahi', salleId: 'r6', jour: 'Jeudi', date: todayISO(mondayOffset + 3), debut: '10:15', fin: '11:45', statut: 'deplace' },
    { id: uid('s'), groupeId: 'g1', matiere: 'Génie logiciel', enseignant: 'Dr. Kacem', salleId: 'r3', jour: 'Vendredi', date: todayISO(mondayOffset + 4), debut: '09:00', fin: '10:30', statut: 'actif' },
    // other group
    { id: uid('s'), groupeId: 'g2', matiere: 'Compilation', enseignant: 'Dr. Jaziri', salleId: 'r6', jour: 'Lundi', date: todayISO(mondayOffset), debut: '08:30', fin: '10:00', statut: 'actif' },
    { id: uid('s'), groupeId: 'g3', matiere: 'Électronique', enseignant: 'Dr. Bouzid', salleId: 'r5', jour: 'Lundi', date: todayISO(mondayOffset), debut: '10:15', fin: '11:45', statut: 'actif' },
  ];

  const examens = [
    { id: uid('e'), groupeId: 'g1', matiere: 'Bases de données', date: todayISO(1), debut: '09:00', fin: '11:00', salleId: 'r1' },
    { id: uid('e'), groupeId: 'g1', matiere: 'Réseaux informatiques', date: todayISO(5), debut: '14:00', fin: '16:00', salleId: 'r1' },
    { id: uid('e'), groupeId: 'g1', matiere: 'Programmation Web', date: todayISO(9), debut: '09:00', fin: '11:00', salleId: 'r2' },
    { id: uid('e'), groupeId: 'g2', matiere: 'Compilation', date: todayISO(3), debut: '09:00', fin: '11:00', salleId: 'r2' },
  ];

  const annonces = [
    { id: uid('a'), titre: 'Bienvenue sur Mon Campus', texte: 'L\'application Mon Campus est maintenant disponible pour tous les étudiants de la FST Sidi Bouzid. Consultez votre emploi du temps, vos examens et les annonces en temps réel.', categorie: 'Scolarité', cible: 'all', auteurId: 'u_admin', auteurNom: 'Administration FST', date: todayISO(-2) + 'T09:00:00' },
    { id: uid('a'), titre: 'Hackathon Tech Day — ce week-end !', texte: 'Le Club Tech organise le Hackathon Tech Day ce samedi et dimanche. Venez construire des solutions innovantes pour notre campus. Inscription sur place, salle Amphi A.', categorie: 'Club', cible: 'all', auteurId: 'u_club', auteurNom: 'Club Tech FST', date: todayISO(-1) + 'T14:30:00' },
    { id: uid('a'), titre: 'Rappel : remise du projet PFE', texte: 'La date limite de remise du sujet PFE est fixée à vendredi prochain. Merci de déposer votre fiche auprès du département Informatique.', categorie: 'Scolarité', cible: 'g1', auteurId: 'u_admin', auteurNom: 'Administration FST', date: todayISO(0) + 'T08:15:00' },
    { id: uid('a'), titre: 'Atelier Git & GitHub', texte: 'Le Club Tech vous invite à un atelier pratique Git & GitHub ce mercredi à 14h au Lab Info 1. Ouvert à tous les niveaux.', categorie: 'Événement', cible: 'all', auteurId: 'u_club', auteurNom: 'Club Tech FST', date: todayISO(0) + 'T10:00:00' },
  ];

  const messages = [
    { id: uid('m'), groupeId: 'g1', authorId: 'u_etu', authorName: 'Aya Ben Ali', authorRole: 'student', text: 'Salam tout le monde ! Quelqu\'un a le support du cours de BD ?', createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString() },
    { id: uid('m'), groupeId: 'g1', authorId: 'u_admin', authorName: 'Administration FST', authorRole: 'admin', text: 'Bonjour, le support sera partagé après la séance. Bonne révision pour demain.', createdAt: new Date(Date.now() - 1000 * 60 * 20).toISOString() },
  ];

  const cours = [
    { id: uid('c'), groupeId: 'g1', titre: 'Chapitre 1 — Introduction aux Bases de Données', type: 'cours', matiere: 'Bases de données', description: 'Support du chapitre 1 : concepts de base, SGBD, modèles de données.', lien: '', fichierNom: 'BD_Chapitre1.pdf', auteurId: 'u_prof', auteurNom: 'Dr. Mansour', date: todayISO(-1) + 'T10:00:00' },
    { id: uid('c'), groupeId: 'g1', titre: 'TD 1 — Modèle relationnel', type: 'exercice', matiere: 'Bases de données', description: 'Exercices sur le passage du modèle conceptuel au modèle relationnel. À rendre avant jeudi.', lien: '', fichierNom: 'TD1_Modele_relationnel.pdf', auteurId: 'u_prof', auteurNom: 'Dr. Mansour', date: todayISO(0) + 'T09:30:00' },
  ];

  return { users, groups, rooms, seances, examens, annonces, notifications: [], messages, cours, session: null };
};

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      const s = seed();
      localStorage.setItem(KEY, JSON.stringify(s));
      return s;
    }
    const parsed = JSON.parse(raw);
    if (!parsed.messages) parsed.messages = [];
    if (!parsed.notifications) parsed.notifications = [];
    if (!parsed.cours) parsed.cours = [];
    if (!parsed.users) parsed.users = [];

    // Ensure demo accounts exist even if localStorage is from an older version.
    const demoUsers = seed().users;
    for (const demo of demoUsers) {
      const exists = parsed.users.some((u) => u.id === demo.id || (u.email || '').toLowerCase() === demo.email.toLowerCase());
      if (!exists) parsed.users.push(demo);
    }

    // Ensure demo courses exist if none
    if (parsed.cours.length === 0) {
      const demoCours = seed().cours || [];
      parsed.cours = demoCours;
    }

    localStorage.setItem(KEY, JSON.stringify(parsed));
    return parsed;
  } catch {
    const s = seed();
    localStorage.setItem(KEY, JSON.stringify(s));
    return s;
  }
}

let state = load();
const listeners = new Set();

function save() {
  localStorage.setItem(KEY, JSON.stringify(state));
  listeners.forEach((fn) => fn(state));
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getState() {
  return state;
}

export function resetDemo() {
  state = seed();
  save();
}

// --- auth ---
export function login(email, password) {
  const user = state.users.find((u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
  if (!user) return { error: 'Email ou mot de passe incorrect.' };
  state.session = { userId: user.id };
  // simulate fcm token registration
  user.fcmToken = 'fcm_' + user.id;
  save();
  return { user: sanitize(user) };
}

function normalizeCarte(value = '') {
  return value.toString().trim().toUpperCase().replace(/\s+/g, '');
}

export function register({ nom, email, password, groupeId, carteEtudiant, cartePhotoName, cartePhotoDataUrl }) {
  const emailNorm = (email || '').trim().toLowerCase();
  const carteNorm = normalizeCarte(carteEtudiant);

  if (!carteNorm) {
    return { error: 'Le numéro de carte étudiant est obligatoire.' };
  }
  // Basic format check: allow letters/digits/hyphen, 6-20 chars
  if (!/^[A-Z0-9-]{6,20}$/.test(carteNorm)) {
    return { error: 'Numéro de carte étudiant invalide (6 à 20 caractères, lettres/chiffres).' };
  }
  if (state.users.some((u) => u.email.toLowerCase() === emailNorm)) {
    return { error: 'Cet email est déjà utilisé.' };
  }
  const existingCarte = state.users.find((u) => u.role === 'student' && normalizeCarte(u.carteEtudiant) === carteNorm);
  if (existingCarte) {
    return { error: 'Un compte existe déjà avec ce numéro de carte étudiant. Un seul compte est autorisé par carte.' };
  }

  const user = {
    id: uid('u'),
    nom: nom.trim(),
    email: emailNorm,
    password,
    role: 'student',
    groupeId,
    carteEtudiant: carteNorm,
    cartePhotoName: cartePhotoName || null,
    // Same photo used for profile and student card (as requested)
    photoDataUrl: cartePhotoDataUrl || null,
    cartePhotoDataUrl: cartePhotoDataUrl || null,
    carteVerifiee: true, // demo verification: numéro validé + carte enregistrée
    fcmToken: 'fcm_new',
  };
  state.users.push(user);
  state.session = { userId: user.id };
  save();
  return { user: sanitize(user) };
}

export function logout() {
  state.session = null;
  save();
}

export function currentUser() {
  if (!state.session) return null;
  const u = state.users.find((x) => x.id === state.session.userId);
  return u ? sanitize(u) : null;
}

function sanitize(u) {
  const { password, ...rest } = u;
  return rest;
}

export function updateProfile(userId, patch) {
  const idx = state.users.findIndex((u) => u.id === userId);
  if (idx === -1) return { error: 'Utilisateur introuvable.' };
  const user = state.users[idx];

  if (patch.email && patch.email.trim().toLowerCase() !== user.email.toLowerCase()) {
    const emailNorm = patch.email.trim().toLowerCase();
    if (state.users.some((u) => u.id !== userId && u.email.toLowerCase() === emailNorm)) {
      return { error: 'Cet email est déjà utilisé.' };
    }
    user.email = emailNorm;
  }
  if (typeof patch.nom === 'string' && patch.nom.trim()) user.nom = patch.nom.trim();
  if (typeof patch.phone === 'string') user.phone = patch.phone.trim();
  if (typeof patch.bio === 'string') user.bio = patch.bio.trim().slice(0, 200);

  // Photo sync rule: profile photo and carte etudiant photo must be the same.
  if (patch.photoDataUrl !== undefined) {
    user.photoDataUrl = patch.photoDataUrl || null;
    user.cartePhotoDataUrl = patch.photoDataUrl || null;
    if (patch.photoDataUrl) user.carteVerifiee = true;
  }
  if (patch.photoDataUrl === null) {
    // keep carteVerifiee as-is, but photos cleared together
    user.photoDataUrl = null;
    user.cartePhotoDataUrl = null;
  }

  // allow explicit carte number update only if not taken by someone else
  if (typeof patch.carteEtudiant === 'string' && user.role === 'student') {
    const carteNorm = normalizeCarte(patch.carteEtudiant);
    if (!carteNorm) return { error: 'Le numéro de carte étudiant est obligatoire.' };
    if (!/^[A-Z0-9-]{6,20}$/.test(carteNorm)) return { error: 'Numéro de carte étudiant invalide.' };
    const exists = state.users.find((u) => u.id !== userId && u.role === 'student' && normalizeCarte(u.carteEtudiant) === carteNorm);
    if (exists) return { error: 'Ce numéro de carte étudiant est déjà utilisé par un autre compte.' };
    user.carteEtudiant = carteNorm;
  }

  state.users[idx] = user;
  save();
  return { user: sanitize(user) };
}

// --- notifications ---
export function pushNotification({ title, body, target, targetGroupId, kind }) {
  const notif = {
    id: uid('n'),
    title,
    body,
    target, // 'all' | 'group' | 'user'
    targetGroupId: targetGroupId || null,
    kind, // 'seance' | 'examen' | 'annonce' | 'rappel'
    date: new Date().toISOString(),
    readBy: [],
  };
  state.notifications.unshift(notif);
  save();
  return notif;
}

export function getNotificationsForUser(user) {
  if (!user) return [];
  return state.notifications.filter((n) => {
    if (n.target === 'all') return true;
    if (n.target === 'group' && user.groupeId && n.targetGroupId === user.groupeId) return true;
    if (n.target === 'user' && n.targetUserId === user.id) return true;
    return false;
  });
}

export function markNotifRead(notifId, userId) {
  const n = state.notifications.find((x) => x.id === notifId);
  if (n && !n.readBy.includes(userId)) { n.readBy.push(userId); save(); }
}

export function markAllNotifsRead(userId) {
  state.notifications.forEach((n) => { if (!n.readBy.includes(userId)) n.readBy.push(userId); });
  save();
}

// --- generic helpers ---
export function getGroups() { return state.groups; }
export function getRooms() { return state.rooms; }
export function getGroup(id) { return state.groups.find((g) => g.id === id); }
export function getRoom(id) { return state.rooms.find((r) => r.id === id); }

// --- seances ---
export function getSeances(filter = {}) {
  let list = [...state.seances];
  if (filter.groupeId) list = list.filter((s) => s.groupeId === filter.groupeId);
  if (filter.jour) list = list.filter((s) => s.jour === filter.jour);
  return list.sort((a, b) => (a.date + a.debut).localeCompare(b.date + b.debut));
}

export function saveSeance(data, editor) {
  // conflict check: same room, same date, overlapping time, not cancelled, different id
  const conflict = state.seances.find((s) =>
    s.id !== data.id &&
    s.salleId === data.salleId &&
    s.date === data.date &&
    s.statut !== 'annule' &&
    timesOverlap(s.debut, s.fin, data.debut, data.fin)
  );
  if (conflict) return { error: `Conflit : la salle est déjà occupée par "${conflict.matiere}" (${conflict.debut}-${conflict.fin}).` };
  // also check exam conflict
  const examConflict = state.examens.find((e) =>
    e.salleId === data.salleId && e.date === data.date && timesOverlap(e.debut, e.fin, data.debut, data.fin)
  );
  if (examConflict) return { error: `Conflit : un examen "${examConflict.matiere}" occupe cette salle sur ce créneau.` };

  if (data.id) {
    const idx = state.seances.findIndex((s) => s.id === data.id);
    if (idx === -1) return { error: 'Séance introuvable.' };
    const before = state.seances[idx];
    state.seances[idx] = { ...before, ...data };
    save();
    const action = data.statut === 'annule' ? 'annulé' : 'modifié';
    pushNotification({
      title: `Cours ${action}`,
      body: `${data.matiere} (${data.jour} ${data.debut}-${data.fin}) a été ${action}.`,
      target: 'group',
      targetGroupId: data.groupeId,
      kind: 'seance',
    });
    return { item: state.seances[idx] };
  } else {
    const item = { ...data, id: uid('s') };
    state.seances.push(item);
    save();
    pushNotification({
      title: 'Nouveau cours ajouté',
      body: `${item.matiere} — ${item.jour} ${item.debut}-${item.fin}, salle ${getRoom(item.salleId)?.nom || ''}.`,
      target: 'group',
      targetGroupId: item.groupeId,
      kind: 'seance',
    });
    return { item };
  }
}

export function deleteSeance(id) {
  const s = state.seances.find((x) => x.id === id);
  state.seances = state.seances.filter((x) => x.id !== id);
  if (s) {
    pushNotification({ title: 'Cours supprimé', body: `${s.matiere} (${s.jour} ${s.debut}-${s.fin}) a été supprimé.`, target: 'group', targetGroupId: s.groupeId, kind: 'seance' });
  }
  save();
}

// --- examens ---
export function getExamens(filter = {}) {
  let list = [...state.examens];
  if (filter.groupeId) list = list.filter((e) => e.groupeId === filter.groupeId);
  return list.sort((a, b) => (a.date + a.debut).localeCompare(b.date + b.debut));
}

export function saveExamen(data) {
  const conflict = state.examens.find((e) =>
    e.id !== data.id && e.salleId === data.salleId && e.date === data.date && timesOverlap(e.debut, e.fin, data.debut, data.fin)
  );
  if (conflict) return { error: `Conflit : la salle est déjà réservée pour l'examen "${conflict.matiere}".` };
  const seanceConflict = state.seances.find((s) =>
    s.salleId === data.salleId && s.date === data.date && s.statut !== 'annule' && timesOverlap(s.debut, s.fin, data.debut, data.fin)
  );
  if (seanceConflict) return { error: `Conflit : une séance "${seanceConflict.matiere}" occupe cette salle sur ce créneau.` };

  if (data.id) {
    const idx = state.examens.findIndex((e) => e.id === data.id);
    if (idx === -1) return { error: 'Examen introuvable.' };
    state.examens[idx] = { ...state.examens[idx], ...data };
    save();
    pushNotification({ title: 'Examen modifié', body: `${data.matiere} — ${formatDate(data.date)} ${data.debut}-${data.fin}.`, target: 'group', targetGroupId: data.groupeId, kind: 'examen' });
    return { item: state.examens[idx] };
  } else {
    const item = { ...data, id: uid('e') };
    state.examens.push(item);
    save();
    pushNotification({ title: 'Nouvel examen planifié', body: `${item.matiere} — ${formatDate(item.date)} ${item.debut}-${item.fin}, salle ${getRoom(item.salleId)?.nom || ''}.`, target: 'group', targetGroupId: item.groupeId, kind: 'examen' });
    return { item };
  }
}

export function deleteExamen(id) {
  const e = state.examens.find((x) => x.id === id);
  state.examens = state.examens.filter((x) => x.id !== id);
  if (e) pushNotification({ title: 'Examen annulé', body: `${e.matiere} (${formatDate(e.date)}) a été annulé.`, target: 'group', targetGroupId: e.groupeId, kind: 'examen' });
  save();
}

// --- annonces ---
export function getAnnonces(filter = {}) {
  let list = [...state.annonces];
  if (filter.groupeId) {
    list = list.filter((a) => a.cible === 'all' || a.cible === filter.groupeId);
  }
  return list.sort((a, b) => b.date.localeCompare(a.date));
}

export function saveAnnonce(data, author) {
  const item = {
    id: uid('a'),
    titre: data.titre,
    texte: data.texte,
    categorie: data.categorie,
    cible: data.cible,
    auteurId: author.id,
    auteurNom: author.nom,
    date: new Date().toISOString(),
  };
  state.annonces.unshift(item);
  save();
  pushNotification({
    title: 'Nouvelle annonce',
    body: item.titre,
    target: item.cible === 'all' ? 'all' : 'group',
    targetGroupId: item.cible === 'all' ? null : item.cible,
    kind: 'annonce',
  });
  return { item };
}

export function deleteAnnonce(id) {
  state.annonces = state.annonces.filter((a) => a.id !== id);
  save();
}

// --- rooms & groups CRUD ---
export function saveRoom(data) {
  if (data.id) {
    const idx = state.rooms.findIndex((r) => r.id === data.id);
    if (idx >= 0) state.rooms[idx] = { ...state.rooms[idx], ...data };
  } else {
    state.rooms.push({ ...data, id: uid('r') });
  }
  save();
}
export function deleteRoom(id) { state.rooms = state.rooms.filter((r) => r.id !== id); save(); }

export function saveGroup(data) {
  if (data.id) {
    const idx = state.groups.findIndex((g) => g.id === data.id);
    if (idx >= 0) state.groups[idx] = { ...state.groups[idx], ...data };
  } else {
    state.groups.push({ ...data, id: uid('g') });
  }
  save();
}
export function deleteGroup(id) { state.groups = state.groups.filter((g) => g.id !== id); save(); }

// --- free rooms ---
export function getFreeRooms({ date, debut, fin }) {
  return state.rooms.filter((room) => {
    const seanceBusy = state.seances.some((s) => s.salleId === room.id && s.date === date && s.statut !== 'annule' && timesOverlap(s.debut, s.fin, debut, fin));
    const examBusy = state.examens.some((e) => e.salleId === room.id && e.date === date && timesOverlap(e.debut, e.fin, debut, fin));
    return !seanceBusy && !examBusy;
  });
}

// --- utils ---
export function timesOverlap(aStart, aEnd, bStart, bEnd) {
  return aStart < bEnd && bStart < aEnd;
}

export function formatDate(isoDate) {
  if (!isoDate) return '';
  const d = new Date(isoDate + 'T00:00:00');
  return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
}

export function formatDateShort(isoDate) {
  if (!isoDate) return '';
  const d = new Date(isoDate + 'T00:00:00');
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

export function formatDateTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

export function relativeDay(isoDate) {
  const today = todayISO(0);
  const tomorrow = todayISO(1);
  if (isoDate === today) return "Aujourd'hui";
  if (isoDate === tomorrow) return 'Demain';
  return formatDate(isoDate);
}

export function isToday(isoDate) {
  return isoDate === todayISO(0);
}

export function isTomorrow(isoDate) {
  return isoDate === todayISO(1);
}

export function getTodayISO() { return todayISO(0); }

// --- cours / exercices (prof) ---
export function getCours(filter = {}) {
  let list = [...(state.cours || [])];
  if (filter.groupeId) list = list.filter((c) => c.groupeId === filter.groupeId);
  if (filter.type) list = list.filter((c) => c.type === filter.type);
  if (filter.auteurId) list = list.filter((c) => c.auteurId === filter.auteurId);
  return list.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
}

export function saveCours(data, author) {
  if (!state.cours) state.cours = [];
  const item = {
    id: uid('c'),
    groupeId: data.groupeId,
    titre: (data.titre || '').trim(),
    type: data.type || 'cours',
    matiere: (data.matiere || '').trim(),
    description: (data.description || '').trim(),
    lien: (data.lien || '').trim(),
    fichierNom: data.fichierNom || '',
    auteurId: author.id,
    auteurNom: author.nom,
    date: new Date().toISOString(),
  };
  state.cours.unshift(item);
  save();
  pushNotification({
    title: item.type === 'exercice' ? 'Nouvel exercice publié' : 'Nouveau cours publié',
    body: `${item.matiere ? item.matiere + ' — ' : ''}${item.titre}`,
    target: 'group',
    targetGroupId: item.groupeId,
    kind: 'annonce',
  });
  return { item };
}

export function deleteCours(id) {
  if (!state.cours) state.cours = [];
  state.cours = state.cours.filter((c) => c.id !== id);
  save();
}

// --- group chat ---
export function getMessages(groupeId) {
  if (!state.messages) state.messages = [];
  return state.messages
    .filter((m) => m.groupeId === groupeId)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export function sendMessage({ groupeId, author, text }) {
  if (!state.messages) state.messages = [];
  const clean = (text || '').trim();
  if (!clean) return { error: 'Le message est vide.' };
  const msg = {
    id: uid('m'),
    groupeId,
    authorId: author.id,
    authorName: author.nom,
    authorRole: author.role,
    text: clean.slice(0, 1000),
    createdAt: new Date().toISOString(),
  };
  state.messages.push(msg);
  save();
  return { item: msg };
}

// --- exam reminders (simulated "tache du soir") ---
export function ensureExamReminders() {
  const today = todayISO(0);
  const tomorrow = todayISO(1);
  const tomorrowExams = state.examens.filter((e) => e.date === tomorrow);
  let changed = false;
  for (const exam of tomorrowExams) {
    const exists = state.notifications.some((n) => n.kind === 'rappel' && n.examId === exam.id);
    if (!exists) {
      state.notifications.unshift({
        id: uid('n'),
        title: 'Rappel : examen demain',
        body: `${exam.matiere} — demain ${exam.debut}-${exam.fin} en ${getRoom(exam.salleId)?.nom || 'salle à confirmer'}.`,
        target: 'group',
        targetGroupId: exam.groupeId,
        kind: 'rappel',
        examId: exam.id,
        date: new Date().toISOString(),
        readBy: [],
      });
      changed = true;
    }
  }
  if (changed) save();
}

// --- "AI" assistant (local, data-driven) ---
export function askAssistant(question, user) {
  const q = question.toLowerCase();
  const groupeId = user?.groupeId || 'g1';
  const group = getGroup(groupeId);
  const seances = getSeances({ groupeId });
  const examens = getExamens({ groupeId });
  const annonces = getAnnonces({ groupeId });
  const today = todayISO(0);

  // next exam
  if (q.match(/examen|exam/)) {
    const upcoming = examens.filter((e) => e.date >= today);
    if (upcoming.length === 0) return `Vous n'avez aucun examen à venir pour le groupe ${group?.nom || ''}.`;
    if (q.match(/prochain/)) {
      const e = upcoming[0];
      return `Votre prochain examen est **${e.matiere}** le ${formatDate(e.date)} de ${e.debut} à ${e.fin} en ${getRoom(e.salleId)?.nom || 'salle à confirmer'}.`;
    }
    const lines = upcoming.slice(0, 5).map((e) => `- **${e.matiere}** : ${formatDate(e.date)}, ${e.debut}-${e.fin} (${getRoom(e.salleId)?.nom || '?'})`);
    return `Voici vos prochains examens (${group?.nom || ''}) :\n${lines.join('\n')}`;
  }

  // timetable / cours / aujourd'hui
  if (q.match(/cours|emploi|seance|séance|aujourd|demain|lundi|mardi|mercredi|jeudi|vendredi|samedi/)) {
    let targetDate = today;
    let label = "aujourd'hui";
    if (q.match(/demain/)) { targetDate = todayISO(1); label = 'demain'; }
    const dayMap = { lundi: 'Lundi', mardi: 'Mardi', mercredi: 'Mercredi', jeudi: 'Jeudi', vendredi: 'Vendredi', samedi: 'Samedi' };
    for (const [k, v] of Object.entries(dayMap)) { if (q.includes(k)) { label = v.toLowerCase(); const found = seances.find(s => s.jour === v && s.date >= today); targetDate = found ? found.date : targetDate; } }

    // if asking generally
    if (q.match(/emploi|semaine/)) {
      const active = seances.filter(s => s.statut !== 'annule');
      if (active.length === 0) return `Aucune séance trouvée pour ${group?.nom || 'votre groupe'}.`;
      const byDay = {};
      active.forEach(s => { (byDay[s.jour] = byDay[s.jour] || []).push(s); });
      const order = ['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
      const lines = order.filter(d => byDay[d]).map(d => `**${d}**\n` + byDay[d].map(s => `  - ${s.debut}-${s.fin} · ${s.matiere} (${getRoom(s.salleId)?.nom || '?'})${s.statut === 'deplace' ? ' _[déplacé]_' : ''}`).join('\n'));
      return `Emploi du temps — ${group?.nom || ''} :\n\n${lines.join('\n\n')}`;
    }

    const daySeances = seances.filter((s) => s.date === targetDate && s.statut !== 'annule').sort((a,b)=>a.debut.localeCompare(b.debut));
    if (daySeances.length === 0) return `Vous n'avez aucun cours ${label} (${formatDate(targetDate)}).`;
    const lines = daySeances.map((s) => `- ${s.debut}-${s.fin} · **${s.matiere}** avec ${s.enseignant} (${getRoom(s.salleId)?.nom || '?'})`);
    return `Vos cours ${label} (${formatDate(targetDate)}) :\n${lines.join('\n')}`;
  }

  // salle libre
  if (q.match(/salle|libre/)) {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2,'0');
    const mm = String(now.getMinutes()).padStart(2,'0');
    const debut = q.match(/(\d{1,2})[h:](\d{2})/) ? `${q.match(/(\d{1,2})[h:](\d{2})/)[1].padStart(2,'0')}:${q.match(/(\d{1,2})[h:](\d{2})/)[2]}` : `${hh}:${mm}`;
    const endH = String(Math.min(23, parseInt(debut.slice(0,2),10)+2)).padStart(2,'0');
    const fin = `${endH}:${debut.slice(3,5)}`;
    const free = getFreeRooms({ date: today, debut, fin });
    if (free.length === 0) return `Aucune salle libre trouvée aujourd'hui sur le créneau ${debut}-${fin}.`;
    return `Salles libres aujourd'hui (${debut}-${fin}) :\n${free.map(r => `- **${r.nom}** (${r.batiment}, ${r.capacite} places)`).join('\n')}\n\n_Vous pouvez affiner la recherche dans l'onglet Salles libres._`;
  }

  // annonces
  if (q.match(/annonce|nouvelle|info/)) {
    const latest = annonces.slice(0, 3);
    if (latest.length === 0) return "Aucune annonce pour le moment.";
    return `Dernières annonces :\n${latest.map(a => `- **${a.titre}** (${a.categorie}) — ${formatDateTime(a.date)}`).join('\n')}`;
  }

  // greeting / help
  if (q.match(/bonjour|salut|hello|aide|help|quoi/)) {
    return `Bonjour ${user?.nom ? user.nom.split(' ')[0] : ''} 👋 Je suis l'assistant Mon Campus. Je peux vous aider avec :\n- **Votre prochain examen** (ex: "mon prochain examen")\n- **Vos cours** (ex: "mes cours aujourd'hui", "emploi du temps")\n- **Les salles libres** (ex: "salle libre à 14h")\n- **Les annonces** (ex: "dernières annonces")\n\nPosez-moi une question !`;
  }

  return `Je peux vous renseigner sur vos **cours**, vos **examens**, les **salles libres** et les **annonces**. Essayez par exemple : "Quel est mon prochain examen ?" ou "Quelles salles sont libres à 10h ?"`;
}
