// Turns an invite code (from a link the admin made) into an account, or sets a new password for a reset code.
// Deployed without JWT check: the one-time code (192 random bits, kept only as a hash) is the permission.
// Also takes requests for access ({ask:true}), which only add a line to the admin's list.
// No libraries: it only calls the project's own REST and Auth addresses.
const URL_ = Deno.env.get('SUPABASE_URL')!
const KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || Object.values(JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}'))[0] as string
async function api(path: string, body: unknown, method = 'POST') {
  const headers: Record<string, string> = { apikey: KEY, 'Content-Type': 'application/json' }
  if (KEY.startsWith('eyJ')) headers.Authorization = 'Bearer ' + KEY
  const r = await fetch(URL_ + path, { method, headers, body: JSON.stringify(body) })
  return { ok: r.ok, data: await r.json().catch(() => null) }
}

const H = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Content-Type': 'application/json' }
const out = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: H })

const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('')

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: H })
  if (req.method !== 'POST') return out({ error: 'method' }, 405)
  try {
    const b = await req.json().catch(() => ({}))
    if (b.ask) {
      if (b.site) return out({ ok: true }) // a hidden field that only robots fill in
      const name = String(b.name ?? '').trim()
      if (!name) return out({ error: 'name' }, 400)
      const ip = req.headers.get('cf-connecting-ip') || (req.headers.get('x-forwarded-for') || '').split(',')[0].trim()
      const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(KEY), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
      const src = hex(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(ip)))
      const r = await api('/rest/v1/rpc/request_add', { p_email: String(b.email ?? '').slice(0, 300), p_name: name, p_note: String(b.note ?? ''), p_src: src })
      if (!r.ok) throw new Error('request_add ' + r.data?.message)
      return r.data === 'ok' ? out({ ok: true }) : out({ error: r.data }, r.data === 'many' ? 429 : 400)
    }
    const code = String(b.code ?? '')
    if (!/^[A-Za-z0-9_-]{32}$/.test(code)) return out({ error: 'code' }, 400)
    const hash = hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code)))
    const c = await api('/rest/v1/rpc/join_check', { p_hash: hash })
    if (!c.ok) throw new Error('join_check ' + c.data?.message)
    const inv = c.data
    if (!inv) return out({ error: 'code' }, 400)
    if (b.check) return out({ email: inv.email, kind: inv.kind, session: inv.session })

    const password = String(b.password ?? ''), name = String(b.name ?? '').trim().slice(0, 60)
    if (password.length < 8 || password.length > 72) return out({ error: 'password' }, 400)
    if (inv.kind === 'join' && !name) return out({ error: 'name' }, 400)
    const r = inv.user
      ? await api('/auth/v1/admin/users/' + inv.user, { password, email_confirm: true }, 'PUT')
      : await api('/auth/v1/admin/users', { email: inv.email, password, email_confirm: true })
    if (!r.ok) {
      console.error('auth', r.data?.error_code, r.data?.msg)
      return out({ error: r.data?.error_code === 'weak_password' ? 'password' : 'server' }, 400)
    }
    const f = await api('/rest/v1/rpc/join_finish', { p_hash: hash, p_user: r.data.id, p_name: name })
    if (!f.ok) throw new Error('join_finish ' + f.data?.message)
    return out(f.data)
  } catch (e) {
    console.error(e)
    return out({ error: 'server' }, 500)
  }
})
