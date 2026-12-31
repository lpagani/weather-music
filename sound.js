// Everything you hear: harmony, melody, rain, arp and the schedule they share.
// Uses R, mix, clamp, S and city from index.html. It never touches the page itself.
const Sound=(()=>{
// Semitones from the city's key note (Helsinki: D3). Every mood shares it, so changes glide.
// chords: the bass note first. The third chord has no 3rd: third gives its place in that chord's bells, below the temperature `major` as it stands there (minor), from there on a semitone higher.
// bells: for each chord, the notes that melody and raindrops choose from. None is a semitone above a note of its chord, unless the chord has it too, or it is the 3rd.
const MOODS=[
 {max:-8,major:-14,third:3,name:'Frozen and bare',chords:[[-12,-5,0,7],[-16,-4,3,7],[-12,-7,0,5],[-7,-2,3,8]],
  bells:[[0,3,7,10],[0,3,7,10],[0,3,5,8],[0,3,5,10]]},
 {max:6,major:-1,third:2,name:'Cool and wistful',chords:[[-9,3,7,10,14],[-12,-3,0,5,9],[-12,-5,7,10],[-14,-2,2,7]],
  bells:[[0,2,3,7,9,10],[0,2,3,5,7,9],[0,2,3,7,9,10],[0,2,5,7,9,10]]},
 {max:16,major:11,third:4,name:'Mild and open',chords:[[-12,0,4,7,14],[-15,-3,0,4,7],[-12,-7,5,12],[-17,-5,0,2,7]],
  bells:[[0,2,4,7,9],[0,2,4,7,9],[0,2,5,7,8],[0,2,4,7,9]]},
 {max:99,major:23,third:0,name:'Warm and luminous',chords:[[-12,4,7,11,14],[-12,2,6,9,11],[-15,-3,4,7,11],[-10,2,6,9,14]],
  bells:[[0,2,4,6,7,9,11],[2,4,6,9,11],[0,2,4,6,7,9,11],[2,4,6,9,11]]}];
// The settings of every voice. These are the page's sound; the Expert panel changes them while it runs.
// level: dB, -40 is off. dry, reverb and the four waveforms: gains. detune: cents. q: resonance (dB, but a plain Q for the wind's band-pass).
// cutoff: Hz, 20000 is no filter. For bass, chords and gust it multiplies the frequency that the weather sets.
// attack, decay, hold and release: seconds. For melody, decay multiplies the length that the wind sets. Hold and release only matter if sustain is above 0.
const V={
 bass:{layer:'pad',level:0,dry:.8,reverb:.5,sine:1,triangle:.6,sawtooth:.1,square:0,detune:7,cutoff:1,q:.6,attack:4.8,decay:3,sustain:1,release:4.5},
 chords:{layer:'pad',level:0,dry:.8,reverb:.5,sine:.14,triangle:0,sawtooth:.32,square:.06,detune:7,cutoff:1,q:.6,attack:4.8,decay:3,sustain:1,release:4.5},
 melody:{layer:'wind',level:0,dry:.7,reverb:.7,sine:1,triangle:0,sawtooth:0,square:0,overtone:.35,ring:.35,cutoff:20000,q:.6,attack:.02,decay:1,sustain:0,hold:.2,release:.3},
 arp:{layer:'arp',level:-7,dry:.55,reverb:.6,sine:.5,triangle:0,sawtooth:.2,square:0,cutoff:3700,q:.8,attack:.012,decay:.688,sustain:0,hold:.2,release:.3},
 drops:{layer:'rain',level:0,dry:.6,reverb:.8,sine:1,triangle:0,sawtooth:0,square:0,fall:.18,cutoff:20000,q:.6,attack:.004,decay:.126,sustain:0,hold:.2,release:.3},
 snow:{layer:'rain',level:-7,dry:.6,reverb:.8,sine:1,triangle:0,sawtooth:0,square:0,overtone:.35,ring:.35,cutoff:20000,q:.6,attack:.02,decay:2.18,sustain:0,hold:.2,release:.3},
 gust:{layer:'wind',level:0,dry:.7,reverb:.7,cutoff:1,q:1.4},
 hiss:{layer:'rain',level:0,dry:.6,reverb:.8,cutoff:5200,q:.5}};
const WAVES=['sine','triangle','sawtooth','square'];
const mood=()=>MOODS.find(m=>S.t<m.max), hz=n=>146.83*2**((n+city()[6])/12);

let ac,N={},on=false,timer,chord=0,group,next={c:0,p:0,d:0,a:0},step=4,events=[],stopT,played=[],climb=0,arpChord,size;  // played: the latest chords, {t, f: arp notes in Hz, bells: one octave of bell notes in Hz, arp: whether the arp plays}; size: bell notes per octave at the last melody note
const glide=(p,v,k=.4)=>p.setTargetAtTime(v,ac.currentTime,k);
function gain(v,to){const g=ac.createGain();g.gain.value=v;if(to)g.connect(to);return g}
function build(){
 ac=new (window.AudioContext||window.webkitAudioContext)();
 const lim=ac.createDynamicsCompressor();lim.threshold.value=-14;lim.ratio.value=6;
 // Leaves everything below 0.85 as it is and rounds off what is louder, so no setting can take the peak to 0.9.
 const cap=ac.createWaveShaper();cap.curve=Float32Array.from({length:4097},(_,i)=>{const x=i/2048-1,a=Math.abs(x);return a<.85?x:Math.sign(x)*(.85+.04*Math.tanh((a-.85)/.04))});
 lim.connect(cap);cap.connect(ac.destination);N.out=gain(0,lim);
 const sr=ac.sampleRate,ir=ac.createBuffer(2,sr*5,sr);
 for(let c=0;c<2;c++){const d=ir.getChannelData(c);let lp=0;for(let i=0;i<d.length;i++){const k=i/d.length;lp+=(R()*2-1-lp)*mix(.6,.08,k);d[i]=lp*(1-k)**3}}
 const cv=ac.createConvolver();cv.buffer=ir;cv.connect(gain(.9,N.out));
 // Every voice: input, low-pass filter or a way past it, fader, then dry and reverb.
 for(const k in V){
  const v=V[k],n=N[k]={fader:gain(1),wet:gain(v.reverb,cv)};n.fader.connect(gain(v.dry,N.out));n.fader.connect(n.wet);
  if(!v.attack)continue;  // the two noises bring their own filter
  const open=v.cutoff===20000;n.in=gain(1);n.f=ac.createBiquadFilter();n.f.type='lowpass';n.f.Q.value=v.q;if(v.layer!=='pad')n.f.frequency.value=v.cutoff;
  n.past=gain(open?1:0,n.fader);n.thru=gain(open?0:1,n.fader);n.in.connect(n.past);n.in.connect(n.f);n.f.connect(n.thru);
 }
 const nb=ac.createBuffer(1,sr*6,sr),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=R()*2-1;
 const noise=(type,f,q,to)=>{const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=gain(0,to);s.buffer=nb;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;s.connect(b);b.connect(g);s.start(0,R()*5);return{f:b,g}};
 Object.assign(N.gust,noise('bandpass',350,V.gust.q,N.gust.fader));Object.assign(N.hiss,noise('highpass',V.hiss.cutoff,V.hiss.q,N.hiss.fader));
 apply();
}
function voice(type,f,to,t,end){const o=ac.createOscillator();o.type=type;o.frequency.value=f;o.connect(to);o.start(t);if(end)o.stop(end);return o}
// Sets the waveforms of the chord that is playing. Oscillators are added only for waveforms in use. The sine is single, the others are detuned pairs.
function dress(){
 for(const k in group.parts){
  const v=V[k],p=group.parts[k];
  for(const w of WAVES){
   if(v[w]&&!p.w[w]){
    const to=gain(group.t>ac.currentTime?v[w]:0,p.g),t=Math.max(group.t,ac.currentTime);p.w[w]=to;
    for(const f of p.f)for(const d of w==='sine'?[0]:[-7+R()*3,6+R()*3]){const o=voice(w,f,to,t);o.detune.value=d*v.detune/7;p.o.push({o,d})}
   }
   if(p.w[w])glide(p.w[w].gain,v[w],.05);
  }
  p.o.forEach(({o,d})=>glide(o.detune,d*v.detune/7,.05));
 }
}
function playChord(t){
 const m=mood(),arp=chord%16>11,i=chord++%4,c=m.chords[i],third=i===2?m.third:null,bells=m.bells[i].map((n,j)=>n+(j===third&&S.t>=m.major?1:0));  // the arp plays in every fourth loop of the four chords
 if(group)for(const k in group.parts){const p=group.parts[k],end=V[k].release;p.g.gain.cancelScheduledValues(t);p.g.gain.setTargetAtTime(0,t,end/3);p.o.forEach(({o})=>o.stop(t+Math.max(10,end*2.3)))}
 group={t,parts:{bass:{f:[hz(c[0])]},chords:{f:c.slice(1).map(hz)}}};
 // These curves approach their target, so a third of each time is the time constant: 95% of the way by the end.
 for(const k in group.parts){
  const v=V[k],g=gain(0,N[k].in);Object.assign(group.parts[k],{g,w:{},o:[]});
  g.gain.setTargetAtTime(.13,t,v.attack/3);if(v.sustain<1)g.gain.setTargetAtTime(.13*v.sustain,t+v.attack,v.decay/3);
 }
 dress();
 // The arp climbs the notes of this chord over two octaves, from the 7th semitone above the key note.
 const f=[...new Set([...c,...third===null?[]:[bells[third]]].map(n=>((n-7)%12+12)%12+7))].sort((a,b)=>a-b);
 played=[...played.slice(-3),{t,arp,third,bells:bells.map(hz),f:[...f,...f.map(n=>n+12)].map(hz)}];
}
// One struck note of voice k. dec: seconds from the peak down to the sustain level.
function strike(k,f,t,vol,dec,pan){
 const v=V[k],p=ac.createStereoPanner?ac.createStereoPanner():gain(1);if(p.pan)p.pan.value=pan;p.connect(N[k].in);
 const g=gain(0,p),e=g.gain,top=t+v.attack,low=Math.max(.0001,vol*v.sustain);let end=top+dec;
 e.setValueAtTime(0,t);e.linearRampToValueAtTime(vol,top);e.exponentialRampToValueAtTime(low,end);
 if(v.sustain){e.setValueAtTime(low,end+v.hold);end+=v.hold+v.release;e.exponentialRampToValueAtTime(.0001,end)}
 for(const w of WAVES)if(v[w]){const o=voice(w,f,gain(v[w],g),t,end+.1);if(v.fall)o.frequency.exponentialRampToValueAtTime(f*(1-v.fall),top+dec)}
 if(v.overtone){const h=gain(0,g);h.gain.setValueAtTime(v.overtone,t);h.gain.exponentialRampToValueAtTime(.001,t+v.ring);voice('sine',f*3,h,t,t+v.ring+.05)}
}
// The chord that sounds at time t, and the i-th bell note above the key note that fits it, in Hz.
const chordAt=t=>played.findLast(p=>p.t<=t), bell=(c,i)=>c.bells[i%c.bells.length]*2**Math.floor(i/c.bells.length);
// The wind swells and fades between -1 and 1. Two slow waves keep it irregular.
const swell=t=>Math.sin(t*.37)*Math.sin(t*.13+1);
function tick(){
 const now=ac.currentTime,ahead=now+(document.hidden?2:.25);
 for(const k in next)if(next[k]<now)next[k]=now+.05;
 while(next.c<ahead){playChord(next.c);next.c+=mix(12,7,S.w/25);played.at(-1).end=next.c}
 while(next.p<ahead){
  const c=chordAt(next.p),l=c.bells.length,k=S.gust?swell(next.p)*Math.min(1,S.w/9):0;  // k: how hard this gust pushes the melody
  if(size&&size!==l)step=Math.round(step*l/size);size=l;                    // stay at about the same pitch when the number of notes changes
  const pull=S.gust?(l+k*l-step)*.28:0;                                     // up the scale in a gust, back down after it
  step=clamp(Math.round(step+(R()-.5)*mix(3,6,S.w/25)+pull),0,l*2);
  // The walk may miss the 3rd, so the first note from 1 s into the chord moves to the nearest one.
  if(c.third!==null&&!c.told&&next.p>=c.t+1){step=c.third+l*clamp(Math.round((step-c.third)/l),0,1);c.told=true}
  else if(c.third!==null&&next.p>c.end-1.5&&step%l===c.third)step+=step?-1:1;  // a late 3rd would ring into the next chord, where it can clash
  const pan=(R()*2-1)*mix(.2,.9,S.w/25),vol=mix(.13,.075,S.w/25)*(.6+R()*.5)*(1+k*.4);
  strike('melody',bell(c,step)*2,next.p,vol,(mix(3.6,1.4,S.w/25)-.02)*V.melody.decay,pan);
  if(S.wind)events.push({t:next.p,k:'note',x:.5+pan*.48,y:1-step/(l*2)});
  const base=mix(2.6,.24,(S.w/25)**.6);next.p+=base/2**(k*1.4)*(R()<.22?2:R()<.2?.5:1);
 }
 while(next.d<ahead){
  if(!S.r){next.d+=.25;continue}
  const snow=S.t<1,k=snow?'snow':'drops',pan=R()*1.8-.9,c=chordAt(next.d);
  strike(k,bell(c,Math.floor(R()*c.bells.length*2))*(snow?8:4),next.d,snow?.03:.05+R()*.05,V[k].decay,pan);
  if(S.rain)events.push({t:next.d,k:'drop',x:R(),y:R()});
  next.d+=-Math.log(1-R())/(snow?.5+S.r*.5:.8+S.r*1.9);
 }
 while(next.a<ahead){
  const c=chordAt(next.a);
  if(S.c===null||!c||!c.arp&&Sound.solo!=='arp'){next.a+=.25;continue}  // no cloud reading, no arp. Solo plays it in every loop, for tuning
  // Pace and timbre never change. Cloud narrows the range towards the middle. Warmth and wind make the other layers fuller, so the arp gets louder.
  if(c!==arpChord){arpChord=c;climb=0}
  const n=c.f.length,span=Math.max(4,Math.round(n*mix(1,.5,S.c/100))),low=Math.round((n-span)/2),i=climb++%(2*span-2),j=low+(i<span?i:2*span-2-i);  // up to the top and back down
  if(!i||R()>.08){
   const pan=(i%2?1:-1)*.45,vol=Math.min(.38,mix(.16,.6,(S.t+20)/50)+.2*S.w/25);
   strike('arp',c.f[j],next.a,vol*(i?.75+R()*.25:1)*(.7+.3*Math.sin(next.a*.23)),V.arp.decay,pan);
   if(S.arp)events.push({t:next.a,k:'arp',x:.5+pan*.48,y:1-j/(n-1)});
  }
  next.a+=.27;
 }
 const gust=.55+.45*swell(now);
 glide(N.gust.g.gain,(S.w/25)**1.4*.32*gust,.8);glide(N.gust.f.frequency,mix(220,900,S.w/25)*(.7+gust*.6)*V.gust.cutoff,.9);
 for(const k of ['bass','chords'])glide(N[k].f.frequency,Math.min(20000,mix(420,1900,(S.t+20)/50)*(1+gust*S.w/40)*V[k].cutoff),1);
}
function apply(){
 if(!ac)return;
 for(const k in V){
  const v=V[k],n=N[k],heard=S[v.layer]&&v.level>-40&&(!Sound.solo||Sound.solo===k);
  glide(n.fader.gain,heard?10**(v.level/20):0,.25);glide(n.wet.gain,v.reverb,.1);glide(n.f.Q,v.q,.1);
  if(n.in){const open=v.cutoff===20000;glide(n.past.gain,open?1:0,.05);glide(n.thru.gain,open?0:1,.05)}
  if(v.cutoff>=50)glide(n.f.frequency,v.cutoff,.1);
 }
 if(group)dress();
 glide(N.hiss.g.gain,S.t<1?S.r*.0012:S.r*.006,.6);
 if(on)glide(N.out.gain,(S.v/100)**1.6*1.3,.15);
}
// Starts or stops the sound. Throws if the browser blocks it.
async function toggle(){
 clearTimeout(stopT);
 if(on){on=false;clearInterval(timer);glide(N.out.gain,0,.25);stopT=setTimeout(()=>ac.suspend(),1500)}
 else try{if(!ac)build();await ac.resume();on=true;apply();tick();timer=setInterval(tick,90)}
 catch(e){on=false;throw e}
}
// A new mood or key shouldn't wait for the current chord to end.
function hurry(){if(ac)next.c=Math.min(next.c,ac.currentTime+.3)}
// Hands over the notes that have started since the last call, without those over a second old.
function started(){const now=ac.currentTime,due=events.filter(e=>e.t<=now);events=events.filter(e=>e.t>now);return due.filter(e=>now-e.t<1)}
// solo: the key of the only voice to play, set by the Expert panel.
return{voices:V,solo:'',toggle,apply,hurry,started,mood,swell,get on(){return on},get now(){return ac.currentTime}};
})();
