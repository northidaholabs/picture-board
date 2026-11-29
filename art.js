// The board's own pictures, drawn in flat colour in a 100 x 100 box like the timer's.
// key: [name, drawing]
const R = '#D9483B', B = '#3F7FB5', Y = '#F2B632', G = '#4E9B4A', W = '#8A5A3C', S = '#7D8794', P = '#7650C8', K = '#2B3540', L = '#A9D5EE', C = '#DCE4EA', SKIN = '#E8B48A';
const ln = (d, c = S, w = 5) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ci = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const re = (x, y, w, h, r, f, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${more}/>`;
const pa = (d, f, more = '') => `<path d="${d}" fill="${f}" ${more}/>`;
const OUT = `stroke="${S}" stroke-width="3" stroke-linejoin="round"`;
const face = (x, y, r, f, hair) => `${pa(`M${x - r * 1.08} ${y}a${r * 1.08} ${r * 1.08} 0 0 1 ${r * 2.16} 0z`, hair)}${ci(x, y + r * 0.12, r, f)}${pa(`M${x - r} ${y - r * 0.1}q${r * 0.2} -${r * 0.9} ${r} -${r * 0.9}t${r} ${r * 0.9}q-${r} -${r * 0.5} -${r * 2} 0z`, hair)}${ci(x - r * 0.36, y + r * 0.12, r * 0.12, K)}${ci(x + r * 0.36, y + r * 0.12, r * 0.12, K)}${ln(`M${x - r * 0.4} ${y + r * 0.5}q${r * 0.4} ${r * 0.4} ${r * 0.8} 0`, K, r * 0.12)}`;

export const MORE = {
  // getting ready
  wake: ['Wake up', ln('M28 84l-8 10M72 84l8 10', K, 6) + ci(24, 22, 14, R) + ci(76, 22, 14, R) + ci(50, 54, 37, R) + ci(50, 54, 28, '#fff') + ln('M50 36v18l13 9', K, 5)],
  dress: ['Get dressed', pa('M34 14q16 16 32 0l28 18-12 22-14-7v45H32V47l-14 7L6 32z', B) + pa('M34 14q16 16 32 0l-5-3q-11 8-22 0z', '#2F628E') + pa('M50 46l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z', Y)],
  pants: ['Pants on', pa('M24 10h52l10 82H58L50 42l-8 50H14z', B) + pa('M24 10h52l1 10H23z', '#2F628E') + ln('M50 20v20', '#2F628E', 3) + ln('M28 24q0 10-8 12M72 24q0 10 8 12', '#2F628E', 3)],
  socks: ['Socks on', pa('M34 8h28v44l22 16q10 8 2 18t-22 4L38 72q-4-3-4-10z', P) + re(32, 6, 32, 15, 4, '#fff', OUT) + pa('M67 91q-7-8 2-19 8-6 14-5l3 3q8 8 0 17-8 8-19 4z', Y)],
  coat: ['Coat on', pa('M34 14h32l24 20-6 44-12-2v18H28V76l-12 2-6-44z', G) + pa('M34 14h32l-6 16H40z', '#3C7A39') + ln('M50 30v62', '#fff', 4) + re(33, 60, 12, 14, 2, '#3C7A39') + re(55, 60, 12, 14, 2, '#3C7A39') + ln('M28 44v34M72 44v34', '#3C7A39', 3)],
  hat: ['Hat on', ci(50, 14, 10, '#fff') + pa('M14 64q0-46 36-46t36 46z', R) + ln('M26 44q24-8 48 0', '#fff', 6) + re(6, 60, 88, 24, 10, '#fff', OUT) + ln('M22 64v16M36 64v16M50 64v16M64 64v16M78 64v16', C, 4)],
  hair: ['Brush hair', re(6, 14, 70, 26, 12, P) + re(72, 20, 26, 14, 7, P) + ln('M16 42v22M26 42v24M36 42v25M46 42v25M56 42v24M66 42v22', S, 5) + re(12, 34, 58, 10, 4, '#5B3AA6')],
  bag: ['Backpack', ln('M36 20q0-14 14-14t14 14', S, 6) + re(18, 18, 64, 74, 20, R) + re(28, 54, 44, 32, 8, '#B2362B') + re(32, 30, 36, 13, 6, '#B2362B') + ln('M36 64h28', Y, 4) + re(8, 48, 12, 34, 6, '#B2362B') + re(80, 48, 12, 34, 6, '#B2362B')],
  pajamas: ['Pajamas', pa('M36 8q14 10 28 0l26 14-8 20-12-5v17H30V37l-12 5-8-20z', '#6B73C4') + pa('M31 58h38l6 36H56l-6-22-6 22H25z', '#6B73C4') + `<g fill="${Y}">` + '<circle cx="40" cy="26" r="4"/><circle cx="60" cy="26" r="4"/><circle cx="50" cy="42" r="4"/><circle cx="37" cy="78" r="4"/><circle cx="63" cy="78" r="4"/></g>'],
  // washing
  hands: ['Wash hands', pa('M6 10h34q24 0 24 22v6H46v-5q0-5-7-5H6z', S) + re(20, 2, 12, 12, 3, S) + pa('M55 44q10 14 10 22a10 10 0 0 1-20 0q0-8 10-22z', L) + pa('M8 72q20-12 38 2h18l22-10q10-3 8 5L74 90q-4 4-12 4H30L8 90z', SKIN) + ci(28, 62, 7, '#E6F4FC') + ci(79, 56, 6, '#E6F4FC') + ci(38, 54, 4, '#E6F4FC')],
  soap: ['Soap', re(28, 36, 44, 56, 10, '#E77FA9') + re(34, 52, 32, 24, 4, '#fff') + re(42, 22, 16, 16, 2, '#fff', OUT) + pa('M28 8h36v12H44q-8 4-16 4z', S) + ci(50, 64, 8, L) + ci(16, 40, 8, L) + ci(20, 58, 5, L) + ci(84, 46, 7, L)],
  towel: ['Dry off', ln('M6 16h88', S, 7) + pa('M20 14h60v74H20z', '#7CCFC4') + pa('M20 66h60v10H20zM20 14h12v74H20z', '#4FA99E') + ln('M26 90v5M36 90v5M46 90v5M56 90v5M66 90v5M76 90v5', '#4FA99E', 4)],
  shower: ['Shower', ln('M16 94V22q0-12 14-12h14q12 0 12 14', S, 6) + pa('M34 38q0-16 22-16t22 16z', S) + ln('M38 48l-3 10M56 48v10M74 48l3 10M36 68l-3 10M56 68v10M76 68l3 10M46 58l-1 8M66 58l1 8', B, 5)],
  wipe: ['Wipe', pa('M50 26h40v62H50z', '#fff', OUT) + ln('M52 72h36', C, 3) + `<ellipse cx="40" cy="34" rx="30" ry="26" fill="#fff" ${OUT}/>` + `<ellipse cx="40" cy="34" rx="11" ry="9" fill="${W}"/>` + ln('M60 88q6 6 10 0t10 0 10 0', S, 3)],
  flush: ['Flush', re(18, 4, 36, 34, 5, '#fff', `stroke="${S}" stroke-width="4"`) + ln('M26 14h12', B, 7) + pa('M12 42h76q0 24-24 32l3 20H30l4-22Q12 64 12 42z', '#fff', `stroke="${S}" stroke-width="4" stroke-linejoin="round"`) + pa('M20 46h60q-4 18-30 18T20 46z', L) + ln('M38 52q12-6 22 0t-6 6', B, 4)],
  medicine: ['Medicine', re(26, 30, 48, 62, 8, '#E98A2B') + re(32, 8, 36, 20, 4, '#fff', OUT) + re(26, 46, 48, 30, 0, '#fff') + ln('M50 52v18M41 61h18', B, 6)],
  // food
  breakfast: ['Breakfast', pa('M6 46h88q0 40-32 44H38Q6 86 6 46z', B) + `<ellipse cx="50" cy="46" rx="44" ry="11" fill="#fff"/>` + `<g fill="none" stroke="${Y}" stroke-width="5"><circle cx="32" cy="46" r="5"/><circle cx="50" cy="43" r="5"/><circle cx="64" cy="49" r="5"/><circle cx="45" cy="51" r="4"/></g>` + ln('M74 42L90 12', S, 6) + `<ellipse cx="90" cy="12" rx="7" ry="9" fill="${S}"/>`],
  lunch: ['Lunch', pa('M8 40l42-28 42 28z', '#F3D9A4') + pa('M8 40h84v8H8z', G) + pa('M8 48h84v9H8z', R) + pa('M8 57h84v8H8z', Y) + pa('M8 65h84v14q0 6-6 6H14q-6 0-6-6z', '#F3D9A4') + ln('M50 18L16 40M50 18l34 22', '#D9B977', 3)],
  drink: ['Drink', pa('M24 28h52l-7 60q-1 6-7 6H38q-6 0-7-6z', '#fff', OUT) + pa('M27 46h46l-5 42q-1 4-5 4H37q-4 0-5-4z', L) + ln('M54 46L64 8h14', R, 6)],
  cook: ['Cook', pa('M16 42h68v36q0 12-12 12H28q-12 0-12-12z', S) + re(10, 36, 80, 10, 5, K) + re(0, 52, 14, 9, 4, K) + re(86, 52, 14, 9, 4, K) + ln('M34 28q-6-8 0-14t0-10M52 28q-6-8 0-14t0-10M70 28q-6-8 0-14t0-10', '#B7C2CC', 5)],
  cake: ['Party', re(12, 50, 76, 40, 6, '#F3D9A4') + pa('M12 56q0-10 10-10h56q10 0 10 10v6q-6 8-12 0t-13 0-13 0-13 0-13 0-12 0z', '#E77FA9') + ln('M30 44V28M50 44V28M70 44V28', B, 6) + `<g fill="${Y}"><path d="M30 8q8 10 0 16-8-6 0-16zM50 8q8 10 0 16-8-6 0-16zM70 8q8 10 0 16-8-6 0-16z"/></g>`],
  // school and work
  school: ['School', re(6, 42, 88, 50, 2, '#E0866E') + pa('M50 14L24 42h52z', R) + ln('M50 14V2', S, 3) + pa('M50 2h16l-4 5 4 5H50z', B) + re(42, 64, 16, 28, 2, W) + `<g fill="${L}"><rect x="14" y="52" width="16" height="14"/><rect x="70" y="52" width="16" height="14"/><rect x="14" y="72" width="16" height="12"/><rect x="70" y="72" width="16" height="12"/></g>` + ci(50, 38, 8, '#fff') + ln('M50 34v4h4', K, 2)],
  work: ['Work', re(14, 8, 60, 84, 5, '#fff', OUT) + ln('M24 26h38M24 40h38M24 54h26M24 68h18', '#B7C2CC', 4) + pa('M86 22l10 8-36 46-14 8 4-16z', Y) + pa('M50 68l10 8-14 8z', '#F3D9A4') + pa('M86 22l10 8 2-4q2-6-3-9t-7 2z', '#E77FA9')],
  draw: ['Draw', re(8, 24, 84, 68, 5, '#fff', OUT) + ln('M18 78q12-34 22-14t18-12 24 10', P, 6) + ci(30, 44, 8, Y) + pa('M70 6l12 4-8 40-8 8-4-10z', R) + pa('M62 48l12 2-8 8z', '#F3D9A4')],
  paint: ['Paint', pa('M50 12C22 12 4 30 4 52s18 38 40 38c8 0 10-6 7-12s0-12 10-12h15c12 0 20-8 20-22C96 26 76 12 50 12z', '#D9A066') + ci(28, 44, 9, R) + ci(46, 30, 9, Y) + ci(68, 34, 9, B) + ci(28, 66, 8, G)],
  cut: ['Cut', ln('M30 64L76 10M70 64L24 10', S, 8) + ci(50, 40, 4, K) + `<g fill="none" stroke="${R}" stroke-width="9"><circle cx="24" cy="78" r="14"/><circle cx="76" cy="78" r="14"/></g>`],
  puzzle: ['Puzzle', pa('M8 30h26c-6-14 2-22 10-22s16 8 10 22h22v24c14-6 20 2 20 10s-6 16-20 10v18H8V68c14 6 20-2 20-10S22 46 8 52z', G)],
  circle: ['Circle time', `<ellipse cx="50" cy="60" rx="46" ry="32" fill="${B}"/><ellipse cx="50" cy="60" rx="34" ry="22" fill="${L}"/>` + face(50, 24, 11, SKIN, K) + face(16, 50, 11, '#8D5A3B', K) + face(84, 50, 11, '#F3CDA8', '#C98A3A') + face(32, 82, 11, '#C98D62', K) + face(68, 82, 11, SKIN, W)],
  lineup: ['Line up', [[20, SKIN, K, R], [50, '#8D5A3B', K, B], [80, '#F3CDA8', '#C98A3A', G]].map(([x, f, h, c]) => pa(`M${x - 13} 92V64q0-13 13-13t13 13v28z`, c) + face(x, 36, 13, f, h)).join('') + ln('M4 94h92', S, 4)],
  computer: ['Computer', re(10, 14, 80, 54, 6, K) + re(16, 20, 68, 42, 2, L) + pa('M2 74h96l-4 14q-1 4-6 4H12q-5 0-6-4z', S) + re(38, 76, 24, 6, 3, C)],
  speech: ['Talk time', pa('M10 10h56q8 0 8 8v26q0 8-8 8H34L18 66V52h-8q-8 0-8-8V18q0-8 8-8z', B) + pa('M44 58h44q8 0 8 8v14q0 8-8 8h-4v10L70 88H44q-8 0-8-8V66q0-8 8-8z', Y) + ci(22, 31, 5, '#fff') + ci(38, 31, 5, '#fff') + ci(54, 31, 5, '#fff')],
  gym: ['Gym', ci(50, 50, 42, '#E98A2B') + ln('M50 8v84M8 50h84M22 18q26 32 0 64M78 18q-26 32 0 64', K, 4)],
  // places and trips
  car: ['Car', pa('M4 58q0-10 10-12l12-4 12-18q3-4 8-4h22q6 0 9 5l10 18q9 2 9 12v13H4z', R) + pa('M34 42l8-13h10v13zM57 42V29h10l8 13z', L) + ci(26, 72, 13, K) + ci(76, 72, 13, K) + ci(26, 72, 5, C) + ci(76, 72, 5, C)],
  train: ['Train', re(16, 8, 68, 66, 14, B) + re(24, 18, 52, 24, 5, L) + ln('M50 18v24', B, 5) + re(16, 50, 68, 8, 0, Y) + ci(30, 66, 5, '#fff') + ci(70, 66, 5, '#fff') + ln('M30 76L18 94M70 76l12 18M24 86h52', K, 5)],
  plane: ['Plane', pa('M92 8q8 4 2 14L72 46l14 42-9 5-22-32-18 17 2 14-7 4-9-17-17-9 4-7 14 2 17-18L9 24l5-9 42 14L80 8q6-4 12 0z', S) + pa('M82 12l7 7-6 6-8-8z', L)],
  shop: ['Shop', ln('M4 14h13l12 50h52', K, 6) + pa('M20 24h74l-10 34H28z', L) + ln('M20 24h74l-10 34H28zM40 26l3 30M58 26v30M76 26l-4 30M24 40h64', B, 4) + ci(38, 80, 9, K) + ci(74, 80, 9, K)],
  doctor: ['Doctor', ln('M24 6v22q0 18 18 18t18-18V6', K, 6) + ln('M42 46v20q0 24 22 24t20-22V54', K, 6) + ci(84, 44, 13, S) + ci(84, 44, 6, C) + ln('M19 6h10M55 6h10', S, 7)],
  dentist: ['Dentist', pa('M30 10c10-3 12 4 20 4s10-7 20-4c18 5 20 24 12 42-6 14-6 40-16 40-9 0-6-26-16-26S44 92 35 92c-10 0-10-26-16-40C11 34 12 15 30 10z', '#fff', `stroke="${S}" stroke-width="4"`) + pa('M74 20l3 8 8 3-8 3-3 8-3-8-8-3 8-3z', Y)],
  haircut: ['Haircut', face(50, 60, 30, SKIN, W) + ln('M76 6L60 30M92 22L64 30', S, 5) + `<g fill="none" stroke="${R}" stroke-width="5"><circle cx="80" cy="4" r="0"/><circle cx="84" cy="8" r="0"/></g>` + `<g fill="none" stroke="${R}" stroke-width="5"><circle cx="82" cy="9" r="6"/><circle cx="92" cy="20" r="6"/></g>`],
  playground: ['Playground', ln('M20 94V20M40 94V20', W, 6) + ln('M20 40h20M20 56h20M20 72h20M20 24h20', W, 5) + pa('M38 18h14q6 34 44 58v16h-8Q46 72 38 30z', Y) + ln('M16 94h82', G, 6)],
  swing: ['Swing', ln('M18 94L34 8h32l16 86', S, 6) + ln('M42 10v56M58 10v56', K, 3) + re(36, 64, 28, 8, 3, R)],
  swim: ['Swim', ci(66, 34, 12, SKIN) + pa('M54 32a12 12 0 0 1 24 0z', R) + ln('M58 50L38 38 22 48', SKIN, 10) + pa('M0 60q12-10 25 0t25 0 25 0 25 0v40H0z', B) + ln('M6 78q11-8 22 0t22 0 22 0 22 0', L, 5)],
  bike: ['Bike', `<g fill="none" stroke="${K}" stroke-width="6"><circle cx="22" cy="66" r="18"/><circle cx="78" cy="66" r="18"/></g>` + ln('M22 66l16-30h30l10 30M38 36l12 30 18-30M22 66h28M66 22h12M68 36l-4-14M30 30h14', R, 5)],
  walk: ['Walk', `<g fill="${W}"><ellipse cx="32" cy="62" rx="13" ry="18" transform="rotate(-8 32 62)"/><ellipse cx="34" cy="90" rx="9" ry="8"/><ellipse cx="66" cy="26" rx="13" ry="18" transform="rotate(8 66 26)"/><ellipse cx="64" cy="54" rx="9" ry="8"/></g>`],
  // play
  ball: ['Ball', ci(50, 50, 42, '#fff') + pa('M50 50L50 8A42 42 0 0 1 86.4 29z', R) + pa('M50 50L86.4 71A42 42 0 0 1 50 92z', Y) + pa('M50 50L13.6 71A42 42 0 0 1 13.6 29z', B) + pa('M50 50L86.4 29A42 42 0 0 1 86.4 71z', '#fff') + pa('M50 50L13.6 29A42 42 0 0 1 50 8z', '#fff') + `<circle cx="50" cy="50" r="42" fill="none" stroke="${S}" stroke-width="3"/>` + ci(50, 50, 8, S)],
  teddy: ['Teddy', ci(26, 24, 14, W) + ci(74, 24, 14, W) + ci(26, 24, 7, '#D9A066') + ci(74, 24, 7, '#D9A066') + ci(50, 52, 38, W) + `<ellipse cx="50" cy="66" rx="19" ry="15" fill="#E9C08F"/><ellipse cx="50" cy="59" rx="7" ry="5" fill="${K}"/>` + ci(36, 44, 5, K) + ci(64, 44, 5, K) + ln('M50 64v5M42 71q8 7 16 0', K, 3)],
  bubbles: ['Bubbles', `<g fill="#E6F4FC" stroke="${B}" stroke-width="3"><circle cx="34" cy="34" r="22"/><circle cx="72" cy="24" r="14"/><circle cx="68" cy="62" r="18"/><circle cx="30" cy="76" r="12"/></g>` + ln('M24 26q4-6 10-6M65 18q3-4 7-4M58 56q4-5 9-5M24 71q3-3 6-3', '#fff', 4)],
  tv: ['TV', re(4, 12, 92, 60, 7, K) + re(11, 19, 78, 46, 3, L) + pa('M11 52q18-14 34 0t44-6v19H11z', '#8CC76B') + ci(70, 32, 8, Y) + ln('M30 86h40M50 74v12', K, 7)],
  game: ['Video game', pa('M26 28h48c16 0 22 22 24 40 1 12-12 16-20 6L70 64H30L22 74C14 84 1 80 2 68c2-18 8-40 24-40z', P) + ln('M30 38v18M21 47h18', '#fff', 6) + ci(66, 52, 5, Y) + ci(78, 42, 5, R)],
  phone: ['Call', re(26, 4, 48, 92, 9, K) + re(31, 14, 38, 66, 2, L) + face(50, 46, 15, SKIN, W) + ci(50, 88, 4, S)],
  dog: ['Dog', pa('M16 18q-14 4-12 34 2 12 14 8zM84 18q14 4 12 34-2 12-14 8z', W) + pa('M18 24q32-22 64 0v34q0 34-32 34T18 58z', '#D9A066') + `<ellipse cx="50" cy="68" rx="18" ry="15" fill="#F7E3C5"/><ellipse cx="50" cy="60" rx="8" ry="6" fill="${K}"/>` + ci(35, 44, 5, K) + ci(65, 44, 5, K) + ln('M50 66v6M42 74q8 6 16 0', K, 3)],
  present: ['Present', re(12, 40, 76, 52, 4, R) + re(6, 28, 88, 18, 4, '#B2362B') + re(43, 28, 14, 64, 0, Y) + `<g fill="none" stroke="${Y}" stroke-width="7"><path d="M50 28Q22 24 30 10q10-8 20 18zM50 28q28-4 20-18-10-8-20 18z"/></g>`],
  friends: ['Friends', pa('M6 94V78q0-16 22-16t22 16v16z', B) + pa('M50 94V78q0-16 22-16t22 16v16z', G) + face(28, 36, 21, SKIN, W) + face(72, 36, 21, '#8D5A3B', K)],
  // feeling better, and how the day goes
  rest: ['Break', re(18, 10, 64, 58, 16, G) + re(4, 40, 22, 46, 10, '#3C7A39') + re(74, 40, 22, 46, 10, '#3C7A39') + re(22, 54, 56, 20, 6, '#6DB868') + re(20, 72, 60, 14, 3, '#3C7A39') + ln('M18 86v8M82 86v8', W, 7)],
  headphones: ['Headphones', ln('M14 62V52a36 36 0 0 1 72 0v10', K, 8) + re(6, 52, 22, 38, 10, B) + re(72, 52, 22, 38, 10, B)],
  hug: ['Hug', pa('M50 90C6 62 2 40 8 26 16 8 40 8 50 28 60 8 84 8 92 26c6 14 2 36-42 64z', '#E5597F')],
  breathe: ['Breathe', ln('M6 38h52q14 0 14-12T60 14q-8 0-11 8M6 54h74q14 0 14 12T82 78q-8 0-11-8M6 70h38q12 0 12 11T45 92q-7 0-9-7', B, 7)],
  wait: ['Wait', pa('M26 14h48q0 22-18 36 18 14 18 36H26q0-22 18-36-18-14-18-36z', '#E6F4FC', OUT) + pa('M34 28h32q-5 10-16 18-11-8-16-18zM32 84q3-14 18-20 15 6 18 20z', Y) + re(18, 5, 64, 11, 4, W) + re(18, 84, 64, 11, 4, W) + ln('M50 46v18', Y, 3)],
  help: ['Help', pa('M14 8h72q10 0 10 10v42q0 10-10 10H52L32 92V70H14Q4 70 4 60V18Q4 8 14 8z', Y) + ln('M38 30q0-11 12-11t12 10q0 7-7 10-5 3-5 8', K, 7) + ci(50, 58, 5, K)],
  quiet: ['Quiet', ci(50, 50, 42, Y) + ci(35, 40, 5, K) + ci(65, 40, 5, K) + `<ellipse cx="50" cy="66" rx="7" ry="5" fill="${K}"/>` + pa('M44 98V60q0-7 6-7t6 7v14h12q14 0 14 14v10z', SKIN, `stroke="${W}" stroke-width="2.5"`)],
  lights: ['Lights off', pa('M50 6a30 30 0 0 1 18 54q-4 4-4 12H36q0-8-4-12A30 30 0 0 1 50 6z', '#C7CFD6') + re(37, 74, 26, 7, 3, S) + re(40, 84, 20, 8, 4, S) + ln('M14 88L86 12', R, 8)],
  choose: ['Choose', re(4, 22, 40, 56, 8, B) + re(56, 22, 40, 56, 8, R) + `<g fill="#fff"><circle cx="24" cy="50" r="12"/><path d="M76 37l4 9 10 1-8 7 3 10-9-6-9 6 3-10-8-7 10-1z"/></g>`],
  surprise: ['Change', ln('M10 38h66M60 18l18 20-18 20', B, 9) + ln('M90 70H24M40 50L22 70l18 20', '#E98A2B', 9)],
  finished: ['All done', ci(50, 50, 43, G) + ln('M28 52l16 16 30-34', '#fff', 10)],
};

// The picker's shelves. Every picture is on one of them (test/board.test.mjs checks).
export const SHELVES = [
  ['Getting ready', ['wake', 'dress', 'pants', 'socks', 'shoes', 'coat', 'hat', 'hair', 'bag', 'pajamas', 'bed', 'lights', 'sun', 'moon']],
  ['Washing and toilet', ['toilet', 'wipe', 'flush', 'hands', 'soap', 'towel', 'teeth', 'bath', 'shower', 'medicine']],
  ['Food', ['breakfast', 'snack', 'lunch', 'meal', 'drink', 'cook', 'cake']],
  ['School and work', ['school', 'circle', 'work', 'book', 'draw', 'paint', 'cut', 'puzzle', 'computer', 'speech', 'gym', 'lineup', 'tidy']],
  ['Places and trips', ['home', 'car', 'bus', 'train', 'plane', 'walk', 'bike', 'shop', 'doctor', 'dentist', 'haircut', 'swim', 'playground']],
  ['Play', ['play', 'outside', 'ball', 'swing', 'bubbles', 'teddy', 'music', 'screen', 'tv', 'game', 'phone', 'dog', 'friends', 'present']],
  ['Feeling better and how the day goes', ['rest', 'headphones', 'hug', 'breathe', 'quiet', 'wait', 'help', 'choose', 'surprise', 'finished']],
  ['Animals', ['frog', 'cat', 'puffer', 'penguin', 'bunny', 'monster']],
];
