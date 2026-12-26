import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { Field, Input, ImageField, ListEditor, Notice } from '../ui.jsx';

const blank = () => ({ id: '', title: '', body: '', image: '', buttonText: '', buttonUrl: '', startsAt: '', endsAt: '', active: false });
const localTime = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
};

export default function PopupsAdmin() {
  const [items, setItems] = useState(null);
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { api.getPopups().then((r) => setItems(r.items)).catch((e) => setNotice({ type: 'error', text: e.message })); }, []);

  async function save(e) {
    e.preventDefault(); setBusy(true); setNotice(null);
    try { const result = await api.savePopups(items); setItems(result.items); setNotice({ type: 'ok', text: 'Pop-ups saved.' }); }
    catch (err) { setNotice({ type: 'error', text: err.message }); }
    finally { setBusy(false); }
  }
  if (!items) return <><h1>Pop-ups</h1><Notice notice={notice} />{!notice && <p>Loading…</p>}</>;
  return (
    <form onSubmit={save}>
      <div className="ad-head"><h1>Pop-ups</h1><button type="button" className="ad-btn" onClick={() => setItems([...items, blank()])}>+ Add pop-up</button></div>
      <p className="ad-hint">Create offer announcements, set an optional display window, and switch each pop-up on or off. Visitors see each active offer once per browser session.</p>
      <Notice notice={notice} />
      <ListEditor items={items} onChange={setItems} blank={blank} addLabel="Add pop-up" render={(p, set) => (
        <div className="ad-form">
          <Field label="Offer heading"><Input value={p.title} onChange={(v) => set({ ...p, title: v })} maxLength={120} required /></Field>
          <Field label="Offer text"><Input area rows={4} value={p.body} onChange={(v) => set({ ...p, body: v })} maxLength={2000} /></Field>
          <ImageField label="Offer image" value={p.image} onChange={(v) => set({ ...p, image: v })} />
          <Field label="Button text"><Input value={p.buttonText} onChange={(v) => set({ ...p, buttonText: v })} maxLength={60} /></Field>
          <Field label="Button link" hint="Use a site path such as /contact or a full HTTPS link."><Input value={p.buttonUrl} onChange={(v) => set({ ...p, buttonUrl: v })} maxLength={500} /></Field>
          <Field label="Starts at (optional)"><Input type="datetime-local" value={localTime(p.startsAt)} onChange={(v) => set({ ...p, startsAt: v ? new Date(v).toISOString() : '' })} /></Field>
          <Field label="Ends at (optional)"><Input type="datetime-local" value={localTime(p.endsAt)} onChange={(v) => set({ ...p, endsAt: v ? new Date(v).toISOString() : '' })} /></Field>
          <label className="ad-check"><input type="checkbox" checked={p.active === true} onChange={(e) => set({ ...p, active: e.target.checked })} /> Show this pop-up when its dates allow</label>
        </div>
      )} />
      <div className="ad-bar"><button className="ad-btn" disabled={busy}>{busy ? 'Saving…' : 'Save pop-ups'}</button></div>
    </form>
  );
}
