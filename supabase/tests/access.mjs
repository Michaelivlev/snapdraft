/* Access rules of the live sessions, checked against a real (local) Supabase through the public API only.
   Run: npx supabase start, load the migration, serve the join function, then
   SB_URL=http://127.0.0.1:54321 SB_KEY=<publishable key> SB_DB=postgresql://postgres:postgres@127.0.0.1:54322/postgres node access.mjs
   (needs @supabase/supabase-js and psql). Never run it on the real server: it makes test people. */
import { createClient } from '@supabase/supabase-js'
import { execFileSync } from 'node:child_process'
import { randomUUID, createHash } from 'node:crypto'
const { SB_URL: U, SB_KEY: K, SB_DB: D } = process.env
if (!/127\.0\.0\.1|localhost/.test(U + D)) throw new Error('local server only')
const sql = q => execFileSync('psql', [D, '-Atqc', q]).toString().trim()
const cl = () => createClient(U, K, { auth: { persistSession: false } })
let bad = 0, n = 0
const ok = (name, v, info = '') => { n++; if (!v) bad++; console.log((v ? 'ok   ' : 'FAIL ') + name, v ? '' : info) }
const denied = r => !!r.error || !r.data || (Array.isArray(r.data) && !r.data.length)
const join = b => fetch(U + '/functions/v1/join', { method: 'POST', headers: { 'content-type': 'application/json', apikey: K }, body: JSON.stringify(b) }).then(async r => ({ s: r.status, ...(await r.json()) }))
const T = Date.now().toString(36), PW = 'Test-pass-' + T, em = x => `${x}-${T}@example.com`
const boot = 'A'.repeat(20) + T.padStart(12, '0')
sql(`insert into invites(code_hash,email,role) values('${createHash('sha256').update(boot).digest('hex')}','${em('boss')}','admin')`)
ok('admin joins with the first code', (await join({ code: boot, name: 'Boss', password: PW })).s === 200)
ok('a code works once', (await join({ code: boot, name: 'X', password: PW })).s === 400)
ok('a wrong code is refused', (await join({ code: 'B'.repeat(32), name: 'X', password: PW })).s === 400)
const login = async (x, p = PW) => { const c = cl(); const r = await c.auth.signInWithPassword({ email: em(x), password: p }); c.err = r.error; c.uid = r.data.user?.id; return c }
const boss = await login('boss'); ok('admin signs in', !boss.err, boss.err)
const S = randomUUID(), S2 = randomUUID()
for (const id of [S, S2]) { const r = await boss.from('sessions').insert({ id, name: 'Plan ' + id.slice(0, 4), file_name: 'a.pdf' }); ok('admin makes a session', !r.error, r.error) }
const pdf = new Blob(['%PDF-1.4 test'], { type: 'application/pdf' })
let r = await boss.storage.from('pdfs').upload(S + '/file.pdf', pdf); ok('admin uploads', !r.error, r.error)
r = await boss.storage.from('pdfs').upload(S + '/x.txt', new Blob(['x'], { type: 'text/plain' })); ok('only PDF files are taken', r.error)
const inv = async (who, s, edit) => (await boss.rpc('admin_add', { p_session: s, p_email: em(who), p_edit: edit })).data
const ann = await inv('ann', S, true), vic = await inv('vic', S, false), out = await inv('out', S2, true)
ok('unregistered people get a code', ann.code && vic.code && out.code)
ok('the code shows its email and session', (await join({ code: ann.code, check: true })).email === em('ann'))
ok('a short password is refused', (await join({ code: ann.code, name: 'Ann', password: '123' })).error === 'password')
for (const [w, i] of [['ann', ann], ['vic', vic], ['out', out]]) ok(w + ' registers', (await join({ code: i.code, name: w, password: PW })).s === 200)
const A = await login('ann'), V = await login('vic'), O = await login('out'), anon = cl()
/* a stranger who registers directly at the Auth API, even with a confirmed address */
await anon.auth.signUp({ email: em('spy'), password: PW }); sql(`update auth.users set email_confirmed_at=now() where email='${em('spy')}'`)
const spy = await login('spy'); ok('(the spy did get a login)', !spy.err, spy.err)
const mk = (id, x = {}) => ({ session_id: S, id, data: { t: 'note', p: [[1, 2]], s: id, ...x } })
r = await A.from('marks').upsert(mk('a1')).select(); ok('an editor writes', !r.error && r.data[0].author === A.uid && r.data[0].seq === 1, r.error)
r = await boss.from('marks').upsert(mk('b1')).select(); ok('comment numbers go on', r.data?.[0].seq === 2, r.error)
r = await Promise.all(Array.from({ length: 12 }, (_, i) => (i % 2 ? A : boss).from('marks').upsert(mk('c' + i)).select()))
ok('numbers stay unique when written together', new Set(r.map(x => x.data[0].seq)).size === 12)
ok('a viewer reads', (await V.from('marks').select()).data.length === 14)
ok('a viewer cannot write', denied(await V.from('marks').upsert(mk('v1')).select()))
ok('a viewer cannot set a scale', denied(await V.from('page_cals').upsert({ session_id: S, page: 0, cal: 50 }).select()))
r = await A.from('page_cals').upsert({ session_id: S, page: 0, cal: 50 }).select(); ok('an editor sets a scale', !r.error, r.error)
ok("an editor cannot change someone else's comment", denied(await A.from('marks').update({ data: { t: 'note', s: 'hacked' } }).eq('session_id', S).eq('id', 'b1').select()))
ok("an editor cannot overwrite it by upsert", denied(await A.from('marks').upsert(mk('b1', { s: 'hacked' })).select()))
ok('an editor cannot pretend to be another author', denied(await A.from('marks').insert({ ...mk('f1'), author: boss.uid }).select()))
r = await boss.from('marks').update({ data: { t: 'note', p: [[1, 2]], s: 'fixed' } }).eq('session_id', S).eq('id', 'a1').select(); ok('the admin changes any, the author stays', r.data?.[0].author === A.uid, r.error)
r = await A.from('marks').upsert({ ...mk('a1'), deleted: true }).select(); ok('an editor deletes his own', r.data?.[0].deleted && !r.data[0].data.s, r.error)
ok('nobody removes rows', !!(await A.from('marks').delete().eq('id', 'a1')).error)
ok('too big a markup is refused', (await A.from('marks').upsert(mk('big', { s: 'x'.repeat(950000) }))).error)
for (const [who, c] of [['anonymous', anon], ['a stranger with a login', spy], ['a person of another session', O]]) {
  for (const t of ['marks', 'page_cals', 'members', 'sessions']) ok(`${who} sees no ${t}`, denied(await c.from(t).select().eq(t === 'sessions' ? 'id' : 'session_id', S)))
  ok(`${who} cannot write`, denied(await c.from('marks').upsert(mk('z1')).select()))
  ok(`${who} cannot download the PDF`, denied(await c.storage.from('pdfs').download(S + '/file.pdf')))
  ok(`${who} cannot list files`, denied(await c.storage.from('pdfs').list(S)))
  ok(`${who} cannot read invites`, denied(await c.from('invites').select()))
}
for (const [who, c] of [['stranger', spy], ['editor', A]]) {
  ok(`${who} cannot make sessions`, denied(await c.from('sessions').insert({ name: 'x', file_name: 'x' }).select()))
  ok(`${who} cannot invite`, (await c.rpc('admin_add', { p_session: S, p_email: em('q'), p_edit: true })).error)
  ok(`${who} cannot list people`, (await c.rpc('admin_people')).error)
  ok(`${who} cannot reset passwords`, (await c.rpc('admin_reset', { p_user: boss.uid })).error)
  ok(`${who} cannot call the join functions`, (await c.rpc('join_finish', { p_hash: 'x', p_user: c.uid, p_name: 'x' })).error && (await c.rpc('join_check', { p_hash: 'x' })).error)
  ok(`${who} cannot add himself`, denied(await c.from('members').insert({ session_id: S2, user_id: c.uid }).select()))
  ok(`${who} cannot become admin`, denied(await c.from('profiles').update({ role: 'admin' }).eq('id', c.uid).select()))
  ok(`${who} cannot upload`, (await c.storage.from('pdfs').upload(S + '/evil.pdf', pdf)).error)
}
ok('an editor opens the PDF', !(await A.storage.from('pdfs').download(S + '/file.pdf')).error)
ok('emails are hidden from members', (await A.from('profiles').select('email')).error)
r = await A.from('profiles').select('id,name,role,active'); ok('members see the names in their session only', r.data.filter(p => p.role !== 'admin').map(p => p.name).sort().join() === 'ann,vic', JSON.stringify(r.data))
/* realtime */
const live = (c, who, got) => new Promise(res => { const ch = c.channel('live:' + S, { config: { private: true } }).on('postgres_changes', { event: '*', schema: 'public', table: 'marks', filter: 'session_id=eq.' + S }, p => got.push(p.new.id)).subscribe(st => { if (['SUBSCRIBED', 'CHANNEL_ERROR', 'TIMED_OUT'].includes(st)) res(st) }) })
const gA = [], gO = [], gS = [], gV = []
const st = await Promise.all([live(A, 'ann', gA), live(O, 'out', gO), live(spy, 'spy', gS), live(V, 'vic', gV)])
ok('members enter the live channel', st[0] === 'SUBSCRIBED' && st[3] === 'SUBSCRIBED', st.join())
ok('others are refused', st[1] === 'CHANNEL_ERROR' && st[2] === 'CHANNEL_ERROR', st.join())
/* the same data asked for through an open channel must stay silent */
const gP = []; await new Promise(res => spy.channel('x').on('postgres_changes', { event: '*', schema: 'public', table: 'marks' }, p => gP.push(p)).subscribe(res))
const wait = ms => new Promise(r => setTimeout(r, ms)); await wait(4000)
const t0 = Date.now(); await boss.from('marks').upsert(mk('live1')); while (!gV.includes('live1') && Date.now() - t0 < 8000) await wait(20)
ok('a change arrives live', gV.includes('live1') && (await wait(300), gA.includes('live1')), gV.join()); console.log('     after', Date.now() - t0 - 300, 'ms')
await wait(700); ok('strangers get no live data', !gO.length && !gS.length && !gP.length)
/* taking access away */
await boss.from('members').delete().eq('session_id', S).eq('user_id', V.uid)
ok('a removed person has no access', (await V.rpc('my_access', { p_session: S })).data === null && denied(await V.from('marks').select()) && denied(await V.storage.from('pdfs').download(S + '/file.pdf')))
gV.length = 0; await boss.from('marks').upsert(mk('live2')); await wait(1500); ok('and gets no more live data', !gV.length && gA.includes('live2'), gV.join())
await boss.from('sessions').update({ closed: true }).eq('id', S)
ok('a closed session is read only', (await A.rpc('my_access', { p_session: S })).data === 'view' && denied(await A.from('marks').upsert(mk('late')).select()))
await boss.from('sessions').update({ closed: false }).eq('id', S)
await boss.rpc('admin_set_active', { p_user: A.uid, p_active: false })
ok('a blocked person has no access at once', denied(await A.from('marks').select()) && denied(await A.from('marks').upsert(mk('late')).select()) && (await A.from('profiles').select('id,name')).data.every(p => p.id === A.uid))
r = await inv('ann', S, true); ok('adding again gives access back', r.status === 'added' && (await (await login('ann')).rpc('my_access', { p_session: S })).data === 'edit')
const code = (await boss.rpc('admin_reset', { p_user: A.uid })).data
ok('a reset code sets a new password', (await join({ code, password: PW + '2' })).s === 200 && (await login('ann')).err && !(await login('ann', PW + '2')).err)
/* somebody took the invited address first with a direct sign-up */
await anon.auth.signUp({ email: em('late'), password: 'Attacker-1' }); const li = await inv('late', S, true)
ok('an address taken before the invite still belongs to the invited', (await join({ code: li.code, name: 'late', password: PW })).s === 200 && !(await login('late')).err && (await login('late', 'Attacker-1')).err)
/* requests for access: only a line in the admin's list */
sql('delete from requests'); const ask = (x, m = {}) => join({ ask: true, email: em(x), name: 'Req ' + x, note: 'why', ...m })
ok('a request is taken', (await ask('req1')).ok); ok('the same answer for a known email', JSON.stringify(await ask('ann')) === JSON.stringify(await ask('req1')))
ok('a robot is ignored', (await ask('bot', { site: 'x' })).ok && sql(`select count(*) from requests where email='${em('bot')}'`) === '0')
ok('a request needs a name and an email', (await ask('n', { name: ' ' })).error === 'name' && (await join({ ask: true, email: 'nope', name: 'x' })).error === 'email')
ok('a request opens nothing', !(await login('req1')).uid)
await ask('req2'); ok('too many from one place are stopped', (await ask('req3')).error === 'many')
sql(`insert into requests(email,name,src) select 'f'||g||'@example.com','x','s'||g from generate_series(1,17) g`); ok('too many in an hour are stopped', sql(`select request_add('zz@example.com','z','','other')`) === 'many')
sql(`update requests set created_at=now()-interval '2 hours'`); ok('and later taken again', sql(`select request_add('zz@example.com','z','','other')`) === 'ok')
sql(`update requests set created_at=now()-interval '61 days' where email='zz@example.com'`); sql(`select request_add('zy@example.com','z','','other2')`); ok('old requests are erased', sql(`select count(*) from requests where email='zz@example.com'`) === '0')
for (const [who, c] of [['anonymous', anon], ['stranger', spy], ['editor', await login('ann', PW + '2')]]) {
  ok(`${who} cannot read requests`, denied(await c.from('requests').select())); ok(`${who} cannot write requests directly`, denied(await c.from('requests').insert({ email: 'a@b.cc', name: 'x', src: 'x' }).select()))
  ok(`${who} cannot call the request functions`, (await c.rpc('request_add', { p_email: 'a@b.cc', p_name: 'x', p_note: '', p_src: 'q' })).error && (await c.rpc('admin_request_done', { p_id: randomUUID() })).error)
}
ok('the admin cannot read the table directly either', denied(await boss.from('requests').select()))
const ppl = (await boss.rpc('admin_people')).data, q1 = ppl.requests.find(q => q.email === em('req1'))
ok('the admin gets requests, sessions, members', q1?.note === 'why' && !('src' in q1) && ppl.sessions.some(s => s.id === S) && ppl.members.some(m => m.user === A.uid && m.session === S && m.edit), JSON.stringify(q1))
ok('the admin dismisses a request', !(await boss.rpc('admin_request_done', { p_id: q1.id })).error && sql(`select count(*) from requests where email='${em('req1')}'`) === '0'); sql('delete from requests')
await boss.from('sessions').delete().eq('id', S); ok('deleting a session deletes its comments', sql(`select count(*) from marks where session_id='${S}'`) === '0')
console.log(`${n - bad}/${n} passed`); process.exit(bad ? 1 : 0)
