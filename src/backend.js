// Liga o app ao banco (Supabase / backend do Lovable). O app só conhece db, user e assets.

// Cache local da tabela "records", com avisos em tempo real.
export async function createDb(sb, onDown) {
  const rows = new Map(), listeners = new Set();
  const fire = () => listeners.forEach((f) => f());
  async function load() {
    const fresh = new Map();
    for (let from = 0; ; from += 1000) {
      const { data, error } = await sb.from('records').select('path,data').order('path').range(from, from + 999);
      if (error) throw error;
      data.forEach((r) => fresh.set(r.path, r.data));
      if (data.length < 1000) break;
    }
    rows.clear();
    fresh.forEach((v, k) => rows.set(k, v));
    fire();
  }
  const reload = () => load().catch(() => onDown());
  const channel = sb.channel('records')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'records' }, (p) => {
      if (p.eventType === 'DELETE') rows.delete(p.old.path);
      else rows.set(p.new.path, p.new.data);
      fire();
    })
    .subscribe((s) => { if (s === 'SUBSCRIBED') reload(); });
  const onShow = () => { if (document.visibilityState === 'visible') reload(); };
  document.addEventListener('visibilitychange', onShow);
  await load();

  const snap = (path) => ({
    id: path.split('/').pop(), exists: rows.has(path), metadata: { fromCache: false },
    data: () => (rows.has(path) ? structuredClone(rows.get(path)) : undefined),
  });
  const merge = (a, b) => {
    const out = { ...a };
    for (const k in b) out[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) ? merge(out[k] || {}, b[k]) : b[k];
    return out;
  };
  const watch = (f) => { listeners.add(f); queueMicrotask(f); return () => listeners.delete(f); };
  // Lê do servidor antes de gravar, para não sobrescrever o que outro aparelho salvou.
  async function read(path) {
    const { data, error } = await sb.from('records').select('data').eq('path', path).maybeSingle();
    if (error) throw error;
    if (data) rows.set(path, data.data); else rows.delete(path);
    return snap(path);
  }
  async function set(path, data) {
    const { error } = await sb.from('records').upsert({ path, data });
    if (error) throw error;
    rows.set(path, data);
    fire();
  }
  const children = (c) => [...rows.keys()].filter((k) => k.startsWith(c + '/') && !k.slice(c.length + 1).includes('/')).map(snap);
  return {
    doc: (path) => ({
      get: () => read(path),
      set: (d) => set(path, d),
      async update(d) {
        const s = await read(path);
        if (!s.exists) throw new Error('Este registro não existe mais.');
        await set(path, merge(s.data(), d));
      },
      async delete() {
        const { data, error } = await sb.from('records').delete().eq('path', path).select('path');
        if (error) throw error;
        if (!data.length) throw new Error('Não foi possível apagar este registro.');
        rows.delete(path);
        fire();
        if (path.startsWith('members/')) {
          const r = await sb.from('participants').delete().eq('user_id', path.split('/')[1]);
          if (r.error) throw r.error;
        }
      },
      onSnapshot: (next) => watch(() => next(snap(path))),
    }),
    collection: (c) => ({ onSnapshot: (next) => watch(() => next({ docs: children(c), metadata: { fromCache: false } })) }),
    close() { document.removeEventListener('visibilitychange', onShow); sb.removeChannel(channel); },
  };
}

// Fotos em bucket privado; os endereços assinados valem 1 hora.
export function createAssets(sb, uid) {
  const urls = new Map(), wanted = new Set();
  let timer, ready = () => {};
  async function flush() {
    timer = 0;
    const ids = [...wanted].slice(0, 100);
    ids.forEach((i) => wanted.delete(i));
    const { data } = await sb.storage.from('treinos').createSignedUrls(ids, 3600);
    const until = Date.now() + 50 * 60e3;
    ids.forEach((id) => urls.set(id, { url: data?.find((d) => d.path === id)?.signedUrl || '', until: data ? until : Date.now() + 15e3 }));
    if (wanted.size) timer = setTimeout(flush, 0);
    ready();
  }
  return {
    onReady: (f) => { ready = f; },
    url(id) {
      const u = urls.get(id);
      if (!u || u.until < Date.now()) { wanted.add(id); timer ||= setTimeout(flush, 30); }
      return u?.url || 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
    },
    async upload(blob) {
      const id = `${uid}/${crypto.randomUUID()}.jpg`;
      const { error } = await sb.storage.from('treinos').upload(id, blob, { contentType: 'image/jpeg' });
      if (error) throw error;
      return { id };
    },
    async delete(id) {
      const { error } = await sb.storage.from('treinos').remove([id]);
      if (error) throw error;
    },
  };
}
