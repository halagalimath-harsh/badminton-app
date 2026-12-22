import React, { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, View, useWindowDimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F } from '../theme';
import { Player, Shuttle } from '../art';
import { Btn, Field, Float, Head, T, Tap } from '../ui';
import { useCloud } from '../cloud';

export function Hero({ h, children }) {
  const i = useSafeAreaInsets(), s = h * .5;
  return <View style={{ height: h + i.top, backgroundColor: C.hero, borderBottomLeftRadius: 38, borderBottomRightRadius: 38, overflow: 'hidden' }}>
    <View style={{ position: 'absolute', alignSelf: 'center', top: i.top + h * .14, width: h * 1.2, height: h * 1.2, borderRadius: h, backgroundColor: C.heroL }} />
    <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: h * .16, backgroundColor: C.blue }} /><View style={{ position: 'absolute', bottom: h * .16, left: 0, right: 0, height: 4, backgroundColor: '#fff' }} />
    <View style={{ position: 'absolute', bottom: h * .05, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: h * .1 }}><Player size={s} /><Player size={s} flip shirt={C.ink} shorts={C.blue} skin="#e0a27a" hair="#3b1c12" /></View>
    <Float style={{ position: 'absolute', alignSelf: 'center', top: i.top + h * .1 }}><Shuttle size={h * .17} tilt={-30} /></Float>{children}</View>;
}

export default function Auth() {
  const c = useCloud(), i = useSafeAreaInsets(), { height } = useWindowDimensions(), [m, setM] = useState('welcome'), [name, setN] = useState(''), [email, setE] = useState(''), [pw, setP] = useState(''), [code, setC] = useState(''), [show, setS] = useState(false), [er, setEr] = useState(''), [ok, setOk] = useState(''), [busy, setB] = useState(false);
  const go = x => { setM(x); setEr(''); setOk(''); setC(''); if (x !== 'verify') setP(''); }, mail = email.trim().toLowerCase();
  const run = async (check, f) => { const e = check(); setEr(e || ''); setOk(''); if (e || busy) return; setB(true); const r = await f(); setB(false); if (r?.error) setEr(r.error); return r; };
  const okMail = () => /^\S+@\S+\.\S+$/.test(mail) ? '' : 'Enter your email address, like name@example.com.', okPw = () => pw.length < 8 ? 'Use 8 characters or more for the password.' : '';
  const signUp = async () => { const r = await run(() => !name.trim() ? 'Enter your name.' : okMail() || okPw(), () => c.signUp(name.trim(), mail, pw)); if (!r || r.error) return; if (r.data.user?.identities?.length === 0) return setEr('This email already has an account. Log in instead.'); if (!r.data.session) go('verify'); };
  const logIn = async () => { const r = await run(() => okMail() || (!pw ? 'Enter your password.' : ''), () => c.logIn(mail, pw)); if (r?.raw?.code === 'email_not_confirmed') go('verify'); };
  const sendCode = async () => { const r = await run(okMail, () => c.forgot(mail)); if (r && !r.error) { go('reset'); setOk('If this email has an account, a code is on its way.'); } };
  const reset = () => run(() => !code.trim() ? 'Enter the code from the email.' : okPw(), async () => { c.setRecover(true); if (!c.user) { const r = await c.verify(mail, code.trim(), 'recovery'); if (r.error) { c.setRecover(false); return r; } } const r = await c.newPassword(pw); if (!r.error) c.setRecover(false); return r; });
  const E1 = <Field label="Email" value={email} onChangeText={setE} testID="email" autoCapitalize="none" autoCorrect={false} keyboardType="email-address" autoComplete="email" textContentType="emailAddress" />;
  const pass = (l, fresh, f) => <Field label={l} value={pw} onChangeText={setP} testID="pw" secureTextEntry={!show} autoCapitalize="none" autoCorrect={false} autoComplete={fresh ? 'new-password' : 'current-password'} textContentType={fresh ? 'newPassword' : 'password'} onSubmitEditing={f} right={<Tap onPress={() => setS(!show)} style={{ minHeight: 46, paddingHorizontal: 12, justifyContent: 'center' }}><T s={15} f={F.bold} c={C.coral}>{show ? 'Hide' : 'Show'}</T></Tap>} />;
  const codeF = <Field label="Code from the email" value={code} onChangeText={setC} testID="code" keyboardType="number-pad" autoComplete="one-time-code" textContentType="oneTimeCode" maxLength={10} />;
  const link = (t, f, id) => <Tap onPress={f} testID={id} style={{ minHeight: 46, alignItems: 'center', justifyContent: 'center' }}><T f={F.bold} c={C.coral} a="center">{t}</T></Tap>;
  const P = {
    signup: ['Create account', <><Field label="Your name" value={name} onChangeText={setN} testID="name" maxLength={18} autoCapitalize="words" autoComplete="name" textContentType="name" />{E1}{pass('Password, 8 characters or more', true, signUp)}<Btn kind="go" title="Create account" onPress={signUp} busy={busy} testID="dosignup" /><T s={14} c={C.mut} a="center">We store your name, email and your group’s scores. You can delete your account at any time.</T>{link('I already have an account', () => go('login'))}</>],
    login: ['Welcome back', <>{E1}{pass('Password', false, logIn)}<Btn kind="go" title="Log in" onPress={logIn} busy={busy} testID="dologin" />{link('Forgot password?', () => go('forgot'))}{link('Create a new account', () => go('signup'))}</>],
    verify: ['Check your email', <><T c={C.mut}>We sent a code to {mail}.</T>{codeF}<Btn kind="go" title="Confirm" busy={busy} onPress={() => run(() => code.trim() ? '' : 'Enter the code from the email.', () => c.verify(mail, code.trim(), 'signup'))} />{link('Send a new code', async () => { const r = await run(() => '', () => c.resend(mail)); if (r && !r.error) setOk('A new code is on its way.'); })}</>],
    forgot: ['Forgot password', <><T c={C.mut}>We will email you a code to set a new one.</T>{E1}<Btn kind="go" title="Send code" onPress={sendCode} busy={busy} /></>],
    reset: ['New password', <>{codeF}{pass('New password, 8 characters or more', true, reset)}<Btn kind="go" title="Save new password" onPress={reset} busy={busy} />{link('Send a new code', () => go('forgot'))}</>],
  }[m];
  const msg = <>{!!er && <View style={{ backgroundColor: '#ffe4df', borderRadius: 16, padding: 14 }}><T f={F.bold} c="#a82416" accessibilityLiveRegion="assertive" testID="err">{er}</T></View>}{!!ok && <T c={C.mint} f={F.bold}>{ok}</T>}</>;
  if (m === 'welcome') return <View style={{ flex: 1, backgroundColor: '#fff' }}><StatusBar style="light" /><ScrollView contentContainerStyle={{ flexGrow: 1 }}><Hero h={Math.min(height * .5, 430)} /><View style={{ flex: 1, justifyContent: 'space-between', gap: 20, padding: 24, paddingBottom: i.bottom + 24, width: '100%', maxWidth: 520, alignSelf: 'center' }}>
    <View style={{ gap: 8 }}><T s={46} f={F.num} a="center">Daily Badminton</T><T s={18} c={C.mut} a="center">Keep score, see who serves next, and find out who is really the best in your group.</T></View>
    <View style={{ gap: 10 }}><Btn kind="go" title="Create account" onPress={() => go('signup')} testID="tosignup" /><Btn title="Log in" onPress={() => go('login')} testID="tologin" /></View></View></ScrollView></View>;
  return <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: '#fff' }}><StatusBar style="dark" /><View style={{ width: '100%', maxWidth: 520, alignSelf: 'center', flex: 1 }}><Head title={P[0]} onBack={() => { c.setRecover(false); go(m === 'login' || m === 'signup' ? 'welcome' : 'login'); }} /><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, paddingTop: 8, gap: 16, paddingBottom: i.bottom + 30 }}>{msg}{P[1]}</ScrollView></View></KeyboardAvoidingView>;
}
