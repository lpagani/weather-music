// Everything you hear: harmony, melody, rain, arp and the schedule they share.
// Uses R, mix, clamp, S and city from index.html. It never touches the page itself.
const Sound=(()=>{
// Semitones from the city's key note (Helsinki: D3). Every mood shares it, so changes glide.
const MOODS=[
 {max:-8,name:'Frozen and bare',scale:[0,3,7,10],chords:[[-12,-5,0,7],[-16,-4,3,7],[-12,-5,2,7],[-7,0,5,8]]},
 {max:6,name:'Cool and wistful',scale:[0,2,3,7,9,10],chords:[[-12,3,7,10,14],[-7,-3,0,2],[-9,7,10,14],[-14,-2,2,7]]},
 {max:16,name:'Mild and open',scale:[0,2,4,7,9],chords:[[-12,0,4,9,14],[-15,-3,0,4,7],[-7,-3,2,7],[-17,-5,0,2,7]]},
 {max:99,name:'Warm and luminous',scale:[0,2,4,6,7,9,11],chords:[[-12,4,7,11,14],[-12,2,6,9,14],[-15,0,4,7,11],[-8,7,11,14]]}];
const mood=()=>MOODS.find(m=>S.t<m.max), hz=n=>146.83*2**((n+city()[6])/12);

let ac,N={},on=false,timer,chord=0,group,next={c:0,p:0,d:0,a:0},step=4,events=[],stopT,played=[],climb=0,arpChord;  // played: the latest chords, {t, f: arp notes in Hz}
const glide=(p,v,k=.4)=>p.setTargetAtTime(v,ac.currentTime,k);
function gain(v,to){const g=ac.createGain();g.gain.value=v;if(to)g.connect(to);return g}
function build(){
 ac=new (window.AudioContext||window.webkitAudioContext)();
 const lim=ac.createDynamicsCompressor();lim.threshold.value=-14;lim.ratio.value=6;lim.connect(ac.destination);
 N.out=gain(0,lim);
 const sr=ac.sampleRate,ir=ac.createBuffer(2,sr*5,sr);
 for(let c=0;c<2;c++){const d=ir.getChannelData(c);let lp=0;for(let i=0;i<d.length;i++){const k=i/d.length;lp+=(R()*2-1-lp)*mix(.6,.08,k);d[i]=lp*(1-k)**3}}
 const cv=ac.createConvolver();cv.buffer=ir;cv.connect(gain(.9,N.out));
 for(const [k,dry,wet] of [['pad',.8,.5],['wind',.7,.7],['rain',.6,.8],['arp',.55,.6]]){N[k]=gain(1);N[k].connect(gain(dry,N.out));N[k].connect(gain(wet,cv))}
 N.lp=ac.createBiquadFilter();N.lp.type='lowpass';N.lp.Q.value=.6;N.lp.connect(N.pad);
 const nb=ac.createBuffer(1,sr*6,sr),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=R()*2-1;
 const noise=(type,f,q,to)=>{const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=gain(0,to);s.buffer=nb;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;s.connect(b);b.connect(g);s.start(0,R()*5);return{b,g}};
 N.alp=ac.createBiquadFilter();N.alp.type='lowpass';N.alp.Q.value=.8;N.alp.connect(N.arp);
 N.gust=noise('bandpass',350,1.4,N.wind);N.hiss=noise('highpass',5200,.5,N.rain);
 apply();
}
function voice(type,f,g,to,t,end,det=0){const o=ac.createOscillator();o.type=type;o.frequency.value=f;o.detune.value=det;const a=gain(g,to);o.connect(a);o.start(t);if(end)o.stop(end);return o}
function playChord(t){
 const m=mood(),c=m.chords[chord++%4];
 if(group){group.g.gain.cancelScheduledValues(t);group.g.gain.setTargetAtTime(0,t,1.5);group.o.forEach(o=>o.stop(t+10))}
 const g=gain(0,N.lp),o=[];g.gain.setTargetAtTime(.13,t,1.6);
 c.forEach((n,i)=>{const f=hz(n);if(!i)o.push(voice('sine',f,1.1,g,t));for(const d of [-7,6])o.push(voice(i?'sawtooth':'triangle',f,i?.32:.6,g,t,0,d+R()*3))});
 group={g,o};
 // The arp climbs the notes of this chord over two octaves, from the 7th semitone above the key note.
 const f=[...new Set(c.map(n=>((n-7)%12+12)%12+7))].sort((a,b)=>a-b);
 played=[...played.slice(-3),{t,f:[...f,...f.map(n=>n+12)].map(hz)}];
}
function bell(f,t,vol,dec,to,pan,fall){
 const p=ac.createStereoPanner?ac.createStereoPanner():gain(1);if(p.pan)p.pan.value=pan;p.connect(to);
 const g=gain(0,p);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+(dec>1?.02:.004));g.gain.exponentialRampToValueAtTime(.0001,t+dec);
 const o=voice('sine',f,1,g,t,t+dec+.1);if(fall)o.frequency.exponentialRampToValueAtTime(f*.82,t+dec);
 if(dec>1){const h=gain(0,g);h.gain.setValueAtTime(.35,t);h.gain.exponentialRampToValueAtTime(.001,t+.35);voice('sine',f*3,1,h,t,t+.4)}
}
// One arp note. Its shared filter opens as the sky clears. The sawtooth gives it an edge that the chords don't cover.
function pluck(f,t,vol,dec,pan){
 const p=ac.createStereoPanner?ac.createStereoPanner():gain(1);if(p.pan)p.pan.value=pan;p.connect(N.alp);
 const g=gain(0,p);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dec);
 voice('triangle',f,.8,g,t,t+dec+.05);voice('sawtooth',f,.4,g,t,t+dec+.05);
}
const note=i=>{const s=mood().scale,l=s.length;return s[((i%l)+l)%l]+12*Math.floor(i/l)};
// The wind swells and fades between -1 and 1. Two slow waves keep it irregular.
const swell=t=>Math.sin(t*.37)*Math.sin(t*.13+1);
function tick(){
 const now=ac.currentTime,ahead=now+(document.hidden?2:.25);
 for(const k in next)if(next[k]<now)next[k]=now+.05;
 while(next.c<ahead){playChord(next.c);next.c+=mix(12,7,S.w/25)}
 while(next.p<ahead){
  const l=mood().scale.length,k=S.gust?swell(next.p)*Math.min(1,S.w/9):0;  // k: how hard this gust pushes the melody
  const pull=S.gust?(l+k*l-step)*.28:0;                                     // up the scale in a gust, back down after it
  step=clamp(Math.round(step+(R()-.5)*mix(3,6,S.w/25)+pull),0,l*2);
  const pan=(R()*2-1)*mix(.2,.9,S.w/25),vol=mix(.13,.075,S.w/25)*(.6+R()*.5)*(1+k*.4);
  bell(hz(note(step)+12),next.p,vol,mix(3.6,1.4,S.w/25),N.wind,pan);
  if(S.wind)events.push({t:next.p,k:'note',x:.5+pan*.48,y:1-step/(l*2)});
  const base=mix(2.6,.24,(S.w/25)**.6);next.p+=base/2**(k*1.4)*(R()<.22?2:R()<.2?.5:1);
 }
 while(next.d<ahead){
  if(!S.r){next.d+=.25;continue}
  const snow=S.t<1,pan=R()*1.8-.9,l=mood().scale.length;
  bell(hz(note(Math.floor(R()*l*2))+(snow?36:24)),next.d,snow?.03:.05+R()*.05,snow?2.2:.13,N.rain,pan,!snow);
  if(S.rain)events.push({t:next.d,k:'drop',x:R(),y:R()});
  next.d+=-Math.log(1-R())/(snow?.5+S.r*.5:.8+S.r*1.9);
 }
 while(next.a<ahead){
  const c=played.findLast(p=>p.t<=next.a);
  if(S.c===null||!c){next.a+=.25;continue}  // no cloud reading, no arp
  // Warm chords are brighter and fuller, so the arp plays louder and brighter over them.
  if(c!==arpChord){arpChord=c;climb=0}
  const k=S.c/100,warm=(S.t+20)/50,n=c.f.length,i=climb++%(2*n-2),j=i<n?i:2*n-2-i;  // up to the top and back down
  if(!i||R()>mix(.08,.3,k)){
   const pan=(i%2?1:-1)*mix(.45,.2,k);
   pluck(c.f[j],next.a,Math.min(.55,mix(.26,.5,k)*mix(.7,1.7,warm))*(i?.75+R()*.25:1)*(.7+.3*Math.sin(next.a*.23)),mix(.7,1.5,k),pan);
   if(S.arp)events.push({t:next.a,k:'arp',x:.5+pan*.48,y:1-j/(n-1)});
  }
  next.a+=mix(.27,.8,k);
 }
 const gust=.55+.45*swell(now);
 glide(N.gust.g.gain,(S.w/25)**1.4*.32*gust,.8);glide(N.gust.b.frequency,mix(220,900,S.w/25)*(.7+gust*.6),.9);
 glide(N.lp.frequency,mix(420,1900,(S.t+20)/50)*(1+gust*S.w/40),1);
}
function apply(){
 if(!ac)return;
 for(const k of ['pad','wind','rain','arp'])glide(N[k].gain,S[k]?1:0,.25);
 glide(N.hiss.g.gain,S.t<1?S.r*.0012:S.r*.006,.6);
 if(S.c!==null)glide(N.alp.frequency,mix(3600,2100,S.c/100)*mix(1,1.6,(S.t+20)/50),.6);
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
return{toggle,apply,hurry,started,mood,swell,get on(){return on},get now(){return ac.currentTime}};
})();
