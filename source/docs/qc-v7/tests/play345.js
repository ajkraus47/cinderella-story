// Play-through of chapters 3 to 5. Usage: node play345.js <shots dir> [w] [h]
const pw=require('playwright');const out=process.argv[2];const VW=+(process.argv[3]||1024),VH=+(process.argv[4]||768);
const URL=process.env.CQ_URL||'http://127.0.0.1:8932/index.html';const tag=VW+'x'+VH;
const results=[];const check=(n,ok,d)=>{results.push({name:n,ok:!!ok,detail:d===undefined?'':String(d)});if(!ok)console.log('FAIL',n,d===undefined?'':d)};
(async()=>{const b=await pw.chromium.launch();const c=await b.newContext({viewport:{width:VW,height:VH},hasTouch:true});const p=await c.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/404/.test(m.text()))errs.push(m.text())});
const W=ms=>p.waitForTimeout(ms);
const tap=async sel=>{const r=await p.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;const t=e.querySelector&&e.querySelector('.hit')||e;const b=t.getBoundingClientRect();return{x:b.x+b.width/2,y:b.y+b.height/2}},sel);if(!r)throw new Error('no element '+sel);await p.touchscreen.tap(r.x,r.y)};
const shot=n=>p.screenshot({path:`${out}/${tag}-${n}.png`});
const S=()=>p.evaluate(()=>JSON.parse(JSON.stringify(Store.s)));
const screen=()=>p.evaluate(()=>document.getElementById('stage').dataset.screen);
const vis=sel=>p.evaluate(s=>{const e=document.querySelector(s);return !!e&&!e.hidden&&!e.closest('[hidden]')&&getComputedStyle(e).display!=='none'},sel);
const layout=async name=>{const bad=await p.evaluate(()=>{const st=document.getElementById('stage').getBoundingClientRect(),k=st.width/1024,out=[];
 document.querySelectorAll('button, .hit, .toy').forEach(e=>{if(e.closest('[hidden]')||e.hidden)return;if(getComputedStyle(e).display==='none'||e.closest('[style*="display:none"],[style*="display: none"]'))return;const r=e.getBoundingClientRect();if(!r.width||!r.height)return;
 const id=(e.id||e.className.baseVal||e.className||e.tagName)+(e.parentNode.dataset&&(e.parentNode.dataset.spot||e.parentNode.dataset.who||e.parentNode.dataset.bell)||'')+(e.dataset&&(e.dataset.color||e.dataset.wheels||e.dataset.top||e.dataset.style||e.dataset.go)||'');
 const hud=e.closest('#hud');if(hud?(r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1):(r.left<st.left-1||r.top<st.top-1||r.right>st.right+1||r.bottom>st.bottom+1))out.push(id+' off');
 if(e.tagName==='BUTTON'&&e.id!=='btn-parent'&&(r.width/k<56||r.height/k<56))out.push(id+' small '+Math.round(r.width/k));});return out});check('layout '+name,bad.length===0,bad.join('; '))};
await p.addInitScript(()=>{window.__v=[];const iv=setInterval(()=>{if(window.Voice&&!window.__w){window.__w=1;const o=Voice.say;Voice.say=function(id,d){window.__v.push(id);return o.call(Voice,id,d)};clearInterval(iv)}},5)});
await p.goto(URL);await W(500);await tap('#play');await W(900);
check('map shows five open chapters',await p.evaluate(()=>['c1','c2','c3','c4','c5'].every(c=>document.querySelector('.go[data-go="'+c+'"]'))&&!document.querySelector('.soon')));
await layout('home');await shot('home');
// ---- chapter 3
await tap('g.go[data-go="c3"]');await W(1700);check('c3 opens its story card',await screen()==='story');await shot('c3-story');
await tap('#story-next');await W(1300);check('c3 scene',await screen()==='c3');await layout('c3 wand');await shot('c3-wand');
check('panel hidden before the wand',!(await vis('#c3-panel'))&&!(await vis('#c3-go')));
for(let i=0;i<3;i++){await tap('#c3-pumpkin');await W(700)}await W(1200);
check('three taps make the coach',await vis('#c3-coach')&&await vis('#c3-panel')&&await vis('#c3-go'));await layout('c3 design');await shot('c3-design');
await tap('[data-color="#f78fb8"]');await W(200);await tap('[data-wheels="2"]');await W(200);
check('choices are saved',(await S()).coach.color==='#f78fb8'&&(await S()).coach.wheels===2);
await tap('#c3-go');await W(1200);await shot('c3-bumpy');await W(3800);
check('square wheels wobble and come back',(await S()).c3.done===0&&await vis('#c3-go')&&(await p.evaluate(()=>window.__v)).includes('c3_wobble'));
await tap('[data-wheels="1"]');await W(200);await tap('[data-top="1"]');await W(200);await tap('#c3-go');await W(1700);await shot('c3-bonk');await W(3400);
check('tall star bonks the tree and comes back',(await S()).c3.done===0&&await vis('#c3-go')&&(await p.evaluate(()=>window.__v)).includes('c3_bonk'));
await tap('#c3-murphy');await W(400);check('Murphy points at a different top',await p.evaluate(()=>!!document.querySelector('.hand')));await shot('c3-help');
await tap('[data-top="2"]');await W(200);await tap('#c3-go');await W(2200);await shot('c3-ride');await W(2200);
check('a good coach rides away',(await S()).c3.done===1&&await vis('#c3-next'));await layout('c3 done');
await tap('#c3-next');await W(1700);check('c3 ending card',await screen()==='story');await shot('c3-surprise');await tap('#story-next');await W(1300);
check('back on the map with the coach',await screen()==='home'&&await p.evaluate(()=>!!document.querySelector('#scene .coach')));await shot('home-after-c3');
check('next badge is now chapter 1 (not yet done) ',await p.evaluate(()=>document.querySelector('.go.next').dataset.go==='c1'));
// ---- chapter 4
await tap('g.go[data-go="c4"]');await W(1700);await shot('c4-story');await tap('#story-next');await W(1300);check('c4 scene',await screen()==='c4');await layout('c4 echo');
// wait for the first tune, then copy it; make one deliberate mistake first
const waitTurn=async()=>{for(let i=0;i<120;i++){if(await p.evaluate(()=>{const g=document.querySelector('#scene');return !!g&&window.__turn&&window.__turn()}))return true;await W(150)}return false};
await p.evaluate(()=>{/* test hook: read the chapter's state through the bells */});
const seqOf=()=>p.evaluate(()=>window.Ch4._st&&window.Ch4._st());
let t0=false;for(let i=0;i<100;i++){const s=await seqOf();if(s&&s.turn){t0=true;break}await W(150)}check('bells play, then it is her turn',t0);await shot('c4-echo');
let s4=await seqOf();const wrong=(s4.seq[0]+1)%4;await tap('.bell[data-bell="'+wrong+'"]');await W(600);
check('a wrong bell is gentle and replays',(await p.evaluate(()=>window.__v)).includes('c4_echo_try'));
for(let round=0;round<3;round++){let ok=false;for(let i=0;i<120;i++){const s=await seqOf();if(s&&s.turn&&s.round===round&&s.phase==='echo'){ok=true;break}await W(150)}
 if(!ok){check('turn for round '+round,false);break}const s=await seqOf();for(const n of s.seq){await tap('.bell[data-bell="'+n+'"]');await W(350)}await W(400);
 check('chandelier '+(round+1)+' lit',await p.evaluate(r=>document.querySelectorAll('.chandelier.lit').length===r+1,round))}
await W(2500);check('compose tools appear',await vis('#c4-tools')&&await vis('#c4-play'));await layout('c4 compose');
await tap('#c4-play');await W(500);check('empty tune does not dance',(await S()).c4.done===0);
for(const n of [0,1,2,3,2,1]){await tap('.bell[data-bell="'+n+'"]');await W(250)}check('six notes kept',(await S()).tune.join('')==='012321');
await tap('#c4-undo');await W(200);check('undo removes one',(await S()).tune.length===5);await tap('.c4-style[data-style="1"]');await W(500);check('dance style saved',(await S()).dance===1);await shot('c4-compose');
await tap('#c4-play');await W(1500);await shot('c4-dance');await W(4500);
check('the dance finishes the chapter',(await S()).c4.done===1&&await vis('#c4-next'));await layout('c4 done');
await tap('#c4-next');await W(1700);await shot('c4-surprise');await tap('#story-next');await W(1300);check('home after c4',await screen()==='home');
// ---- chapter 5
await tap('g.go[data-go="c5"]');await W(1700);await shot('c5-story');await tap('#story-next');await W(1300);check('c5 stairs',await screen()==='c5');await layout('c5 stairs');await shot('c5-stairs');
await tap('.spot5[data-spot="urnL"]');await W(2600);check('frog decoy on the stairs',(await p.evaluate(()=>window.__v)).includes('c1_decoy_frog'));
await tap('.spot5[data-spot="urnR"]');await W(2000);check('empty place',(await p.evaluate(()=>window.__v)).includes('c1_decoy_empty'));
await tap('#c5-murphy');await W(1500);check('Murphy hint ring',await p.evaluate(()=>!!document.querySelector('.hint-ring')));await shot('c5-hint');
await tap('.spot5[data-spot="bushR"]');await W(2400);check('slipper found, arrow appears',await vis('#c5-next'));await shot('c5-found');
await tap('#c5-next');await W(1200);await layout('c5 parlour');await shot('c5-parlour');
await tap('.seat[data-who="gus"]');await W(3200);check('Gus is a silly miss',(await p.evaluate(()=>window.__v)).includes('c5_no_gus')&&(await S()).c5.done===0);await shot('c5-gus');
await tap('.seat[data-who="frog"]');await W(3200);check('frog is a silly miss',(await p.evaluate(()=>window.__v)).includes('c5_no_frog'));
await tap('.seat[data-who="cinderella"]');await W(2600);check('it fits Cinderella',(await S()).c5.done===1&&await vis('#c5-next'));await shot('c5-fits');
await tap('#c5-next');await W(1700);check('the end card',await screen()==='story');await shot('c5-end');await tap('#story-next');await W(1300);
{const v=await p.evaluate(()=>window.__v);check('home after c5 with chapters 1 and 2 unplayed: welcome back, not "whole story"',await screen()==='home'&&v.includes('home_back')&&!v.includes('home_all_done'),v.slice(-3));}
check('the next badge pulses (ring animation, opacity moves)',await p.evaluate(async()=>{const e=document.querySelector('.go.next .badge-ring');if(!e)return false;const a=getComputedStyle(e).animationName;const o=new Set();for(let i=0;i<12;i++){o.add(getComputedStyle(e).opacity.slice(0,4));await new Promise(r=>setTimeout(r,120))}return a==='ring'&&o.size>2}));
// round 2 with everything else done: Gus is under... (round 2: slipper urnL, gus urnR), then the whole-story line
await p.evaluate(()=>{Store.s.c1.done=1;Store.s.c2.done=1;Store.s.c5.done=0;Store.save()});
await tap('g.go[data-go="c5"]');await W(1700);await tap('#story-next');await W(1300);check('c5 as the last unfinished chapter',await screen()==='c5');
await tap('.spot5[data-spot="urnL"]');await W(2400);await tap('#c5-next');await W(1200);
check('Murphy is not under the gold arrow in the parlour',await p.evaluate(()=>{const m=document.querySelector('#c5-murphy').getBoundingClientRect(),n=document.querySelector('#c5-next').getBoundingClientRect();return m.right<n.left||m.left>n.right||m.bottom<n.top||m.top>n.bottom}));
await tap('.seat[data-who="cinderella"]');await W(2600);await tap('#c5-next');await W(1700);await tap('#story-next');await W(1300);
check('home, all done line',await screen()==='home'&&(await p.evaluate(()=>window.__v)).includes('home_all_done'),await screen()+' '+(await p.evaluate(()=>window.__v)).slice(-4));await shot('home-end');
// round 3: Gus hides under... (slipper rug, gus bushL); round 1 had Gus under the rug, so test that reveal directly
await p.evaluate(()=>{Store.s.c5.round=0;Store.save()});await tap('g.go[data-go="c5"]');await W(1700);
await tap('.spot5[data-spot="rug"]');await W(1000);await shot('c5-rug-gus');
check('Gus under the rug is fully on screen',await p.evaluate(()=>{const r=document.querySelector('#reveal5 g').getBoundingClientRect();return r.height>20&&r.bottom<=innerHeight&&r.top>=0}),await p.evaluate(()=>{const r=document.querySelector('#reveal5 g').getBoundingClientRect();return Math.round(r.top)+'-'+Math.round(r.bottom)+' of '+innerHeight}));
await W(1500);
// reload keeps everything
await p.reload();await W(500);const s2=await S();check('progress survives reload',s2.c3.done===1&&s2.c4.done===1&&s2.c5.done===1&&s2.coach.top===2&&s2.tune.length===5);
// replay of chapter 5 uses round 2
await p.evaluate(()=>{Store.s.c5.round=1;Ch5.enter()});await W(1200);check('replay skips the story card',await screen()==='c5');await tap('.spot5[data-spot="urnL"]');await W(2400);check('round 2 slipper is in the left urn',await vis('#c5-next'));
// random taps in each new chapter
for(const ch of ['Ch3','Ch4','Ch5']){await p.evaluate(c=>window[c].enter(),ch);await W(900);for(let i=0;i<120;i++){await p.touchscreen.tap(20+Math.random()*(VW-40),20+Math.random()*(VH-40));await W(25)}await W(600);}
check('no script errors',errs.length===0,errs.slice(0,3).join(' | '));
const failed=results.filter(r=>!r.ok);console.log(JSON.stringify({tag,passed:results.length-failed.length,failed:failed.length},null,0));
require('fs').writeFileSync(`${out}/play345-${tag}.json`,JSON.stringify(results,null,1));await b.close()})().catch(e=>{console.log('SCRIPT ERROR',e.message);process.exit(1)});
