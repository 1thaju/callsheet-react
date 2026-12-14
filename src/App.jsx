import { useEffect, useState } from 'react';
import { byTime, parseScenes, encode, decode } from './logic.js';

const empty = { date: '', location: '', call: '', scenes: [], cast: [] };

function load() {
  const shared = location.hash.startsWith('#s=');
  try {
    const raw = shared ? decode(location.hash.slice(3)) : JSON.parse(localStorage.getItem('callsheet'));
    return { shared, day: { ...empty, ...raw }, error: '' };
  } catch {
    return { shared, day: empty, error: shared ? 'This link is incomplete. Ask the sender to share it again.' : 'Could not load the saved sheet.' };
  }
}

function save(day) {
  try { localStorage.setItem('callsheet', JSON.stringify(day)); return true; }
  catch { return false; }
}

const fmt = t => {
  if (!t) return 'TBC';
  const [h, m] = t.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};

function List({ items, label, editable, onRemove }) {
  if (!items.length) return <p>None added yet.</p>;
  return [...items].sort(byTime('time')).map((item, i) => (
    <div className="row" key={i}>
      <time>{fmt(item.time)}</time>
      <span>{label(item)}</span>
      {editable && <button aria-label={`Remove ${label(item)}`} onClick={() => onRemove(item)}>✕</button>}
    </div>
  ));
}

function AddForm({ fields, button, onAdd }) {
  const submit = e => {
    e.preventDefault();
    onAdd(Object.fromEntries(new FormData(e.target)));
    e.target.reset();
  };
  return (
    <form onSubmit={submit}>
      {fields.map(([name, hint]) => <input key={name} name={name} placeholder={hint} required />)}
      <label>Time <input type="time" name="time" required /></label>
      <button>{button}</button>
    </form>
  );
}

export default function App() {
  const [initial] = useState(load);
  const [day, setDay] = useState(initial.day);
  const [message, setMessage] = useState(initial.error);
  const [paste, setPaste] = useState('');
  const [busy, setBusy] = useState(false);
  const [armed, setArmed] = useState(false);
  const editable = !initial.shared;

  useEffect(() => {
    // Skip the untouched first render so a failed load is not overwritten.
    if (editable && day !== initial.day && !save(day)) setMessage('This browser is blocking saving. Share the link to keep your sheet.');
  }, [day]);

  const set = (key, value) => setDay(d => ({ ...d, [key]: value }));
  const add = (key, rows) => setDay(d => ({ ...d, [key]: [...d[key], ...rows] }));
  const remove = (key, item) => setDay(d => ({ ...d, [key]: d[key].filter(x => x !== item) }));

  async function fill() {
    const text = paste.trim();
    if (!text) return;
    setBusy(true);
    let rows, how = 'AI';
    try {
      const r = await fetch('/api/parse', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }), signal: AbortSignal.timeout(10000) });
      if (!r.ok) throw new Error();
      rows = await r.json();
    } catch {
      rows = parseScenes(text); how = 'the basic parser';
    }
    add('scenes', rows);
    setPaste('');
    setBusy(false);
    setMessage(`Added ${rows.length} scene(s) using ${how}. Check them in the sheet.`);
  }

  async function share() {
    const url = `${location.origin}${location.pathname}#s=${encode(day)}`;
    try {
      if (navigator.share) await navigator.share({ title: 'Call sheet', url });
      else { await navigator.clipboard.writeText(url); setMessage('Link copied.'); }
    } catch (e) {
      if (e.name !== 'AbortError') setMessage(url);
    }
  }

  function clear() {
    if (!armed) return setArmed(true);
    setDay({ ...empty });
    setArmed(false);
  }

  function copy() {
    if (save(day)) location.href = location.pathname;
    else setMessage('This browser is blocking saving.');
  }

  const date = day.date
    ? new Date(`${day.date}T00:00`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    : 'Date TBC';

  return (
    <main>
      {editable && (
        <div className="edit">
          <h2>Shoot day</h2>
          <label>Date <input type="date" value={day.date} onChange={e => set('date', e.target.value)} /></label>
          <label>Location <input value={day.location} onChange={e => set('location', e.target.value)} placeholder="Fort Kochi beach" /></label>
          <label>General call <input type="time" value={day.call} onChange={e => set('call', e.target.value)} /></label>
        </div>
      )}

      <h2>Call sheet</h2>
      <div className="call">General call<b>{fmt(day.call)}</b><span>{date}, {day.location || 'location TBC'}</span></div>

      <h2>Scenes</h2>
      <List items={day.scenes} label={s => `Scene ${s.num}: ${s.desc}`} editable={editable} onRemove={x => remove('scenes', x)} />
      {editable && (
        <div className="edit">
          <AddForm fields={[['num', 'Scene number'], ['desc', 'Short description']]} button="Add scene" onAdd={s => add('scenes', [s])} />
          <label>Or paste a scene list, one per line
            <textarea rows="3" value={paste} onChange={e => setPaste(e.target.value)} placeholder="1 Sunrise walk 6:30am" />
          </label>
          <button onClick={fill} disabled={busy}>{busy ? 'Adding…' : 'Add pasted scenes'}</button>
        </div>
      )}

      <h2>Cast</h2>
      <List items={day.cast} label={c => `${c.name} as ${c.character}`} editable={editable} onRemove={x => remove('cast', x)} />
      {editable && <div className="edit"><AddForm fields={[['name', 'Name'], ['character', 'Character']]} button="Add cast member" onAdd={c => add('cast', [c])} /></div>}

      <div className="actions">
        <button onClick={share}>Share link</button>
        <button onClick={() => window.print()}>Print or save PDF</button>
        {editable ? <button onClick={clear}>{armed ? 'Tap again to clear' : 'Clear sheet'}</button> : <button onClick={copy}>Edit a copy</button>}
      </div>
      <p role="status">{message}</p>
    </main>
  );
}
