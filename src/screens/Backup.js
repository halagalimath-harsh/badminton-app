import React, { useState } from 'react';
import { Share } from 'react-native';
import { C, F } from '../theme';
import { Btn, Input, Sheet, T } from '../ui';
import { plural, useStore } from '../store';

const okScore = n => Number.isInteger(n) && n >= 0 && n < 100;
export function readBackup(text) {
  const d = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
  if (d.app !== 'daily-badminton' || typeof d.players !== 'object' || !Array.isArray(d.matches)) throw 0;
  const players = {};
  for (const [k, p] of Object.entries(d.players)) if (typeof p?.name === 'string') players[k] = { name: p.name.slice(0, 18), c: Number(p.c) || 0, off: !!p.off };
  const ids = a => Array.isArray(a) && a.length > 0 && a.length < 3 && a.every(i => players[i]);
  const matches = d.matches.filter(m => typeof m.id === 'string' && Number.isFinite(m.ts) && ids(m.a) && ids(m.b) && Array.isArray(m.games) && m.games.length && m.games.every(g => okScore(g.a) && okScore(g.b)))
    .map(m => ({ id: m.id, ts: m.ts, a: m.a, b: m.b, target: m.target, games: m.games.map(g => /^[AB]+$/.test(g.log || '') ? { a: g.a, b: g.b, log: g.log, ...(/^[12e-]+$/.test(g.sh || '') && g.sh.length === g.log.length ? { sh: g.sh } : {}) } : { a: g.a, b: g.b }) }));
  return { players, matches };
}
export default function Backup({ open, onClose }) {
  const X = useStore(), { S } = X, [v, setV] = useState(''), [er, setE] = useState('');
  const out = () => Share.share({ message: JSON.stringify({ app: 'daily-badminton', players: S.players, matches: S.matches }) }).catch(() => X.toast('Sharing is not available here.'));
  const add = () => { let d; try { d = readBackup(v); } catch { return setE('This is not a complete backup. Copy the whole message, from the first { to the last }.'); }
    const have = new Set(S.matches.map(m => m.id)), fresh = d.matches.filter(m => !have.has(m.id));
    X.change(s => ({ players: { ...d.players, ...s.players }, matches: [...s.matches, ...fresh].sort((a, b) => a.ts - b.ts), demo: false })); setV(''); setE(''); onClose(); X.toast(`${plural(fresh.length, 'match', 'matches')} added`); };
  return <Sheet open={open} onClose={onClose}><T s={30} f={F.head}>Backup</T><T c={C.mut}>Your scores are stored on this phone only. Send yourself a backup now and then, for example on WhatsApp or email.</T><Btn kind="go" icon="share" title="Send a backup" onPress={out} />
    <T s={22} f={F.head}>Restore</T><T c={C.mut}>Paste a backup here. Matches already on this phone are kept.</T><Input testID="paste" multiline value={v} onChangeText={setV} accessibilityLabel="Backup text" placeholder="Paste the backup text" style={{ minHeight: 100, maxHeight: 160, textAlignVertical: 'top' }} />{!!er && <T c={C.gold}>{er}</T>}<Btn title="Add these matches" disabled={!v.trim()} onPress={add} testID="restore" /></Sheet>;
}
