import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import * as store from './store';
import Layout from './components/Layout';
import AuthPage from './pages/Auth';
import StudentHome from './pages/student/StudentHome';
import Timetable from './pages/student/Timetable';
import Exams from './pages/student/Exams';
import Announcements from './pages/student/Announcements';
import FreeRooms from './pages/student/FreeRooms';
import Assistant from './pages/student/Assistant';
import Profile from './pages/student/Profile';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminSchedule from './pages/admin/AdminSchedule';
import AdminExams from './pages/admin/AdminExams';
import AdminAnnouncements from './pages/admin/AdminAnnouncements';
import AdminResources from './pages/admin/AdminResources';
import Campus from './pages/Campus';
import GroupChat from './pages/student/GroupChat';
import Courses from './pages/student/Courses';
import ProfCourses from './pages/prof/ProfCourses';
import StudyDashboard from './pages/student/StudyDashboard';

const AppCtx = createContext(null);
export function useApp() { return useContext(AppCtx); }

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function RequireAuth({ children, roles }) {
  const { user } = useApp();
  const location = useLocation();
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={user.role === 'student' ? '/' : user.role === 'prof' ? '/prof' : '/admin'} replace />;
  }
  return children;
}

function PublicOnly({ children }) {
  const { user } = useApp();
  if (user) return <Navigate to={user.role === 'student' ? '/' : user.role === 'prof' ? '/prof' : '/admin'} replace />;
  return children;
}

export default function App() {
  const [tick, setTick] = useState(0);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    store.ensureExamReminders();
    return store.subscribe(() => setTick((t) => t + 1));
  }, []);

  const user = store.currentUser();

  const api = useMemo(() => ({
    user,
    refresh: () => setTick((t) => t + 1),
    notify(message, type = 'success', title) {
      const id = Math.random().toString(36).slice(2);
      setToasts((ts) => [...ts, { id, message, type, title }]);
      setTimeout(() => setToasts((ts) => ts.filter((x) => x.id !== id)), 3200);
    },
  }), [user, tick]);

  return (
    <AppCtx.Provider value={api}>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route path="/login" element={<PublicOnly><AuthPage /></PublicOnly>} />

          <Route element={<RequireAuth><Layout /></RequireAuth>}>
            {/* Student */}
            <Route path="/" element={<RequireAuth roles={['student']}><StudentHome /></RequireAuth>} />
            <Route path="/emploi-du-temps" element={<RequireAuth roles={['student']}><Timetable /></RequireAuth>} />
            <Route path="/examens" element={<RequireAuth roles={['student']}><Exams /></RequireAuth>} />
            <Route path="/annonces" element={<RequireAuth roles={['student', 'club']}><Announcements /></RequireAuth>} />
            <Route path="/salles-libres" element={<RequireAuth roles={['student', 'admin', 'club']}><FreeRooms /></RequireAuth>} />
            <Route path="/assistant" element={<RequireAuth roles={['student']}><Assistant /></RequireAuth>} />
            <Route path="/cours" element={<RequireAuth roles={['student']}><Courses /></RequireAuth>} />
            <Route path="/etude" element={<RequireAuth roles={['student', 'prof']}><StudyDashboard /></RequireAuth>} />
            <Route path="/chat" element={<RequireAuth roles={['student', 'admin', 'prof']}><GroupChat /></RequireAuth>} />
            <Route path="/profil" element={<RequireAuth roles={['student', 'admin', 'club', 'prof']}><Profile /></RequireAuth>} />
            <Route path="/campus" element={<RequireAuth roles={['student', 'admin', 'club', 'prof']}><Campus /></RequireAuth>} />

            {/* Prof */}
            <Route path="/prof" element={<RequireAuth roles={['prof']}><ProfCourses /></RequireAuth>} />

            {/* Admin / Club */}
            <Route path="/admin" element={<RequireAuth roles={['admin', 'club']}><AdminDashboard /></RequireAuth>} />
            <Route path="/admin/emploi-du-temps" element={<RequireAuth roles={['admin']}><AdminSchedule /></RequireAuth>} />
            <Route path="/admin/examens" element={<RequireAuth roles={['admin']}><AdminExams /></RequireAuth>} />
            <Route path="/admin/annonces" element={<RequireAuth roles={['admin', 'club']}><AdminAnnouncements /></RequireAuth>} />
            <Route path="/admin/ressources" element={<RequireAuth roles={['admin']}><AdminResources /></RequireAuth>} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>

      <div className="toast-wrap" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.type === 'error' ? 'error' : t.type === 'success' ? 'success' : ''}`}>
            <div className="toast-body">
              {t.title && <div className="toast-title">{t.title}</div>}
              <div className={t.title ? 'toast-msg' : 'toast-title'}>{t.message}</div>
            </div>
          </div>
        ))}
      </div>
    </AppCtx.Provider>
  );
}
