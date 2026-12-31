// The Expert panel: controls for tuning every voice by ear. It changes Sound.voices and nothing else.
// index.html loads it only when its address ends in ?expert. To remove it, delete this file and its line in index.html. The settings themselves live in sound.js.
{
const V=Sound.voices,BASE=structuredClone(V),STORE='weather-music-expert';
const pct=v=>Math.round(v*100)+'%',db=v=>v+' dB',times=v=>'×'+v,hz=v=>v>=20000?'Open':v+' Hz',secs=v=>v<1?+(v*1000).toPrecision(3)+' ms':v+' s';
// Every slider: label, lowest, highest, step (0: 200 steps on a logarithmic scale), and how to write its value.
const C={
 level:['Level',-40,12,.5,v=>v<=-40?'Off':db(v)],reverb:['Reverb',0,1.5,.05,pct],
 sine:['Sine',0,1.5,.02,pct],triangle:['Triangle',0,1.5,.02,pct],sawtooth:['Sawtooth',0,1.5,.02,pct],square:['Square',0,1.5,.02,pct],
 detune:['Detune',0,30,1,v=>v+' cents'],overtone:['Overtone',0,1,.05,pct],ring:['Overtone length',.03,3,0,secs],fall:['Pitch fall',0,.6,.02,pct],
 cutoff:['Cutoff',100,20000,0,hz],q:['Resonance',0,15,.5,db],
 attack:['Attack',.001,2,0,secs],decay:['Decay',.03,8,0,secs],sustain:['Sustain',0,1,.02,pct],hold:['Hold',0,2,.05,secs],release:['Release',.03,5,0,secs]};
const factor=['Cutoff',.25,8,0,times],slow={attack:['Attack',.1,20,0,secs],decay:['Decay',.3,20,0,secs],release:['Release',.3,20,0,secs],cutoff:factor};
const OWN={bass:slow,chords:slow,melody:{decay:['Decay',.2,4,0,times]},gust:{cutoff:['Pitch',.25,8,0,times],q:['Narrowness',.2,10,.2,String]},hiss:{cutoff:['Cutoff',500,16000,0,v=>v+' Hz']}};
const spec=(k,c)=>OWN[k]?.[c]||C[c];
const pad='Decay is heard when sustain is below 100%.',struck='Hold and release are heard when sustain is above 0%, and resonance when cutoff is below Open.';
const NAMES={
 bass:['Bass','The lowest note of each chord',pad+' Temperature and gusts still move the filter; cutoff multiplies it.'],
 chords:['Chords','The other notes of each chord',pad+' Temperature and gusts still move the filter; cutoff multiplies it.'],
 melody:['Melody bells','Paced by the wind',struck+' Wind still shortens the notes; decay multiplies their length.'],
 arp:['Arp','Every fourth loop, or always in solo',struck+' Warmth and wind still make it louder. It needs a cloud cover value.'],
 drops:['Raindrops','Need rain, at 1° or warmer',struck],
 snow:['Snow bells','Need rain or snow below 1°',struck],
 gust:['Wind noise','Louder in strong wind','Wind still moves the pitch; this multiplies it.'],
 hiss:['Rain hiss','Needs rain','The filter removes what is below the cutoff.']};
const GROUPS=[['Waveforms',['sine','triangle','sawtooth','square','detune','overtone','ring','fall']],['Filter',['cutoff','q']],['Envelope',['attack','decay','sustain','hold','release']],['Space',['reverb']]];

/* ---------- slider positions ---------- */
const steps=([,a,b,st])=>st?Math.round((b-a)/st):200;
const toPos=(s,v)=>Math.round(clamp(s[3]?(v-s[1])/s[3]:Math.log(v/s[1])/Math.log(s[2]/s[1])*200,0,steps(s)));
const toValue=(s,p)=>s[3]?+(s[1]+p*s[3]).toFixed(3):+(s[1]*(s[2]/s[1])**(p/200)).toPrecision(3);
const text=(k,c,v=V[k][c])=>spec(k,c)[4](v);
const keys=k=>['level',...GROUPS.flatMap(g=>g[1])].filter(c=>c in BASE[k]);
const changes=()=>Object.keys(V).flatMap(k=>keys(k).filter(c=>V[k][c]!==BASE[k][c]).map(c=>[k,c]));

/* ---------- page ---------- */
const css=document.createElement('style');css.textContent=`
.expert{margin-top:20px}
.voices{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(280px,100%),1fr));gap:14px 32px;align-items:start}
.voice{border-top:1px solid #4d6a70;padding-top:12px}
.voice h3{margin:0;font-size:18px;font-weight:500;line-height:1.3}
.voice h4{margin:14px 0 4px;font-size:16px;font-weight:600}
.voice .head{display:flex;gap:12px;align-items:start;justify-content:space-between;margin-bottom:6px}
.voice small,.expert .say{font-size:14px;color:#b5c9cc}
.voice .dial{display:flex;flex-wrap:wrap;justify-content:space-between;column-gap:12px}
.voice .dial output{font-weight:500}.voice .dial.new output{color:#ffb8a4}
.voice .dial input{height:36px}
.voice summary{min-height:44px;font-size:16px}
.expert .voice details:not([open])>summary::before{transform:rotate(-45deg)}
.expert .bar{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}
.expert button{min-height:44px;padding:0 16px;border-radius:10px;border:1px solid #4d6a70;background:none;cursor:pointer}
.expert button:hover{border-color:#fff}.expert button:disabled{opacity:.5;cursor:default;border-color:#4d6a70}
.expert button[aria-pressed=true]{background:#f2f7f6;color:#0d2027;border-color:#f2f7f6}
.expert p{margin:4px 0 0;max-width:70ch}
.expert textarea{width:100%;height:140px;margin:0 0 12px;font:inherit;font-size:15px;color:inherit;background:#17343c;border:1px solid #4d6a70;border-radius:10px;padding:10px 12px}`;
document.head.append(css);document.title+=': Expert';
const dial=(k,c)=>`<div class="dial"><label for="x-${k}-${c}">${spec(k,c)[0]}</label><output id="o-${k}-${c}" for="x-${k}-${c}"></output><input type="range" id="x-${k}-${c}" data-k="${k}" data-c="${c}" min="0" max="${steps(spec(k,c))}" step="1"></div>`;
const box=document.createElement('details');box.className='adv expert';box.id='expert';
box.innerHTML=`<summary>Expert <small id="xCount"></small></summary>
<p>Shape each voice by ear. Most changes play at once; envelopes and new notes follow from the next note or chord. Your settings stay in this browser. When you like the result, copy the settings and send them to be made the page's own sound.</p>
<div class="bar"><button type="button" id="xCopy">Copy settings</button><button type="button" id="xReset">Reset all</button></div>
<p class="say" id="xSay" role="status"></p><textarea id="xText" aria-label="Your settings" readonly hidden></textarea>
<div class="voices">${Object.keys(V).map(k=>`<section class="voice" aria-labelledby="h-${k}"><div class="head"><div><h3 id="h-${k}">${NAMES[k][0]}</h3><small>${NAMES[k][1]}</small></div><button type="button" data-solo="${k}" aria-pressed="false" aria-label="Solo ${NAMES[k][0]}">Solo</button></div>
${dial(k,'level')}<details><summary>Shape</summary>${GROUPS.map(([n,l])=>{const have=l.filter(c=>c in V[k]);return have.length?`<h4>${n}</h4>${have.map(c=>dial(k,c)).join('')}`:''}).join('')}<small>${NAMES[k][2]}</small>
<div class="bar"><button type="button" data-reset="${k}" aria-label="Reset ${NAMES[k][0]}">Reset</button></div></details></section>`).join('')}</div>`;
document.querySelector('.panel .cols').after(box);

/* ---------- behaviour ---------- */
let undo=null;  // the settings before "Reset all", until something else changes
function draw(){
 for(const k in V)for(const c of keys(k)){
  const i=$(`x-${k}-${c}`),t=text(k,c);i.value=toPos(spec(k,c),V[k][c]);i.setAttribute('aria-valuetext',t);$(`o-${k}-${c}`).textContent=t;i.parentNode.classList.toggle('new',V[k][c]!==BASE[k][c]);
 }
 const n=changes().length;$('xCount').textContent=Sound.solo?`Solo: ${NAMES[Sound.solo][0]}`:n?`${n} ${n===1?'change':'changes'} from the original sound`:'Shape each voice';
 $('xReset').textContent=undo?'Undo reset':'Reset all';$('xReset').disabled=!n&&!undo;
 box.querySelectorAll('[data-solo]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.solo===Sound.solo));
 Sound.apply();
}
function changed(){
 $('xSay').textContent='';$('xText').hidden=true;draw();
 try{const l=changes();if(l.length)localStorage.setItem(STORE,JSON.stringify(l.map(([k,c])=>[k,c,V[k][c]])));else localStorage.removeItem(STORE)}catch(e){}
}
const put=l=>l.forEach(([k,c,v])=>{if(k in V&&keys(k).includes(c)&&Number.isFinite(v)){const s=spec(k,c);V[k][c]=clamp(v,s[1],s[2])}});
const reset=l=>l.forEach(k=>Object.assign(V[k],BASE[k]));
box.addEventListener('input',e=>{
 const {k,c}=e.target.dataset;if(!k)return;const s=spec(k,c),p=+e.target.value;
 V[k][c]=p===toPos(s,BASE[k][c])?BASE[k][c]:toValue(s,p);undo=null;changed();  // the original value is always reachable
});
box.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.solo){Sound.solo=Sound.solo===b.dataset.solo?'':b.dataset.solo;draw()}
 if(b.dataset.reset){reset([b.dataset.reset]);undo=null;changed()}
});
$('xReset').addEventListener('click',()=>{
 if(undo){put(undo);undo=null}else{undo=changes().map(([k,c])=>[k,c,V[k][c]]);reset(Object.keys(V))}
 changed();
});
function report(){
 const l=changes();
 return ['Weather music expert settings',...Object.keys(V).flatMap(k=>{const m=l.filter(x=>x[0]===k);return m.length?[`${NAMES[k][0]}: ${m.map(([,c])=>`${spec(k,c)[0].toLowerCase()} ${text(k,c)} (was ${text(k,c,BASE[k][c])})`).join(', ')}`]:[]}),l.length?'Everything else is unchanged.':'Nothing is changed.'].join('\n');
}
$('xCopy').addEventListener('click',async()=>{
 const t=report();$('xText').value=t;$('xText').hidden=false;
 try{await navigator.clipboard.writeText(t);$('xSay').textContent='Copied. This is what you copied:'}
 catch(e){$('xSay').textContent="The browser didn't allow copying. Select this text and copy it:";$('xText').focus();$('xText').select()}
});
try{put(JSON.parse(localStorage.getItem(STORE))||[])}catch(e){}
draw();
}
