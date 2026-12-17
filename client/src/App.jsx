import { Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import Landing from './pages/Landing.jsx';
import AuthPage from './pages/AuthPage.jsx';
import { lazy, Suspense } from 'react';
const Temple = lazy(() => import('./pages/Temple.jsx'));
import Profile from './pages/Profile.jsx';
import Admin from './pages/Admin.jsx';

function Guard({ children, admin }) {
  const { user, ready } = useAuth();
  const loc = useLocation();
  if (!ready) return null;
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname }} replace />;
  if (admin && user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
}

function Nav() {
  const { user, logout } = useAuth();
  return (
    <header className="nav">
      <Link to="/" className="brand">वर्चुअल मन्दिर</Link>
      <nav>
        <Link to="/temple">Temple</Link>
        {user && <Link to="/me">My diyas</Link>}
        {user?.role === 'admin' && <Link to="/admin">Admin</Link>}
        {user ? <button className="link" onClick={logout}>Log out</button> : <Link to="/login">Log in</Link>}
      </nav>
    </header>
  );
}

export default function App() {
  const { pathname } = useLocation();
  return (
    <>
      {pathname !== '/temple' && <Nav />}
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="/temple" element={<Suspense fallback={<p className="page">Building the temple…</p>}><Temple /></Suspense>} />
        <Route path="/me" element={<Guard><Profile /></Guard>} />
        <Route path="/admin" element={<Guard admin><Admin /></Guard>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
