import { launch, wait, VIS as V0, ok, done } from './lib.mjs';
const VIS = `['child','gate','settings','editor','picker'].find(i=>!document.getElementById(i).hidden)`;
const b = await launch(9481); await b.size(412, 839);
const { run } = b, U = 'http://127.0.0.1:5194/';
const J = k => run(`JSON.parse(localStorage.getItem('picture-board-${k}-v1'))`), RUN = () => J('run'), BOARDS = () => J('boards');
const fresh = async (url = U, o) => { await b.go(U); await run(`localStorage.clear();sessionStorage.clear();${o ? `localStorage.setItem('picture-board-settings-v1',JSON.stringify(${JSON.stringify(o)}));` : ''}1`); await b.send('Page.navigate', { url: 'about:blank' }); await wait(200); await b.go(url); };
const tick = async () => { await wait(950); await b.click('#tick'); };
const grown = async () => { await b.click('#adults'); await b.hold('#gate-hold', 3300); };
const osc = () => run('__osc.length');
await fresh();
ok(await run(`document.querySelectorAll('#strip li').length`) === 7 && await run(`!!document.querySelector('#strip .now .rider')`), 'first visit: morning board with an animal');
ok((await BOARDS()).length === 3, 'three boards to begin with');
ok(await run(`document.getElementById('undo').classList.contains('gone')`), 'no undo on the first step');
await b.click('#tick'); ok((await RUN()).at === 1, 'tick finishes a step'); ok(await osc() === 3 && await run('__buf.length') === 1, 'sound: a note and the real frog'); await b.click('#tick'); await b.click('#tick'); ok((await RUN()).at === 1, 'a double tap finishes one step');
ok(await run(`document.querySelectorAll('#strip .over').length`) === 1, 'finished step ticked');
await wait(950); await b.click('#stage'); await b.click('#strip li:nth-child(4)'); await b.key('Escape'); ok((await RUN()).at === 1 && await run(VIS) === 'child', 'other taps do nothing');
await b.click('#undo'); ok((await RUN()).at === 0, 'undo'); await tick(); await b.go(U); ok((await RUN()).at === 1 && await run(`document.querySelectorAll('#strip .over').length`) === 1, 'survives a reload');
for (let i = 0; i < 6; i++) await tick(); ok(await run(`!!document.querySelector('#end .happy')`) && await run(`document.getElementById('tick').hidden`), 'all done with stars'); ok(await run('document.activeElement.id') === 'again', 'focus on again');
await b.go(U); ok(await run(`!!document.getElementById('end')`), 'done survives a reload'); await run('skew(30*3600e3)'); await b.go(U); ok((await RUN()).at === 0, 'fresh the next day'); 
// gate
await fresh(); await b.click('#adults'); ok(await run(VIS) === 'gate', 'gate'); await b.hold('#gate-hold', 1500); ok(await run(VIS) === 'gate', 'short hold does not open'); await b.hold('#gate-hold', 3300); ok(await run(VIS) === 'settings', '3 s hold opens');
// first, then
await run(`[...document.querySelectorAll('#boards button')].find(x=>x.textContent.startsWith('First')).click();1`); await b.click('#done');
ok(await run(`document.querySelector('#stage').className`) === 'two' && await run(`document.getElementById('strip').hidden`), 'first-then board'); ok((await run(`document.getElementById('stage').textContent`)).includes('First'), 'First and Then shown');
await tick(); await tick(); ok(await run(`!!document.getElementById('end')`), 'first-then finishes');
// change today
await fresh(); await tick(); await grown(); ok(await run(`!document.getElementById('today').hidden`) && await run(`document.querySelectorAll('#today-steps button').length`) === 6, 'today lists only what is left'); await b.click('#today summary');
await b.click('#today-steps [data-i="3"]'); await b.click('#t-swap'); ok(await run(VIS) === 'picker', 'picker'); await b.click('[data-k="snack"]'); ok(await run(VIS) === 'settings' && (await RUN()).steps[3].was === 'breakfast' && (await BOARDS())[0].steps[3].p === 'breakfast', 'swapped for today only');
await b.click('#today-steps [data-i="5"]'); await b.click('#t-drop'); ok((await RUN()).steps.length === 6, 'taken out for today'); await b.click('#t-add'); await b.click('[data-k="bus"]'); ok((await RUN()).steps.at(-1).p === 'bus', 'added for today');
await b.click('#done'); await tick(); ok(await run(`!!document.querySelector('.card.next .was')`), 'the change is shown, old picture crossed out'); await tick();
// editor
await fresh(); await grown(); await b.click('#edit'); ok(await run(VIS) === 'editor' && await run(`document.querySelectorAll('#e-steps li').length`) === 7, 'editor');
await b.click('#e-steps li:nth-child(2) [data-do="up"]'); ok((await BOARDS())[0].steps[0].p === 'toilet' && await run(`document.activeElement.closest('li').dataset.i`) === '0', 'move up keeps focus');
await b.click('#e-steps li:nth-child(1) [data-do="down"]'); await b.click('#e-steps li:nth-child(7) [data-do="out"]'); ok((await BOARDS())[0].steps.length === 6, 'take out');
await b.click('#e-steps li:nth-child(1) .pick'); await run(`(()=>{const f=document.getElementById('p-find');f.value='tooth';f.dispatchEvent(new Event('input'));return 1})()`); ok((await run(`document.getElementById('shelves').textContent`)).includes('No picture'), 'find with no match'); await run(`(()=>{const f=document.getElementById('p-find');f.value='tee';f.dispatchEvent(new Event('input'));return 1})()`); ok(await run(`document.querySelectorAll('#shelves [data-k]').length`) === 1, 'find'); await b.click('#shelves [data-k="teeth"]'); ok((await BOARDS())[0].steps[0].p === 'teeth', 'picture changed');
await run(`(()=>{const i=document.querySelector('#e-steps input');i.value='<b>Brush</b> "now"';i.dispatchEvent(new Event('change',{bubbles:true}));const s=document.querySelector('#e-steps select');s.value='60';s.dispatchEvent(new Event('change',{bubbles:true}));const n=document.getElementById('e-name');n.value='<img src=x onerror=window.bad=1>';n.dispatchEvent(new Event('change'));return 1})()`);
ok((await BOARDS())[0].steps[0].t === 60, 'timer set'); await b.click('#e-done'); await b.click('#done'); ok((await run(`document.querySelector('.word').textContent`)) === '<b>Brush</b> "now"' && !(await run('window.bad')), 'typed words are only words'); 
// timer
ok(await run(`!document.getElementById('clock').hidden`), 'timer button'); await run('__osc.length=0'); await b.click('#clock'); await wait(300); ok(JSON.parse(await run('JSON.stringify(__osc)')).some(o => Math.abs(o.t - o.now - 60) < 1), 'chime set a minute ahead'); await run('skew(30e3)'); await wait(400); ok(Math.abs(await run(`document.querySelector('.time i').getBoundingClientRect().width/document.querySelector('.time').clientWidth`) - .5) < .06, 'half gone at half time');
await b.go(U); ok(await run(`document.getElementById('clock').dataset.is`) === 'pause', 'timer survives a reload'); await b.click('#clock'); ok(await run(`document.getElementById('clock').dataset.is`) === 'play', 'pause'); await b.click('#clock'); await run('skew(31e3)'); await wait(700); ok(await run(`document.querySelector('.time').classList.contains('over')`) && (await RUN()).at === 0, 'time up shows, and waits for the tick'); await tick(); ok((await RUN()).at === 1, 'then the tick');
// boards
await grown(); await run(`document.getElementById('packs').closest('details').open=true`); await b.click('[data-pack="dentist"]'); ok((await BOARDS()).length === 4 && (await run(`document.getElementById('edit').textContent`)).includes('Dentist'), 'ready-made board added and chosen');
await b.click('#edit'); await b.click('#e-copy'); ok((await BOARDS()).length === 5, 'copy'); await b.click('#e-delete'); ok((await BOARDS()).length === 5, 'delete asks first'); await b.click('#e-delete'); ok((await BOARDS()).length === 4 && await run(VIS) === 'settings', 'deleted on the second press');
await b.click('#new'); ok(await run(VIS) === 'editor', 'new board opens the editor'); for (let i = 0; i < 8; i++) { await b.click('#e-add'); await b.click('[data-k="ball"]'); } ok(await run(`document.getElementById('e-add').disabled`) && (await BOARDS()).at(-1).steps.length === 10, 'ten steps at most'); await b.click('#e-done'); await b.click('#done'); ok(await run(`document.documentElement.scrollWidth<=innerWidth && document.getElementById('strip').scrollWidth<=innerWidth`), 'ten steps fit a phone');
// photo, backup
await grown(); await b.click('#edit'); await b.click('#e-steps li:nth-child(1) .pick');
await run(`(async()=>{const c=document.createElement('canvas');c.width=900;c.height=600;const x=c.getContext('2d');x.fillStyle='#c33';x.fillRect(0,0,900,600);const bl=await new Promise(r=>c.toBlob(r));const d=new DataTransfer();d.items.add(new File([bl],'p.png',{type:'image/png'}));const i=document.getElementById('photo');i.files=d.files;i.dispatchEvent(new Event('change'));await new Promise(r=>setTimeout(r,700));return 1})()`);
const own = (await BOARDS()).at(-1).steps[0].p; ok(own.startsWith('own-') && await run(VIS) === 'editor', 'own photo chosen'); await b.click('#e-done'); await run(`navigator.clipboard.writeText=t=>{window.copied=t;return Promise.resolve()};1`); await b.click('#copy'); const link = await run('window.copied'); ok(link.includes('#s=choose.play.ball') && !link.includes('own'), 'link has no photo', link);
const bk = await run(`(async()=>{const o=URL.createObjectURL;let t;URL.createObjectURL=x=>{t=x;return o(x)};const k=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){};document.getElementById('save-file').click();HTMLAnchorElement.prototype.click=k;URL.createObjectURL=o;return await t.text()})()`); ok(bk.includes(own) && bk.includes('data:image/jpeg'), 'backup holds boards and photo');
await b.click('#done'); ok(await run(`!!document.querySelector('.card.now image')`), 'photo on the board');
await b.go(U); ok(await run(`!!document.querySelector('.card.now image')`), 'photo survives a reload');
await grown(); await b.click('#edit'); await b.click('#e-steps li:nth-child(1) .pick'); await b.click('[data-rm]'); await b.click('[data-rm]'); await wait(300); await b.click('#p-back'); await b.click('#e-done'); await b.click('#done'); ok((await run(`document.querySelector('.card.now').getAttribute('aria-label')`)).includes('Own picture') && !(await run(`!!document.querySelector('.card.now image')`)), 'removed photo falls back');
await fresh(); await grown(); const put = t => run(`(async()=>{const d=new DataTransfer();d.items.add(new File([${JSON.stringify(t)}],'b.json'));const i=document.getElementById('open-file');i.files=d.files;i.dispatchEvent(new Event('change'));await new Promise(r=>setTimeout(r,500));return document.getElementById('file-note').textContent})()`);
const n1 = await put(bk); ok(n1.includes('1 picture') && (await BOARDS()).length > 3, 'backup opens', n1); ok((await put('{"x":1}')).includes('could not'), 'wrong file told plainly'); ok((await put(bk)).startsWith('Added 0 boards and 0'), 'opening it twice adds nothing');
// links
await fresh(U + '#s=work-300.play'); ok((await BOARDS()).length === 4 && (await RUN()).steps[0].t === 300 && !(await run('location.hash')), 'link adds its board'); await b.send('Page.navigate', { url: 'about:blank' }); await wait(200); await b.go(U + '#s=work-300.play'); ok((await BOARDS()).length === 4, 'same link twice adds it once');
await fresh(U + '#s=constructor.%3Cscript%3E.own-abcdef'); ok((await BOARDS()).length === 3, 'bad link ignored');
// grown-up finishes, quiet look, broken storage, print, keyboard
await fresh(U, { who: 'adult' }); await b.click('#tick'); ok(await run(VIS) === 'gate' && (await RUN()).at === 0, 'grown-up only: the tick asks for a hold'); await b.hold('#gate-hold', 3300); ok((await RUN()).at === 1 && await run(VIS) === 'child', 'hold finishes the step');
await fresh(U, { rider: false, tune: 'chime', cheer: false, palette: 'light', sound: false }); await b.click('#tick'); ok(await osc() === 0 && !(await run(`!!document.querySelector('.rider')`)), 'quiet look, silent');
await run(`localStorage.setItem('picture-board-boards-v1','{bad');localStorage.setItem('picture-board-run-v1','[1]');localStorage.setItem('picture-board-settings-v1','7');1`); await b.go(U); ok(await run(`document.querySelectorAll('#strip li').length`) === 7, 'broken storage starts over');
await fresh(); await run(`window.print=()=>{window.printed=1};1`); await grown(); await b.click('#print'); ok(await run('window.printed===1') && await run(`document.querySelectorAll('#paper li').length`) === 7, 'print page made');
await fresh(); await run(`document.getElementById('tick').focus()`); await b.key('Enter'); ok((await RUN()).at === 1, 'keyboard tick'); await run(`document.getElementById('adults').click();document.getElementById('gate-hold').click();document.getElementById('gate-hold').click();1`); ok(await run(VIS) === 'settings', 'two assistive presses open');
await fresh(); await b.click('#adults'); for (let i = 0; i < 4; i++) await b.click('#gate-hold'); ok(await run(VIS) === 'gate', 'tapping a lot does not open');
// nothing overlaps, whatever the size
for (const [w, h] of [[390, 844], [360, 640], [320, 568], [740, 360], [667, 375], [768, 1024], [1024, 768], [1280, 800], [1366, 650]]) {
  await b.size(w, h, w < 800); 
  for (const steps of [['work-300', 'rest', 'book', 'finished', 'work', 'play', 'bus', 'home', 'bed', 'moon'], ['tidy-300', 'play'], ['puffer', 'playground-60', 'breakfast', 'game']]) {
    await fresh(U + '#s=' + steps.join('.'));
    const bad = await run(`(()=>{const r=q=>[...document.querySelectorAll(q)].filter(e=>e.offsetParent!==null&&getComputedStyle(e).visibility!=='hidden').map(e=>[q,e.getBoundingClientRect()]);const A=[...r('.card .pic'),...r('.card .label'),...r('.card .word'),...r('.time')],Z=[...r('.bar button'),...r('#foot button'),...r('#strip li'),...r('.rider')];const hit=(a,b)=>a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1;const out=[];for(const [n,a] of A)for(const [m,z] of Z)if(hit(a,z))out.push(n+' on '+m);for(const [n,a] of [...A,...Z])if(a.left<-1||a.right>innerWidth+1||a.top<-1||a.bottom>innerHeight+1)out.push(n+' off screen');const p=r('.card.now .pic')[0][1].width;if(p<90)out.push('tiny '+p);return [...new Set(out)].join(', ')})()`);
    ok(!bad, `${w}x${h}, ${steps.length} steps`, bad);
  }
}
await b.size(412, 839); await fresh();
// sound: notes climb, off means off, the timer's chime survives another sound
await fresh(); const notes = []; for (let i = 0; i < 6; i++) { await run('__osc.length=0'); await tick(); notes.push(JSON.parse(await run('JSON.stringify(__osc[0].f)'))); } ok(notes.every((f, i) => !i || f > notes[i - 1]), 'each step is a note higher', notes.map(Math.round).join());
await fresh(U + '#s=work-300.play'); await b.click('#clock'); await run('__osc.length=0'); await b.click('#sound'); await b.click('#sound'); await wait(200); ok(JSON.parse(await run('JSON.stringify(__osc)')).some(o => o.t - o.now > 250), 'chime set again after sound off and on'); await b.click('#sound'); await run('__osc.length=0'); await wait(950); await b.click('#tick'); ok(await osc() === 0, 'sound off means silent');
// the frog file missing: the made-up frog
await b.send('Network.setBlockedURLs', { urls: ['*/sounds/*'] }); await fresh(); await b.click('#tick'); ok(await osc() > 4 && await run('__buf.length') === 0, 'no file: the made-up frog'); await b.send('Network.setBlockedURLs', { urls: [] });
const lens = []; for (const a of ['frog', 'cat', 'penguin']) { await fresh(U, { animal: a }); await b.click('#tick'); ok(await run('__buf.length') === 1, a + ' is a real one'); lens.push(await run('__buf[0].len')); } ok(new Set(lens).size === 3, 'three different recordings', lens.join());
for (const a of ['puffer', 'bunny', 'monster']) { await fresh(U, { animal: a }); await b.click('#tick'); ok(await run('__buf.length') === 0 && await osc() > 3, a + ' is still made up'); }
await fresh(U, { animal: 'penguin' }); for (let i = 0; i < 6; i++) await tick(); await run('__buf.length=0'); await tick(); ok(await run('__buf.length') === 1, 'penguin in the ending');
// offline
await fresh(); await run(`navigator.serviceWorker.ready.then(()=>1)`); await wait(1500); await b.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }); await b.go(U); await wait(500); ok(await run(`document.querySelectorAll('#strip li').length`) === 7, 'works offline'); await b.click('#tick'); ok(await run('__buf.length') === 1, 'real frog offline');
await b.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
ok(!b.errors.length, 'no script errors', b.errors.join(' | ')); ok(b.requests.every(u => u.startsWith(U) || u.startsWith('data:') || u.startsWith('blob:') || u === 'about:blank'), 'no outside requests', b.requests.filter(u => !u.startsWith(U)).slice(0, 3).join());
done(); b.close(); process.exit();
