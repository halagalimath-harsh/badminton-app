import { Platform } from 'react-native';
import * as N from 'expo-notifications';
import * as Intent from 'expo-intent-launcher';
import { addMin, at, clock, keyOf, nextDays, span } from './plan';

// Reminders are made on each phone, so they work without internet or a server.
const on = Platform.OS !== 'web';
if (on) N.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }) });
let set;
const prepare = () => set ??= (async () => {
  if (Platform.OS === 'android') {
    await N.setNotificationChannelAsync('wake', { name: 'Wake-up alarm', importance: N.AndroidImportance.MAX, sound: 'wake.wav', vibrationPattern: [0, 600, 400, 600, 400, 600], audioAttributes: { usage: N.AndroidAudioUsage.ALARM, contentType: N.AndroidAudioContentType.SONIFICATION } });
    await N.setNotificationChannelAsync('info', { name: 'Reminders', importance: N.AndroidImportance.HIGH });
  }
  await N.setNotificationCategoryAsync('ask', [{ identifier: 'yes', buttonTitle: 'Yes, I’m coming', options: { opensAppToForeground: true } }, { identifier: 'no', buttonTitle: 'Not this time', options: { opensAppToForeground: true } }]);
})();
export async function allowed(ask) { if (!on) return false; try { const p = await N.getPermissionsAsync(); return p.granted || (ask && (await N.requestPermissionsAsync()).granted); } catch { return false; } }

let job = Promise.resolve();
// answers: {day: true | false}. Replaces every reminder with what is right now.
export function reschedule({ gid, plan, group, answers, here, wake, wakeOn, askOn }) {
  if (!on) return;
  job = job.then(async () => {
    await N.cancelAllScheduledNotificationsAsync(); if (!plan || !(await allowed(false))) return; await prepare();
    const now = Date.now(), put = (date, channelId, title, body, more = {}) => +date > now + 3000 && N.scheduleNotificationAsync({ content: { title, body, sound: channelId === 'wake' ? 'wake.wav' : true, ...more }, trigger: { type: N.SchedulableTriggerInputTypes.DATE, date, channelId } });
    for (const d of nextDays(plan, new Date(), 14)) {
      const t = at(d, plan.start), eve = new Date(t.getFullYear(), t.getMonth(), t.getDate() - 1, 20, 30), when = +eve < +t - 3 * 36e5 ? eve : new Date(+t - 3 * 36e5);
      if (askOn && answers[d] === undefined) await put(when, 'info', 'Badminton at ' + clock(plan.start), 'Are you coming?', { categoryIdentifier: 'ask', data: { gid, day: d } });
      if (wakeOn && answers[d] === true) await put(new Date(+t - wake * 6e4), 'wake', 'Time for badminton', `${group ? group + ' starts' : 'Starts'} at ${clock(plan.start)}${plan.place ? ', ' + plan.place : ''}`, { data: { gid, day: d }, priority: 'max' });
    }
    if (here && span(plan) > 20) await put(new Date(+at(here, plan.start) + (span(plan) - 10) * 6e4), 'info', '10 minutes left', 'Time for one last short game.');
  }).catch(() => {});
}
// Puts a real alarm in the phone's own Clock app (Android).
export async function clockAlarm(plan, wake) { const t = addMin(plan.start, -wake); try { await Intent.startActivityAsync('android.intent.action.SET_ALARM', { extra: { 'android.intent.extra.alarm.HOUR': +t.slice(0, 2), 'android.intent.extra.alarm.MINUTES': +t.slice(3), 'android.intent.extra.alarm.MESSAGE': 'Badminton', 'android.intent.extra.alarm.SKIP_UI': true } }); return true; } catch { return false; } }
export const canClock = Platform.OS === 'android';
export function onAnswer(f) {
  if (!on) return () => {};
  const go = r => { const d = r?.notification?.request?.content?.data; if (d?.day) f(d.gid ?? null, d.day, r.actionIdentifier === 'yes' ? true : r.actionIdentifier === 'no' ? false : null); };
  try { const l = N.getLastNotificationResponse?.(); if (l) { go(l); N.clearLastNotificationResponse?.(); } } catch {}
  const s = N.addNotificationResponseReceivedListener(r => { go(r); try { N.clearLastNotificationResponse?.(); } catch {} }); return () => s.remove();
}
