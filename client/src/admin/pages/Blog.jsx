import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { Field, Input, ImageField, ListEditor, Notice } from '../ui.jsx';

const blank = () => ({ id: '', title: '', category: '', summary: '', body: '', date: new Date().toISOString().slice(0, 10), image: '', published: true });

export default function BlogAdmin() {
  const [items, setItems] = useState(null);
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { api.getBlog().then((r) => setItems(r.items)).catch((e) => setNotice({ type: 'error', text: e.message })); }, []);

  async function save(e) {
    e.preventDefault(); setBusy(true); setNotice(null);
    try {
      const result = await api.saveBlog(items);
      setItems(result.items); setNotice({ type: 'ok', text: 'Blog posts saved.' });
    } catch (err) { setNotice({ type: 'error', text: err.message }); }
    finally { setBusy(false); }
  }
  if (!items) return <><h1>Blog</h1><Notice notice={notice} />{!notice && <p>Loading…</p>}</>;
  return (
    <form onSubmit={save}>
      <div className="ad-head"><h1>Blog</h1><button type="button" className="ad-btn" onClick={() => setItems([...items, blank()])}>+ Add post</button></div>
      <p className="ad-hint">Edit post text and images, change their order, publish or unpublish, and remove posts from the public Blog page.</p>
      <Notice notice={notice} />
      <ListEditor items={items} onChange={setItems} blank={blank} addLabel="Add post" render={(p, set) => (
        <div className="ad-form">
          <Field label="Title"><Input value={p.title} onChange={(v) => set({ ...p, title: v })} maxLength={140} required /></Field>
          <Field label="Category"><Input value={p.category} onChange={(v) => set({ ...p, category: v })} maxLength={60} /></Field>
          <Field label="Summary"><Input area rows={3} value={p.summary} onChange={(v) => set({ ...p, summary: v })} maxLength={500} /></Field>
          <Field label="Article text" hint="Separate paragraphs with a blank line."><Input area rows={8} value={p.body} onChange={(v) => set({ ...p, body: v })} maxLength={4000} /></Field>
          <Field label="Publication date"><Input type="date" value={p.date} onChange={(v) => set({ ...p, date: v })} /></Field>
          <ImageField label="Cover image" value={p.image} onChange={(v) => set({ ...p, image: v })} />
          <label className="ad-check"><input type="checkbox" checked={p.published !== false} onChange={(e) => set({ ...p, published: e.target.checked })} /> Published on the site</label>
        </div>
      )} />
      <div className="ad-bar"><button className="ad-btn" disabled={busy}>{busy ? 'Saving…' : 'Save blog'}</button></div>
    </form>
  );
}
