import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { FaceCtx } from './ui';
import { SUPABASE_KEY, SUPABASE_URL } from './config';

export const sb = SUPABASE_URL && SUPABASE_KEY ? createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false } }) : null;
if (sb) AppState.addEventListener('change', s => s === 'active' ? sb.auth.startAutoRefresh() : sb.auth.stopAutoRefresh());

// Plain words for the errors people meet.
export function why(e) {
  const m = String(e?.message || e || ''), c = e?.code;
  if (c === 'invalid_credentials' || /invalid login/i.test(m)) return 'Email or password is not correct.';
  if (c === 'user_already_exists' || /already registered/i.test(m)) return 'This email already has an account. Log in instead.';
  if (c === 'email_not_confirmed') return 'This email is not confirmed yet. Enter the code we emailed you.';
  if (c === 'weak_password' || /password should/i.test(m)) return 'Choose a stronger password, with 8 characters or more.';
  if (c === 'email_address_invalid' || /invalid.*email|validate email/i.test(m)) return 'Check the email address.';
  if (c === 'otp_expired' || /token has expired|invalid.*token/i.test(m)) return 'That code is wrong or too old. Ask for a new one.';
  if (c === 'email_address_not_authorized' || /not authorized/i.test(m)) return 'The app cannot send email yet. Please tell the person who runs it.';
  if (/rate limit|too many|security purposes/i.test(m)) return 'Too many tries. Wait a few minutes and try again.';
  if (offline(e)) return 'No internet connection. Try again when you are online.';
  if (/^(No group|No one|You already|Someone already|Use 3|Log in|Only the)/.test(m)) return m + '.';
  return 'Something went wrong. Please try again.';
}
export const offline = e => /network|fetch|timeout|abort/i.test(String(e?.message || e?.name || '')) || e?.status === 0 || e?.status >= 500;

const Ctx = createContext(null);
export const useCloud = () => useContext(Ctx);
const K = 'cloud:me', KF = 'cloud:faces';
// Group scores do not stay on a phone after logging out.
const wipe = async () => { try { await new Promise(r => setTimeout(r, 300)); const k = await AsyncStorage.getAllKeys(); await AsyncStorage.multiRemove(k.filter(x => x === K || x === KF || x.startsWith('group:'))); } catch {} };

export function CloudProvider({ children }) {
  const [v, setV] = useState({ ready: !sb, user: null, name: '', groups: null, gid: null, link: null, fail: false, recover: false }), ref = useRef(v), [faces, setFaces] = useState({}), fr = useRef({}), [invites, setInvites] = useState([]), [username, setUsername] = useState('');
  const putFaces = o => { fr.current = o; setFaces(o); AsyncStorage.setItem(KF, JSON.stringify(o)).catch(() => {}); };
  // Photos of the people in my groups. Only the ones that changed are fetched.
  const loadFaces = async () => { const a = await sb.from('faces').select('user_id,updated_at'); if (a.error) return; const now = fr.current, want = a.data.filter(x => now[x.user_id]?.t !== x.updated_at).map(x => x.user_id), next = Object.fromEntries(a.data.filter(x => now[x.user_id]).map(x => [x.user_id, now[x.user_id]])); for (let i = 0; i < want.length; i += 20) { const b = await sb.from('faces').select('user_id,img,updated_at').in('user_id', want.slice(i, i + 20)); if (b.error) return; for (const x of b.data) next[x.user_id] = { t: x.updated_at, img: x.img }; } if (ref.current.user && (want.length || Object.keys(next).length !== Object.keys(now).length)) putFaces(next); };
  const loadInvites = async () => { const r = await sb.rpc('my_invites'); if (!r.error) setInvites(r.data ?? []); };
  const put = o => { ref.current = { ...ref.current, ...o }; setV(ref.current); const { user, name, groups, gid, link } = ref.current; if (user) AsyncStorage.setItem(K, JSON.stringify({ uid: user.id, name, groups, gid, link })).catch(() => {}); };
  const refresh = async () => {
    const id = ref.current.user?.id; if (!id) return;
    const [p, g] = await Promise.all([sb.from('profiles').select('name,username').eq('id', id).maybeSingle(), sb.from('groups').select('id,name,code,owner,settings').order('created_at')]);
    if (ref.current.user?.id !== id) return; if (p.error || g.error) { put({ fail: true }); return; }
    put({ fail: false, name: p.data?.name ?? 'Player', groups: g.data, gid: g.data.some(x => x.id === ref.current.gid) ? ref.current.gid : g.data[0]?.id ?? null });
    setUsername(p.data?.username ?? ''); loadFaces().catch(() => {}); loadInvites().catch(() => {});
    sb.from('profiles').update({ last_seen: new Date().toISOString() }).eq('id', id).then(() => {}, () => {});
  };
  useEffect(() => {
    if (!sb) return;
    const enter = async s => {
      const user = s?.user ?? null;
      if (!user) { ref.current = { ready: true, user: null, name: '', groups: null, gid: null, link: null, fail: false, recover: false }; setV(ref.current); fr.current = {}; setFaces({}); setInvites([]); setUsername(''); return; }
      if (ref.current.user?.id === user.id) return;
      let old = null; try { old = JSON.parse(await AsyncStorage.getItem(K)); } catch {}
      if (old?.uid !== user.id) old = null;
      if (old) try { fr.current = JSON.parse(await AsyncStorage.getItem(KF)) ?? {}; setFaces(fr.current); } catch {}
      put({ ready: true, user: { id: user.id, email: user.email }, name: old?.name ?? user.user_metadata?.name ?? '', groups: old?.groups ?? null, gid: old?.gid ?? null, link: old?.link ?? null });
      refresh().catch(() => put({ fail: true }));
    };
    // Supabase asks us not to wait on its own calls inside this callback.
    const { data } = sb.auth.onAuthStateChange((ev, s) => { setTimeout(() => enter(s), 0); });
    const a = AppState.addEventListener('change', s => { if (s === 'active') refresh().catch(() => {}); });
    return () => { data.subscription.unsubscribe(); a.remove(); };
  }, []);
  const call = async p => { try { const { data, error } = await p; return error ? { error: why(error), raw: error } : { data }; } catch (e) { return { error: why(e), raw: e }; } };
  const joined = async (r, isNew) => { if (r.error) return r; const g = Array.isArray(r.data) ? r.data[0] : r.data, row = { id: g.id, name: g.name, code: g.code, owner: g.owner, settings: g.settings ?? null }; put({ groups: [...(ref.current.groups ?? []).filter(x => x.id !== g.id), row], gid: g.id, link: { gid: g.id, isNew } }); return r; };
  const api = {
    ...v, on: !!sb, group: v.groups?.find(g => g.id === v.gid) ?? null, refresh, faces, invites, username, face: faces[v.user?.id]?.img ?? null,
    signUp: (name, email, password) => call(sb.auth.signUp({ email, password, options: { data: { name } } })),
    logIn: (email, password) => call(sb.auth.signInWithPassword({ email, password })),
    verify: (email, token, type) => call(sb.auth.verifyOtp({ email, token, type })),
    resend: email => call(sb.auth.resend({ type: 'signup', email })),
    forgot: email => call(sb.auth.resetPasswordForEmail(email)),
    newPassword: password => call(sb.auth.updateUser({ password })),
    logOut: async () => { await sb.auth.signOut({ scope: 'local' }).catch(() => {}); await wipe(); },
    setRecover: recover => put({ recover }),
    rename: async name => { const r = await call(sb.from('profiles').update({ name }).eq('id', v.user.id)); if (!r.error) put({ name }); return r; },
    createGroup: async (n, plan) => { const r = await call(sb.rpc('create_group', { group_name: n })); if (r.error) return r; const g = Array.isArray(r.data) ? r.data[0] : r.data; if (!(await call(sb.from('groups').update({ settings: plan }).eq('id', g.id))).error) g.settings = plan; return joined({ data: g }, true); },
    joinGroup: async c => joined(await call(sb.rpc('join_group', { invite: c })), false),
    leaveGroup: async g => { const r = await call(sb.rpc('leave_group', { g })); if (!r.error) { const groups = ref.current.groups.filter(x => x.id !== g); put({ groups, gid: groups[0]?.id ?? null, link: null }); } return r; },
    savePlan: async (g, settings) => { const r = await call(sb.from('groups').update({ settings }).eq('id', g)); if (!r.error) put({ groups: ref.current.groups.map(x => x.id === g ? { ...x, settings } : x) }); return r; },
    needs: async city => { const [a, b, c] = await Promise.all([call(sb.from('needs').select('id,group_id,group_name,city,place,starts_at,day,spots,closed').eq('city', city || '-').eq('closed', false).order('starts_at').limit(30)), ref.current.gid ? call(sb.from('needs').select('id,city,starts_at,day,spots,closed').eq('group_id', ref.current.gid).order('created_at', { ascending: false }).limit(1)) : {}, call(sb.from('replies').select('need_id,user_id,name,status,needs(group_name,place,starts_at,day)').order('created_at', { ascending: false }).limit(60))]); const error = a.error || b.error || c.error; return error ? { error } : { data: { near: a.data, own: b.data?.[0] ?? null, replies: c.data } }; },
    rpc: (f, a) => call(sb.rpc(f, a)),
    // For the group's owner. The database checks this too.
    nameGroup: async (g, name) => { const r = await call(sb.from('groups').update({ name }).eq('id', g)); if (!r.error) await refresh(); return r; },
    setFace: async img => { const r = await call(sb.rpc('set_face', { photo: img })); if (!r.error) { const { [v.user.id]: _, ...o } = fr.current; putFaces(img ? { ...o, [v.user.id]: { t: '', img } } : o); } return r; },
    setUsername: async u => { const r = await call(sb.rpc('set_username', { u })); if (!r.error) setUsername(r.data); return r; },
    find: q => call(sb.rpc('find_person', { q })), known: g => call(sb.rpc('known_people', { g })), pending: g => call(sb.rpc('group_invites', { g })), unInvite: i => call(sb.rpc('cancel_invite', { i })),
    invite: (g, q, player) => call(sb.rpc('invite_person', { g, q, player: player ?? null })),
    answerInvite: async (i, yes) => { const r = await call(sb.rpc('answer_invite', { i, yes })); if (!r.error || /^You already/.test(r.error)) setInvites(x => x.filter(k => k.id !== i)); return yes && !r.error ? joined(r, false) : r; },
    people: g => call(sb.rpc('group_people', { g })),
    removeMember: (g, who) => call(sb.rpc('remove_member', { g, who })),
    passOwner: async (g, who) => { const r = await call(sb.rpc('pass_owner', { g, who })); if (!r.error) await refresh(); return r; },
    newCode: async g => { const r = await call(sb.rpc('new_code', { g })); if (!r.error) await refresh(); return r; },
    deleteGroup: async g => { const r = await call(sb.rpc('delete_group', { g })); if (!r.error) { const groups = ref.current.groups.filter(x => x.id !== g); put({ groups, gid: groups[0]?.id ?? null, link: null }); } return r; },
    pickGroup: gid => put({ gid }), linked: () => put({ link: null }),
    deleteAccount: async () => { const r = await call(sb.rpc('delete_account')); if (!r.error) { await sb.auth.signOut({ scope: 'local' }).catch(() => {}); await wipe(); } return r; },
    stats: () => call(sb.rpc('app_stats')),
  };
  const pics = useMemo(() => Object.fromEntries(Object.entries(faces).map(([k, x]) => [k, x.img])), [faces]);
  return <Ctx.Provider value={api}><FaceCtx.Provider value={pics}>{children}</FaceCtx.Provider></Ctx.Provider>;
}
