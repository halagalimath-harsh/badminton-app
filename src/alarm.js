import { Platform } from 'react-native';
import * as N from 'expo-notifications';
import Wake from '../modules/wake-alarm';
import { at, clock, keyOf, nextDays, span } from './plan';

// Reminders and the alarm live on each phone, so they work without internet or a server.
// Android rings through modules/wake-alarm until someone stops it. iPhone uses a loud notification.
const on = Platform.OS !== 'web';
if (on) N.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }) });
let set;
const prepare = () => set ??= (async () => {
  if (Platform.OS === 'android') await N.setNotificationChannelAsync('info', { name: 'Reminders', importance: N.AndroidImportance.HIGH });
  await N.setNotificationCategoryAsync('ask', [{ identifier: 'yes', buttonTitle: 'Yes, I’m coming', options: { opensAppToForeground: true } }, { identifier: 'no', buttonTitle: 'Not this time', options: { opensAppToForeground: true } }]);
})().catch(e => { set = null; throw e; });
export async function allowed(ask) { if (!on) return false; try { const p = await N.getPermissionsAsync(); return p.granted || (ask && (await N.requestPermissionsAsync()).granted); } catch { return false; } }

// When the alarm will ring: every playing day unless the player said no, or only after a yes.
export function alarmTimes({ plan, answers = {}, wake, wakeOn, wakeAll = true }, now = new Date()) {
  if (!plan || !wakeOn) return [];
  return nextDays(plan, now, 21).filter(d => wakeAll ? answers[d] !== false : answers[d] === true).map(d => ({ day: d, at: +at(d, plan.start) - wake * 6e4 })).filter(x => x.at > +now).slice(0, 14);
}
let job = Promise.resolve();
export function reschedule(o) {
  if (!on) return;
  const { gid, plan, group, answers, here, askOn, askAt = '20:30' } = o, title = 'Time for badminton', body = plan ? `${group ? group + ' starts' : 'Starts'} at ${clock(plan.start)}${plan.place ? ', ' + plan.place : ''}` : '', rings = alarmTimes(o);
  // The alarm does not depend on anything below, so nothing there can stop it.
  try { Wake?.setAlarms(JSON.stringify(rings.map(r => ({ at: r.at, title, body })))); } catch {}
  job = job.then(async () => {
    await N.cancelAllScheduledNotificationsAsync(); if (!plan || !(await allowed(false))) return; await prepare();
    const now = Date.now(), put = (date, t, b, more = {}, sound = true) => +date > now + 3000 && N.scheduleNotificationAsync({ content: { title: t, body: b, sound, ...more }, trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: new Date(date), channelId: 'info' } });
    if (!Wake) for (const r of rings) await put(r.at, title, body, { data: { gid, day: r.day }, interruptionLevel: 'timeSensitive' }, 'wake.wav');
    if (askOn) for (const d of nextDays(plan, new Date(), 14)) { const t = at(d, plan.start), y = keyOf(new Date(t.getFullYear(), t.getMonth(), t.getDate() - 1)), eve = +at(y, askAt), q = { categoryIdentifier: 'ask', data: { gid, day: d } }; if (answers[d] !== undefined) continue; const w = eve < +t - 3 * 36e5 ? eve : +t - 3 * 36e5; await put(w, `Are you coming ${w === eve ? 'tomorrow' : 'today'}?`, `Badminton at ${clock(plan.start)}. Tap Yes or No.`, q); if (w === eve && eve + 36e5 < +t - 5 * 36e5) await put(eve + 36e5, 'Your group is waiting for your answer', `Are you coming tomorrow at ${clock(plan.start)}?`, q); }
    if (here && span(plan) > 20) await put(+at(here, plan.start) + (span(plan) - 10) * 6e4, '10 minutes left', 'Time for one last short game.');
  }).catch(() => {});
}
export const testAlarm = async s => { try { if (Wake) { Wake.test(s); return true; } if (!on) return false; await prepare(); await N.scheduleNotificationAsync({ content: { title: 'Test alarm', body: 'It works.', sound: 'wake.wav', interruptionLevel: 'timeSensitive' }, trigger: { type: N.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: s } }); return true; } catch { return false; } };
export async function alarmStatus() { if (!on) return { allowed: true, exact: true, battery: true }; try { if (Wake) return Wake.status(); } catch {} return { allowed: await allowed(false), exact: true, battery: true }; }
export const isRinging = () => { try { return !!Wake?.ringing(); } catch { return false; } };
export const stopRing = later => { try { later ? Wake?.later() : Wake?.stop(); } catch {} };
export const openSettings = k => { try { Wake?.openSettings(k); } catch {} };
export function onAnswer(f) {
  if (!on) return () => {};
  const go = r => { try { N.dismissAllNotificationsAsync(); } catch {} const d = r?.notification?.request?.content?.data; if (d?.day) f(d.gid ?? null, d.day, r.actionIdentifier === 'yes' ? true : r.actionIdentifier === 'no' ? false : null); };
  try { const l = N.getLastNotificationResponse?.(); if (l) { go(l); N.clearLastNotificationResponse?.(); } } catch {}
  const s = N.addNotificationResponseReceivedListener(r => { go(r); try { N.clearLastNotificationResponse?.(); } catch {} }); return () => s.remove();
}
