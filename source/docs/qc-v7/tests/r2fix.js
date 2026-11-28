// Checks for the round 2 fixes. Usage: node r2fix.js <out dir>
const pw=require('playwright');const out=process.argv[2];const URL=process.env.CQ_URL;
const res=[];const check=(n,ok,d)=>{res.push({name:n,ok:!!ok,detail:d===undefined?'':String(d)});console.log(ok?'ok  ':'FAIL',n,d===undefined?'':d)};
(async()=>{const b=await pw.chromium.launch();const c=await b.newContext({viewport:{width:1180,height:714},hasTouch:true});const p=await c.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL);await p.waitForTimeout(500);await p.touchscreen.tap(590,400);await p.waitForTimeout(300);
const W=ms=>p.waitForTimeout(ms);const st=()=>p.evaluate(()=>Ch4._st());
const tapBell=async i=>{const r=await p.evaluate(i=>{const b=document.querySelector('.bell[data-bell="'+i+'"] .hit').getBoundingClientRect();return[b.x+b.width/2,b.y+b.height/2]},i);await p.touchscreen.tap(r[0],r[1])};
const ops=()=>p.evaluate(()=>[...document.querySelectorAll('.bell')].map(g=>+getComputedStyle(g).opacity));
const waitTurn=async()=>{for(let i=0;i<200;i++){if((await st()).turn)return;await W(100)}throw new Error('no turn')};
await p.evaluate(()=>{Store.s.c4.done=1;Ch4.enter()});await W(300);
check('bells are dim while the narrator gives the instruction',(await ops()).every(o=>o<0.7),await ops());
await waitTurn();await W(400);check('bells are bright on her turn',(await ops()).every(o=>o>0.95),await ops());
let s=await st();for(const i of s.seq){await tapBell(i);await W(500)}        // round 1 right
await W(600);check('bells dim again after a right tune, while praise plays',(await ops()).every(o=>o<0.7),await ops());
// catch the listening phase of round 2: at most one bell bright at any moment
let maxBright=0,sawListen=false;for(let i=0;i<120;i++){const [l,o]=await p.evaluate(()=>[!!document.querySelector('svg.listen'),[...document.querySelectorAll('.bell')].map(g=>+getComputedStyle(g).opacity)]);if((await st()).turn)break;if(l){sawListen=true;maxBright=Math.max(maxBright,o.filter(x=>x>0.95).length)}await W(60)}
check('round 2 tune: bells that rang earlier are dimmed again (never more than one bright)',sawListen&&maxBright<=1,maxBright);
await waitTurn();await W(300);await p.screenshot({path:out+'/r2-turn-round2.png'});
// Murphy on her turn switches the waiting glow on
check('not guided before she asks',!(await st()).guided);
const m=await p.evaluate(()=>{const b=document.querySelector('#c4-murphy').getBoundingClientRect();return[b.x+b.width/2,b.y+b.height/2]});await p.touchscreen.tap(m[0],m[1]);await W(300);
await waitTurn();await W(300);check('Murphy on her turn turns the waiting glow on',(await st()).guided&&await p.evaluate(()=>!!document.querySelector('.bell.want')));
await p.screenshot({path:out+'/r2-murphy-guided.png'});
// chapter 5: decoy line speaks while the instruction is still playing
await p.evaluate(()=>{Store.s.c5.done=1;Store.s.c5.round=0;window.__voiceLog.length=0;Ch5.enter()});await W(900);
const rug=await p.evaluate(()=>{const b=document.querySelector('.spot5[data-spot="rug"] .hit').getBoundingClientRect();return[b.x+b.width/2,b.y+b.height/2]});await p.touchscreen.tap(rug[0],rug[1]);await W(900);
const log=await p.evaluate(()=>window.__voiceLog.slice());check('"That is just Gus" starts within a second of the tap, over the instruction',log.includes('c1_decoy_gus'),log);
await p.screenshot({path:out+'/r2-rug.png'});
// chapter 3 Murphy inside the screen at 1024x768
await p.setViewportSize({width:1024,height:768});await p.evaluate(()=>{Store.s.c3.done=1;Ch3.enter()});await W(800);
const mb=await p.evaluate(()=>document.querySelector('#c3-murphy').getBoundingClientRect().bottom);check('chapter 3 Murphy has room below him at 1024x768',mb<=768-10,Math.round(mb));
await p.evaluate(()=>App.home('back'));await W(700);await p.screenshot({path:out+'/r2-map-ring.png'});
check('no script errors',errs.length===0,errs.join('|'));
require('fs').writeFileSync(out+'/r2fix-results.json',JSON.stringify(res,null,1));
console.log(JSON.stringify({checks:res.length,failed:res.filter(r=>!r.ok).length}));await b.close()})().catch(e=>{console.log('SCRIPT ERROR',e.message);process.exit(1)});
