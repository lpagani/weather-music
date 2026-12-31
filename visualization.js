// Everything you see on the canvas: sky, skyline, water, weather and a ring for each note.
// Uses $, R, mix, clamp, S, id and city from index.html, and Sound from sound.js.
const Visualization=(()=>{
const cv=$('scene'),x=cv.getContext('2d'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let W=0,H=0,P={t:3,w:8,r:.5},rings=[],glows=[],phase=0,prev=0;
const flakes=Array.from({length:220},()=>({x:R(),y:R(),z:.4+R()*.6}));
const SKY=[[-20,[14,38,66],[126,182,204]],[3,[18,58,70],[150,184,178]],[12,[24,84,104],[226,196,160]],[30,[62,70,120],[255,148,112]]];
const rgb=(c,a=1)=>`rgba(${c.map(Math.round)},${a})`,mc=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
function sky(t){let i=0;while(i<SKY.length-2&&t>SKY[i+1][0])i++;const a=SKY[i],b=SKY[i+1],k=clamp((t-a[0])/(b[0]-a[0]),0,1);return[mc(a[1],b[1],k),mc(a[2],b[2],k)]}
function size(){const d=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;x.setTransform(d,0,0,d,0,0);if(still)draw(0)}
function dome(cx,y,r){x.beginPath();x.moveTo(cx-r,y);x.bezierCurveTo(cx-r,y-r*1.1,cx-r*.35,y-r*1.35,cx,y-r*1.7);x.bezierCurveTo(cx+r*.35,y-r*1.35,cx+r,y-r*1.1,cx+r,y);x.fill();x.fillRect(cx-r*.06,y-r*2.3,r*.12,r*.7)}
const poly=(...p)=>{x.beginPath();for(let i=0;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.fill()};
// Each landmark is drawn around cx, standing on the waterline hz, in units of u.
const MARK={
Helsinki({cx,hz,u,near,stone,shade,top}){
 const roof=mc([70,128,116],top,.35);
 x.fillStyle=rgb(near);x.fillRect(cx-104*u,hz-26*u,208*u,28*u);
 x.fillStyle=rgb(stone);x.fillRect(cx-74*u,hz-74*u,148*u,48*u);x.fillStyle=rgb(shade);x.fillRect(cx+38*u,hz-74*u,36*u,48*u);
 for(const s of [-58,58]){x.fillStyle=rgb(s<0?stone:shade);x.fillRect(cx+(s-11)*u,hz-94*u,22*u,22*u);x.fillStyle=rgb(roof);dome(cx+s*u,hz-93*u,12*u)}
 x.fillStyle=rgb(stone);x.fillRect(cx-25*u,hz-124*u,50*u,52*u);x.fillStyle=rgb(shade);x.fillRect(cx+8*u,hz-124*u,17*u,52*u);
 for(let i=0;i<5;i++)x.fillRect(cx+(-20+i*8)*u,hz-116*u,3*u,28*u);
 x.fillStyle=rgb(roof);dome(cx,hz-123*u,27*u);
 x.fillStyle=rgb(stone);x.beginPath();x.moveTo(cx-38*u,hz-70*u);x.lineTo(cx,hz-88*u);x.lineTo(cx+38*u,hz-70*u);x.fill();
 x.fillStyle=rgb(shade);for(let i=0;i<6;i++)x.fillRect(cx+(-32+i*11.6)*u,hz-66*u,5*u,40*u);
},
'Tromsø'({cx,hz,u,stone,shade,far}){x.fillStyle=rgb(far);poly(0,hz,W*.18,hz-120*u,W*.34,hz-60*u,W*.5,hz-138*u,W*.72,hz-70*u,W*.88,hz-126*u,W,hz-60*u,W,hz);
 x.fillStyle=rgb(stone);poly(W*.5-24*u,hz-114*u,W*.5,hz-138*u,W*.5+26*u,hz-117*u,W*.5+8*u,hz-122*u,W*.5-6*u,hz-112*u);
 for(let i=5;i>=0;i--){const h=(98-i*9)*u,o=i*15*u;x.fillStyle=rgb(i%2?shade:stone);poly(cx+o-46*u,hz,cx+o,hz-h,cx+o+46*u,hz)}
 x.fillStyle='rgba(255,214,190,.9)';poly(cx-24*u,hz,cx,hz-66*u,cx+24*u,hz);x.fillStyle=rgb(shade);x.fillRect(cx-1.5*u,hz-66*u,3*u,66*u);x.fillRect(cx-12*u,hz-34*u,24*u,3*u)},
'Reykjavík'({cx,hz,u,stone,shade,far}){x.fillStyle=rgb(far);poly(0,hz,W*.08,hz-58*u,W*.38,hz-70*u,W*.52,hz-40*u,W,hz-20*u,W,hz);
 for(let i=9;i>0;i--){const h=(20+(10-i)**1.75*1.9)*u;x.fillStyle=rgb(stone);x.fillRect(cx-i*8.5*u,hz-h,8.5*u,h);x.fillStyle=rgb(shade);x.fillRect(cx+(i-1)*8.5*u,hz-h,8.5*u,h)}
 x.fillStyle=rgb(stone);x.fillRect(cx-13*u,hz-138*u,26*u,138*u);x.fillStyle=rgb(shade);x.fillRect(cx+3*u,hz-138*u,10*u,138*u);x.fillStyle=rgb(stone);poly(cx-13*u,hz-137*u,cx,hz-164*u,cx+13*u,hz-137*u);x.fillStyle=rgb(shade);x.fillRect(cx-3*u,hz-122*u,6*u,40*u)},
Lisbon({cx,hz,u,top,far}){const red=mc([214,84,66],top,.2),a=W*.4,b=W*.8,d=hz-46*u,t=hz-140*u;x.strokeStyle=rgb(red);x.fillStyle=rgb(red);x.lineWidth=3*u;
 x.beginPath();x.moveTo(a-W*.22,d);x.quadraticCurveTo(a-W*.05,d-14*u,a,t);x.quadraticCurveTo((a+b)/2,d+38*u,b,t);x.quadraticCurveTo(b+W*.05,d-14*u,b+W*.22,d);x.stroke();
 x.lineWidth=1;x.beginPath();for(let i=1;i<20;i++){const k=i/20,X=a+(b-a)*k,y=(1-k)**2*t+2*k*(1-k)*(d+38*u)+k*k*t;x.moveTo(X,y);x.lineTo(X,d)}x.stroke();
 x.fillRect(a-W*.22,d,b-a+W*.44,6*u);for(const q of [a,b])for(const o of [-8,4])x.fillRect(q+o*u,t,4*u,hz-t);for(const q of [a,b])for(let i=0;i<4;i++)x.fillRect(q-8*u,t+(i*32)*u,16*u,4*u)},
Bangkok({cx,hz,u,far,top}){const wall=mc([244,232,206],top,.2),dark=mc(wall,top,.4),gold=mc([240,186,84],top,.1);
 x.fillStyle=rgb(far);for(const [p,w,h] of [[.07,26,84],[.18,30,112],[.27,22,74],[.41,28,96],[.74,24,88],[.84,30,124],[.95,26,92]])x.fillRect(W*p-w*u/2,hz-h*u,w*u,h*u);
 // The towers of Wat Arun: steps that get narrower, then a rounded spire with a gold tip.
 const prang=(o,z)=>{const X=cx+o*u,s=z*u;[[38,0,14],[31,14,30],[24,30,48],[17,48,68]].forEach(([w,a,b])=>{x.fillStyle=rgb(wall);poly(X-w*s,hz-a*s,X-(w-4)*s,hz-b*s,X+(w-4)*s,hz-b*s,X+w*s,hz-a*s);x.fillStyle=rgb(dark);poly(X+w*.35*s,hz-a*s,X+w*.35*s,hz-b*s,X+(w-4)*s,hz-b*s,X+w*s,hz-a*s);x.fillStyle=rgb(gold);x.fillRect(X-(w-2)*s,hz-(b+1)*s,(w-2)*2*s,2.5*s)});
  x.fillStyle=rgb(wall);x.beginPath();x.moveTo(X-11*s,hz-69*s);x.bezierCurveTo(X-12*s,hz-100*s,X-7*s,hz-126*s,X,hz-132*s);x.bezierCurveTo(X+7*s,hz-126*s,X+12*s,hz-100*s,X+11*s,hz-69*s);x.fill();
  x.fillStyle=rgb(dark);for(const y of [80,91,102,113])x.fillRect(X-10*s,hz-y*s,20*s*(1-(y-80)/90),2*s);x.fillRect(X-4*s,hz-64*s,8*s,11*s);x.fillRect(X-5*s,hz-26*s,10*s,12*s);x.fillStyle=rgb(gold);x.fillRect(X-1.2*s,hz-150*s,2.4*s,20*s)};
 for(const o of [-84,84])prang(o,.5);prang(0,1.1)},
Rome({cx,hz,u,top}){const wall=mc([232,208,172],top,.22),dark=mc(wall,top,.55);x.fillStyle=rgb(wall);
 poly(cx-104*u,hz,cx-104*u,hz-104*u,cx+18*u,hz-108*u,cx+30*u,hz-92*u,cx+44*u,hz-88*u,cx+52*u,hz-74*u,cx+104*u,hz-72*u,cx+104*u,hz);
 x.fillStyle=rgb(dark);for(const y of [34,68])x.fillRect(cx-104*u,hz-y*u,208*u,2*u);x.fillRect(cx-104*u,hz-88*u,130*u,2*u);
 for(let i=-6;i<7;i++){const q=i*.21,X=cx+100*Math.sin(q)*u,w=7*Math.cos(q)*u;for(let k=0;k<3;k++){if(k===2&&i>1)continue;const y=hz-(5+k*34)*u,h=(k===2?7:15)*u;x.beginPath();x.moveTo(X-w,y);x.lineTo(X-w,y-h);x.ellipse(X,y-h,w,7*u,0,Math.PI,2*Math.PI);x.lineTo(X+w,y);x.fill()}if(i<1)x.fillRect(X-1.5*u,hz-99*u,3*u,5*u)}},
'Rio de Janeiro'({cx,hz,u,stone,near,far,top,low}){const back=mc(far,top,.3),rock=mc(near,low,.25),q=W*.45,t=hz-122*u;
 x.fillStyle=rgb(back);x.beginPath();x.moveTo(q-W*.24,hz);x.quadraticCurveTo(q-W*.07,hz-60*u,q-9*u,t);x.lineTo(q+9*u,t);x.quadraticCurveTo(q+W*.05,hz-56*u,q+W*.26,hz);x.fill();
 x.fillStyle=rgb(stone);x.fillRect(q-4*u,t-5*u,8*u,6*u);poly(q-3*u,t-4*u,q-2.5*u,t-30*u,q+2.5*u,t-30*u,q+3*u,t-4*u);poly(q-18*u,t-26*u,q,t-29*u,q+18*u,t-26*u,q+18*u,t-23*u,q,t-22*u,q-18*u,t-23*u);x.beginPath();x.arc(q,t-33*u,3*u,0,7);x.fill();
 x.fillStyle=rgb(rock);x.beginPath();x.moveTo(cx-62*u,hz);x.bezierCurveTo(cx-50*u,hz-70*u,cx-36*u,hz-142*u,cx-4*u,hz-144*u);x.bezierCurveTo(cx+30*u,hz-144*u,cx+42*u,hz-62*u,cx+64*u,hz);x.fill();
 x.beginPath();x.moveTo(cx+30*u,hz);x.bezierCurveTo(cx+58*u,hz-72*u,cx+120*u,hz-72*u,cx+160*u,hz);x.fill();
 x.strokeStyle=rgb(stone,.8);x.lineWidth=1.2*u;x.beginPath();x.moveTo(cx+4*u,hz-143*u);x.quadraticCurveTo(cx+56*u,hz-88*u,cx+92*u,hz-54*u);x.stroke();x.fillStyle=rgb(stone);x.fillRect(cx+44*u,hz-99*u,9*u,6*u);x.fillRect(cx-6*u,hz-148*u,12*u,5*u);x.fillRect(cx+87*u,hz-57*u,11*u,5*u)},
Nairobi({cx,hz,u,stone,shade,near}){x.fillStyle=rgb(stone);x.fillRect(cx-21*u,hz-132*u,42*u,132*u);x.fillStyle=rgb(shade);x.fillRect(cx+7*u,hz-132*u,14*u,132*u);for(let i=0;i<12;i++)x.fillRect(cx-21*u,hz-(12+i*10)*u,42*u,2.5*u);
 x.fillStyle=rgb(shade);poly(cx-29*u,hz-140*u,cx+29*u,hz-140*u,cx+21*u,hz-128*u,cx-21*u,hz-128*u);x.fillStyle=rgb(stone);poly(cx-29*u,hz-141*u,cx,hz-154*u,cx+29*u,hz-141*u);x.fillRect(cx-1*u,hz-172*u,2*u,20*u);
 x.fillStyle=rgb(shade);poly(cx+38*u,hz,cx+66*u,hz-56*u,cx+94*u,hz);
 x.fillStyle=rgb(near);for(const [q,z] of [[-92,1],[-140,.75],[130,.9]]){x.fillRect(cx+(q-2*z)*u,hz-36*z*u,4*z*u,36*z*u);for(const [o,h,w] of [[0,44,34],[-14,37,24],[16,38,24]]){x.beginPath();x.ellipse(cx+(q+o*z)*u,hz-h*z*u,w*z*u,7*z*u,0,0,7);x.fill()}}},
Tokyo({cx,hz,u,stone,far,top}){x.fillStyle=rgb(far);x.beginPath();x.moveTo(W*.02,hz);x.quadraticCurveTo(W*.2,hz-50*u,W*.27,hz-122*u);x.lineTo(W*.33,hz-122*u);x.quadraticCurveTo(W*.4,hz-50*u,W*.58,hz);x.fill();
 x.fillStyle=rgb(stone);poly(W*.27,hz-122*u,W*.33,hz-122*u,W*.358,hz-88*u,W*.335,hz-98*u,W*.31,hz-84*u,W*.285,hz-98*u,W*.243,hz-86*u);
 const red=mc([232,92,64],top,.12);x.strokeStyle=rgb(red);x.fillStyle=rgb(red);x.lineWidth=3*u;const w=y=>(5+33*(1-y/150)**2.4)*u;
 x.beginPath();for(const q of [-1,1])for(let y=0;y<=150;y+=5)y?x.lineTo(cx+q*w(y),hz-y*u):x.moveTo(cx+q*w(0),hz);x.stroke();x.lineWidth=1.5*u;x.beginPath();for(let y=0;y<140;y+=14){x.moveTo(cx-w(y),hz-y*u);x.lineTo(cx+w(y+14),hz-(y+14)*u);x.moveTo(cx+w(y),hz-y*u);x.lineTo(cx-w(y+14),hz-(y+14)*u)}x.stroke();
 x.fillRect(cx-1.5*u,hz-174*u,3*u,28*u);x.fillStyle=rgb(stone);x.fillRect(cx-17*u,hz-76*u,34*u,11*u);x.fillRect(cx-9*u,hz-126*u,18*u,7*u)},
Sydney({cx,hz,u,stone,shade,near,far}){const a=W*.05,b=W*.44,m=(a+b)/2;x.strokeStyle=rgb(near);x.lineWidth=4*u;x.beginPath();x.moveTo(a,hz-34*u);x.quadraticCurveTo(m,hz-196*u,b,hz-34*u);x.moveTo(a,hz-22*u);x.quadraticCurveTo(m,hz-160*u,b,hz-22*u);x.stroke();
 x.lineWidth=1.6*u;x.beginPath();for(let i=1;i<16;i++){const k=i/16,X=a+(b-a)*k,q=2*k*(1-k);x.moveTo(X,hz-34*u-q*162*u);x.lineTo(X,hz-34*u)}x.stroke();x.fillStyle=rgb(near);x.fillRect(0,hz-38*u,b+30*u,7*u);for(const q of [a,b])x.fillRect(q-9*u,hz-62*u,18*u,62*u);
 x.fillStyle=rgb(shade);x.fillRect(cx-92*u,hz-16*u,196*u,18*u);
 for(const [o,h,w,f] of [[-62,50,44,1],[-34,78,54,1],[0,98,62,1],[52,66,50,-1],[84,42,36,-1]]){const X=cx+o*u;x.fillStyle=rgb(f>0?stone:shade);x.beginPath();x.moveTo(X-f*w*.5*u,hz-15*u);x.quadraticCurveTo(X-f*w*.35*u,hz-h*.75*u,X+f*w*.5*u,hz-h*u);x.quadraticCurveTo(X+f*w*.42*u,hz-h*.4*u,X+f*w*.12*u,hz-15*u);x.fill()}},
'New York'({cx,hz,u,stone,shade,far}){x.fillStyle=rgb(far);[[.05,30,86],[.1,26,112],[.17,36,74],[.24,24,128],[.3,34,92],[.38,28,116],[.45,36,80],[.72,30,120],[.78,36,88],[.85,24,134],[.92,34,98]].forEach(([p,w,h])=>x.fillRect(W*p-w*u/2,hz-h*u,w*u,h*u));
 for(const [w,h] of [[78,38],[56,66],[40,122],[26,134],[14,144]]){x.fillStyle=rgb(stone);x.fillRect(cx-w*u/2,hz-h*u,w*u,h*u);x.fillStyle=rgb(shade);x.fillRect(cx+w*.18*u,hz-h*u,w*.32*u,h*u)}
 for(let i=-1;i<2;i++)x.fillRect(cx+(i*9-6)*u,hz-114*u,3*u,108*u);x.fillStyle=rgb(stone);x.fillRect(cx-1.5*u,hz-172*u,3*u,30*u)}};
// Cities without a landmark of their own get a hill and a row of plain buildings.
const plain=({cx,hz,u,stone,shade,far})=>{x.fillStyle=rgb(far);x.beginPath();x.moveTo(cx-230*u,hz);x.quadraticCurveTo(cx-40*u,hz-120*u,cx+190*u,hz);x.fill();
 for(const [o,w,h] of [[-78,34,48],[-40,30,74],[-4,36,96],[36,30,62],[72,36,42]]){x.fillStyle=rgb(stone);x.fillRect(cx+(o-w/2)*u,hz-h*u,w*u,h*u);x.fillStyle=rgb(shade);x.fillRect(cx+(o+w*.2)*u,hz-h*u,w*.3*u,h*u);for(let y=h-10;y>12;y-=13)x.fillRect(cx+(o-w*.34)*u,hz-y*u,w*.4*u,3*u)}};
const FLAT={Nairobi:1,Tokyo:1,Sydney:1,'New York':1,'Rio de Janeiro':1};
function skyline(hz,top,low){
 const panes=[],u=Math.min(W/760,H/420),far=mc(low,top,.45),near=mc(top,[8,24,30],.55),stone=mc([240,244,240],top,.25),shade=mc(stone,top,.45),n=id(city()),flat=FLAT[n];
 x.fillStyle=rgb(far);for(let i=0;i<26;i++){const h=(14+((i*37)%23))*u;x.fillRect(i*W/25-10,hz-h-8*u,W/25+2,h+10*u)}
 (MARK[n]||plain)({cx:W*.6,hz,u,near,stone,shade,far,top,low});
 [[.02,70,44],[.12,84,34],[.23,66,48],[.33,58,38],[.79,72,40],[.89,90,50]].forEach(([p,w,h],i)=>{if(n==='Lisbon'&&i>2||n==='Sydney'&&i<4)h*=.5;else if(flat)h*=[1.2,.8,1.35,.7,1.3,1][i];
  x.fillStyle=rgb(near);x.fillRect(W*p-w*u/2,hz-h*u,w*u,h*u+2);if(!flat){x.beginPath();x.moveTo(W*p-w*u/2-3,hz-h*u);x.lineTo(W*p-w*u*.3,hz-(h+12)*u);x.lineTo(W*p+w*u*.3,hz-(h+12)*u);x.lineTo(W*p+w*u/2+3,hz-h*u);x.fill()}
  x.fillStyle='rgba(255,214,190,.85)';const rows=h>30?2:n==='Sydney'||n==='Rio de Janeiro'?1:0;  // the low buildings on the left of these two have room for one row
  for(let a=0;a<5;a++)for(let b=0;b<rows;b++){const X=W*p+(-w*.38+a*w*.17)*u,Y=hz-(h-(rows>1?8:5)-b*15)*u;panes.push([X,Y]);if((a*3+b*5+i*7)%4<2)x.fillRect(X,Y,4*u,7*u)}});
 twinkle(panes,u);
}
// Each arp note lights three windows, dark ones too: higher notes further right, so they travel as the arp climbs and descends.
// They come on over 0.07 s and fade out in 1.1 s, softly and few at a time, because the notes are quick.
function twinkle(panes,u){
 const lit=new Map(),n=panes.length;
 for(const g of glows)for(let m=0;m<3;m++){const i=Math.floor((1-g.y)*n/3*.999+m*n/3)%n,k=Math.min(1,g.a/.07)*(1-g.a/1.1)**1.5;lit.set(i,Math.max(k,lit.get(i)||0))}
 for(const [i,k] of lit){const X=panes[i][0]+2*u,Y=panes[i][1]+3.5*u,s=17*u,h=x.createRadialGradient(X,Y,0,X,Y,s);h.addColorStop(0,`rgba(255,214,120,${k*.6})`);h.addColorStop(1,'rgba(255,214,120,0)');
  x.fillStyle=h;x.fillRect(X-s,Y-s,s*2,s*2);x.fillStyle=`rgba(255,240,190,${k})`;x.fillRect(X-2.5*u,Y-4*u,5*u,8*u)}
}
function draw(ms){
 const dt=Math.min(.05,(ms-prev)/1000||0);prev=ms;
 for(const [a,b] of [['t','t'],['w','w'],['r','r']])P[a]=still?S[b]:mix(P[a],S[b],.04);
 const [top,low]=sky(P.t),hz=H*.68;let g=x.createLinearGradient(0,0,0,hz);g.addColorStop(0,rgb(top));g.addColorStop(1,rgb(low));x.fillStyle=g;x.fillRect(0,0,W,hz+2);
 if(Sound.on)for(const e of Sound.started()){rings.push({...e,a:0});if(e.k==='arp'&&!still)glows.push({y:e.y,a:0})}
 glows=glows.filter(g=>(g.a+=dt)<1.1);
 skyline(hz,top,low);
 g=x.createLinearGradient(0,hz,0,H);g.addColorStop(0,rgb(mc(low,top,.5)));g.addColorStop(1,rgb(mc(top,[8,26,32],.55)));x.fillStyle=g;x.fillRect(0,hz,W,H-hz);
 phase+=dt*(.4+P.w*.12);
 for(let i=0;i<9;i++){const k=i/8,y=hz+6+(H-hz)*k**1.4,amp=(1+P.w*.42*(1+.7*(Sound.on?Sound.swell(Sound.now):0)))*(.25+k*.9);x.beginPath();for(let q=0;q<=W+12;q+=12){const v=y+Math.sin(q*(.03-.014*k)+phase*(1+k)+i*2)*amp+Math.sin(q*.011-phase*.7+i)*amp*.6;q?x.lineTo(q,v):x.moveTo(q,v)}x.strokeStyle=rgb(mc(low,[255,255,255],.3),.16+k*.14);x.lineWidth=1+k*1.6;x.stroke()}
 rings=rings.filter(r=>(r.a+=still?.05:dt/(r.k==='note'?2.6:r.k==='arp'?1.4:1.1))<1);
 for(const r of rings){const y=hz+12+(H-hz-16)*r.y,s=(r.k==='note'?70:r.k==='arp'?32:20)*(.4+r.y)*Math.sqrt(r.a);x.strokeStyle=r.k==='note'?`rgba(255,190,170,${(1-r.a)*.95})`:r.k==='arp'?`rgba(255,226,140,${(1-r.a)*.8})`:`rgba(255,255,255,${(1-r.a)*.6})`;x.lineWidth=r.k==='note'?2.5:1.2;x.beginPath();x.ellipse(r.x*W,y,s,s*.26,0,0,7);x.stroke();
  if(r.k==='note'&&r.a<.4){x.fillStyle=`rgba(255,226,214,${1-r.a*2.5})`;x.beginPath();x.ellipse(r.x*W,y,7,3,0,0,7);x.fill()}}
 const n=P.r<.05?0:Math.round(clamp(P.r/8,0,1)**.6*flakes.length),snow=S.t<1;x.strokeStyle='rgba(235,246,248,.5)';x.fillStyle='rgba(255,255,255,.85)';x.lineWidth=1.2;x.beginPath();
 for(let i=0;i<n;i++){const f=flakes[i];if(!still){f.y+=dt*(snow?.11:1.3)*f.z;f.x+=dt*P.w*(snow?.012:.022)*f.z;if(f.y>1){f.y=0;f.x=R()}f.x%=1}const X=f.x*W,Y=f.y*H;if(snow){x.moveTo(X,Y);x.arc(X,Y,f.z*2.6,0,7)}else{x.moveTo(X,Y);x.lineTo(X-P.w*.55*f.z,Y-15*f.z)}}
 snow?x.fill():x.stroke();
}
function start(){size();if(still)setInterval(()=>draw(performance.now()),200);else requestAnimationFrame(function loop(m){draw(m);requestAnimationFrame(loop)});new ResizeObserver(size).observe(cv)}
return{start};
})();
