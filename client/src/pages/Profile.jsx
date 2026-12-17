import { useAuth } from '../auth.jsx';
import { useFetch } from '../useFetch.js';
import { api } from '../api.js';
import { when } from '../format.js';

export default function Profile() {
  const { user } = useAuth();
  const diyas = useFetch('/diyas/mine');
  const bookings = useFetch('/aarti/bookings/mine');

  const remove = async (id) => { await api(`/diyas/${id}`, { method: 'DELETE' }); diyas.reload(); };
  const cancel = async (slotId) => { await api(`/aarti/slots/${slotId}/book`, { method: 'DELETE' }); bookings.reload(); };

  return (
    <main className="page">
      <h1 className="title">Namaste, {user.name}</h1>
      <section className="grid2">
        <div className="card">
          <h2>My diyas</h2>
          {diyas.data?.length === 0 && <p className="muted">You haven't lit a diya yet.</p>}
          <ul className="list">
            {diyas.data?.map((d) => (
              <li key={d.id}>
                <div><b>{d.prayer || 'A silent prayer'}</b><span className="muted">{when(d.createdAt)} · {d.isPublic ? 'public' : 'private'}</span></div>
                <button className="btn small" onClick={() => remove(d.id)}>Remove</button>
              </li>
            ))}
          </ul>
        </div>
        <div className="card">
          <h2>My aarti bookings</h2>
          {bookings.data?.length === 0 && <p className="muted">No bookings yet.</p>}
          <ul className="list">
            {bookings.data?.map((b) => (
              <li key={b.id}>
                <div><b>{b.title}</b><span className="muted">{when(b.startsAt)}</span></div>
                <button className="btn small" onClick={() => cancel(b.slotId)}>Cancel</button>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
