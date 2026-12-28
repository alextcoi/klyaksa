// Клякса: библиотека мировой литературы. Без сервера: книги лежат в books.js, прочитанное хранит Телеграм.
{
const BOT = 'KlyaksaApp'; // имя бота без @: нужно для кнопки «Позвать друга»
const SUPPORT = 'https://t.me/hiklyaksa/3'; // пост, под которым ставят звёзды; пустая строка убирает кнопку
const $app = document.getElementById('app');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// корешок подстраивается под название: длинное слово делает его выше, много строк шире
const fit = (b) => { const words = b.t.replace(/-/g, '- ').split(' '), long = Math.max(...words.map((x) => x.length)); b.fs = Math.min(12.5, 98 / (long * .6)); const ch = b.fs * .6; b.h = Math.min(130, Math.max(b.h + 6, long * ch + 24)); const per = (b.h - 22) / ch; let lines = 1, len = 0; for (const x of words) { if (len && len + 1 + x.length > per) { lines++; len = x.length; } else len += (len ? 1 : 0) + x.length; } b.w = Math.max(44, lines * 15 + 12); };
const byId = Object.fromEntries(BOOKS.map((b) => [b.id, b]));
const eraOf = Object.fromEntries(ERAS.map((e) => [e.k, e]));
BOOKS.forEach((b, i) => { b.fill = STYLE[b.e].bk[(i * 3 + (i >> 2)) % 4]; fit(b); });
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
const GAIN = ['', 'откроются глаза', 'появятся руки и ноги', 'в руках будет книга', 'появится шарф', 'появятся золотые очки', 'появится винный плащ', 'в руке будет перо', 'над головой зажгутся золотые капли', 'она сядет на трон из книг'];
const NEWS = ['', 'Клякса открыла глаза', 'Клякса встала на ноги', 'Клякса взяла книгу', 'У Кляксы шарф', 'У Кляксы золотые очки', 'У Кляксы винный плащ', 'У Кляксы перо', 'Над Кляксой золотые капли', 'Клякса на троне из книг'];
const count = () => st.r.filter((x) => byId[x]).length + st.o.length;
const stageOf = (n) => STEPS.filter((x) => n >= x).length - 1;
const blot = (s, cls = '') => { const h = HERO[s], eye = (k) => h.e.includes(k) ? `<img class="ey e${k}" src="k${s}${k}.webp" alt="" style="left:${h.p[0]}%;top:${h.p[1]}%;width:${h.p[2]}%;height:${h.p[3]}%">` : ''; return `<span class="hero h${s} ${cls}" style="aspect-ratio:${h.r}"><img src="k${s}.webp" alt="">${eye('g')}${eye('c')}</span>`; };
const nextLine = (n) => { const s = stageOf(n), m = STEPS[s + 1]; return m ? 'Ещё ' + kn(m - n) + ', и ' + GAIN[s + 1] : 'Все облики собраны'; };

/* ---------- экраны ---------- */
let view = { n: 'shelves' }, past = [], sheet = null, lit = null, toast = null, note = '', era = 0, scrolls = {}, quiz = null, look = null, find = '', timer;
const go = (n, extra) => { keep(); past.push([view, sheet]); if (past.length > 30) past.shift(); view = { n, ...extra }; sheet = null; toast = null; look = null; draw(); };
const root = (n) => { keep(); past = []; view = { n }; sheet = null; look = null; lit = null; toast = null; draw(); };
const back = () => { if (sheet) sheet = null; else if (view.n === 'quiz' && (quiz.res || quiz.i)) return DO.prev(); else leave(); toast = null; draw(); };
const leave = () => { { const p = past.pop(); if (p) [view, sheet] = p; else view = { n: 'shelves' }; } };
const X = IC.x, BACK = IC["chevron-left"], pic = (id, k = "s") => PICSRC(id, k);
const close = `<button class="g l" data-do="back" aria-label="Назад">${BACK}</button>`;
const isRead = (id) => st.r.includes(id);
const cover = (b) => isRead(b.id) ? `<div class="cover gold"><img src="${pic(b.id)}" alt=""></div>` : `<div class="cover cl" style="background-color:${b.fill}"><span>${esc(b.t)}</span></div>`;
const vars = (e) => { const c = STYLE[e]; return `--bg:${c.bg};--in:${c.in};--fo:${c.fo}`; };
// картина для вопроса: у каждого своя
const askPic = {}; { const used = new Set(); [...ASKS].sort((a, b) => Object.keys(a.a).filter((x) => PIC0.has(x)).length - Object.keys(b.a).filter((x) => PIC0.has(x)).length).forEach((q) => { const l = Object.keys(q.a).filter((x) => PIC0.has(x)), f = l.find((x) => !used.has(x)) || l[0] || 'pride'; used.add(f); askPic[q.id] = f; }); }
const answered = (q) => Object.keys(q.a).filter(isRead).length;

const ownEra = (y) => y < 476 ? 'ant' : y < 1500 ? 'med' : y < 1620 ? 'ren' : y < 1801 ? 'enl' : y < 1901 ? 'nin' : 'xx';
const SPOT = 3;
let fresh = null;
const painted = (b, img, cls, at) => `<div class="slot"><button class="bk p${cls}" ${at} style="width:${b.w}px;height:${b.h}px;font-size:${b.fs.toFixed(1)}px"><img src="${img}" alt=""><span>${esc(b.t)}</span></button></div>`;
const spine = (b, hot) => { const on = isRead(b.id), cls = `${!on && st.w.includes(b.id) ? ' want' : ''}${hot && hot[b.id] ? ' hot' : ''}${fresh === b.id ? ' fresh' : ''}`, at = `data-do="book" data-id="${b.id}" aria-label="${esc(b.t)}, ${esc(b.a)}, ${on ? 'прочитано' : 'не прочитано'}"`;
  if (on) return painted(b, pic(b.id), cls, at);
  return `<div class="slot"><button class="bk${cls}" ${at} style="width:${b.w}px;height:${b.h}px;font-size:${b.fs.toFixed(1)}px;background-color:${b.fill}"><span>${esc(b.t)}</span></button></div>`; };
const ownPic = (o, k) => { const l = BOOKS.filter((b) => b.e === k && PIC0.has(b.id)); let h = 7; for (const c of o.t) h = (h * 31 + c.charCodeAt(0)) >>> 0; return pic(l[h % l.length].id); };
const shelf = (name, n, inner) => `<div class="shelf"><h3><span>${esc(name)}</span><i>${n}</i></h3><div class="books">${inner}</div></div>`;
const shelves = () => {
  const n = count(), hot = lit && ASKS.find((q) => q.id === lit).a, me = `<div class="slot"><button class="me" data-do="blot" aria-label="Клякса, ${kn(n)}">${blot(stageOf(n))}</button></div>`;
  return `<div class="strip" role="group" aria-label="Периоды">${ERAS.map((e, i) => `<button data-do="era" data-i="${i}" aria-pressed="${i === era}">${e.name}</button>`).join('')}</div>
  <main><div class="walk${lit ? ' lit' : ''}" id="walk">${ERAS.map((e) => {
    const all = BOOKS.filter((b) => b.e === e.k), own = st.o.filter((o) => ownEra(o.y) === e.k), c = STYLE[e.k], d = all.filter((b) => isRead(b.id)).length + own.length, tot = all.length + own.length;
    return `<section class="era" id="era-${e.k}" aria-label="${e.name}" style="${vars(e.k)}"><div class="top0"><img src="${pic(c.pic, 'b')}" alt="" style="object-position:${c.pos}"><div><h2>${e.name}</h2><p>${e.dates}</p><b>Прочитано ${d} из ${tot}</b><u><i style="width:${Math.max(d ? 2 : 0, 100 * d / tot)}%"></i></u></div></div>
      <div class="case">${own.length ? shelf('Твои книги', own.length, own.map((o) => { const x = { t: o.t.slice(0, 40), h: 112 }; fit(x); return painted(x, ownPic(o, e.k), '', `data-do="mine" aria-label="${esc(o.t)}, твоя книга"`); }).join('')) : ''}
      ${e.shelves.map((s, i) => { const l = all.filter((b) => b.s === i), cells = l.map((b) => spine(b, hot)); if (!i) cells.splice(SPOT, 0, me); return shelf(s.name, l.filter((b) => isRead(b.id)).length + ' из ' + l.length, cells.join('')); }).join('')}</div></section>`; }).join('')}</div></main>
  ${lit ? `<div class="litbar"><b>${esc(ASKS.find((q) => q.id === lit).q)}</b><button data-do="ask" data-id="${lit}">Ответы</button><button data-do="unlit" aria-label="Убрать подсветку">${X}</button></div>` : ''}`;
};
const asksList = () => `<main><div class="page"><h1>Что тебя сейчас волнует?</h1><p class="lead">Книги отвечают на один вопрос по-разному. Выбери свой.</p><button class="btn" data-do="quiz">${st.q.length ? 'Пройти анкету ещё раз' : 'Не знаю, с чего начать'}</button><div class="tiles">${ASKS.map((q) => `<button data-do="ask" data-id="${q.id}"><img src="${pic(askPic[q.id], 'b')}" alt="" loading="lazy"><span>${esc(q.q)}<i>${answered(q)} из ${Object.keys(q.a).length}</i></span></button>`).join('')}</div></div></main>`;
const ask = () => { const q = ASKS.find((x) => x.id === view.id), list = BOOKS.filter((b) => q.a[b.id]);
  return `<main><div class="page full">${close}<div class="pic"><img src="${pic(askPic[q.id], 'b')}" alt=""></div><div class="over"><h1>${esc(q.q)}</h1><p class="lead">Ты знаешь ${answered(q)} из ${plural(list.length, 'ответа', 'ответов', 'ответов')}</p><div class="line">${list.map((b) => `<button class="ans" data-do="book" data-id="${b.id}">${cover(b)}<span><h2>${esc(b.t)}</h2><small>${esc(b.a.charAt(0).toUpperCase() + b.a.slice(1))}</small>${esc(q.a[b.id])}</span></button>`).join('')}</div>
  <button class="btn" data-do="light" data-id="${q.id}">Показать на полках</button></div></div></main>`; };
const blotView = () => { const n = count(), s = stageOf(n), v = look ?? s, m = STEPS[s + 1];
  return `<main><div class="stage"><div class="say"><h1>${v === s ? (n ? 'Прочитано ' + n : 'Чистая капля') : v > s ? 'Облик на ' + STEPS[v] : 'Уже пройден'}</h1><p>${v === s ? (n ? nextLine(n) : 'Отметь первую прочитанную книгу, и она откроет глаза') : v > s ? 'До него ещё ' + kn(STEPS[v] - n) : (v ? 'Такой Клякса была на ' + STEPS[v] : 'Такой Клякса была до первой книги')}</p></div>
  <div class="scene" data-do="poke">${v ? blot(v, 'live' + (v > s ? ' dim' : '')) : blot(0, 'live')}</div><div class="prog"><div class="bar"><i style="width:${m ? Math.max(2, Math.round(100 * (n - STEPS[s]) / (m - STEPS[s]))) : 100}%"></i></div>
  <div class="looks">${STEPS.map((c, i) => `<button data-do="look" data-i="${i}" aria-pressed="${i === v}" class="${i > s ? 'f' : ''}" aria-label="Облик на ${kn(c)}">${blot(i)}${c}</button>`).join('')}</div><button class="btn" data-do="share">Картинка для друзей</button>${SUPPORT ? '<button class="quiet" data-do="support">Поддержать Кляксу</button>' : ''}</div></div></main>`; };
const mine = () => { const n = count();
  const gaps = ERAS.flatMap((e) => e.shelves.map((s, i) => { const l = BOOKS.filter((b) => b.e === e.k && b.s === i); return { e, s, l, d: l.filter((b) => isRead(b.id)).length }; })).filter((g) => g.d === 0).sort((a, b) => b.l.length - a.l.length);
  const g = n ? gaps[0] : null, in1 = g && byId[g.s.entry], want = st.w.map((x) => byId[x]).filter((b) => b && !isRead(b.id));
  return `<main><div class="page"><h1>Моё чтение</h1><p style="margin:6px 0 18px">${n ? 'Прочитано ' + knAcc(n) + '.' : 'Здесь появится твоя карта: какие периоды ты знаешь, а какие пропустил.'}</p>
  <div class="row" style="margin-bottom:20px"><button class="btn" data-do="mark">Отметить прочитанное</button><button class="btn o" data-do="add">Своя книга</button></div>
  <section class="fact"><h2>Периоды</h2><div class="bars">${ERAS.map((e) => { const l = BOOKS.filter((b) => b.e === e.k), d = l.filter((b) => isRead(b.id)).length; return `<div><span>${e.name}</span><b><i style="width:${100 * d / l.length}%"></i></b><span>${d} из ${l.length}</span></div>`; }).join('')}</div></section>
  ${g ? `<section class="fact"><h2>Пустая полка: ${esc(g.s.name)}, ${g.e.name}</h2><p style="margin-bottom:10px">Проще всего войти сюда через «${esc(in1.t)}». ${esc(in1.why)}</p><button class="btn" data-do="book" data-id="${in1.id}">Открыть книгу</button></section>` : ''}
  <section class="fact"><h2>Хочу прочитать</h2>${want.length ? `<div class="chips">${want.map((b) => `<button data-do="book" data-id="${b.id}">${esc(b.t)}</button>`).join('')}</div>` : '<p>Пока пусто. Анкета подберёт пять книг для начала.</p>'}<button class="btn o" style="margin-top:14px" data-do="quiz">${st.q.length ? 'Пройти анкету ещё раз' : 'Подобрать пять книг'}</button></section>
  ${st.o.length ? `<section class="fact"><h2>Твои книги</h2>${st.o.map((o, i) => `<div class="own"><span>${esc(o.t)}<br><small class="mute">${esc(o.a)}${o.a ? ', ' : ''}${o.y < 0 ? -o.y + ' до н. э.' : o.y}</small></span><button data-do="del" data-i="${i}">Убрать</button></div>`).join('')}</section>` : ''}
  ${SUPPORT ? '<section class="fact"><h2>Поддержать Кляксу</h2><p style="margin-bottom:12px">Клякса бесплатная, и так останется. Если она помогла найти хорошую книгу, можно сказать спасибо звёздами. Подойдёт любая сумма.</p><button class="btn o" data-do="support">Поддержать Кляксу</button></section>' : ''}
  <p class="small mute" style="margin-top:18px">${tg() ? (cloudOk ? 'Отметки хранит Телеграм, они есть на всех твоих устройствах.' : 'Сейчас отметки сохраняются только на этом телефоне.') : 'Отметки хранятся в этом браузере.'} Описания книг пишем сами и продолжаем сверять с источниками. Картины из общественного достояния.</p></div></main>`; };
const start = () => `<main><div class="page hello bare"><div class="big">${blot(1, 'live')}</div><h1>Это Клякса. Она растёт от прочитанных книг</h1><p style="margin:12px 0 20px">Перед тобой мировая литература, расставленная по периодам. С чего начнём?</p>
  <button class="door" data-do="quiz"><h2>Хочу начать читать</h2>Шесть простых вопросов, и подберём пять книг</button><button class="door" data-do="mark"><h2>Я уже читаю</h2>Отметь прочитанное и посмотри, какой она станет</button>
  <button class="btn o" style="margin-top:20px" data-do="skip">Просто посмотреть полки</button></div></main>`;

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
const quizView = () => { if (quiz.res) return `<main><div class="page bare">${shut}<h1>Начни с этих пяти</h1><p style="margin:8px 0 16px">Они из разных периодов. Первая самая короткая и лёгкая.</p>${quiz.res.map(({ id, best }, i) => { const b = byId[id]; return `<button class="pick" data-do="book" data-id="${id}">${cover(b)}<span><h2>${esc(b.t)}</h2><small class="mute">${esc(b.a)}, ${eraOf[b.e].name}</small><p>${best ? 'Подходит тебе: ' + WHY[best] + '. ' : ''}${i === 0 ? 'Короткая, начни с неё.' : LEN[b.len]}</p></span></button>`; }).join('')}
  <button class="btn" data-do="toshelf">Поставить закладки и пойти к полкам</button><button class="btn o" data-do="prev">Изменить ответы</button><button class="btn o" data-do="quiz">Пройти заново</button></div></main>`;
  const i = quiz.i, q = Q[i]; return `<main><div class="page full bare">${shut}<div class="pic"><img src="${pic(["holmes", "copperfield", "treasure", "sense", "lighth", "sonnets"][i], "b")}" alt=""></div><div class="over"><div class="steps" role="img" aria-label="Вопрос ${i + 1} из ${Q.length}">${Q.map((_, k) => `<i class="${k <= i ? 'd' : ''}"></i>`).join('')}</div><h1>${q.q}</h1><div class="opts">${q.o.map((o, k) => `<button data-do="ans" data-i="${k}" aria-pressed="${quiz.a[i] === k}">${o[0]}</button>`).join('')}</div>${i ? '<button class="btn o" style="margin-top:22px" data-do="prev">Назад к прошлому вопросу</button>' : ''}</div></div></main>`; };

const norm = (s) => s.toLowerCase().replace(/ё/g, 'е');
const markRows = () => { const f = norm(find.trim()); const out = ERAS.map((e) => { const l = BOOKS.filter((b) => b.e === e.k && (!f || norm(b.t + ' ' + b.a).includes(f))); return l.length ? `<h3>${e.name}</h3>${l.map((b) => `<button data-do="tick" data-id="${b.id}" aria-pressed="${isRead(b.id)}"><span>${esc(b.t)}<small>${esc(b.a)}</small></span><i>${isRead(b.id) ? IC.check : ''}</i></button>`).join('')}` : ''; }).join('');
  return out || `<p style="padding:18px 0">Такой книги у нас пока нет.</p><button class="btn" data-do="add" style="display:block;text-align:center">Добавить как свою</button>`; };
const markFoot = () => `<button class="btn" data-do="done">Готово, ${kn(count())}</button>`;
const mark = () => `<main><div class="page bare" id="markpage" data-b>${close}<h1>Что ты уже читал?</h1><p style="margin:6px 0 12px">Отмечай подряд. Клякса подрастёт сразу.</p><input id="find" type="search" placeholder="Название или автор" aria-label="Найти книгу" value="${esc(find)}"><div class="marks" id="rows">${markRows()}</div></div><div class="foot" id="foot">${markFoot()}</div></main>`;
const add = () => `<main><form class="page bare" id="own">${close}<h1>Своя книга</h1><p style="margin:6px 0 8px">Она встанет в свой период по году, а Клякса её тоже впитает.</p><label for="ot">Название</label><input id="ot" maxlength="120" required value="${esc(find)}"><label for="oa">Автор</label><input id="oa" maxlength="80"><label for="oy">Год написания, можно примерно</label><input id="oy" inputmode="numeric" maxlength="4" required><label style="display:flex;align-items:center;gap:10px;min-height:44px"><input id="ob" type="checkbox" style="width:22px;min-height:22px;accent-color:#f0c766">До нашей эры</label><p id="oerr" role="alert" class="err"></p><button class="btn">Поставить на полку</button></form></main>`;

const bookSheet = () => { const b = byId[sheet], on = isRead(b.id), w = st.w.includes(b.id), qs = ASKS.filter((q) => q.a[b.id]), from = LINKS.filter((l) => l[1] === b.id).map((l) => byId[l[0]]), to = LINKS.filter((l) => l[0] === b.id).map((l) => byId[l[1]]);
  const chips = (h, l) => l.length ? `<div><b class="small">${h}</b><div class="chips">${l.map((x) => `<button data-do="hop" data-id="${x.id}">${esc(x.t)}</button>`).join('')}</div></div>` : '';
  return `<button class="veil" data-do="shut" aria-label="Закрыть карточку"></button><div class="sheet" role="dialog" aria-label="${esc(b.t)}"><button class="g" data-do="shut" aria-label="Закрыть">${X}</button><div class="pic${on ? ' gold' : ' shutd'}${fresh === b.id ? ' fresh' : ''}" style="--c:${b.fill}"><img src="${pic(b.id, on ? 'b' : 's')}" alt="">${on ? '' : '<em>Картина откроется, когда прочитаешь</em>'}</div>
  <div class="over"><h2>${esc(b.t)}</h2><p class="lead">${esc(b.a)}<br>${esc(b.d)}</p><p class="why">${esc(b.why)}</p>
  <div class="row"><button class="btn${on ? ' o' : ''}" data-do="read" data-id="${b.id}">${on ? 'Снять отметку' : 'Я это прочитал'}</button>${on ? '' : `<button class="btn o" data-do="want" data-id="${b.id}">${w ? 'Убрать закладку' : 'Хочу прочитать'}</button>`}</div>
  <div class="asks"><b>О чём спрашивает эта книга</b>${qs.map((q) => `<button data-do="ask" data-id="${q.id}"><b>${esc(q.q)}</b>${esc(q.a[b.id])}</button>`).join('')}</div>${chips('Что было до неё', from)}${chips('Где отозвалась потом', to)}</div></div>`; };

/* ---------- картинка ---------- */
const shareView = () => `<main><div class="page">${close}<h1>Картинка для друзей</h1>${view.url ? `<img class="shot" src="${view.url}" alt="Моя Клякса впитала ${knAcc(count())}"><p style="text-align:center;margin-bottom:14px">Нажми на картинку и подержи, чтобы сохранить или переслать.</p><button class="btn" data-do="send">Отправить</button>` : '<p style="padding:40px 0">Рисую…</p>'}${BOT ? '<button class="btn o" data-do="invite">Позвать друга</button>' : ''}</div></main>`;
let shot = null;
const makeShot = async () => { const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), n = count();
  try { await Promise.race([Promise.all([document.fonts.load('600 80px Onest', 'Кл3'), document.fonts.load('40px Onest', 'Кл3')]), new Promise((r) => setTimeout(r, 1500))]); } catch (e) {}
  const get = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
  g.fillStyle = '#120f0c'; g.fillRect(0, 0, W, H); const gl = g.createRadialGradient(W / 2, 640, 40, W / 2, 640, 520); gl.addColorStop(0, '#b07c39'); gl.addColorStop(.55, '#4a3219'); gl.addColorStop(1, '#120f0c'); g.fillStyle = gl; g.fillRect(0, 0, W, H);
  g.fillStyle = '#f6f4f0'; g.textAlign = 'center'; g.font = '600 82px Onest, Arial, sans-serif'; g.fillText('Моя Клякса', W / 2, 140); g.fillText(n ? 'впитала ' + knAcc(n) : 'ждёт первую книгу', W / 2, 238);
  const k = await get('k' + stageOf(n) + '.webp'), kh = stageOf(n) < 2 ? 480 : 610, kw = kh * k.width / k.height; g.drawImage(k, W / 2 - kw / 2, 910 - kh, kw, kh);
  const l = [...st.r].reverse().filter((x) => PIC.has(x)).concat([]).filter((x, i, a) => a.indexOf(x) === i).slice(0, 6), cw = 150, x0 = (W - cw * 6 - 16 * 5) / 2;
  for (let i = 0; i < l.length; i++) { const im = await get(await window.PICREADY(l[i])), x = x0 + i * (cw + 16); g.fillStyle = '#f0c766'; g.fillRect(x - 5, 935, cw + 10, 232); g.save(); g.beginPath(); g.roundRect ? g.roundRect(x, 940, cw, 225, 2) : g.rect(x, 940, cw, 225); g.clip(); g.drawImage(im, x, 940, cw, 225); g.restore(); }
  g.fillStyle = '#cf9a62'; g.fillRect(x0 - 14, 1166, W - 2 * x0 + 28, 5); g.fillStyle = '#f6f4f0'; g.font = '36px Onest, Arial, sans-serif'; g.fillText('А твоя в каком облике?' + (BOT ? '  t.me/' + BOT : ''), W / 2, 1272);
  shot = await new Promise((r) => c.toBlob(r, 'image/png')); return URL.createObjectURL(shot); };

/* ---------- рисование ---------- */
const NAV = [['shelves', 'Полки', 'library'], ['asks', 'Вопросы', 'circle-question-mark'], ['blot', 'Клякса', 'droplet'], ['mine', 'Моё', 'user-round']];
const VIEWS = { start, shelves, asks: asksList, ask, blot: blotView, mine, quiz: quizView, mark, add, share: shareView };
const keep = () => { const w = document.getElementById('walk'); if (w) scrolls = Object.fromEntries([...w.children].map((s) => [s.id, s.scrollTop])); const p = $app.querySelector('.page,.stage'); if (p) view.y = p.scrollTop; const l = $app.querySelector('.looks'); if (l) view.x = l.scrollLeft; const s = $app.querySelector('.sheet'); if (s) view.sy = s.scrollTop; };
const tint = (c) => { const t = tg(); if (t && t.isVersionAtLeast('6.1') && tint.c !== c) try { tint.c = c; t.setHeaderColor(c); } catch (e) {} };
function draw() {
  if (view.n !== 'shelves') { $app.style.cssText = ''; tint('#121113'); };
  const bare = ['start', 'quiz', 'mark', 'add', 'share'].includes(view.n);
  $app.innerHTML = VIEWS[view.n]() + (bare ? '' : `<nav aria-label="Разделы"${view.n === 'shelves' ? ' class="n"' : ''}>${NAV.map(([k, t, c]) => `<button data-do="tab" data-id="${k}" aria-pressed="${k === view.n || (k === 'asks' && view.n === 'ask')}">${IC[c]}${t}</button>`).join('')}</nav>`) + (sheet ? bookSheet() : '')
    + (toast ? `<div class="toast${sheet ? " low" : ""}" role="status">${blot(stageOf(count()), 'live', [0, -2, .12])}<div><h2>${toast.h}</h2><p class="small">${toast.p}</p><button data-do="blot">Посмотреть на Кляксу</button></div></div>` : '') + (note ? `<div class="toast" role="alert"><p style="flex:1">${note}</p><button data-do="hush">Понятно</button></div>` : '');
  const w = document.getElementById('walk'); if (w) { w.scrollLeft = era * w.clientWidth; [...w.children].forEach((s) => { s.scrollTop = scrolls[s.id] || 0; }); w.addEventListener('scroll', () => { const i = Math.round(w.scrollLeft / w.clientWidth); if (i !== era) { era = i; strip(); } }, { passive: true }); const sol = () => { const e = w.children[era], t = $app.querySelector('.strip'); if (t && e) t.classList.toggle('solid', e.scrollTop > 210); }; [w, ...w.children].forEach((x) => x.addEventListener('scroll', sol, { passive: true })); strip(); sol(); }
  const p = $app.querySelector('.page,.stage'); if (p && view.y) p.scrollTop = view.y; const l = $app.querySelector('.looks'); if (l) l.scrollLeft = view.x ?? Math.max(0, stageOf(count()) * 78 - 130);
  const t = tg(); if (t && t.BackButton) { const need = sheet || past.length; need ? t.BackButton.show() : t.BackButton.hide(); }
}
const strip = () => { const s = $app.querySelector('.strip'); if (!s) return; $app.style.cssText = vars(ERAS[era].k); tint(STYLE[ERAS[era].k].bg); [...s.children].forEach((b, i) => b.setAttribute('aria-pressed', i === era)); const b = s.children[era]; s.scrollTo({ left: b.offsetLeft - s.clientWidth / 2 + b.clientWidth / 2, behavior: 'auto' }); };
const setRead = (id, on) => { st.r = st.r.filter((x) => x !== id); if (on) { st.r.push(id); st.w = st.w.filter((x) => x !== id); } st.start = 1; save(); };
const cheer = (title) => { const n = count(), grew = STEPS.includes(n) && n; toast = { h: grew ? NEWS[stageOf(n)] : 'Клякса впитала книгу', p: `«${esc(title)}», это уже ${kn(n)}. ${nextLine(n)}.` }; const t = tg(); if (t && t.HapticFeedback) try { t.HapticFeedback.notificationOccurred('success'); } catch (e) {} clearTimeout(timer); timer = setTimeout(() => { if (toast) { toast = null; const el = $app.querySelector('.toast'); if (el && !note) el.remove(); } }, 6000); };

const DO = {
  tab: (d) => root(d.id), back, shut: () => { sheet = null; toast = null; keep(); draw(); fresh = null; }, poke: (d, el) => { const h = el.querySelector('.hero'); h.classList.remove('poke'); void h.offsetWidth; h.classList.add('poke'); }, hush: () => { note = ''; draw(); },
  era: (d) => { const w = document.getElementById('walk'); w.scrollTo({ left: d.i * w.clientWidth, behavior: calm() ? 'auto' : 'smooth' }); },
  book: (d) => { fresh = null; keep(); sheet = d.id; toast = null; draw(); }, hop: (d) => { sheet = d.id; toast = null; draw(); },
  read: (d) => { keep(); const on = !isRead(d.id); setRead(d.id, on); fresh = on ? d.id : null; if (on) cheer(byId[d.id].t); else toast = null; draw(); const s = $app.querySelector('.sheet'); if (s) s.scrollTop = view.sy || 0; },
  want: (d) => { keep(); st.w = st.w.includes(d.id) ? st.w.filter((x) => x !== d.id) : st.w.concat(d.id); st.start = 1; save(); draw(); const s = $app.querySelector('.sheet'); if (s) s.scrollTop = view.sy || 0; },
  ask: (d) => go('ask', { id: d.id }), light: (d) => { const q = ASKS.find((x) => x.id === d.id); keep(); past = []; view = { n: 'shelves' }; sheet = null; lit = d.id; const list = BOOKS.filter((b) => q.a[b.id]), has = list.some((b) => b.e === ERAS[era].k); if (!has) era = ERAS.findIndex((e) => e.k === list[0].e); scrolls = {}; draw();
    const w = document.getElementById('walk'); [...w.children].forEach((s) => { const h = s.querySelector('.hot'); if (h) s.scrollTop = Math.max(0, h.getBoundingClientRect().top - s.getBoundingClientRect().top - 180); }); },
  unlit: () => { keep(); lit = null; draw(); }, blot: () => { lit = null; past = []; go('blot'); past = []; draw(); }, look: (d) => { keep(); look = +d.i; draw(); }, mine: () => root('mine'),
  leave: () => { leave(); toast = null; draw(); }, prev: () => { if (quiz.res) quiz.res = null; else quiz.i--; view = { n: 'quiz' }; toast = null; draw(); },
  quiz: () => { quiz = { a: [], i: 0 }; if (view.n === 'quiz') { view = { n: 'quiz' }; draw(); } else go('quiz'); }, ans: (d) => { quiz.a[quiz.i] = +d.i; if (quiz.i === Q.length - 1) quiz.res = pickFive(quiz.a); else quiz.i++; view = { n: 'quiz' }; draw(); },
  toshelf: () => { const now = quiz.res.map((x) => x.id); st.w = st.w.filter((x) => !st.q.includes(x) || now.includes(x)); st.q = now; quiz.res.forEach((x) => { if (!st.w.includes(x.id)) st.w.push(x.id); }); st.start = 1; save(); era = ERAS.findIndex((e) => e.k === byId[quiz.res[0].id].e); scrolls = {}; root('shelves'); },
  mark: () => { find = ''; go('mark'); }, tick: (d, el) => { setRead(d.id, !isRead(d.id)); const on = isRead(d.id); el.setAttribute('aria-pressed', on); el.querySelector('i').innerHTML = on ? IC.check : ''; document.getElementById('foot').innerHTML = markFoot(); },
  done: () => { st.start = 1; save(); root('blot'); }, skip: () => { st.start = 1; save(); root('shelves'); }, add: () => go('add'),
  del: (d) => { keep(); st.o.splice(+d.i, 1); save(); draw(); },
  share: async () => { go('share'); const v = view; try { v.url = await makeShot(); } catch (e) { note = 'Картинка не нарисовалась. Попробуй ещё раз.'; back(); return; } if (view === v) draw(); },
  send: async () => { const f = new File([shot], 'klyaksa.png', { type: 'image/png' }); try { if (!navigator.canShare || !navigator.canShare({ files: [f] })) throw 0; await navigator.share({ files: [f] }); } catch (e) { if (e && e.name === 'AbortError') return; note = 'Здесь отправить кнопкой нельзя. Подержи палец на картинке и выбери «Сохранить» или «Переслать».'; draw(); } },
  support: () => { const t = tg(); if (t && t.openTelegramLink) t.openTelegramLink(SUPPORT); else window.open(SUPPORT, '_blank'); },
  invite: () => { const u = 'https://t.me/share/url?url=' + encodeURIComponent('https://t.me/' + BOT) + '&text=' + encodeURIComponent(count() ? 'Моя Клякса впитала ' + knAcc(count()) + '. А твоя?' : 'Библиотека мировой классики. Читай и расти свою Кляксу.'); const t = tg(); t ? t.openTelegramLink(u) : open(u); },
};
$app.addEventListener('click', (e) => { const b = e.target.closest('[data-do]'); if (!b) return; if (b.type !== 'submit' || b.dataset.do) e.preventDefault(); DO[b.dataset.do](b.dataset, b); });
$app.addEventListener('input', (e) => { if (e.target.id === 'find') { find = e.target.value; document.getElementById('rows').innerHTML = markRows(); } });
$app.addEventListener('submit', (e) => { e.preventDefault(); const v = (i) => document.getElementById(i), t = v('ot').value.trim(), a = v('oa').value.trim(), y = /^\d{1,4}$/.test(v('oy').value.trim()) ? +v('oy').value : 0, now = new Date().getFullYear(), err = v('oerr');
  if (!t) { err.textContent = 'Напиши название.'; return; } if (!(y > 0) || (!v('ob').checked && y > now) || y > 4000) { err.textContent = 'Проверь год: нужны только цифры.'; return; }
  const same = BOOKS.filter((b) => norm(b.t) === norm(t)), twin = same.length > 1 ? same.find((b) => norm(b.a).split(' ').some((x) => x.length > 3 && norm(a).includes(x))) : same[0]; if (twin) { find = ''; if (!isRead(twin.id)) { setRead(twin.id, true); cheer(twin.t); } past = []; view = { n: 'shelves' }; era = ERAS.findIndex((x) => x.k === twin.e); sheet = twin.id; draw(); return; }
  const yy = v('ob').checked ? -y : y; st.o.push({ t, a, y: yy }); st.start = 1; save(); find = ''; past = []; view = { n: 'shelves' }; era = ERAS.findIndex((x) => x.k === ownEra(yy)); scrolls = {}; cheer(t); draw(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && (sheet || past.length)) back(); });
addEventListener('resize', () => { const w = document.getElementById('walk'); if (w) w.scrollLeft = era * w.clientWidth; });

/* ---------- запуск ---------- */
const inTg = /tgWebApp/.test(location.hash) || !!window.TelegramWebviewProxy;
const boot = async () => {
  const l = local.get(); if (l) st = l; if (!st.start) view = { n: 'start' }; draw();
  if (!inTg) return;
  await new Promise((r) => { const s = document.createElement('script'); s.src = 'https://telegram.org/js/telegram-web-app.js'; s.onload = r; s.onerror = r; setTimeout(r, 6000); document.head.append(s); });
  if (!(window.Telegram && Telegram.WebApp)) return; window.__tg = true; const t = tg(); tint.c = 0;
  try { t.ready(); t.expand(); if (t.isVersionAtLeast('6.1')) { t.setBackgroundColor('#121113'); t.BackButton.onClick(back); } if (t.isVersionAtLeast('7.7')) t.disableVerticalSwipes(); } catch (e) {}
  if (!t.isVersionAtLeast('6.9')) return;
  // если облако не ответило, ничего в него не пишем, чтобы не затереть старые отметки
  try { const before = st.t, d = await cloud.get(); cloudOk = true; if (d && d.t > st.t) { st = d; local.set(st); if (view.n === 'start' && st.start) view = { n: 'shelves' }; keep(); draw(); } else if (st.t && (!d || before >= d.t)) save(); } catch (e) { cloudOk = false; }
};
window.REDRAW = () => { keep(); draw(); };
boot();
}
