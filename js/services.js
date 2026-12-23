// The app's connections to the outside: the family's private server, and the device's own voices.
// With no server address in config.js, these return practice samples instead.
import { SERVER_URL } from './config.js';
import { SAMPLE_CHAT, SAMPLE_TEXTS } from './data.js';
import { recordSpeech, shrinkPhoto } from './media.js';

export const IS_DEMO = !SERVER_URL;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export class ServiceError extends Error {
  constructor(code) { super(code); this.code = code; }
}

/* ---------- Passcode, kept only on this device ---------- */
let passcode = '';
try { passcode = localStorage.getItem('passcode') || ''; } catch { /* ask each visit */ }
export const needsPasscode = () => !IS_DEMO && !passcode;
function setPasscode(value) {
  passcode = value;
  try { value ? localStorage.setItem('passcode', value) : localStorage.removeItem('passcode'); } catch { /* fine */ }
}
export async function tryPasscode(value) {
  await call('/check', null, value);
  setPasscode(value);
}

async function call(path, body, code = passcode) {
  let response;
  try {
    response = await fetch(SERVER_URL.replace(/\/+$/, '') + path, {
      method: 'POST',
      headers: { Authorization: `Bearer ${encodeURIComponent(code)}` },
      body,
      signal: AbortSignal.timeout(90000),
    });
  } catch {
    throw new ServiceError('offline');
  }
  const data = await response.json().catch(() => ({}));
  if (response.ok) return data;
  if (data.error === 'passcode') setPasscode('');
  throw new ServiceError(data.error || 'server');
}

/* ---------- Speak, Write, Photo ---------- */
export async function startListening() {
  if (IS_DEMO) {
    let finish;
    const result = new Promise((resolve) => { finish = resolve; setTimeout(resolve, 2200); });
    return { result, finish, cancel: finish };
  }
  try {
    return await recordSpeech();
  } catch (error) {
    throw new ServiceError(error.name === 'NotAllowedError' ? 'mic_blocked' : 'mic_missing');
  }
}

// from, to: 'ko', 'en' or 'pt', and one of them is always 'ko'. turn: how many times that side has already spoken (used by the samples).
export async function translateSpeech(from, to, recording, turn) {
  if (IS_DEMO) {
    const [original, translated] = SAMPLE_CHAT[from][turn % SAMPLE_CHAT[from].length];
    return { from, to, original, translated };
  }
  if (!recording) throw new ServiceError('nothing_heard');
  return { from, to, ...await call(`/speech?from=${from}&to=${to}`, recording) };
}

// Returns Korean text, or null when the practice version has no sample for it.
export async function translateText(english, from) {
  if (!IS_DEMO) return (await call(`/text?from=${from}`, JSON.stringify({ text: english }))).translated;
  await wait(500);
  const clean = (s) => s.trim().toLowerCase();
  const match = SAMPLE_TEXTS.find(([en]) => clean(en) === clean(english));
  return match ? match[1] : null;
}

// Returns { summary, todo, detail, caution } in Korean.
export async function explainPhoto(file) {
  let photo;
  try { photo = await shrinkPhoto(file); } catch { throw new ServiceError('unreadable'); }
  return call('/photo', photo);
}

// Reads text aloud with the device's own voices. Works without internet on iPhone and iPad.
export function speak(text, lang, rate, onProblem) {
  const synth = window.speechSynthesis;
  if (!synth) { onProblem(); return; }
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = { ko: 'ko-KR', en: 'en-CA', pt: 'pt-BR' }[lang];
  utterance.rate = rate;
  const voices = synth.getVoices();
  const voice = voices.find((v) => v.lang.replace('_', '-') === utterance.lang)
    || voices.find((v) => v.lang.startsWith(lang));
  if (voice) utterance.voice = voice;
  if (voices.length && !voice) { onProblem(); return; }
  utterance.onerror = (e) => {
    if (e.error !== 'canceled' && e.error !== 'interrupted') onProblem();
  };
  synth.speak(utterance);
}

export function stopSpeaking() {
  window.speechSynthesis?.cancel();
}
