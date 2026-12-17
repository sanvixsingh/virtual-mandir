import { useState } from 'react';
import { useFetch } from '../useFetch.js';
import { api } from '../api.js';
import { when } from '../format.js';

export default function Admin() {
  const stats = useFetch('/admin/stats');
  const slots = useFetch('/aarti/slots');
  const news = useFetch('/announcements');
  const [slot, setSlot] = useState({ title: 'Sandhya aarti', startsAt: '', capacity: 40 });
  const [post, setPost] = useState({ title: '', body: '' });
  const [err, setErr] = useState('');

  const run = (fn) => async (e) => { e?.preventDefault(); setErr(''); try { await fn(); } catch (x) { setErr(x.message); } };
  const addSlot = run(async () => { await api('/aarti/slots', { method: 'POST', body: { ...slot, startsAt: new Date(slot.startsAt) } }); slots.reload(); });
  const addPost = run(async () => { await api('/announcements', { method: 'POST', body: post }); setPost({ title: '', body: '' }); news.reload(); });

  return (
    <main className="page">
      <h1 className="title">Admin</h1>
      <div className="stats">
        {['users', 'diyas', 'bookings'].map((k) => (<div key={k} className="card stat"><b>{stats.data?.[k] ?? '–'}</b><span>{k}</span></div>))}
      </div>
      {err && <p className="err">{err}</p>}
      <section className="grid2">
        <div className="card">
          <h2>Aarti slots</h2>
          <form className="form inline" onSubmit={addSlot}>
            <input value={slot.title} onChange={(e) => setSlot({ ...slot, title: e.target.value })} placeholder="Title" required />
            <input type="datetime-local" value={slot.startsAt} onChange={(e) => setSlot({ ...slot, startsAt: e.target.value })} required />
            <input type="number" min="1" value={slot.capacity} onChange={(e) => setSlot({ ...slot, capacity: +e.target.value })} />
            <button className="btn primary">Add slot</button>
          </form>
          <ul className="list">
            {slots.data?.map((s) => (
              <li key={s.id}>
                <div><b>{s.title}</b><span className="muted">{when(s.startsAt)} · {s.booked}/{s.capacity} booked</span></div>
                <button className="btn small" onClick={run(async () => { await api(`/aarti/slots/${s.id}`, { method: 'DELETE' }); slots.reload(); })}>Delete</button>
              </li>
            ))}
          </ul>
        </div>
        <div className="card">
          <h2>Announcements</h2>
          <form className="form" onSubmit={addPost}>
            <input value={post.title} onChange={(e) => setPost({ ...post, title: e.target.value })} placeholder="Title" required maxLength={80} />
            <textarea value={post.body} onChange={(e) => setPost({ ...post, body: e.target.value })} placeholder="Message" rows={3} />
            <button className="btn primary">Post</button>
          </form>
          <ul className="list">
            {news.data?.map((a) => (
              <li key={a._id}>
                <div><b>{a.title}</b><span className="muted">{a.body}</span></div>
                <button className="btn small" onClick={run(async () => { await api(`/announcements/${a._id}`, { method: 'DELETE' }); news.reload(); })}>Delete</button>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
