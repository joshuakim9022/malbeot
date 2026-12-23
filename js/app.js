import { CATEGORIES, EMERGENCY, SAMPLE_TEXTS, SAMPLE_LETTER } from './data.js';
import {
  IS_DEMO, needsPasscode, tryPasscode, startListening, translateSpeech, translateText, explainPhoto, speak, stopSpeaking,
} from './services.js';

const app = document.getElementById('app');
const toastBox = document.getElementById('toast');

/* ---------- Icons ---------- */
const PATHS = {
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/>',
  pen: '<path d="M4 20l1-4L16 5l3 3L8 19l-4 1zM14 7l3 3"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
  sound: '<path d="M4 10v4h3l5 4V6L7 10H4zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
  text: '<path d="M3 19l5-13 5 13M4.800 15h6.400M15 19l3-8 3 8M16 16.500h4"/>',
  hospital: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/>',
  pill: '<rect x="2.500" y="8" width="19" height="8" rx="4" transform="rotate(-45 12 12)"/><path d="M9.200 9.200l5.600 5.600"/>',
  cart: '<path d="M3 4h2l2.500 11h10L20 7H6"/><circle cx="9" cy="19" r="1.500"/><circle cx="16" cy="19" r="1.500"/>',
  bus: '<rect x="5" y="4" width="14" height="13" rx="2"/><path d="M5 11h14M8 17v3M16 17v3M8.500 14h.01M15.500 14h.01"/>',
  bank: '<path d="M3 9l9-5 9 5H3zM6 12v5M12 12v5M18 12v5M3 20h18"/>',
  smile: '<circle cx="12" cy="12" r="9"/><path d="M8 14a4.500 4.500 0 0 0 8 0M9 9.500h.01M15 9.500h.01"/>',
  phone: '<path d="M6 3h3l2 5-2.500 1.500a11 11 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.500" cy="9.500" r="1.500"/><path d="M4 18l5-5 3 3 4-5 5 6"/>',
};
const icon = (name) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${PATHS[name]}</svg>`;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/* ---------- Settings, kept only on this device ---------- */
const settings = { size: 'normal', speed: 'slow', lang: 'ko', partner: 'en' };
try { Object.assign(settings, JSON.parse(localStorage.getItem('settings'))); } catch { /* use defaults */ }
function saveSettings() {
  document.documentElement.dataset.size = settings.size;
  document.documentElement.lang = settings.lang;
  try { localStorage.setItem('settings', JSON.stringify(settings)); } catch { /* still works this visit */ }
}

// Picks the interface wording. Translations themselves do not change with this setting.
const t = (ko, en) => (settings.lang === 'en' ? en : ko);

// The language being translated to and from Korean. The practice version only has English samples.
const partner = () => (!IS_DEMO && settings.partner === 'pt' ? 'pt' : 'en');
const languageName = (lang) => ({ ko: t('한국어', 'Korean'), en: t('영어', 'English'), pt: t('포르투갈어', 'Portuguese') })[lang];
const other = () => languageName(partner());

/* ---------- Helpers ---------- */
let toastTimer;
function toast(message) {
  toastBox.textContent = message;
  toastBox.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastBox.classList.remove('show'), 8000);
}
function say(text, lang) {
  speak(text, lang, settings.speed === 'slow' ? 0.75 : 1, () =>
    toast(t('이 기기에서 소리를 낼 수 없어요. 글자를 보여 주세요.', 'This device cannot play the sound. Please show the text instead.')));
}
function problemText(error) {
  const messages = {
    offline: ['인터넷이 연결되지 않았어요. 연결을 확인하고 다시 해 주세요.', 'No internet connection. Check it and try again.'],
    nothing_heard: ['말소리를 듣지 못했어요. 조금 더 크게 말해 주세요.', 'Nothing was heard. Please speak a little louder.'],
    mic_blocked: ['마이크가 꺼져 있어요. 설정에서 마이크를 허용해 주세요.', 'The microphone is blocked. Allow it in Settings.'],
    mic_missing: ['이 기기에서 마이크를 쓸 수 없어요.', 'The microphone cannot be used on this device.'],
    unreadable: ['글자를 읽기 어려워요. 밝은 곳에서 가까이 다시 찍어 주세요.', 'The text is hard to read. Move closer, in good light, and try again.'],
    too_big: ['너무 길어요. 조금씩 나누어 해 주세요.', 'That is too long. Try a smaller piece.'],
    daily_limit: ['오늘 쓸 수 있는 만큼 다 썼어요. 내일 다시 쓸 수 있어요.', 'Today’s limit is used up. Try again tomorrow.'],
    passcode: ['가족 암호가 맞지 않아요. 다시 넣어 주세요.', 'The family passcode is not right. Please enter it again.'],
    slow_down: ['잠깐 기다렸다가 1분 뒤에 다시 해 주세요.', 'Please wait a minute and try again.'],
    cannot_translate: ['이 내용은 번역할 수 없어요.', 'This cannot be translated.'],
    setup: ['서버 준비가 덜 됐어요. 가족에게 알려 주세요.', 'The server setup is not finished.'],
    account: ['번역 서비스에 문제가 있어요. 가족에게 알려 주세요.', 'There is a problem with the Claude key or credits.'],
  };
  return t(...(messages[error.code] || ['잠시 문제가 생겼어요. 다시 해 주세요.', 'Something went wrong. Please try again.']));
}
// If the server no longer accepts the saved passcode, ask for it again.
function handleProblem(error, show) {
  if (error.code === 'passcode') { route(); toast(problemText(error)); } else show(problemText(error));
}
const header = (title, back = '') => `
  <header class="bar">
    <a class="back" href="#${back}">${icon('back')}<span>${back ? t('뒤로', 'Back') : t('처음으로', 'Home')}</span></a>
    <h1 tabindex="-1">${title}</h1>
  </header>`;
const demoNote = (text) => (IS_DEMO ? `<p class="note"><b>${t('연습용', 'Practice')}</b> ${text}</p>` : '');
const sayButton = (text, lang, label) =>
  `<button class="btn soft" data-say="${esc(text)}" data-lang="${lang}">${icon('sound')}${label}</button>`;
const hearIn = (lang) => (lang === 'ko' ? t('한국어로 듣기', 'Play in Korean') : t(`${languageName(lang)}로 들려주기`, `Play in ${languageName(lang)}`));
// Picks the wording of a saved phrase for the chosen language.
function wording([ko, en, pt, withPt], lang) {
  if (lang !== 'pt') return { ko, en, shown: en };
  return { ko: withPt?.[0] || ko, en: withPt?.[1] || en, shown: pt };
}
const phraseList = (phrases, base, lang) => `
  <ul class="phrases">${phrases.map((phrase, i) => {
    const { ko, en, shown } = wording(phrase, lang);
    const [first, second, secondLang] = t([ko, shown, lang], lang === 'en' ? [en, ko, 'ko'] : [en, shown, lang]);
    return `
    <li><a href="#${base}/${i}">
      <span><b>${first}</b><span class="sub" lang="${secondLang}">${second}</span></span>${icon('next')}
    </a></li>`;
  }).join('')}
  </ul>`;

/* ---------- Screens ---------- */
function home() {
  const today = new Date().toLocaleDateString(...t(
    ['ko-KR', { month: 'long', day: 'numeric', weekday: 'short' }],
    ['en-CA', { month: 'short', day: 'numeric', weekday: 'short' }],
  ));
  app.innerHTML = `
    <header class="home-head">
      <p class="date">${today}</p>
      <div class="tools">
        <button class="tool" data-action="language" lang="${t('en', 'ko')}">${icon('globe')}<span>${t('English', '한국어')}</span></button>
        <a class="tool" href="#settings">${icon('text')}<span>${t('글자 크기', 'Text size')}</span></a>
      </div>
      <h1 tabindex="-1">${t('무엇을 도와드릴까요?', 'How can I help?')}</h1>
    </header>
    ${IS_DEMO ? '' : `<div class="partner" role="group" aria-label="${t('통역할 언어', 'Translate with')}">
      <p>${t('통역할 언어', 'Translate with')}</p>
      ${['en', 'pt'].map((lang) => `<button data-partner="${lang}" aria-pressed="${partner() === lang}">${languageName(lang)}</button>`).join('')}
    </div>`}
    <nav class="tiles" aria-label="${t('통역', 'Translate')}">
      <a class="tile speak" href="#speak">${icon('mic')}<span><b>${t('말하기', 'Speak')}</b><span>${t(`말하면 ${other()}로 바꿔 드려요`, `Talk with someone in ${other()}`)}</span></span></a>
      <a class="tile photo" href="#photo">${icon('camera')}<span><b>${t('사진 찍기', 'Photo')}</b><span>${t(`${other()} 편지 읽기`, `Read ${other()} mail`)}</span></span></a>
      <a class="tile write" href="#write">${icon('pen')}<span><b>${t('글자 쓰기', 'Write')}</b><span>${t(`${other()}를 한국어로`, `${other()} to Korean`)}</span></span></a>
    </nav>
    <section>
      <h2>${t('자주 쓰는 말', 'Common phrases')}</h2>
      <nav class="cats" aria-label="${t('자주 쓰는 말', 'Common phrases')}">
        ${CATEGORIES.map((c) => `<a href="#say/${c.id}">${icon(c.icon)}<span>${t(c.name, c.nameEn)}</span></a>`).join('')}
      </nav>
    </section>
    <a class="btn danger wide" href="#emergency">${icon('phone')}${t('급할 때 (911)', 'Emergency (911)')}</a>`;
}

function passcodeScreen() {
  app.innerHTML = `
    ${header(t('가족 암호', 'Family passcode'))}
    <form class="passcode" data-form="passcode">
      <label class="field-label" for="code">${t('가족 암호를 넣어 주세요', 'Enter the family passcode')}</label>
      <input id="code" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">
      <button class="btn green">${t('확인', 'Continue')}</button>
    </form>
    <p class="lead">${t('이 기기에서 한 번만 넣으면 돼요. 모르면 가족에게 물어보세요.', 'You only need to do this once on this device.')}</p>
    <p>${t('말, 글, 사진은 번역하려고 Cloudflare와 Anthropic으로 보내요.', 'Speech, text and photos are sent to Cloudflare and Anthropic to be translated.')}</p>`;
}
async function submitPasscode(form) {
  const button = form.querySelector('button');
  const code = form.querySelector('input').value.trim();
  if (!code || button.disabled) return;
  button.disabled = true;
  try {
    await tryPasscode(code);
    if (form.isConnected) route();
  } catch (error) {
    button.disabled = false;
    toast(problemText(error));
  }
}

const micLabel = (from) => (from === 'ko'
  ? [t('한국어로 말하기', 'Speak Korean'), t('내가 말할 때', 'When I talk')]
  : [partner() === 'pt' ? 'Fale em português' : 'Speak English', t('상대방이 말할 때', 'When they talk')]);
let chat = [];
function speakScreen() {
  const mic = (from) => {
    const [title, hint] = micLabel(from);
    return `<button class="mic ${from}" data-mic="${from}">${icon('mic')}<b>${title}</b><span>${hint}</span></button>`;
  };
  app.innerHTML = `
    ${header(t('말하기', 'Speak'))}
    ${demoNote(t('지금은 예시 대화가 나와요. 실제 목소리는 듣지 않아요.', 'This shows a sample conversation. It is not listening yet.'))}
    <div class="chat" id="chat" aria-live="polite"></div>
    <div class="mics">${mic('ko')}${mic('other')}</div>`;
  drawChat();
}
function drawChat() {
  const box = document.getElementById('chat');
  if (!box) return;
  box.innerHTML = chat.length ? chat.map((m) => {
    const { to } = m;
    return `
      <article class="bubble ${m.from === 'ko' ? 'ko' : 'other'}">
        <p class="who">${m.from === 'ko' ? t('내가 한 말', 'I said') : t('상대방이 한 말', 'They said')}</p>
        <p class="big" lang="${to}">${esc(m.translated)}</p>
        <p class="small" lang="${m.from}">${esc(m.original)}</p>
        ${sayButton(m.translated, to, hearIn(to))}
      </article>`;
  }).join('') : `
    <div class="empty">
      <p class="big">${t('아래 초록 버튼을 누르고<br>한국어로 말씀하세요.', 'Press the green button below<br>and speak Korean.')}</p>
      <p>${t(`${other()}로 바꿔서 보여 드려요.`, `You will see it in ${other()}.`)}</p>
    </div>`;
  box.lastElementChild.scrollIntoView({ block: 'nearest' });
}
let turn = 0; // Increases on each new or cancelled recording, so old results are ignored.
let recording = null;
function setMic(button, state, title, hint) {
  button.classList.remove('on', 'busy');
  if (state) button.classList.add(state);
  [button.querySelector('b').textContent, button.querySelector('span').textContent] = [title, hint];
}
async function toggleMic(button) {
  const from = button.dataset.mic === 'ko' ? 'ko' : partner();
  const to = from === 'ko' ? partner() : 'ko';
  if (recording && button.classList.contains('on')) { recording.finish(); return; }
  const wasWaiting = button.classList.contains('busy');
  resetMics();
  if (wasWaiting) return;
  stopSpeaking();
  const mine = turn;
  const words = (ko, en, pt) => ({ ko: t(ko, en), en, pt })[from];
  const cancelHint = t('그만하려면 누르세요', 'Press to cancel');
  setMic(button, 'busy', words('잠깐만요…', 'One moment…', 'Um momento…'), cancelHint);
  try {
    const started = await startListening();
    if (mine !== turn) { started.cancel(); return; }
    recording = started;
    setMic(button, 'on', words('듣고 있어요…', 'Listening…', 'Ouvindo…'), t('다 말했으면 누르세요', 'Press when finished'));
    const audio = await started.result;
    if (mine !== turn) return;
    recording = null;
    setMic(button, 'busy', words('바꾸고 있어요…', 'Translating…', 'Traduzindo…'), cancelHint);
    const result = await translateSpeech(from, to, audio, chat.filter((m) => m.from === from).length);
    if (mine !== turn) return;
    resetMics();
    chat.push(result);
    drawChat();
  } catch (error) {
    if (mine !== turn) return;
    resetMics();
    handleProblem(error, toast);
  }
}
function resetMics() {
  turn++;
  toastBox.classList.remove('show');
  recording?.cancel();
  recording = null;
  document.querySelectorAll('.mic').forEach((b) => setMic(b, '', ...micLabel(b.dataset.mic)));
}

let photoUrl = null;
function photoScreen() {
  app.innerHTML = `
    ${header(t('사진 찍기', 'Photo'))}
    ${demoNote(t('사진 번역은 아직 준비 중이에요. 사진은 어디에도 보내지 않아요.', 'Photo translation is not ready yet. Your photo is not sent anywhere.'))}
    <div id="photo-area"><div class="empty">
      <p class="big">${t(`${other()} 편지나 안내문을<br>사진으로 찍어 주세요.`, `Take a photo of a letter<br>or sign in ${other()}.`)}</p>
      <p>${t('은행 카드나 비밀번호는 찍지 마세요.', 'Do not photograph bank cards or passwords.')}</p>
    </div></div>
    <div class="stack">
      <label class="btn gold wide">${icon('camera')}${t('사진 찍기', 'Take a photo')}<input type="file" accept="image/*" capture="environment" data-photo></label>
      <label class="btn soft wide">${icon('image')}${t('앨범에서 고르기', 'Choose from album')}<input type="file" accept="image/*" data-photo></label>
      ${IS_DEMO ? `<button class="btn soft wide" data-action="sample-letter">${t('예시 편지로 보기', 'See a sample letter')}</button>` : ''}
    </div>`;
}
const letterResult = (s) => `
  <article class="result">
    ${s.caution ? `<p class="caution" lang="ko">${esc(s.caution)}</p>` : ''}
    <h2>${t('무슨 내용이에요?', 'What is it?')}</h2><p class="big" lang="ko">${esc(s.summary)}</p>
    <h2>${t('무엇을 해야 해요?', 'What do I need to do?')}</h2><p class="big" lang="ko">${esc(s.todo)}</p>
    ${s.detail ? `<p lang="ko">${esc(s.detail)}</p>` : ''}
    ${sayButton([s.caution, s.summary, s.todo, s.detail].filter(Boolean).join(' '), 'ko', hearIn('ko'))}
  </article>`;
const checkNote = () => `<p class="lead">${t('중요한 내용은 가족에게 한 번 더 확인하세요.', 'Check anything important with family too.')}</p>`;
async function showPhoto(file) {
  if (photoUrl) URL.revokeObjectURL(photoUrl);
  const mine = photoUrl = URL.createObjectURL(file);
  const area = document.getElementById('photo-area');
  const show = (below) => {
    area.innerHTML = `<div class="split"><img class="shot" src="${mine}" alt="${t('고른 사진', 'Your photo')}"><div aria-live="polite">${below}</div></div>`;
  };
  if (IS_DEMO) {
    show(`<p class="lead">${t('사진이 준비됐어요. 번역은 아직 준비 중이에요.', 'Your photo is here. Translation is not ready yet.')}</p>`);
    return;
  }
  show(`<p class="big">${t('읽고 있어요… 조금만 기다려 주세요.', 'Reading… one moment, please.')}</p>`);
  window.scrollTo(0, 0);
  const current = () => area.isConnected && photoUrl === mine;
  try {
    const result = await explainPhoto(file);
    if (current()) show(letterResult(result) + checkNote());
  } catch (error) {
    if (current()) handleProblem(error, (message) => show(`<p class="big">${message}</p>`));
  }
}
function sampleLetter() {
  const s = SAMPLE_LETTER;
  app.innerHTML = `
    ${header(t('예시 편지', 'Sample letter'), 'photo')}
    <div class="split">
      <div class="letter" lang="en"><b>${s.from}</b>${s.english.map((l) => `<p>${l}</p>`).join('')}</div>
      ${letterResult(s)}
    </div>
    ${checkNote()}`;
}

function writeScreen() {
  app.innerHTML = `
    ${header(t('글자 쓰기', 'Write'))}
    ${demoNote(t('지금은 아래 예시 문장만 번역할 수 있어요.', 'Only the sample sentences below can be translated for now.'))}
    <form id="write-form">
      <label class="field-label" for="english">${t(`${other()}를 여기에 쓰세요`, `Type ${other()} here`)}</label>
      <textarea id="english" lang="${partner()}" rows="4" autocapitalize="sentences" placeholder="${partner() === 'pt' ? 'Português' : 'English'}"></textarea>
      <div class="row">
        <button type="button" class="btn soft" data-action="clear">${t('지우기', 'Clear')}</button>
        <button class="btn blue">${t('한국어로 바꾸기', 'Translate to Korean')}</button>
      </div>
    </form>
    <div id="write-result" aria-live="polite"></div>
    ${IS_DEMO ? `<section><h2>${t('예시 문장', 'Sample sentences')}</h2>
      <ul class="phrases">${SAMPLE_TEXTS.map(([en], i) => `
        <li><button data-example="${i}"><span lang="en">${en}</span>${icon('next')}</button></li>`).join('')}
      </ul>
    </section>` : ''}`;
}
async function runWrite() {
  const input = document.getElementById('english');
  const box = document.getElementById('write-result');
  const text = input.value.trim();
  if (!text) { toast(t(`먼저 ${other()}를 써 주세요.`, `Please type some ${other()} first.`)); input.focus(); return; }
  box.innerHTML = `<p class="lead">${t('번역하고 있어요…', 'Translating…')}</p>`;
  const current = () => box.isConnected && input.value.trim() === text;
  let korean;
  try {
    korean = await translateText(text, partner());
  } catch (error) {
    if (current()) handleProblem(error, (message) => { box.innerHTML = `<p class="lead">${message}</p>`; });
    else if (box.isConnected) box.innerHTML = '';
    return;
  }
  if (!current()) { if (box.isConnected) box.innerHTML = ''; return; }
  box.innerHTML = korean
    ? `<article class="result"><h2>${t('한국어', 'Korean')}</h2><p class="big" lang="ko">${esc(korean)}</p>${sayButton(korean, 'ko', hearIn('ko'))}</article>`
    : `<p class="lead">${t('이 문장은 아직 번역할 수 없어요. 아래 예시 문장을 눌러 보세요.', 'This cannot be translated yet. Try a sample sentence below.')}</p>`;
  box.scrollIntoView({ block: 'nearest' });
}

function categoryScreen(category) {
  app.innerHTML = `${header(t(category.name, category.nameEn))}
    <p class="lead">${t('필요한 말을 누르세요.', 'Choose what you want to say.')}</p>
    ${phraseList(category.phrases, `say/${category.id}`, partner())}`;
}
// The other person's language is always the large text, because this card is for showing to them.
function cardScreen(phrase, back, lang) {
  const { ko, shown } = wording(phrase, lang);
  app.innerHTML = `${header(t('보여 주기', 'Show this'), back)}
    <article class="show">
      <p class="show-en" lang="${lang}">${shown}</p>
      <p class="show-ko" lang="ko">${ko}</p>
    </article>
    <button class="btn green wide" data-say="${esc(shown)}" data-lang="${lang}">${icon('sound')}${hearIn(lang)}</button>`;
}
function emergencyScreen() {
  app.innerHTML = `${header(t('급할 때', 'Emergency'))}
    <button class="btn danger wide tall" data-action="ask-911">${icon('phone')}${t('911 전화하기', 'Call 911')}</button>
    <p class="lead">${t('전화가 연결되면 <b lang="en">“Korean, please”</b>(코리안 플리즈)라고 말하고 끊지 마세요.', 'When they answer, say <b>“Korean, please”</b> and stay on the line.')}</p>
    <h2>${t('보여 주거나 들려줄 말', 'Phrases to show or play')}</h2>
    ${phraseList(EMERGENCY, 'emergency', 'en')}
    <dialog id="confirm-911" aria-labelledby="q911">
      <p class="big" id="q911">${t('911에 전화할까요?', 'Call 911?')}</p>
      <a class="btn danger wide" href="tel:911">${t('네, 전화하기', 'Yes, call')}</a>
      <button class="btn soft wide" data-action="close-911" autofocus>${t('아니요', 'No')}</button>
    </dialog>`;
}
function settingsScreen() {
  const choice = (name, value, label) => `
    <label class="choice"><input type="radio" name="${name}" value="${value}" ${settings[name] === value ? 'checked' : ''}><span>${label}</span></label>`;
  app.innerHTML = `${header(t('글자와 소리', 'Text and sound'))}
    <fieldset><legend>${t('글자 크기', 'Text size')}</legend>
      ${choice('size', 'normal', t('보통', 'Normal'))}${choice('size', 'large', t('크게', 'Large'))}${choice('size', 'xlarge', t('아주 크게', 'Extra large'))}
    </fieldset>
    <fieldset><legend>${t('말하는 속도', 'Speaking speed')}</legend>
      ${choice('speed', 'slow', t('천천히', 'Slow'))}${choice('speed', 'normal', t('보통', 'Normal'))}
    </fieldset>
    ${sayButton(t('안녕하세요. 이 속도로 읽어 드릴게요.', 'Hello. I will read at this speed.'), settings.lang, t('소리 들어 보기', 'Test the sound'))}`;
}

/* ---------- Navigation ---------- */
function route(moveFocus = true) {
  stopSpeaking();
  resetMics();
  const [page, id, index] = location.hash.slice(1).split('/');
  const category = CATEGORIES.find((c) => c.id === id);
  if (['speak', 'photo', 'write'].includes(page) && needsPasscode()) passcodeScreen();
  else if (page === 'speak') speakScreen();
  else if (page === 'photo') (id === 'sample' ? sampleLetter : photoScreen)();
  else if (page === 'write') writeScreen();
  else if (page === 'settings') settingsScreen();
  else if (page === 'emergency') EMERGENCY[id] ? cardScreen(EMERGENCY[id], 'emergency', 'en') : emergencyScreen();
  else if (page === 'say' && category) {
    category.phrases[index] ? cardScreen(category.phrases[index], `say/${id}`, partner()) : categoryScreen(category);
  } else home();
  window.scrollTo(0, 0);
  if (moveFocus) app.querySelector('h1').focus({ preventScroll: true });
}

app.addEventListener('click', (e) => {
  const button = e.target.closest('button');
  if (!button) return;
  const { say: text, lang, mic, example, action, partner: chosen } = button.dataset;
  if (text) say(text, lang);
  else if (mic) toggleMic(button);
  else if (chosen) {
    settings.partner = chosen;
    saveSettings();
    route(false);
    app.querySelector(`[data-partner="${chosen}"]`).focus({ preventScroll: true });
  }
  else if (example) {
    document.getElementById('english').value = SAMPLE_TEXTS[example][0];
    runWrite();
  } else if (action === 'clear') {
    document.getElementById('english').value = '';
    document.getElementById('write-result').innerHTML = '';
    document.getElementById('english').focus();
  } else if (action === 'sample-letter') location.hash = 'photo/sample';
  else if (action === 'language') {
    settings.lang = t('en', 'ko');
    saveSettings();
    route();
  } else if (action === 'ask-911') document.getElementById('confirm-911').showModal();
  else if (action === 'close-911') document.getElementById('confirm-911').close();
});
app.addEventListener('submit', (e) => {
  e.preventDefault();
  if (e.target.dataset.form === 'passcode') submitPasscode(e.target);
  else runWrite();
});
app.addEventListener('change', (e) => {
  if (e.target.matches('[data-photo]') && e.target.files[0]) {
    showPhoto(e.target.files[0]);
    e.target.value = ''; // Lets them pick the same photo again.
  }
  if (e.target.type === 'radio') { settings[e.target.name] = e.target.value; saveSettings(); }
});
window.addEventListener('hashchange', () => route());
document.addEventListener('visibilitychange', () => { if (document.hidden && recording) resetMics(); });

saveSettings();
route(false);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
