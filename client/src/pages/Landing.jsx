import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../auth.jsx';
import { useFetch } from '../useFetch.js';
import { api } from '../api.js';
import { when } from '../format.js';

export default function Landing() {
  const { user } = useAuth();
  const slots = useFetch('/aarti/slots');
  const news = useFetch('/announcements');
  const [msg, setMsg] = useState('');

  const book = async (id) => {
    if (!user) return setMsg('Log in to book a seat');
    try { await api(`/aarti/slots/${id}/book`, { method: 'POST' }); setMsg('Booked. See you at the aarti.'); slots.reload(); }
    catch (e) { setMsg(e.message); }
  };

  return (
    <main className="page">
      <section className="hero">
        <h1>श्री राम जन्मभूमि मन्दिर</h1>
        <p>Walk through a 3D model of the Ayodhya Ram Mandir, light a diya with your prayer, and book a seat for the next aarti.</p>
        <div className="row">
          <Link className="btn primary" to="/temple">Enter the temple</Link>
          {!user && <Link className="btn" to="/register">Create an account</Link>}
        </div>
      </section>

      <section className="grid2">
        <div className="card">
          <h2>Upcoming aarti</h2>
          {slots.error && <p className="err">{slots.error}</p>}
          {slots.data?.length === 0 && <p className="muted">No aarti scheduled yet.</p>}
          <ul className="list">
            {slots.data?.map((s) => (
              <li key={s.id}>
                <div><b>{s.title}</b><span className="muted">{when(s.startsAt)} · {s.capacity - s.booked} seats left</span></div>
                <button className="btn small" disabled={s.booked >= s.capacity} onClick={() => book(s.id)}>Book</button>
              </li>
            ))}
          </ul>
          {msg && <p className="note">{msg}</p>}
        </div>
        <div className="card">
          <h2>Announcements</h2>
          {news.data?.length === 0 && <p className="muted">Nothing new.</p>}
          {news.data?.map((a) => (<article key={a._id} className="news"><b>{a.title}</b><p>{a.body}</p></article>))}
        </div>
      </section>
    </main>
  );
}
