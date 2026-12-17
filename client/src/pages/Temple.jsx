import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { mountTemple } from '../temple/scene.js';
import hud from '../temple/hud.html?raw';
import '../temple/temple.css';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';

export default function Temple() {
  const root = useRef(null);
  const temple = useRef(null);
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [prayer, setPrayer] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [err, setErr] = useState('');

  const loadDiyas = () => api('/diyas').then((list) => temple.current?.setUserDiyas(list)).catch(() => {});

  useEffect(() => {
    temple.current = mountTemple(root.current);
    loadDiyas();
    return () => temple.current.dispose();
  }, []);

  const light = async (e) => {
    e.preventDefault(); setErr('');
    try {
      const d = await api('/diyas', { method: 'POST', body: { prayer, isPublic } });
      setOpen(false); setPrayer('');
      await loadDiyas();
      temple.current.goTo(d.x + 6, d.z, Math.PI / 2);
      temple.current.toast('Your diya is lit in the courtyard');
    } catch (e) { setErr(e.message); }
  };

  return (
    <>
      <div className="temple intro" ref={root} dangerouslySetInnerHTML={{ __html: hud }} />
      <div className="temple-bar">
        <Link className="btn small" to="/">Home</Link>
        {user
          ? <button className="btn small primary" onClick={() => setOpen(true)}>Light a diya</button>
          : <Link className="btn small primary" to="/login" state={{ from: '/temple' }}>Log in to light a diya</Link>}
      </div>
      {open && (
        <div className="modal" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
          <form className="card form" onSubmit={light}>
            <h2>Light a diya</h2>
            <label>Your prayer (optional)<textarea value={prayer} onChange={(e) => setPrayer(e.target.value)} maxLength={140} rows={3} /></label>
            <label className="check"><input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} /> Show my prayer to others</label>
            {err && <p className="err">{err}</p>}
            <div className="row"><button className="btn primary">Light it</button><button type="button" className="btn" onClick={() => setOpen(false)}>Cancel</button></div>
          </form>
        </div>
      )}
    </>
  );
}
