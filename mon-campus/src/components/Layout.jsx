import { useEffect, useMemo, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, CalendarDays, GraduationCap, Megaphone, DoorOpen,
  Bot, User, LogOut, Bell, Menu, X, BookOpen, Building2, MessageCircle, School, Timer
} from 'lucide-react';
import { useApp } from '../App';
import * as store from '../store';
import ChatWidget from './ChatWidget';

function initials(name = '') {
  return name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('') || 'U';
}

const studentNav = [
  { to: '/', label: 'Accueil', icon: LayoutDashboard, end: true },
  { to: '/emploi-du-temps', label: 'Emploi du temps', icon: CalendarDays },
  { to: '/examens', label: 'Examens', icon: GraduationCap },
  { to: '/cours', label: 'Cours & exercices', icon: BookOpen },
  { to: '/etude', label: 'Étude / Focus', icon: Timer },
  { to: '/annonces', label: 'Annonces', icon: Megaphone },
  { to: '/chat', label: 'Chat du groupe', icon: MessageCircle },
  { to: '/salles-libres', label: 'Salles libres', icon: DoorOpen },
  { to: '/assistant', label: 'Assistant IA', icon: Bot },
  { to: '/campus', label: 'Campus FST', icon: School },
  { to: '/profil', label: 'Profil', icon: User },
];

const adminNav = [
  { to: '/admin', label: 'Tableau de bord', icon: LayoutDashboard, end: true },
  { to: '/admin/emploi-du-temps', label: 'Emploi du temps', icon: CalendarDays },
  { to: '/admin/examens', label: 'Examens', icon: GraduationCap },
  { to: '/admin/annonces', label: 'Annonces', icon: Megaphone },
  { to: '/admin/ressources', label: 'Salles & groupes', icon: Building2 },
  { to: '/salles-libres', label: 'Salles libres', icon: DoorOpen },
  { to: '/campus', label: 'Campus FST', icon: School },
  { to: '/profil', label: 'Profil', icon: User },
];

const clubNav = [
  { to: '/admin', label: 'Tableau de bord', icon: LayoutDashboard, end: true },
  { to: '/admin/annonces', label: 'Annonces', icon: Megaphone },
  { to: '/salles-libres', label: 'Salles libres', icon: DoorOpen },
  { to: '/campus', label: 'Campus FST', icon: School },
  { to: '/profil', label: 'Profil', icon: User },
];

const profNav = [
  { to: '/prof', label: 'Cours & exercices', icon: BookOpen, end: true },
  { to: '/etude', label: 'Étude / Focus', icon: Timer },
  { to: '/chat', label: 'Chat du groupe', icon: MessageCircle },
  { to: '/campus', label: 'Campus FST', icon: School },
  { to: '/profil', label: 'Profil', icon: User },
];

const studentBottom = [
  { to: '/', label: 'Accueil', icon: LayoutDashboard, end: true },
  { to: '/emploi-du-temps', label: 'Planning', icon: CalendarDays },
  { to: '/examens', label: 'Examens', icon: GraduationCap },
  { to: '/annonces', label: 'Annonces', icon: Megaphone },
  { to: '/salles-libres', label: 'Salles', icon: DoorOpen },
];

function pageTitle(pathname, role) {
  const all = [...studentNav, ...adminNav];
  // exact/longest prefix match
  const match = all
    .filter((n) => n.end ? pathname === n.to : (pathname === n.to || pathname.startsWith(n.to + '/')))
    .sort((a, b) => b.to.length - a.to.length)[0];
  if (match) return match.label;
  if (pathname.startsWith('/admin')) return 'Tableau de bord';
  return 'Mon Campus';
}

export default function Layout() {
  const { user } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);

  const nav = user?.role === 'admin' ? adminNav : user?.role === 'club' ? clubNav : user?.role === 'prof' ? profNav : studentNav;
  const bottomNav = user?.role === 'student'
    ? studentBottom
    : user?.role === 'prof'
      ? profNav
      : (user?.role === 'club' ? clubNav.slice(0, 4) : adminNav.filter(n => ['/admin','/admin/emploi-du-temps','/admin/examens','/admin/annonces'].includes(n.to)).map(n => ({...n, label: n.label === 'Tableau de bord' ? 'Accueil' : n.label === 'Emploi du temps' ? 'Planning' : n.label})));

  const notifications = useMemo(() => store.getNotificationsForUser(user), [user, location.pathname, notifOpen]);
  const unreadCount = notifications.filter((n) => !n.readBy.includes(user?.id)).length;

  useEffect(() => { setMobileOpen(false); setNotifOpen(false); }, [location.pathname]);

  useEffect(() => {
    function onDoc(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    }
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const title = pageTitle(location.pathname, user?.role);
  const todayLabel = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  function handleLogout() {
    store.logout();
    navigate('/login');
  }

  function openNotifs() {
    const next = !notifOpen;
    setNotifOpen(next);
    if (next && user) store.markAllNotifsRead(user.id);
  }

  const roleLabel = user?.role === 'admin' ? 'Administration' : user?.role === 'club' ? 'Club' : user?.role === 'prof' ? 'Professeur' : (store.getGroup(user?.groupeId)?.nom || 'Étudiant');

  return (
    <div className="app-shell">
      {mobileOpen && <div className="sidebar-overlay" onClick={() => setMobileOpen(false)} />}
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-mark brand-mark-logo">
            <img src="/logo.png" alt="Mon Campus" />
          </div>
          <div>
            <div className="brand-name">Mon Campus</div>
            <div className="brand-sub">FST Sidi Bouzid</div>
          </div>
        </div>

        <div className="nav-section">
          <span className="nav-section-label">{user?.role === 'student' ? 'Espace étudiant' : user?.role === 'club' ? 'Espace club' : user?.role === 'prof' ? 'Espace professeur' : 'Espace admin'}</span>
          <nav className="nav-list">
            {nav.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                  {item.to === '/annonces' && user?.role === 'student' && unreadCount > 0 && (
                    <span className="nav-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-spacer" />

        <div className="sidebar-user">
          <div className={`avatar ${user?.role !== 'student' ? 'amber' : ''}`} style={{ overflow: 'hidden', padding: 0 }}>
            {user?.photoDataUrl ? <img src={user.photoDataUrl} alt={user.nom} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : initials(user?.nom)}
          </div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{user?.nom}</div>
            <div className="sidebar-user-role">{roleLabel}</div>
          </div>
          <button className="logout-btn" onClick={handleLogout} title="Se déconnecter" aria-label="Se déconnecter">
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-btn mobile-menu-btn" onClick={() => setMobileOpen((v) => !v)} aria-label="Menu">
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div style={{ minWidth: 0 }}>
              <div className="topbar-title">{title}</div>
              <div className="topbar-sub" style={{ display: 'none' }} />
            </div>
          </div>
          <div className="topbar-right">
            <div className="topbar-date" style={{ textTransform: 'capitalize' }}>{todayLabel}</div>
            <div className="notif-panel-wrap" ref={notifRef}>
              <button className="icon-btn" aria-label="Notifications" onClick={openNotifs}>
                <Bell size={20} />
                {unreadCount > 0 && <span className="notif-dot" />}
              </button>
              {notifOpen && (
                <div className="notif-panel">
                  <div className="notif-panel-header">
                    <h3>Notifications</h3>
                    <span className="tiny muted">{notifications.length} au total</span>
                  </div>
                  <div className="notif-panel-list">
                    {notifications.length === 0 ? (
                      <div className="notif-empty">Aucune notification pour le moment.</div>
                    ) : notifications.slice(0, 10).map((n) => (
                      <div key={n.id} className={`notif-item ${!n.readBy.includes(user?.id) ? 'unread' : ''}`}>
                        <span className={`notif-item-dot ${n.readBy.includes(user?.id) ? 'read' : ''}`} />
                        <div style={{ minWidth: 0 }}>
                          <div className="notif-item-title">{n.title}</div>
                          <div className="notif-item-body">{n.body}</div>
                          <div className="notif-item-time">{store.formatDateTime(n.date)}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="avatar" style={{ width: 38, height: 38, borderRadius: 11, fontSize: 13, overflow: 'hidden', padding: 0 }}>
              {user?.photoDataUrl ? <img src={user.photoDataUrl} alt={user.nom} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : initials(user?.nom)}
            </div>
          </div>
        </header>

        <main className="content">
          <Outlet />
        </main>
      </div>

      <nav className="bottom-nav">
        {bottomNav.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
              <Icon size={20} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <ChatWidget />
    </div>
  );
}
