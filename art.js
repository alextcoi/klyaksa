// Рисунки: Клякса, цвета шести эпох, верх каждого шкафа и узоры полок
{
const IK = '#16172a', FO = '#c9a46a', IV = '#f3eee4', TE = '#8a3822', WI = '#651d30';
/* ---------- Клякса ---------- */
const D0 = 'M0 -84C7 -48 56 -16 56 30A56 56 0 0 1 -56 30C-56 -16 -7 -48 0 -84Z', D1 = 'M17 -98C19 -64 47 -36 47 8A47 47 0 0 1 -47 8C-47 -36 -12 -70 17 -98Z';
const LEG = 'M-15 46C-17 70 -16 90 -15 102M15 46C18 70 17 90 15 102', SHOE = (x, s) => `M${x - s * 6} 108C${x - s * 7} 100 ${x + s * 2} 98 ${x + s * 7} 101L${x + s * 22} 106Q${x + s * 23} 108 ${x + s * 20} 108Z`;
const HIP = 'M-42 24C-86 34 -68 60 -38 42', HOLD = 'M41 26C60 46 72 42 80 26', UP = 'M42 22C66 36 86 20 90 -6', REST = 'M42 24C60 38 60 54 54 66', LB = 'M-42 22C-60 36 -72 32 -78 20';
const ARMS = [, , HIP + REST, HIP + HOLD, HIP + HOLD, HIP + HOLD, HIP + HOLD, HIP + UP, HIP + UP, LB + UP];
const LOOK = [, [0, -2, .1], [4, -1, .26], [5, 5, .4], [5, 5, .4], [5, 5, .38], [5, 5, .4], [4, -2, .32], [4, -3, .32], [-5, 4, .42]];
let uid = 0;
const eyes = (gx, gy, lid) => [-17, 17].map((x, i) => { const cy = -4, ry = 15.5, top = cy - ry + lid * 2 * ry, id = 'eye' + ++uid; return `<clipPath id="${id}"><ellipse cx="${x}" cy="${cy}" rx="11.5" ry="${ry}"/></clipPath><g clip-path="url(#${id})"><path d="M${x - 20} ${top + 1.7}h40v60h-40z" fill="${IV}"/><circle class="pup" cx="${x + gx}" cy="${cy + gy + 2}" r="6.4" fill="${IK}"/><path class="lid" style="--d:${(cy + ry - top - 1.5).toFixed(1)}px" d="M${x - 20} ${cy - 80}H${x + 20}V${top + (i ? 1.6 : -.4)}Q${x} ${top + 3.2} ${x - 20} ${top + (i ? -.4 : 1.6)}Z" fill="${IK}"/></g>`; }).join('');
const book = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-23 -14Q-10 -19 0 -12Q10 -19 23 -14V15Q10 10 0 17Q-10 10 -23 15Z" fill="${TE}"/><path d="M-20 -16Q-9 -20 0 -13V13Q-9 7 -20 11Z" fill="${IV}"/><path d="M20 -16Q9 -20 0 -13V13Q9 7 20 11Z" fill="#e2dac9"/><path d="M-16 -9q7-2 12 1M-16 -4q7-2 12 1M-16 1q7-2 12 1M16 -9q-7-2-12 1M16 -4q-7-2-12 1M16 1q-7-2-12 1" stroke="${FO}" stroke-width=".9" fill="none"/></g>`;
const SCARF = `<path d="M-45 20Q0 40 45 19L46 28Q0 50 -44 30Z" fill="#c6a06a"/><path d="M-44 28.5Q0 48.5 45.5 26.6" stroke="${IV}" stroke-width=".9" fill="none"/><path d="M-24 34C-30 48 -24 58 -32 76L-20 79C-14 62 -18 50 -12 38Z" fill="#a8834f"/><path d="M-31 72.5l12 3" stroke="${IV}" stroke-width=".9"/>`;
const GLASS = `<g fill="none" stroke="${FO}" stroke-width="1.7"><circle cx="-17" cy="-4" r="16"/><circle cx="17" cy="-4" r="16"/><path d="M-1.6 -6q1.6 -2 3.2 0M-33 -6l-8 -2M33 -6l8 -2"/></g>`;
const CAPE = `<path d="M-30 14C-60 44 -66 88 -62 108Q-30 104 2 110Q36 104 60 108C62 80 54 46 32 14Z" fill="${WI}"/><path d="M-62 107Q-30 103 2 109Q36 103 60 107" stroke="${FO}" stroke-width="1.6" fill="none"/><path d="M-22 60Q-30 88 -34 106M24 60Q32 88 34 106" stroke="#431020" stroke-width="1.6" fill="none"/>`;
const CLASP = `<path d="M-45 18Q0 40 45 17L46 25Q0 48 -45 26Z" fill="${WI}"/><path d="M-45 26Q0 48 46 25" stroke="${FO}" fill="none"/><path d="M0 33c.8 4 4.6 6 4.6 10a4.6 4.6 0 0 1-9.2 0c0-4 3.8-6 4.6-10z" fill="${FO}"/>`;
const QUILL = `<g transform="translate(90 -6) rotate(15)"><path d="M-1 110L1.2 -40" stroke="${FO}" stroke-width="1.8"/><path d="M1 -8C-20 -26 -22 -66 8 -112C26 -76 22 -34 1 -8Z" fill="${IV}"/><path d="M0 0C2 -40 4 -76 8 -112M1 -30L-13 -44M2 -48L-14 -62M4 -66L-10 -80M1 -30L15 -46M3 -50L19 -66M5 -70L18 -84" stroke="#c9bda6" fill="none"/><path d="M-2.4 98L-1 112L1 98Z" fill="${IK}"/></g><circle cx="90" cy="-8" r="5" fill="${IK}"/>`;
const HALO = [-2, -1, 0, 1, 2].map((i) => { const a = (-90 + i * 15) * Math.PI / 180; return `<path transform="translate(${(Math.cos(a) * 118 + 6).toFixed(1)} ${(4 + Math.sin(a) * 118).toFixed(1)}) rotate(${i * 15})" d="M0 -9C1 -4 4.6 -1 4.6 3.4A4.6 4.6 0 0 1 -4.6 3.4C-4.6 -1 -1 -4 0 -9Z" fill="${FO}"/>`; }).join('');
const THRONE = (() => { let o = '', y = 122; [[128, 18, TE], [112, 16, '#24402f'], [120, 17, '#1b2a63'], [104, 16, TE]].forEach(([w, h, c], i) => { y -= h; const x = -w / 2 - 4 + [0, 4, -3, 2][i]; o += `<path d="M${x} ${y}h${w}v${h - 1}h-${w}z" fill="${c}"/><path d="M${x + 7} ${y}v${h - 1}M${x + w - 7} ${y}v${h - 1}" stroke="${FO}"/>`; }); return o; })();
window.hero = (i, gaze) => { const d = i ? D1 : D0, l = i < 2 ? '' : LEG + ARMS[i], f = i < 2 ? '' : SHOE(-15, -1) + SHOE(15, 1);
  const back = i < 6 ? '' : (i > 7 ? HALO : '') + CAPE + (i === 9 ? THRONE : '');
  const fig = `<g stroke-linecap="round" stroke-linejoin="round"><path d="${l}" fill="none" stroke="${FO}" stroke-width="9"/><path d="${d}${f}" fill="${IK}" stroke="${FO}" stroke-width="2.4"/><path d="${l}" fill="none" stroke="${IK}" stroke-width="6.6"/><path d="${d}${f}" fill="${IK}"/><path d="${i ? 'M-37 6C-36 -20 -22 -42 -4 -61' : 'M-44 30C-44 6 -30 -16 -15 -35'}" fill="none" stroke="${FO}" stroke-width="1.5"/></g>`;
  const front = [, , , book(80, 20, -6), SCARF + book(80, 20, -6), SCARF + GLASS + book(80, 20, -6), GLASS + CLASP + book(80, 20, -6), GLASS + CLASP + QUILL, GLASS + CLASP + QUILL, GLASS + CLASP + QUILL + book(-78, 14, 6)][i] || '';
  return back + fig + (i ? eyes(...(gaze || LOOK[i])) : '') + front; };
window.FEET = [87, 56, 109, 109, 109, 109, 109, 109, 109, 122];

/* ---------- эпохи ---------- */
window.STYLE = {
  ant: { wall: '#84341f', in: '#6b2718', nav: '#5c2015', bk: ['#a34a2d', '#98422a', '#ad5434', '#8f3c26'], fo: '#e9c79a', tx: '#fbeadb', go: '#dcb46a', gt: '#4a1a0e' },
  med: { wall: '#182558', in: '#0f1a47', nav: '#0b1338', bk: ['#26387e', '#213271', '#2c4089', '#1d2c66'], fo: '#cbb58a', tx: '#e9edfb', go: '#d6b670', gt: '#141d4a' },
  ren: { wall: '#1c4a3b', in: '#123529', nav: '#0d281f', bk: ['#2b6551', '#255a48', '#33705a', '#1f5040'], fo: '#d5c08c', tx: '#ecf5ec', go: '#dbb96c', gt: '#0f3024' },
  enl: { wall: '#6d5120', in: '#523b14', nav: '#3f2d0e', bk: ['#866630', '#7a5c29', '#927039', '#6f5323'], fo: '#ecd9ac', tx: '#fbf3df', go: '#eccd7e', gt: '#43300e' },
  nin: { wall: '#571a2a', in: '#40101e', nav: '#310b16', bk: ['#7a2c40', '#6d2437', '#87364b', '#612031'], fo: '#dfbd95', tx: '#fbe9ea', go: '#ddb66e', gt: '#40101e' },
  xx: { wall: '#2b2f36', in: '#1d2025', nav: '#15171b', bk: ['#434a55', '#3a404a', '#4d5560', '#343a43'], fo: '#c9bea6', tx: '#f0f1f3', go: '#dab970', gt: '#1b1d22' },
};
// верх шкафа: [высота, рисунок, отступ счётчика снизу]. Тянется по ширине, линии остаются тонкими
const L = 'fill="none" stroke="var(--fo)" vector-effect="non-scaling-stroke"', IN = 'fill="var(--in)"';
const rays = (cx, cy, r1x, r1y, r2x, r2y, n) => { let o = ''; for (let i = 1; i < n; i++) { const a = Math.PI * i / n; o += `M${(cx - Math.cos(a) * r1x).toFixed(1)} ${(cy - Math.sin(a) * r1y).toFixed(1)}L${(cx - Math.cos(a) * r2x).toFixed(1)} ${(cy - Math.sin(a) * r2y).toFixed(1)}`; } return o; };
window.TOPS = {
  ant: [88, `<path d="M2 70L175 2L348 70Z" ${IN}/><path d="M0 76h350v12H0z" ${IN}/><path d="M2 70L175 2L348 70ZM32 65L175 9L318 65ZM-4 71h358v5H-4zM0 80h350" ${L}/>`, 28],
  med: [168, `<path d="M.5 168C.5 84 84 40 175 1C266 40 349.5 84 349.5 168Z" ${IN}/><path d="M.5 168C.5 84 84 40 175 1C266 40 349.5 84 349.5 168M7 168C7 90 88 48 175 10C262 48 343 90 343 168" ${L}/>`, 24],
  ren: [150, `<path d="M.5 150V128A174.500 126 0 0 1 349.500 128V150Z" ${IN}/><path d="M.5 150V128A174.500 126 0 0 1 349.500 128V150M20 128A155 107 0 0 1 330 128M27 128A148 101 0 0 1 323 128M.5 128H27M323 128H349.500${rays(175, 128, 155, 107, 174.5, 126, 13)}" ${L}/><path d="M165 1h20l-4 28h-12z" fill="var(--wall)"/><path d="M165 1h20l-4 28h-12z" ${L}/>`, 36],
  enl: [128, `<path d="M.5 128V96C60 -30 290 -30 349.500 96V128Z" ${IN}/><path d="M.5 128V96C60 -30 290 -30 349.500 96V128M8 97C66 -20 284 -20 342 97M.5 98H349.500M130 98C140 60 210 60 220 98${rays(175, 98, 46, 32, 158, 86, 7)}" ${L}/><path d="M40 98Q75 122 110 98M240 98Q275 122 310 98" ${L}/>`, 7],
  nin: [104, `<path d="M.5 104V60Q175 -56 349.500 60V104Z" ${IN}/><path d="M.5 104V60Q175 -56 349.500 60V104M7 64Q175 -46 343 64M.5 98H349.500M7 64V98M343 64V98M34 98V49M61 98V36M289 98V36M316 98V49M20 98V57M47 98V42M75 98V29.500M275 98V29.500M303 98V42M330 98V57" ${L}/>`, 28],
  xx: [104, `<path d="M0 104V64H62V34H126V4H224V34H288V64H350V104Z" ${IN}/><path d="M.5 104V64H62V34H126V4H224V34H288V64H349.500V104M8 104V71H69V41H133V11H217V41H281V71H342V104" ${L}/>`, 30],
};
window.ROSE = (() => { let o = ''; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a); o += `<circle cx="${(33 + c * 19).toFixed(1)}" cy="${(33 + s * 19).toFixed(1)}" r="8.200"/><path d="M${(33 + c * 7).toFixed(1)} ${(33 + s * 7).toFixed(1)}L${(33 + c * 11).toFixed(1)} ${(33 + s * 11).toFixed(1)}"/>`; } return `<svg class="rose" viewBox="0 0 66 66" width="62" height="62" fill="none" stroke="var(--fo)" stroke-width=".9" aria-hidden="true"><circle cx="33" cy="33" r="31"/><circle cx="33" cy="33" r="7"/>${o}</svg>`; })();
/* ---------- узоры под полками: плитка 16 на 12 ---------- */
const O = { cune: 'M3 1h8l-4 4.500v6', palm: 'M8 11V3M8 11Q2 9 2 4M8 11Q14 9 14 4', mean: 'M1 11.500V1.500h12v7H6V5M0 11.500h16', arch: 'M2 11.500V7a6 6 0 0 1 12 0v4.500', lotus: 'M8 11Q3 7 8 1Q13 7 8 11M7 11Q1 10 1 5Q5 6 7 10M9 11Q15 10 15 5Q11 6 9 10', fret: 'M0 10.500h12V2H4v5h4M12 10.500h4',
  lanc: 'M2 11.500V8Q2 4 8 1Q14 4 14 8v3.500', onio: 'M4 11.500Q0 6.500 8 1Q16 6.500 12 11.500Z', star: 'M4 2h8v8H4zM8 .4L13.600 6L8 11.600L2.400 6z', wave: 'M0 10A8 8 0 0 1 16 10M4 10A4 4 0 0 1 12 10', knot: 'M0 3Q4 3 8 6T16 9M0 9Q4 9 8 6T16 3', cross: 'M8 1v10M3 6h10M5 3l6 6M11 3l-6 6',
  shell: 'M1 10Q1 2 8 2Q15 2 15 10M8 2V10M4.500 3.500L7 10M11.500 3.500L9 10', tile: 'M0 6L8 1L16 6L8 11ZM8 4.500v3M6.500 6h3', beam: 'M0 1h16M0 11h16M1 11L15 1M1 1L15 11', gable: 'M0 11h2V8h2V5h2V2h4v3h2v3h2v3h2', kok: 'M2 11.500Q0 5 8 1Q16 5 14 11.500M5.500 11.500Q4 7.500 8 5Q12 7.500 10.500 11.500',
  swag: 'M0 2Q8 12 16 2M0 2v4M16 2v4', dent: 'M0 2h16M3 2v8h10V2', bead: 'M3 6a5 4 0 1 0 10 0a5 4 0 1 0-10 0M0 6h3M13 6h3', lace: 'M0 2A8 8 0 0 0 16 2M8 5v.8M5 3.500v.6M11 3.500v.6', iron: 'M0 6Q0 1 4 1T8 6T12 11T16 6', rail: 'M0 3h16M0 9h16M4 1v10M12 1v10', norse: 'M0 11L8 1L16 11M4 11L8 6L12 11',
  cons: 'M1 11V1L15 11Z', bau: 'M1 6a3.500 3.500 0 1 0 7 0a3.500 3.500 0 1 0-7 0M10 2.500h5v7h-5z', deco: 'M0 11A8 9 0 0 1 16 11M8 11V2M8 11L3 4.500M8 11L13 4.500', kente: 'M0 5L4 1L8 5L12 1L16 5M0 11L4 7L8 11L12 7L16 11' };
const WHICH = { ant: ['cune', 'mean', 'arch', 'lotus', 'fret', 'palm'], med: ['lanc', 'onio', 'star', 'wave', 'knot', 'cross'], ren: ['shell', 'tile', 'beam', 'fret', 'gable', 'kok'], enl: ['swag', 'dent', 'bead', 'wave', 'tile'], nin: ['lace', 'iron', 'rail', 'fret', 'norse'], xx: ['cons', 'bau', 'deco', 'kente'] };
window.orn = (e, i) => { const s = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='16' height='12'><path d='${O[WHICH[e][i]]}' fill='none' stroke='#000'/></svg>`)}")`; return `-webkit-mask-image:${s};mask-image:${s}`.replace(/"/g, '&quot;'); };
}
