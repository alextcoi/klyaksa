// Клякса: библиотека мировой литературы. Без сервера: книги лежат в books.js, прочитанное хранит Телеграм.
{
const BOT = ''; // имя бота без @, когда он появится: тогда включится кнопка «Позвать друга»
const $app = document.getElementById('app');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// корешок подстраивается под название: длинное слово делает его выше, много строк шире
const fit = (b) => { const words = b.t.split(' '); b.h = Math.min(118, Math.max(b.h, Math.max(...words.map((x) => x.length)) * 7.4 + 18)); const per = (b.h - 18) / 7; let lines = 1, len = 0; for (const x of words) { if (len && len + 1 + x.length > per) { lines++; len = x.length; } else len += (len ? 1 : 0) + x.length; } b.w = Math.max(44, b.w, lines * 14 + 10); };
const byId = Object.fromEntries(BOOKS.map((b) => [b.id, b]));
const eraOf = Object.fromEntries(ERAS.map((e) => [e.k, e]));
BOOKS.forEach((b, i) => { const p = eraOf[b.e].pal; [b.fill, b.ink] = p[(i * 3 + (i >> 2)) % p.length]; fit(b); });
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const plural = (n, one, few, many) => { const a = n % 100, b = n % 10; return n + ' ' + (a > 10 && a < 15 ? many : b === 1 ? one : b > 1 && b < 5 ? few : many); };
const kn = (n) => plural(n, 'книга', 'книги', 'книг'), knAcc = (n) => plural(n, 'книгу', 'книги', 'книг');

/* ---------- память ---------- */
let st = { v: 1, t: 0, r: [], w: [], o: [], q: [], start: 0 };
const KEY = 'klyaksa', CHUNK = 3500;
const tg = () => window.Telegram && Telegram.WebApp && Telegram.WebApp.initData !== undefined && window.__tg ? Telegram.WebApp : null;
let cloudOk = false;
const clean = (d) => ({ v: 1, t: +d.t || 0, start: d.start ? 1 : 0, q: (Array.isArray(d.q) ? d.q : []).filter((x) => typeof x === 'string').slice(0, 5),
  r: [...new Set(Array.isArray(d.r) ? d.r : [])].filter((x) => typeof x === 'string'), w: [...new Set(Array.isArray(d.w) ? d.w : [])].filter((x) => typeof x === 'string'),
  o: (Array.isArray(d.o) ? d.o : []).filter((x) => x && x.t).map((x) => ({ t: String(x.t).slice(0, 120), a: String(x.a || '').slice(0, 80), y: Math.trunc(+x.y) || 0 })) });
const local = { get() { try { return clean(JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { return null; } }, set(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} } };
const cloud = {
  call(m, ...a) { return new Promise((ok, no) => { const t = setTimeout(() => no(new Error('timeout')), 6000); try { tg().CloudStorage[m](...a, (err, v) => { clearTimeout(t); err ? no(err) : ok(v); }); } catch (e) { clearTimeout(t); no(e); } }); },
  async get() { const n = +(await this.call('getItem', 'n')) || 0; if (!n) return null; const keys = Array.from({ length: n }, (_, i) => 'd' + i); const v = await this.call('getItems', keys); return clean(JSON.parse(keys.map((k) => v[k] || '').join(''))); },
  async set(d) { const s = JSON.stringify(d), parts = []; for (let i = 0; i < s.length; i += CHUNK) parts.push(s.slice(i, i + CHUNK)); for (let i = 0; i < parts.length; i++) await this.call('setItem', 'd' + i, parts[i]); await this.call('setItem', 'n', String(parts.length)); },
};
let saving = null, queue = Promise.resolve();
const save = () => { st.t = Date.now(); local.set(st); if (!cloudOk) return; clearTimeout(saving); saving = setTimeout(() => { const d = JSON.parse(JSON.stringify(st)); queue = queue.then(() => cloud.set(d)).catch(() => { note = 'Телеграм не сохранил отметку. Она осталась на этом телефоне.'; draw(); }); }, 400); };

/* ---------- Клякса ---------- */
const STEPS = [0, 1, 5, 15, 30, 60, 100, 200, 350, 500];
const GAIN = ['', 'откроются глаза', 'появятся руки и ноги', 'появятся шарф и книжка', 'появится пальто', 'появятся очки и сумка', 'появятся шляпа и трость', 'появится плащ из страниц', 'за ней потянется след из букв', 'она сядет писать свою книгу'];
const NEWS = ['', 'У Кляксы открылись глаза!', 'У Кляксы выросли руки и ноги!', 'У Кляксы шарф и первая книжка!', 'У Кляксы новое пальто!', 'У Кляксы очки и сумка с книгами!', 'У Кляксы шляпа и трость!', 'У Кляксы плащ из страниц!', 'За Кляксой тянутся буквы!', 'Клякса пишет свою книгу!'];
const count = () => st.r.filter((x) => byId[x]).length + st.o.length;
const stageOf = (n) => STEPS.filter((x) => n >= x).length - 1;
const blot = (s, cls = '') => `<svg viewBox="-30 0 260 240" class="${cls}" aria-hidden="true">${BLOTS[s]}</svg>`;
const nextLine = (n) => { const s = stageOf(n), m = STEPS[s + 1]; return m ? 'Ещё ' + kn(m - n) + ', и ' + GAIN[s + 1] : 'Все облики собраны'; };

/* ---------- экраны ---------- */
let view = { n: 'shelves' }, past = [], sheet = null, lit = null, toast = null, note = '', era = 0, scrolls = {}, quiz = null, look = null, find = '', timer;
const go = (n, extra) => { keep(); past.push([view, sheet]); if (past.length > 30) past.shift(); view = { n, ...extra }; sheet = null; toast = null; look = null; draw(); };
const root = (n) => { keep(); past = []; view = { n }; sheet = null; look = null; lit = null; toast = null; draw(); };
const back = () => { if (sheet) sheet = null; else if (view.n === 'quiz' && (quiz.res || quiz.i)) return DO.prev(); else leave(); toast = null; draw(); };
const leave = () => { { const p = past.pop(); if (p) [view, sheet] = p; else view = { n: 'shelves' }; } };
const X = '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3l14 14M17 3L3 17" stroke="currentColor" stroke-width="2.5"/></svg>';
const close = `<button class="x" data-do="back" aria-label="Назад">${X}</button>`;
const isRead = (id) => st.r.includes(id);
const cover = (b) => `<div class="cover" style="background:${b.fill};color:${b.ink}" aria-hidden="true">${esc(b.t)}</div>`;
const answered = (q) => Object.keys(q.a).filter(isRead).length;

const ownEra = (y) => y < 476 ? 'ant' : y < 1500 ? 'med' : y < 1620 ? 'ren' : y < 1801 ? 'enl' : y < 1901 ? 'nin' : 'xx';
const SIDE = { ant: 'repeating-linear-gradient(#fff 0 10px,#c3c9d2 10px 13px,#e9ecf1 13px 119px,#c3c9d2 119px 122px,#fff 122px 132px)', med: 'repeating-linear-gradient(#5b5774 0 30px,#3c3950 30px 32px)', ren: 'linear-gradient(90deg,#d9b98c 0 8px,#a8562f 8px 16px,#d9b98c 16px)', enl: 'linear-gradient(90deg,#f7f2e4 0 10px,#d9a441 10px 13px,#f7f2e4 13px)', nin: 'linear-gradient(90deg,#6f331b 0 9px,#9c5231 9px 13px,#5d2915 13px)', xx: 'linear-gradient(90deg,#8c919c 0 4px,#4a505e 4px 20px,#8c919c 20px)' };
const DECO = { ant: 'linear-gradient(rgba(0,0,0,.4) 0 5px,transparent 5px calc(100% - 5px),rgba(0,0,0,.4) calc(100% - 5px))', med: 'linear-gradient(transparent 6px,rgba(0,0,0,.4) 6px 9px,transparent 9px calc(100% - 9px),rgba(0,0,0,.4) calc(100% - 9px) calc(100% - 6px),transparent calc(100% - 6px))', nin: 'linear-gradient(transparent 4px,#f0d48a 4px 6px,transparent 6px calc(100% - 6px),#f0d48a calc(100% - 6px) calc(100% - 4px),transparent calc(100% - 4px))' };
DECO.ren = DECO.med; DECO.enl = DECO.nin; DECO.xx = 'none';
const ME = { ant: [61, 44], med: [52, 48], ren: [50, 66], enl: [47, 64], nin: [54, 62], xx: [50, 68] };
const spine = (b, hot) => { const on = isRead(b.id), r = b.e === 'ant' ? ';border-radius:11px' : '';
  return `<div class="slot"><button class="bk${on ? ' on' : ''}${!on && st.w.includes(b.id) ? ' want' : ''}${hot && hot[b.id] ? ' hot' : ''}" data-do="book" data-id="${b.id}" aria-label="${esc(b.t)}, ${esc(b.a)}, ${on ? 'прочитано' : 'не прочитано'}" style="width:${Math.max(44, b.w)}px;height:${b.h}px${r}${on ? `;color:${b.ink};background:${DECO[b.e]},linear-gradient(90deg,rgba(255,255,255,.26),transparent 28% 65%,rgba(0,0,0,.28)),${b.fill}` : ''}"><span>${esc(b.t)}</span></button></div>`; };
const shelf = (name, wall, board, inner) => `<div class="shelf" style="background:${wall}"><h3>${esc(name)}</h3><div class="books"><div class="boards" aria-hidden="true">${`<i style="background:${board}"></i>`.repeat(14)}</div>${inner}</div></div>`;
const shelves = () => {
  const n = count(), hot = lit && ASKS.find((q) => q.id === lit).a;
  return `<div class="strip" role="group" aria-label="Периоды">${ERAS.map((e, i) => `<button data-do="era" data-i="${i}" aria-pressed="${i === era}">${e.name}</button>`).join('')}</div>
  <main><div class="walk${lit ? ' lit' : ''}" id="walk">${ERAS.map((e) => {
    const all = BOOKS.filter((b) => b.e === e.k), own = st.o.map((o, i) => ({ ...o, i })).filter((o) => ownEra(o.y) === e.k), [x, y] = ME[e.k];
    return `<section class="era" id="era-${e.k}" aria-label="${e.name}" style="background:${e.wall}"><div class="head"><svg viewBox="0 0 390 164" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${HEADS[e.k]}</svg><div><h2>${e.name}</h2><p>${e.dates}</p><p><b>Прочитано ${all.filter((b) => isRead(b.id)).length + own.length} из ${all.length + own.length}</b></p></div>
      <button class="me" data-do="blot" aria-label="Клякса, ${kn(n)}" style="left:${x}%;top:${y}px">${blot(stageOf(n))}</button></div>
      <div class="case" style="--side:${SIDE[e.k]}">${own.length ? shelf('Твои книги', '#26233f', 'linear-gradient(#f7a899,#d9705c)', own.map((o) => { const p = e.pal[o.i % 4]; return `<div class="slot"><button class="bk on" data-do="mine" aria-label="${esc(o.t)}, твоя книга" style="width:50px;height:104px;color:${p[1]};background:${p[0]}"><span>${esc(o.t.slice(0, 44))}</span></button></div>`; }).join('')) : ''}
      ${e.shelves.map((s, i) => shelf(s.name, s.back, s.board, all.filter((b) => b.s === i).map((b) => spine(b, hot)).join(''))).join('')}</div></section>`; }).join('')}</div></main>
  ${lit ? `<div class="litbar"><b>${esc(ASKS.find((q) => q.id === lit).q)}</b><button data-do="ask" data-id="${lit}" class="btn" style="width:auto;font-size:15px">Ответы</button><button data-do="unlit" aria-label="Убрать подсветку">${X}</button></div>` : ''}`;
};
const asksList = () => `<main><div class="page gold"><h1>Что тебя сейчас волнует?</h1><p style="margin:8px 0 18px">Книги отвечают на один вопрос по-разному. Выбери свой.</p><button class="btn" style="margin-bottom:18px" data-do="quiz">${st.q.length ? 'Пройти анкету ещё раз' : 'Не знаю, с чего начать'}</button><div class="qlist">${ASKS.map((q) => `<button data-do="ask" data-id="${q.id}"><span>${esc(q.q)}</span><i>${answered(q)} из ${Object.keys(q.a).length}</i></button>`).join('')}</div></div></main>`;
const ask = () => { const q = ASKS.find((x) => x.id === view.id), list = BOOKS.filter((b) => q.a[b.id]);
  return `<main><div class="page gold">${close}<h1>${esc(q.q)}</h1><p style="margin-top:8px">Ты знаешь ${answered(q)} из ${plural(list.length, 'ответа', 'ответов', 'ответов')}.</p><div class="line">${list.map((b) => `<button class="ans" data-do="book" data-id="${b.id}" style="background:${eraOf[b.e].wall}"><i style="${isRead(b.id) ? 'background:' + b.fill : 'box-shadow:inset 0 0 0 1px rgba(255,255,255,.7)'}"></i><span><h2>${esc(b.t)}</h2><small>${esc(b.a.charAt(0).toUpperCase() + b.a.slice(1))}. ${isRead(b.id) ? 'Прочитано' : 'Ещё не прочитано'}</small>${esc(q.a[b.id])}</span></button>`).join('')}</div>
  <button class="btn" data-do="light" data-id="${q.id}">Показать на полках</button></div></main>`; };
const blotView = () => { const n = count(), s = stageOf(n), v = look ?? s, m = STEPS[s + 1];
  return `<main><div class="stage pink"><div class="say"><h1>${v === s ? 'Твоя Клякса' : v > s ? 'Будет на ' + STEPS[v] : 'Была на ' + STEPS[v]}</h1><p style="margin-top:6px">${v === s ? (n ? 'Впитала ' + knAcc(n) + '. С каждой новой её будто дописывают.' : 'Пока просто капля чернил. Отметь первую прочитанную книгу, и она откроет глаза.') : v > s ? 'До этого облика ' + kn(STEPS[v] - n) + '.' : 'Этот облик уже пройден.'}</p></div>
  <div class="scene">${blot(v)}</div><div class="prog"><div style="display:flex;justify-content:space-between;gap:12px" class="small"><span>${nextLine(n)}</span><span>${m ? n + ' / ' + m : n}</span></div><div class="bar"><i style="width:${m ? Math.round(100 * (n - STEPS[s]) / (m - STEPS[s])) : 100}%"></i></div>
  <div class="looks">${STEPS.map((c, i) => `<button data-do="look" data-i="${i}" aria-pressed="${i === v}" class="${i > s ? 'f' : ''}" aria-label="Облик на ${kn(c)}">${blot(i)}${c}</button>`).join('')}</div><button class="btn y" data-do="share">Картинка для друзей</button></div></div></main>`; };
const mine = () => { const n = count(), known = st.r.map((x) => byId[x]).filter(Boolean), women = known.filter((b) => b.f).length;
  const gaps = ERAS.flatMap((e) => e.shelves.map((s, i) => { const l = BOOKS.filter((b) => b.e === e.k && b.s === i); return { e, s, l, d: l.filter((b) => isRead(b.id)).length }; })).filter((g) => g.d === 0).sort((a, b) => b.l.length - a.l.length);
  const g = n ? gaps[0] : null, in1 = g && byId[g.s.entry], want = st.w.map((x) => byId[x]).filter((b) => b && !isRead(b.id));
  return `<main><div class="page light"><h1>Моё чтение</h1><p style="margin:6px 0 18px">${n ? 'Прочитано ' + knAcc(n) + '.' : 'Здесь появится твоя карта: какие периоды ты знаешь, а какие пропустил.'}</p>
  <div class="row" style="margin-bottom:20px"><button class="btn" data-do="mark">Отметить прочитанное</button><button class="btn o" data-do="add">Своя книга</button></div>
  <section class="fact"><h2>Периоды</h2><div class="bars">${ERAS.map((e) => { const l = BOOKS.filter((b) => b.e === e.k), d = l.filter((b) => isRead(b.id)).length; return `<div><span>${e.name}</span><b><i style="width:${100 * d / l.length}%"></i></b><span>${d} из ${l.length}</span></div>`; }).join('')}</div></section>
  ${g ? `<section class="fact"><h2>Пустая полка: ${esc(g.s.name)}, ${g.e.name}</h2><p style="margin-bottom:10px">Проще всего войти сюда через «${esc(in1.t)}». ${esc(in1.why)}</p><button class="btn" data-do="book" data-id="${in1.id}">Открыть книгу</button></section>` : ''}
  ${known.length >= 3 ? `<section class="fact"><h2>Кто писал</h2><p>${women ? 'Книг, которые написали женщины: ' + women + ' из ' + known.length + '.' : 'Среди отмеченных книг пока нет ни одной, которую написала женщина.'}</p><div class="chips">${BOOKS.filter((b) => b.f && !isRead(b.id)).slice(0, 3).map((b) => `<button data-do="book" data-id="${b.id}">${esc(b.t)}</button>`).join('')}</div></section>` : ''}
  <section class="fact"><h2>Хочу прочитать</h2>${want.length ? `<div class="chips">${want.map((b) => `<button data-do="book" data-id="${b.id}">${esc(b.t)}</button>`).join('')}</div>` : '<p>Пока пусто. Анкета подберёт пять книг для начала.</p>'}<button class="btn o" style="margin-top:14px" data-do="quiz">${st.q.length ? 'Пройти анкету ещё раз' : 'Подобрать пять книг'}</button></section>
  ${st.o.length ? `<section class="fact"><h2>Твои книги</h2>${st.o.map((o, i) => `<div class="own"><span>${esc(o.t)}<br><small class="mute">${esc(o.a)}${o.a ? ', ' : ''}${o.y < 0 ? -o.y + ' до н. э.' : o.y}</small></span><button data-do="del" data-i="${i}">Убрать</button></div>`).join('')}</section>` : ''}
  <p class="small mute" style="margin-top:18px">${tg() ? (cloudOk ? 'Отметки хранит Телеграм, они есть на всех твоих устройствах.' : 'Сейчас отметки сохраняются только на этом телефоне.') : 'Отметки хранятся в этом браузере.'} Описания книг пишем сами и продолжаем сверять с источниками.</p></div></main>`; };
const start = () => `<main><div class="page pink"><div style="height:210px;display:grid;place-items:center">${blot(stageOf(count()), 'hello').replace('<svg', '<svg style="height:210px"')}</div><h1 style="padding:0;font-size:38px">Это Клякса. Она растёт от прочитанных книг</h1><p style="margin:10px 0 8px">Перед тобой мировая литература, расставленная по периодам. С чего начнём?</p>
  <button class="door gold" data-do="quiz"><h2>Хочу начать читать</h2>Шесть простых вопросов, и подберём пять книг.</button><button class="door night" data-do="mark"><h2>Я уже читаю</h2>Отметь прочитанное и посмотри, во что она вырастет.</button>
  <button class="btn o" style="margin-top:12px" data-do="skip">Просто посмотреть полки</button></div></main>`;

/* ---------- анкета ---------- */
const Q = [
  { q: 'Свободный вечер. Что включишь?', o: [['Детектив', { c: 3 }], ['Комедию', { h: 3 }], ['Драму про отношения', { l: 3 }], ['Что-то эпичное', { e: 3, a: 1 }], ['Документальное', { r: 3 }]] },
  { q: 'Из-за чего чаще бросаешь фильм?', o: [['Слишком затянуто', { L: -3 }], ['Слишком мрачно', { s: -3 }], ['Путаюсь, кто есть кто', { H: -3, e: -1 }], ['Всё понятно с первой минуты', { t: 1, x: 2, c: 1 }]] },
  { q: 'Друг рассказывает историю. Какую дослушаешь до конца?', o: [['Про измену', { l: 2, c: 1 }], ['Про преступление', { c: 3 }], ['Про странного человека', { x: 3 }], ['Про путешествие', { a: 3 }], ['Про большую семью', { f: 3 }]] },
  { q: 'Когда у тебя получится читать?', o: [['В дороге, минут по пятнадцать', { S: 3 }], ['Перед сном', { S: 1, H: -1 }], ['В выходные, подолгу', { L: 1, M: 2 }]] },
  { q: 'Закрываешь книгу. Что хочется почувствовать?', o: [['Посмеяться', { h: 3 }], ['Поплакать', { s: 3 }], ['Подумать', { t: 3 }], ['Не мог оторваться до утра', { c: 2, a: 2 }]] },
  { q: 'Как у тебя со школьной литературой?', o: [['Любил', { K: 1 }], ['Мучили', { K: -4 }], ['Ничего не помню', { K: 1 }]] }];
const WHY = { c: 'в ней есть загадка, которая держит', h: 'она смешная', l: 'она про отношения', e: 'в ней есть размах', r: 'она про настоящую жизнь, без прикрас', t: 'после неё есть о чём подумать', a: 'это история в дороге', f: 'она про семью', s: 'она трогает до слёз', x: 'герой в ней странный и живой' };
const pickFive = (ans) => { const w = {}; ans.forEach((a, i) => { const o = Q[i].o[a][1]; for (const k in o) w[k] = (w[k] || 0) + o[k]; });
  const list = BOOKS.filter((b) => b.hard < 3 && !isRead(b.id)).map((b) => { let s = b.hard === 1 ? 1.5 : 0, best = '', bv = 0; for (const k of b.tags) { const v = w[k] || 0; s += v; if (v > bv) { bv = v; best = k; } }
    s += (w[b.len.toUpperCase()] || 0) + (b.hard === 2 ? w.H || 0 : 0) + (b.school ? w.K || 0 : 0) - (b.len === 'l' ? 1.5 : 0); return { b, s, best }; }).sort((x, y) => y.s - x.s);
  const res = [], per = {}, take = (x) => { if (x && !res.includes(x) && (per[x.b.e] || 0) < 2) { res.push(x); per[x.b.e] = (per[x.b.e] || 0) + 1; } };
  take(list.find((x) => x.b.len === 's' && x.b.hard === 1)); for (const x of list) { if (res.length >= 5) break; take(x); }
  return res.map((x) => ({ id: x.b.id, best: x.best })); };
const LEN = { s: 'Короткая, на несколько вечеров.', m: 'Среднего размера.', l: 'Большая, но читается легко.' };
const shut = close.replace('data-do="back" aria-label="Назад"', 'data-do="leave" aria-label="Закрыть анкету"');
const quizView = () => { if (quiz.res) return `<main><div class="page gold">${shut}<h1>Начни с этих пяти</h1><p style="margin:8px 0 16px">Они из разных периодов. Первая самая короткая и лёгкая.</p>${quiz.res.map(({ id, best }, i) => { const b = byId[id]; return `<button class="pick" data-do="book" data-id="${id}">${cover(b)}<span><h2>${esc(b.t)}</h2><small class="mute">${esc(b.a)}, ${eraOf[b.e].name}</small><p>${best ? 'Подходит тебе: ' + WHY[best] + '. ' : ''}${i === 0 ? 'Короткая, начни с неё.' : LEN[b.len]}</p></span></button>`; }).join('')}
  <button class="btn" data-do="toshelf">Поставить закладки и пойти к полкам</button><button class="btn o" data-do="prev">Изменить ответы</button><button class="btn o" data-do="quiz">Пройти заново</button></div></main>`;
  const i = quiz.i, q = Q[i]; return `<main><div class="page gold">${shut}<div class="steps" role="img" aria-label="Вопрос ${i + 1} из ${Q.length}">${Q.map((_, k) => `<i class="${k <= i ? 'd' : ''}"></i>`).join('')}</div><h1 style="padding:0">${q.q}</h1><div class="opts">${q.o.map((o, k) => `<button data-do="ans" data-i="${k}" aria-pressed="${quiz.a[i] === k}">${o[0]}</button>`).join('')}</div>${i ? '<button class="btn o" style="margin-top:22px" data-do="prev">Назад к прошлому вопросу</button>' : ''}</div></main>`; };

const norm = (s) => s.toLowerCase().replace(/ё/g, 'е');
const markRows = () => { const f = norm(find.trim()); const out = ERAS.map((e) => { const l = BOOKS.filter((b) => b.e === e.k && (!f || norm(b.t + ' ' + b.a).includes(f))); return l.length ? `<h3>${e.name}</h3>${l.map((b) => `<button data-do="tick" data-id="${b.id}" aria-pressed="${isRead(b.id)}"><span>${esc(b.t)}<small>${esc(b.a)}</small></span><i>${isRead(b.id) ? '✓' : ''}</i></button>`).join('')}` : ''; }).join('');
  return out || `<p style="padding:18px 0">Такой книги у нас пока нет.</p><button class="btn" data-do="add" style="display:block;text-align:center">Добавить как свою</button>`; };
const markFoot = () => `<button class="btn" data-do="done">Готово, ${kn(count())}</button>`;
const mark = () => `<main><div class="page light" id="markpage">${close}<h1>Что ты уже читал?</h1><p style="margin:6px 0 12px">Отмечай подряд. Клякса подрастёт сразу.</p><input id="find" type="search" placeholder="Название или автор" aria-label="Найти книгу" value="${esc(find)}"><div class="marks" id="rows">${markRows()}</div></div><div class="foot" id="foot">${markFoot()}</div></main>`;
const add = () => `<main><form class="page light" id="own">${close}<h1>Своя книга</h1><p style="margin:6px 0 8px">Она встанет в свой период по году, а Клякса её тоже впитает.</p><label for="ot">Название</label><input id="ot" maxlength="120" required value="${esc(find)}"><label for="oa">Автор</label><input id="oa" maxlength="80"><label for="oy">Год написания, можно примерно</label><input id="oy" inputmode="numeric" maxlength="4" required><label style="display:flex;align-items:center;gap:10px;font-weight:400;min-height:44px"><input id="ob" type="checkbox" style="width:24px;min-height:24px">До нашей эры</label><p id="oerr" role="alert" style="color:#a3161f;font-weight:700;margin-bottom:10px"></p><button class="btn">Поставить на полку</button></form></main>`;

const bookSheet = () => { const b = byId[sheet], on = isRead(b.id), w = st.w.includes(b.id), qs = ASKS.filter((q) => q.a[b.id]), from = LINKS.filter((l) => l[1] === b.id).map((l) => byId[l[0]]), to = LINKS.filter((l) => l[0] === b.id).map((l) => byId[l[1]]);
  const chips = (h, l) => l.length ? `<div><b class="small">${h}</b><div class="chips">${l.map((x) => `<button data-do="hop" data-id="${x.id}">${esc(x.t)}</button>`).join('')}</div></div>` : '';
  return `<button class="veil" data-do="shut" aria-label="Закрыть карточку"></button><div class="sheet" role="dialog" aria-label="${esc(b.t)}"><button class="x" data-do="shut" aria-label="Закрыть">${X}</button><div class="top">${cover(b)}<div><h2>${esc(b.t)}</h2><p style="margin-top:6px">${esc(b.a)}</p><p class="mute small">${esc(b.d)}</p></div></div><p>${esc(b.why)}</p>
  <div class="asks"><b>О чём спрашивает эта книга</b>${qs.map((q) => `<button data-do="ask" data-id="${q.id}">${esc(q.q)}</button>`).join('')}</div>${chips('Что было до неё', from)}${chips('Где отозвалась потом', to)}
  <div class="row"><button class="btn${on ? ' o' : ''}" data-do="read" data-id="${b.id}">${on ? 'Снять отметку' : 'Я это прочитал'}</button>${on ? '' : `<button class="btn o" data-do="want" data-id="${b.id}">${w ? 'Убрать закладку' : 'Хочу прочитать'}</button>`}</div></div>`; };

/* ---------- картинка ---------- */
const shareView = () => `<main><div class="page night">${close}<h1>Картинка для друзей</h1>${view.url ? `<img class="shot" src="${view.url}" alt="Моя Клякса впитала ${knAcc(count())}"><p style="text-align:center;margin-bottom:14px">Нажми на картинку и подержи, чтобы сохранить или переслать.</p><button class="btn y" data-do="send">Отправить</button>` : '<p style="padding:40px 0">Рисую…</p>'}${BOT ? '<button class="btn o" data-do="invite">Позвать друга</button>' : ''}</div></main>`;
let shot = null;
const makeShot = async () => { const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), n = count();
  try { await Promise.race([document.fonts.load('80px Forum', 'Кл'), new Promise((r) => setTimeout(r, 1500))]); } catch (e) {}
  g.fillStyle = '#f7a899'; g.fillRect(0, 0, W, H); g.fillStyle = '#d9705c'; g.fillRect(0, 890, W, H - 890);
  g.fillStyle = '#1d1a1c'; g.font = '92px Forum, Georgia, serif'; g.fillText('Моя Клякса', 70, 130); g.fillText(n ? 'впитала ' + knAcc(n) : 'ждёт первую книгу', 70, 228);
  const img = new Image(); await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-30 0 260 240" width="780" height="720">${BLOTS[stageOf(n)]}</svg>`); }); g.drawImage(img, 150, 232, 758, 700);
  const cw = 148, gap = 14, x0 = (W - cw * 6 - gap * 5) / 2; ERAS.forEach((e, ei) => { const x = x0 + ei * (cw + gap), y = 970; g.fillStyle = e.wall; g.fillRect(x, y, cw, 270); const list = BOOKS.filter((b) => b.e === e.k), per = Math.ceil(list.length / 4);
    list.forEach((b, i) => { const r = Math.floor(i / per), bw = (cw - 16) / per, h = b.h * .44; g.fillStyle = isRead(b.id) ? b.fill : 'rgba(255,255,255,.2)'; g.fillRect(x + 8 + (i % per) * bw, y + 60 + r * 66 - h, bw - 2, h); });
    g.fillStyle = e.edge; for (let r = 0; r < 4; r++) g.fillRect(x, y + 60 + r * 66, cw, 6); });
  g.fillStyle = '#1d1a1c'; g.font = '700 40px "PT Sans", Arial, sans-serif'; g.fillText('А твоя в каком облике?' + (BOT ? '  t.me/' + BOT : ''), x0, 1306);
  shot = await new Promise((r) => c.toBlob(r, 'image/png')); return URL.createObjectURL(shot); };

/* ---------- рисование ---------- */
const NAV = [['shelves', 'Полки', 'M3 3h4v14H3zM9 5h4v12H9zM15 3l4 1-3 13-4-1zM2 20h18'], ['asks', 'Вопросы', 'M7 7a4 4 0 1 1 5 4c-1 .5-1 1-1 3M11 18v1'], ['blot', 'Клякса', 'M11 2c1 5 7 6 7 12a7 7 0 0 1-14 0c0-6 6-7 7-12z'], ['mine', 'Моё чтение', 'M3 18V9M8 18V4M13 18v-7M18 18V6']];
const VIEWS = { start, shelves, asks: asksList, ask, blot: blotView, mine, quiz: quizView, mark, add, share: shareView };
const keep = () => { const w = document.getElementById('walk'); if (w) scrolls = Object.fromEntries([...w.children].map((s) => [s.id, s.scrollTop])); const p = $app.querySelector('.page,.stage'); if (p) view.y = p.scrollTop; const l = $app.querySelector('.looks'); if (l) view.x = l.scrollLeft; const s = $app.querySelector('.sheet'); if (s) view.sy = s.scrollTop; };
function draw() {
  const bare = ['start', 'quiz', 'mark', 'add', 'share'].includes(view.n);
  $app.innerHTML = VIEWS[view.n]() + (bare ? '' : `<nav aria-label="Разделы">${NAV.map(([k, t, d]) => `<button data-do="tab" data-id="${k}" aria-pressed="${k === view.n || (k === 'asks' && view.n === 'ask')}"><svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>${t}</button>`).join('')}</nav>`) + (sheet ? bookSheet() : '')
    + (toast ? `<div class="toast" role="status">${blot(stageOf(count()))}<div><h2>${toast.h}</h2><p class="small">${toast.p}</p><button data-do="blot">Посмотреть на Кляксу</button></div></div>` : '') + (note ? `<div class="toast" role="alert"><p style="flex:1">${note}</p><button data-do="hush">Понятно</button></div>` : '');
  const w = document.getElementById('walk'); if (w) { w.scrollLeft = era * w.clientWidth; [...w.children].forEach((s) => { s.scrollTop = scrolls[s.id] || 0; }); w.addEventListener('scroll', () => { const i = Math.round(w.scrollLeft / w.clientWidth); if (i !== era) { era = i; strip(); } }, { passive: true }); strip(); }
  const p = $app.querySelector('.page,.stage'); if (p && view.y) p.scrollTop = view.y; const l = $app.querySelector('.looks'); if (l) l.scrollLeft = view.x ?? Math.max(0, stageOf(count()) * 82 - 130);
  const t = tg(); if (t && t.BackButton) { const need = sheet || past.length; need ? t.BackButton.show() : t.BackButton.hide(); }
}
const strip = () => { const s = $app.querySelector('.strip'); if (!s) return; [...s.children].forEach((b, i) => b.setAttribute('aria-pressed', i === era)); const b = s.children[era]; s.scrollTo({ left: b.offsetLeft - s.clientWidth / 2 + b.clientWidth / 2, behavior: 'auto' }); };
const setRead = (id, on) => { st.r = st.r.filter((x) => x !== id); if (on) { st.r.push(id); st.w = st.w.filter((x) => x !== id); } st.start = 1; save(); };
const cheer = (title) => { const n = count(), grew = STEPS.includes(n) && n; toast = { h: grew ? NEWS[stageOf(n)] : 'Клякса впитала книгу', p: `«${esc(title)}», это уже ${kn(n)}. ${nextLine(n)}.` }; const t = tg(); if (t && t.HapticFeedback) try { t.HapticFeedback.notificationOccurred('success'); } catch (e) {} clearTimeout(timer); timer = setTimeout(() => { if (toast) { toast = null; const el = $app.querySelector('.toast'); if (el && !note) el.remove(); } }, 6000); };

const DO = {
  tab: (d) => root(d.id), back, shut: () => { sheet = null; toast = null; keep(); draw(); }, hush: () => { note = ''; draw(); },
  era: (d) => { const w = document.getElementById('walk'); w.scrollTo({ left: d.i * w.clientWidth, behavior: calm() ? 'auto' : 'smooth' }); },
  book: (d) => { keep(); sheet = d.id; toast = null; draw(); }, hop: (d) => { sheet = d.id; toast = null; draw(); },
  read: (d) => { keep(); const on = !isRead(d.id); setRead(d.id, on); if (on) cheer(byId[d.id].t); else toast = null; draw(); const s = $app.querySelector('.sheet'); if (s) s.scrollTop = view.sy || 0; },
  want: (d) => { keep(); st.w = st.w.includes(d.id) ? st.w.filter((x) => x !== d.id) : st.w.concat(d.id); st.start = 1; save(); draw(); const s = $app.querySelector('.sheet'); if (s) s.scrollTop = view.sy || 0; },
  ask: (d) => go('ask', { id: d.id }), light: (d) => { const q = ASKS.find((x) => x.id === d.id); keep(); past = []; view = { n: 'shelves' }; sheet = null; lit = d.id; const list = BOOKS.filter((b) => q.a[b.id]), has = list.some((b) => b.e === ERAS[era].k); if (!has) era = ERAS.findIndex((e) => e.k === list[0].e); scrolls = {}; draw();
    const w = document.getElementById('walk'); [...w.children].forEach((s) => { const h = s.querySelector('.hot'); if (h) s.scrollTop = Math.max(0, h.getBoundingClientRect().top - s.getBoundingClientRect().top - 180); }); },
  unlit: () => { keep(); lit = null; draw(); }, blot: () => { lit = null; past = []; go('blot'); past = []; draw(); }, look: (d) => { keep(); look = +d.i; draw(); }, mine: () => root('mine'),
  leave: () => { leave(); toast = null; draw(); }, prev: () => { if (quiz.res) quiz.res = null; else quiz.i--; view = { n: 'quiz' }; toast = null; draw(); },
  quiz: () => { quiz = { a: [], i: 0 }; if (view.n === 'quiz') { view = { n: 'quiz' }; draw(); } else go('quiz'); }, ans: (d) => { quiz.a[quiz.i] = +d.i; if (quiz.i === Q.length - 1) quiz.res = pickFive(quiz.a); else quiz.i++; view = { n: 'quiz' }; draw(); },
  toshelf: () => { const now = quiz.res.map((x) => x.id); st.w = st.w.filter((x) => !st.q.includes(x) || now.includes(x)); st.q = now; quiz.res.forEach((x) => { if (!st.w.includes(x.id)) st.w.push(x.id); }); st.start = 1; save(); era = ERAS.findIndex((e) => e.k === byId[quiz.res[0].id].e); scrolls = {}; root('shelves'); },
  mark: () => { find = ''; go('mark'); }, tick: (d, el) => { setRead(d.id, !isRead(d.id)); const on = isRead(d.id); el.setAttribute('aria-pressed', on); el.querySelector('i').textContent = on ? '✓' : ''; document.getElementById('foot').innerHTML = markFoot(); },
  done: () => { st.start = 1; save(); root('blot'); }, skip: () => { st.start = 1; save(); root('shelves'); }, add: () => go('add'),
  del: (d) => { keep(); st.o.splice(+d.i, 1); save(); draw(); },
  share: async () => { go('share'); const v = view; try { v.url = await makeShot(); } catch (e) { note = 'Картинка не нарисовалась. Попробуй ещё раз.'; back(); return; } if (view === v) draw(); },
  send: async () => { const f = new File([shot], 'klyaksa.png', { type: 'image/png' }); try { if (!navigator.canShare || !navigator.canShare({ files: [f] })) throw 0; await navigator.share({ files: [f] }); } catch (e) { if (e && e.name === 'AbortError') return; note = 'Здесь отправить кнопкой нельзя. Подержи палец на картинке и выбери «Сохранить» или «Переслать».'; draw(); } },
  invite: () => { const u = 'https://t.me/share/url?url=' + encodeURIComponent('https://t.me/' + BOT) + '&text=' + encodeURIComponent('Моя Клякса впитала ' + knAcc(count()) + '. А твоя?'); const t = tg(); t ? t.openTelegramLink(u) : open(u); },
};
$app.addEventListener('click', (e) => { const b = e.target.closest('[data-do]'); if (!b) return; if (b.type !== 'submit' || b.dataset.do) e.preventDefault(); DO[b.dataset.do](b.dataset, b); });
$app.addEventListener('input', (e) => { if (e.target.id === 'find') { find = e.target.value; document.getElementById('rows').innerHTML = markRows(); } });
$app.addEventListener('submit', (e) => { e.preventDefault(); const v = (i) => document.getElementById(i), t = v('ot').value.trim(), a = v('oa').value.trim(), y = /^\d{1,4}$/.test(v('oy').value.trim()) ? +v('oy').value : 0, now = new Date().getFullYear(), err = v('oerr');
  if (!t) { err.textContent = 'Напиши название.'; return; } if (!(y > 0) || (!v('ob').checked && y > now) || y > 4000) { err.textContent = 'Проверь год: нужны только цифры.'; return; }
  const twin = BOOKS.find((b) => norm(b.t) === norm(t)); if (twin) { find = ''; if (!isRead(twin.id)) { setRead(twin.id, true); cheer(twin.t); } past = []; view = { n: 'shelves' }; era = ERAS.findIndex((x) => x.k === twin.e); sheet = twin.id; draw(); return; }
  const yy = v('ob').checked ? -y : y; st.o.push({ t, a, y: yy }); st.start = 1; save(); find = ''; past = []; view = { n: 'shelves' }; era = ERAS.findIndex((x) => x.k === ownEra(yy)); scrolls = {}; cheer(t); draw(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && (sheet || past.length)) back(); });
addEventListener('resize', () => { const w = document.getElementById('walk'); if (w) w.scrollLeft = era * w.clientWidth; });

/* ---------- запуск ---------- */
const inTg = /tgWebApp/.test(location.hash) || !!window.TelegramWebviewProxy;
const boot = async () => {
  const l = local.get(); if (l) st = l; if (!st.start) view = { n: 'start' }; draw();
  if (!inTg) return;
  await new Promise((r) => { const s = document.createElement('script'); s.src = 'https://telegram.org/js/telegram-web-app.js'; s.onload = r; s.onerror = r; setTimeout(r, 6000); document.head.append(s); });
  if (!(window.Telegram && Telegram.WebApp)) return; window.__tg = true; const t = tg();
  try { t.ready(); t.expand(); if (t.isVersionAtLeast('6.1')) { t.setHeaderColor('#14121f'); t.setBackgroundColor('#1d1a33'); t.BackButton.onClick(back); } if (t.isVersionAtLeast('7.7')) t.disableVerticalSwipes(); } catch (e) {}
  if (!t.isVersionAtLeast('6.9')) return;
  // если облако не ответило, ничего в него не пишем, чтобы не затереть старые отметки
  try { const before = st.t, d = await cloud.get(); cloudOk = true; if (d && d.t > st.t) { st = d; local.set(st); if (view.n === 'start' && st.start) view = { n: 'shelves' }; keep(); draw(); } else if (st.t && (!d || before >= d.t)) save(); } catch (e) { cloudOk = false; }
};
boot();
}
