{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const app=$('#app'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const rnd=n=>Math.floor(Math.random()*n),mix=a=>{a=[...a];for(let i=a.length;i>1;){const j=rnd(i--);[a[i],a[j]]=[a[j],a[i]]}return a};

/* ---------- Speicher (nur auf diesem Gerät) ---------- */
const KEY='einmaleins-v1';
let S={sec:'mal',rowsd:[2,5,10],lvd:{},bestd:0,day:{d:'',n:0},rows:[2,5,10],sound:true,lv:{},stars:0,best:0,pics:[]};
try{S={...S,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};

/* Abschnitt "Malnehmen" oder "Teilen": eigene Reihen, eigener Fortschritt, eigener Rekord */
const dv=()=>S.sec=='geteilt',LV=()=>dv()?S.lvd:S.lv,ROWS=()=>dv()?'rowsd':'rows',BEST=()=>dv()?'bestd':'best';
/* Tagesziel: abgeschlossene Spiele zählen, um Mitternacht beginnt es neu */
const ZIEL=5,today=()=>{const d=new Date();return[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')};
const day=()=>{if(S.day.d!=today())S.day={d:today(),n:0};return S.day};

/* ---------- Töne und Stimme ---------- */
let ac;
const tone=(f,t,d,type='triangle',v=.16,f2)=>{if(!S.sound)return;try{
  ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume();
  const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,n);if(f2)o.frequency.exponentialRampToValueAtTime(f2,n+d);
  g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(v,n+.015);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+d+.02)}catch(e){}};
const jingle=()=>[523,659,784,1047].forEach((f,i)=>tone(f,i*.08,.22));
const noise={auto(){for(const t of[.35,.6]){tone(370,t,.17,'square',.06);tone(466,t,.17,'square',.06)}},
  rad(){for(const t of[.35,.5,.85,1])tone(2100,t,.25,'sine',.1)},
  zug(){for(const[t,d]of[[.35,.3],[.75,.6]])for(const f of[587,740,880])tone(f,t,d,'triangle',.07)},
  pferd(){for(let i=0;i<14;i++)tone(i%3?760:980,.3+i*.13+(i%3==2?-.03:0),.05,'square',.07,300)}};
const speak=t=>{if(!S.sound||!window.speechSynthesis)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='de-DE';u.pitch=1.35;u.rate=.95;
  const v=speechSynthesis.getVoices().find(v=>v.lang.replace('_','-').startsWith('de'));if(v)u.voice=v;speechSynthesis.speak(u)}catch(e){}};

/* ---------- Figuren ---------- */
const INK='#2b1b4d';
const face=(m,look=2)=>`<g><circle cx="-6" cy="-4" r="5" fill="#fff"/><circle cx="8" cy="-4" r="5" fill="#fff"/><circle cx="${-6+look}" cy="-4" r="2.500" fill="${INK}"/><circle cx="${8+look}" cy="-4" r="2.500" fill="${INK}"/>${m}</g>`;
const grin=`<path d="M-6 9Q2 12 10 8 9 18 2 18-5 17-6 9Z" fill="#7a1030"/><path d="M-1 15Q3 11 7 15 5 18 2 18 0 18-1 15Z" fill="#ff7d92"/>`;
const HEAD={
 baer:`<circle cx="-15" cy="-16" r="8" fill="#8a5230"/><circle cx="15" cy="-16" r="8" fill="#8a5230"/><circle cx="-15" cy="-16" r="4" fill="#e0a878"/><circle cx="15" cy="-16" r="4" fill="#e0a878"/><circle r="21" fill="#a9683f"/><path d="M-19-9A21 21 0 0 0 8 19 24 24 0 0 1-19-9Z" fill="#8a5230"/><ellipse cx="3" cy="8" rx="13" ry="11" fill="#f0c79c"/><ellipse cx="3" cy="2" rx="5" ry="3.500" fill="${INK}"/>${grin}<path d="M-16-9H-1Q0 0-8 0T-16-9ZM2-9H18Q18 0 10 0T2-9Z" fill="${INK}"/><path d="M-13-7-8-7M5-7 10-7" stroke="#8fd8ff" stroke-width="2.500"/>`,
 fuchs:`<path d="M-20-6-20-30-5-18ZM20-6 20-30 5-18Z" fill="#d95410"/><path d="M-17-13-17-23-10-17ZM17-13 17-23 10-17Z" fill="#ffd9bd"/><path d="M-21-6Q-20-21 0-21T21-6Q18 14 2 20-18 14-21-6Z" fill="#f47a2a"/><path d="M-20 0Q-9 0 0 5 10 0 20 0 15 15 2 20-14 15-20 0Z" fill="#fff3e4"/>${face(`<ellipse cx="3" cy="6" rx="4" ry="3" fill="${INK}"/><path d="M-3 11Q3 16 9 11" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>`)}<path d="M-22-9Q-20-29 0-29T22-9Z" fill="#7a3ff2"/><path d="M-9-27Q-13-18-13-10M9-27Q13-18 13-10M0-29V-10" stroke="#c9adff" stroke-width="3" fill="none"/>`,
 hase:`<path d="M-10-14Q-22-48-9-50 1-46-2-16ZM4-16Q8-50 19-46 24-38 11-13Z" fill="#e9e2f4"/><path d="M-9-20Q-15-42-9-44-4-40-5-19Z" fill="#ffb3c2"/><circle r="20" fill="#f7f3fd"/><path d="M-18-8A20 20 0 0 0 8 18 24 24 0 0 1-18-8Z" fill="#d9cfea"/>${face(`<ellipse cx="3" cy="4" rx="3.500" ry="2.500" fill="#ff7d92"/><path d="M-5 8Q3 14 11 8" stroke="${INK}" stroke-width="2" fill="none"/><path d="M0 11H7V18H0Z" fill="#fff" stroke="${INK}" stroke-width="1.300"/><path d="M3.500 11V18" stroke="${INK}" stroke-width="1.200"/>`)}`,
 schwein:`<path d="M-19-8-20-27-6-18ZM19-8 20-27 6-18Z" fill="#e87a98"/><circle r="21" fill="#ff9fb8"/><path d="M-19-9A21 21 0 0 0 8 19 24 24 0 0 1-19-9Z" fill="#ee86a3"/>${face(`<ellipse cx="4" cy="5" rx="9" ry="6.500" fill="#e87a98"/><circle cx="1" cy="5" r="1.800" fill="#7a1030"/><circle cx="7" cy="5" r="1.800" fill="#7a1030"/><path d="M-4 13Q3 18 10 13" stroke="#7a1030" stroke-width="2" fill="none"/>`)}`,
 katze:`<path d="M-20-4-19-28-4-18ZM20-4 19-28 4-18Z" fill="#4d5a78"/><circle r="20" fill="#667597"/><path d="M-4-19 0-10 4-19M-19 2-10 3M19 2 11 3" stroke="#3a4560" stroke-width="3"/>${face(`<path d="M0 3H6L3 6Z" fill="#ffb3c2"/><path d="M-4 10Q0 12 3 7 6 12 10 10" stroke="#fff" stroke-width="2" fill="none"/><path d="M10 5 25 2M10 8 25 9M-4 5-20 3M-4 8-19 10" stroke="#fff" stroke-width="1.200"/>`)}`};
const head=(k,x,y,s=1,extra='')=>`<g transform="translate(${x} ${y}) scale(${s})">${HEAD[k]}${extra}</g>`;
const spin=(go,x,y,d,dir=360)=>go&&!calm?`<animateTransform attributeName="transform" type="rotate" from="0 ${x} ${y}" to="${dir} ${x} ${y}" dur="${d}s" repeatCount="indefinite"/>`:'';
const wheel=(go,x,y,r,d=.6,col='#ffd23f')=>`<g>${spin(go,x,y,d)}<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x}" cy="${y}" r="${r*.62}" fill="${col}"/><path d="M${x-r*.6} ${y}H${x+r*.6}M${x} ${y-r*.6}V${y+r*.6}" stroke="${INK}" stroke-width="${r*.16}"/><circle cx="${x}" cy="${y}" r="${r*.2}" fill="#fff"/></g>`;
const rad=(go,x,y,r)=>`<g>${spin(go,x,y,.7)}<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${INK}" stroke-width="6"/>${[0,45,90,135].map(a=>`<path d="M${x-r} ${y}H${x+r}" transform="rotate(${a} ${x} ${y})" stroke="#efe7ff" stroke-width="1.800"/>`).join('')}</g>`;
/* Bein mit Knie: Fuß folgt dem Pedal */
const leg=(go,hx,hy,cx,cy,r,ph,L,col)=>{const f=[];for(let i=0;i<=12;i++){const a=ph+i/12*2*Math.PI,fx=cx+r*Math.cos(a),fy=cy+r*Math.sin(a),dx=fx-hx,dy=fy-hy,D=Math.min(Math.hypot(dx,dy),2*L-.1),h=Math.sqrt(L*L-D*D/4),kx=hx+dx/2+dy/D*h,ky=hy+dy/2-dx/D*h;f.push(`M${hx} ${hy}L${kx.toFixed(1)} ${ky.toFixed(1)}L${fx.toFixed(1)} ${fy.toFixed(1)}l9 1`)}
 return `<path d="${f[0]}" fill="none" stroke="${col}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round">${go&&!calm?`<animate attributeName="d" values="${f.join(';')}" dur=".7s" repeatCount="indefinite"/>`:''}</path>`};
const hoof=(go,x,y,a,b,col,ph)=>{const an=(v,p)=>go&&!calm?`<animateTransform attributeName="transform" type="rotate" values="${v.map(q=>q+' '+p).join(';')}" dur=".72s" begin="-${ph}s" repeatCount="indefinite"/>`:'';
 return `<g transform="rotate(${a} ${x} ${y})">${an([-38,32,-38],x+' '+y)}<path d="M${x-8} ${y-8}H${x+8}L${x+6} ${y+27}H${x-6}Z" fill="${col}"/><g transform="rotate(${b} ${x} ${y+25})">${an([8,50,70,8],x+' '+(y+25))}<path d="M${x-6} ${y+20}H${x+6}L${x+5} ${y+46}H${x-5}Z" fill="${col}"/><path d="M${x-6} ${y+45}H${x+7}L${x+9} ${y+54}H${x-7}Z" fill="${INK}"/></g></g>`};
const R={
auto:go=>`<svg viewBox="0 0 230 142"><ellipse cx="115" cy="137" rx="100" ry="6" fill="#000" opacity=".25"/><g class="bob">
 <path d="M66 58Q38 46 14 58 28 60 22 70 46 62 68 72Z" fill="#ffd23f"/><path d="M70 100Q66 62 92 60T116 100Z" fill="#2f7de1"/>${head('baer',94,36,1.250)}
 <path d="M136 82 152 48" stroke="#bfe9ff" stroke-width="6" stroke-linecap="round"/><path d="M108 78 132 74" stroke="#a9683f" stroke-width="11" stroke-linecap="round"/><path d="M128 62 138 86" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
 <path d="M8 88Q8 74 26 74L60 76Q66 88 84 88H128Q134 80 146 80L190 84Q220 88 222 108 222 122 210 122H20Q8 122 8 108Z" fill="#e8382b"/><path d="M8 104H222Q222 122 210 122H20Q8 122 8 108Z" fill="#b8241a"/><path d="M22 80H52M150 86 188 90" stroke="#ff8d80" stroke-width="4" stroke-linecap="round"/>
 <circle cx="209" cy="101" r="8" fill="#fff6cf"/><rect x="96" y="94" width="24" height="22" rx="11" fill="#fff"/><text x="108" y="111" text-anchor="middle" font-size="17" font-weight="700" fill="${INK}">1</text></g>${wheel(go,52,117,21)}${wheel(go,178,117,21)}</svg>`,
rad:go=>`<svg viewBox="0 0 190 186"><ellipse cx="95" cy="181" rx="84" ry="5" fill="#000" opacity=".25"/>${rad(go,42,146,32)}${rad(go,148,146,32)}
 ${leg(go,74,96,90,146,13,Math.PI,31,'#1c4f9c')}<path d="M42 146 72 104 126 100 90 146ZM72 104 90 146M126 100 148 146M126 100 122 80 138 76" fill="none" stroke="#e8382b" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><path d="M60 100H86" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
 <path d="M62 92Q30 104 20 80 14 66 24 62 24 76 40 76 54 76 66 84Z" fill="#f47a2a"/><path d="M24 62Q13 67 20 80 30 76 24 62Z" fill="#fff3e4"/>
 ${leg(go,74,96,90,146,13,0,31,'#2f7de1')}<path d="M62 98Q58 58 84 54 104 56 98 80 92 98 78 102Z" fill="#ffd23f"/><path d="M60 82Q80 86 99 76" stroke="#e8a800" stroke-width="6" fill="none"/><path d="M88 66Q104 88 134 77" stroke="#f47a2a" stroke-width="10" fill="none" stroke-linecap="round"/>${head('fuchs',92,36,1.150)}</svg>`,
zug:go=>{const car=(x,c,d,k)=>`${head(k,x+44,44,1.050)}<path d="M${x} 66H${x+88}L${x+82} 112H${x+6}Z" fill="${c}"/><path d="M${x+3} 90H${x+85}L${x+82} 112H${x+6}Z" fill="${d}"/><path d="M${x-4} 64H${x+92}" stroke="#ffd23f" stroke-width="7" stroke-linecap="round"/><path d="M${x+86} 106H${x+106}" stroke="${INK}" stroke-width="6"/>${wheel(go,x+22,119,14,.5,'#fff')}${wheel(go,x+66,119,14,.5,'#fff')}`;
 return `<svg viewBox="0 0 400 136"><g class="bob">${car(6,'#7a3ff2','#5a26c4','hase')}${car(112,'#ff8a1f','#d96800','schwein')}
 <g fill="#fff">${[0,.4,.8].map(d=>`<circle class="puff" style="animation-delay:${-d}s" cx="348" cy="18" r="14"/>`).join('')}</g>
 ${head('katze',254,46,1.050,`<path d="M-20-12Q-18-28 2-28T22-12Z" fill="#1c4f9c"/><path d="M-20-12H30" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`)}<path d="M222 14H290" stroke="#b8241a" stroke-width="9" stroke-linecap="round"/><path d="M228 14V70M284 14V70" stroke="#e8382b" stroke-width="7"/>
 <path d="M222 66H290V58H352Q374 60 374 86V110H222Z" fill="#e8382b"/><path d="M222 90H374V110H222Z" fill="#b8241a"/><path d="M296 64H350" stroke="#ff8d80" stroke-width="5" stroke-linecap="round"/><path d="M336 58 332 30H364L360 60Z" fill="${INK}"/><path d="M328 30H368" stroke="#ffd23f" stroke-width="7" stroke-linecap="round"/><circle cx="372" cy="80" r="8" fill="#fff6cf"/><path d="M370 108 396 128H366Z" fill="#ffd23f"/></g>
 ${wheel(go,246,115,18,.6)}${wheel(go,294,115,18,.6)}${wheel(go,342,119,14,.5)}</svg>`},
pferd:go=>{const l=(x,y,a,b,c,p)=>hoof(go,x,y,go&&calm?0:a,b,c,p);return `<svg viewBox="0 0 230 204"><ellipse cx="112" cy="199" rx="86" ry="5" fill="#000" opacity=".25"/><g class="bob" style="transform-origin:110px 130px">
 ${l(68,142,14,14,'#7d4526',.1)}${l(150,142,-24,20,'#7d4526',.3)}<path d="M50 116Q18 108 8 146 4 168 16 172 22 146 40 142 54 138 56 126Z" fill="#5b2f18"/>
 <path d="M46 126Q48 104 78 106L132 106Q150 92 160 62L186 52 196 70 176 88Q178 132 156 148 130 156 100 152 60 158 46 126Z" fill="#a35c33"/><path d="M47 132Q90 146 172 116 170 138 156 148 130 156 100 152 62 156 47 132Z" fill="#8a4b28"/>
 <path d="M158 58Q160 34 178 32 192 34 200 52L216 72Q218 84 204 86 188 84 180 78 162 80 158 58Z" fill="#b56a3d"/><path d="M196 66Q214 64 217 76 214 88 202 86 190 82 196 66Z" fill="#f0c79c"/><path d="M170 36 168 16 182 32Z" fill="#a35c33"/><path d="M180 34Q160 20 154 44 138 58 142 78 130 88 134 104 152 92 160 66 170 52 166 42Z" fill="#5b2f18"/>
 <circle cx="186" cy="52" r="6.500" fill="#fff"/><circle cx="188" cy="52" r="3.200" fill="${INK}"/><circle cx="211" cy="74" r="2" fill="${INK}"/><path d="M198 81Q206 84 212 80" stroke="${INK}" stroke-width="2" fill="none"/><path d="M196 60 190 80M192 72Q150 96 122 84" stroke="#e8382b" stroke-width="4" fill="none"/>
 ${l(82,144,-18,24,'#a35c33',.45)}${l(160,140,20,8,'#a35c33',.62)}
 <path d="M74 104Q100 114 128 102L126 122H78Z" fill="#7a3ff2"/><path d="M78 122H126" stroke="#ffd23f" stroke-width="5"/><path d="M100 104 112 126 106 142H122" stroke="#2f7de1" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M84 108Q80 70 100 68T118 108Z" fill="#e8382b"/><path d="M108 78 126 86" stroke="#f7f3fd" stroke-width="10" stroke-linecap="round"/>${head('schwein',100,46,1.100,`<path d="M-32-14Q0-6 32-14 26-8 0-7-26-8-32-14Z" fill="#8a5230"/><path d="M-17-13Q-16-34-6-33 0-28 6-33 17-34 17-13 0-7-17-13Z" fill="#c98a4b"/><path d="M-17-16Q0-10 17-16" stroke="#e8382b" stroke-width="4" fill="none"/>`)}</g></svg>`}};
const NAMES=['auto','rad','zug','pferd'];let nxt=rnd(4);
const launch=(kind,delay=0)=>{const box=$('#riders');if(box.children.length>1)return;
 const k=kind||NAMES[nxt++%4],d=document.createElement('div');d.className='rider go '+k;d.innerHTML=R[k](true);box.append(d);
 const W=innerWidth,w=d.offsetWidth;
 const a=calm?d.animate([{opacity:0,transform:`translateX(${(W-w)/2}px)`},{opacity:1,offset:.2,transform:`translateX(${(W-w)/2}px)`},{opacity:1,offset:.8,transform:`translateX(${(W-w)/2}px)`},{opacity:0,transform:`translateX(${(W-w)/2}px)`}],{duration:2500,delay,fill:'both'})
  :d.animate([{transform:`translateX(${-w-90}px)`},{transform:`translateX(${W+90}px)`}],{duration:2600+W*1.400,delay,fill:'both'});
 a.onfinish=()=>d.remove();setTimeout(noise[k],delay)};
$('#gir').innerHTML=`<svg viewBox="0 0 230 340"><path d="M-40 350V250Q40 250 70 120L128 140Q110 290 10 350Z" fill="#ffc53d"/><path d="M-40 350V330Q90 280 112 136L128 140Q110 290 10 350Z" fill="#e89f12"/><g fill="#a85a1c"><path d="M60 170 82 160 88 184 66 194ZM34 220 60 206 64 236 38 246ZM76 212 98 204 88 236 72 240ZM-6 258 22 252 26 280-4 288ZM40 262 64 252 46 288 32 286Z"/></g>
<g class="hd" style="transform-origin:112px 150px"><path d="M84 48 78 14M136 48 142 14" stroke="#ffc53d" stroke-width="11"/><circle cx="78" cy="12" r="10" fill="#a85a1c"/><circle cx="142" cy="12" r="10" fill="#a85a1c"/><path d="M66 70Q26 44 16 72 34 96 68 88ZM154 70Q194 44 204 72 186 96 152 88Z" fill="#ffc53d"/><path d="M62 74Q38 60 28 74 42 86 62 82ZM158 74Q182 60 192 74 178 86 158 82Z" fill="#ffb3a0"/>
<path d="M62 84Q60 40 110 40T158 84Q156 116 154 134 150 178 110 178T66 134Q64 116 62 84Z" fill="#ffc53d"/><path d="M96 42 110 62 126 42ZM64 98 80 96 76 116 65 114ZM156 98 142 92 144 112 155 114Z" fill="#a85a1c"/>
<g class="face"><ellipse cx="110" cy="146" rx="43" ry="32" fill="#ffe7b0"/><circle cx="88" cy="88" r="17" fill="#fff"/><circle cx="132" cy="88" r="17" fill="#fff"/><circle cx="90" cy="91" r="8" fill="${INK}"/><circle cx="130" cy="91" r="8" fill="${INK}"/><circle cx="93" cy="88" r="2.500" fill="#fff"/><circle cx="133" cy="88" r="2.500" fill="#fff"/><path d="M70 72 98 66M122 66 150 72" stroke="#a85a1c" stroke-width="6" stroke-linecap="round"/><ellipse cx="96" cy="134" rx="4" ry="6" fill="#a85a1c"/><ellipse cx="124" cy="134" rx="4" ry="6" fill="#a85a1c"/><path d="M92 160Q110 150 128 160" stroke="#7a1030" stroke-width="5" fill="none" stroke-linecap="round"/></g></g></svg><p>Versuche es nochmal!</p>`;
let gT;const giraffe=()=>{const g=$('#gir');g.classList.remove('in');void g.offsetWidth;g.classList.add('in');clearTimeout(gT);gT=setTimeout(()=>g.classList.remove('in'),3000);
 tone(300,0,.18,'sine',.12,220);tone(240,.18,.25,'sine',.12,170);speak('Versuche es nochmal!');say('Versuche es nochmal!')};
const say=t=>{$('#say').textContent='';setTimeout(()=>$('#say').textContent=t,30)};
const cheer=t=>{jingle();launch();say('Richtig! '+t)};

/* ---------- Bilder zu Aufgaben: a Gruppen mit je b Dingen ---------- */
const TH=[['apfel','#eef4ff','#b9cff2'],['fisch','#d8f1fb','#a3d8ec'],['ente','#d3ecf7','#9ccfe4'],['karo','#ecd9c6','#cfb294'],['kaefer','#e6f4d2','#bddb9a'],['ball','#fdf0cf','#ecd394']];
const pic=(a,b,th=rnd(TH.length),W=300,H=190)=>{const[it,bg,rim]=TH[th%TH.length];let best={s:0};
 for(const ic of b<4?[b]:b==4?[2,4]:b==5?[5,3]:b==6?[3,2]:[5])for(let gc=1;gc<=a;gc++){const ir=Math.ceil(b/ic),gr=Math.ceil(a/gc),gw=ic*23+14,gh=ir*24+14,w=gc*(gw+12)-12,h=gr*(gh+12)-12,s=Math.min(W/w,H/h);if(s>best.s)best={s,ic,gc,gw,gh,w,h}}
 const{ic,gc,gw,gh,w,h}=best;let o='';
 for(let g=0;g<a;g++){const x=g%gc*(gw+12),y=Math.floor(g/gc)*(gh+12);o+=`<rect x="${x}" y="${y}" width="${gw}" height="${gh}" rx="15" fill="${bg}" stroke="${rim}" stroke-width="2"/>`;
  for(let i=0;i<b;i++)o+=`<use href="#i-${it}" x="${x+18.5+i%ic*23}" y="${y+19+Math.floor(i/ic)*24}"/>`}
 const pw=Math.max(w,W/2.6),ph=Math.max(h,H/2.6);
 return `<svg viewBox="${(w-pw)/2-3} ${(h-ph)/2-3} ${pw+6} ${ph+6}" role="img" aria-label="${a} Gruppen mit je ${b}">${o}</svg>`};

/* Hunderter-Punktefeld: a Reihen mit je b Punkten. n = Reihen der ersten Kernaufgabe (andere Farbe) */
const ER=['','Einer','Zweier','Dreier','Vierer','Fünfer','Sechser','Siebener','Achter','Neuner','Zehner'];
const er=q=>q.a+' '+ER[q.b];
const at=i=>i*20+(i>4?8:0)+10;
const field=(a,b,n=a)=>{let o='';for(let r=0;r<10;r++)for(let c=0;c<10;c++){const on=c<b&&r<Math.max(a,n),minus=on&&r>=a,two=on&&!minus&&r>=n;
  o+=`<circle cx="${at(c)}" cy="${at(r)}" r="7.500" ${minus?'fill="none" stroke="#2f7de1" stroke-width="2" stroke-dasharray="3 3"':`fill="${two?'#2f7de1':on?'#e8382b':'var(--dot)'}"`}/>`}
 return `<svg viewBox="0 0 208 208" role="img" aria-label="Punktefeld: ${a} Reihen mit je ${b} Punkten">${o}</svg>`};
/* Rechentrick: schwierige Aufgabe aus Kernaufgaben ableiten */
const trick=q=>{const[n,m]={3:[2,1],4:[2,2],6:[5,1],7:[5,2],8:[10,-2],9:[10,-1]}[q.a];return{n,m:Math.abs(m),op:m<0?'−':'+',
  satz:dv()?`${q.a*q.b} sind ${n*q.b}${m<0?', aber':' und noch'} ${Math.abs(m)*q.b}${m<0?' weniger':''}. ${passt(q)}`:m<0?`${er(q)} sind 10 ${ER[q.b]}, aber ${-m} ${ER[q.b]} weniger.`:`${er(q)} sind ${n} ${ER[q.b]} und noch ${m} ${ER[q.b]}.`}};

/* ---------- Aufgaben: Schwieriges kommt öfter ---------- */
let last=[];
/* q = a Gruppen mit je b Dingen. Malnehmen fragt a · b, Teilen fragt (a · b) : b = a */
const id=q=>q.a+'x'+q.b,txt=(q,d=dv())=>d?`${q.a*q.b} : ${q.b}`:q.a+' · '+q.b,res=(q,d=dv())=>d?q.a:q.a*q.b;
const satz=q=>dv()?`${q.a*q.b} geteilt durch ${q.b} ist ${q.a}`:`${q.a} mal ${q.b} ist ${q.a*q.b}`;
const passt=q=>`Wie viele ${ER[q.b]} passen in ${q.a*q.b}?`;
const pool=()=>S[ROWS()].flatMap(b=>Array.from({length:10},(_,i)=>({a:i+1,b})));
/* Kernaufgaben (1, 2, 5, 10 mal) kommen zuerst. Die übrigen Aufgaben einer Reihe folgen verstärkt,
   sobald ihre Kernaufgaben gekonnt sind. Die Blitzrunde fragt nur Bekanntes und Kernaufgaben ab. */
const kern=a=>[1,2,5,10].includes(a),lvl=q=>LV()[id(q)]||0;
/* Beim Teilen sind Kernaufgaben: geteilt durch 1, 2, 5, 10 und umgekehrte Quadrataufgaben wie 36 : 6 */
const leicht=q=>dv()?kern(q.b)||q.a==q.b:kern(q.a);
const draw=()=>{let all=pool();
 if(G.m=='tricks')all=all.filter(q=>!kern(q.a));
 if(G.m=='blitz'){const known=all.filter(q=>lvl(q));all=known.length>5?known:all.filter(q=>lvl(q)||leicht(q)||kern(q.a))}
 const ready=b=>[1,2,5,10].every(a=>lvl({a,b}));let p=all.filter(q=>!last.includes(id(q)));if(!p.length)p=all;
 const w=p.map(q=>[5,4,2,1][lvl(q)]*(leicht(q)?2:ready(q.b)?1.5:kern(q.a)?1:.2));let r=Math.random()*w.reduce((x,y)=>x+y),i=0;while(i<p.length-1&&(r-=w[i])>0)i++;
 last.push(id(p[i]));while(last.length>Math.min(6,all.length/3))last.shift();return p[i]};
const many=(n,ok=()=>true)=>{const o=[];for(let t=0;o.length<n&&t<400;t++){const q=draw();if(!o.some(p=>id(p)==id(q)||id(p)==q.b+'x'+q.a)&&ok(q,o))o.push(q)}return o};
const mark=(q,ok)=>{const L=LV(),k=id(q),l=L[k]||0;L[k]=ok?Math.min(3,l+1):Math.max(0,l-1);save()};

/* ---------- Ansichten ---------- */
let G={},timers=[],undo1=null;
const later=(f,ms)=>timers.push(setTimeout(f,ms));
const view=h=>{timers.forEach(clearTimeout);timers=[];document.onkeydown=null;undo1?.();undo1=null;$('#gir').classList.remove('in');app.innerHTML=h;app.scrollTop=0};
const I={home:'<svg viewBox="0 0 24 24"><path d="M3 12 12 4l9 8M6 10v10h12V10" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 del:'<svg viewBox="0 0 24 24"><path d="M9 5H21V19H9L3 12ZM12.500 9.500l5 5m0-5-5 5" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"/></svg>',
 ok:'<svg viewBox="0 0 24 24"><path d="M4 13l5 5L20 6" fill="none" stroke="currentColor" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 snd:on=>`<svg viewBox="0 0 24 24"><path d="M3 9H7L12 5V19L7 15H3Z" fill="currentColor"/><path d="${on?'M15 9q3 3 0 6M18 6q6 6 0 12':'M16 9l6 6m0-6-6 6'}" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/></svg>`};
const star=(on,x='')=>`<svg viewBox="0 0 48 48" ${x}><use href="#star" fill="${on?'#ffb800':'none'}" stroke="${on?'#c96f00':'currentColor'}"/></svg>`;
const sndBtn=()=>`<button class="pill" id="snd" aria-label="Ton ${S.sound?'ausschalten':'einschalten'}">${I.snd(S.sound)}</button>`;
const bar=(t,mid='')=>`<header><button class="pill" id="home" aria-label="Zur Startseite">${I.home}</button><h2>${t}</h2><span class="sp"></span>${mid}${sndBtn()}</header>`;
app.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id=='home')home();if(b.id=='snd'){S.sound=!S.sound;save();if(!S.sound)window.speechSynthesis?.cancel();b.outerHTML=sndBtn();tone(660,0,.15)}});

const MODES=[
 ['verteilen','Gerecht verteilen',()=>`<svg viewBox="0 0 150 80">${[0,1,2].map(i=>`<ellipse cx="${27+i*48}" cy="58" rx="21" ry="13" fill="#eef4ff" stroke="#b9cff2" stroke-width="2"/><use href="#i-apfel" x="${27+i*48}" y="50"/>`).join('')}<use href="#i-apfel" x="64" y="16"/><use href="#i-apfel" x="86" y="16"/></svg>`,5],
 ['punkte','Punktefeld',()=>{let o='';for(let r=0;r<4;r++)for(let c=0;c<6;c++)o+=`<circle cx="${c*20+12}" cy="${r*20+10}" r="8" fill="${r<3&&c<4?'#e8382b':'var(--dot)'}"/>`;return `<svg viewBox="0 0 124 80">${o}</svg>`},6],
 ['tricks','Rechentricks',()=>`<svg viewBox="0 0 160 80" font-weight="700" text-anchor="middle"><text x="80" y="32" font-size="30" fill="#e8382b">${dv()?'40 : 8':'5 · 8'}</text><text x="80" y="70" font-size="30" fill="light-dark(#2f7de1,#8fc0ff)">+ ${dv()?'8 : 8':'1 · 8'}</text></svg>`,5],
 ['rechnen','Rechnen',()=>`<svg viewBox="0 0 160 80"><text x="80" y="58" text-anchor="middle" font-size="54" font-weight="700" fill="currentColor">${dv()?'12 : 4':'3 · 4'}</text></svg>`,10],
 ['zuordnen','Bilder zuordnen',()=>pic(1,4,0,120,70),3],
 ['finden','Aufgabe finden',()=>pic(2,2,4,160,70),10],
 ['malen','Malen',()=>`<svg viewBox="0 0 120 80"><path d="M14 64Q30 40 46 58T80 50" fill="none" stroke="#2f7de1" stroke-width="7" stroke-linecap="round"/><g transform="rotate(40 82 46)"><path d="M75 0H89V34L82 48 75 34Z" fill="#e8382b"/><path d="M75 34H89L82 48Z" fill="#f0c79c"/><path d="M79.500 43H84.500L82 48Z" fill="#2f7de1"/></g></svg>`,3],
 ['memory','Memory',()=>`<svg viewBox="0 0 120 80"><rect x="14" y="8" width="42" height="64" rx="9" fill="#e8382b"/><use href="#star" x="22" y="27" width="26" height="26" fill="#fff"/><rect x="64" y="8" width="42" height="64" rx="9" fill="#f1ebfb" stroke="#c9bbe6" stroke-width="2"/><text x="85" y="49" text-anchor="middle" font-size="25" font-weight="700" fill="${INK}">12</text></svg>`],
 ['blitz','Blitzrunde',()=>`<svg viewBox="0 0 100 100"><path d="M42 7H58M50 7V18" stroke="currentColor" stroke-width="7" stroke-linecap="round"/><circle cx="50" cy="56" r="36" fill="none" stroke="currentColor" stroke-width="7"/><path d="M50 56V33" stroke="#e8382b" stroke-width="7" stroke-linecap="round"/></svg>`]];
/* Logo mit bunten Zahlen */
const LOGO='<svg class="logo" viewBox="0 0 150 96" role="img" aria-label="1x1"><path d="M43.6 83.5Q38.3 84.2 36 82.4Q33.6 80.6 32.8 75.3L25.2 20.9Q24.5 15.7 26.2 13.3Q28 10.9 33.4 10.2Q38.6 9.4 41 11.3Q43.4 13.1 44.1 18.4L51.7 72.7Q52.5 77.9 50.7 80.3Q48.9 82.7 43.6 83.5ZM27 41.1Q23.8 44.7 21 45Q18.1 45.3 14.2 42.2Q10.3 39.1 10 35.8Q9.8 32.5 13.5 28.3L25 14.5Q28 10.9 31.1 10.8Q34.1 10.6 37.8 13.7Q41.6 16.8 41.8 20Q42 23.2 38.4 27.6ZM94.2 40.3Q96 42.5 96.4 44.1Q96.8 45.8 96 47.2Q95.2 48.6 93.1 50.3L65.6 72.8Q63.6 74.4 62 74.9Q60.5 75.4 59 74.6Q57.6 73.8 55.8 71.7Q54 69.5 53.6 67.9Q53.2 66.3 54 64.8Q54.9 63.4 56.8 61.8L84.3 39.3Q87.5 36.8 89.5 36.9Q91.6 37 94.2 40.3ZM59.4 36.6Q61.6 34.9 63.2 34.5Q64.8 34 66.2 34.8Q67.7 35.6 69.3 37.7L91.5 65.5Q93.1 67.5 93.7 69Q94.2 70.6 93.5 72.1Q92.8 73.6 90.5 75.4Q88.2 77.1 86.7 77.6Q85.2 78 83.8 77.2Q82.4 76.4 80.6 74.4L58.4 46.6Q56.8 44.6 56.3 43.1Q55.8 41.5 56.5 40Q57.3 38.5 59.4 36.6ZM122.3 85.8Q117 85.1 115.2 82.7Q113.5 80.3 114.2 75L121.8 20.6Q122.6 15.4 125 13.6Q127.3 11.8 132.7 12.6Q137.9 13.3 139.7 15.7Q141.5 18.2 140.7 23.5L133.1 77.8Q132.3 83 130 84.8Q127.6 86.6 122.3 85.8ZM118 40.5Q114 43.1 111.1 42.6Q108.3 42.1 105.4 38.1Q102.5 34 103.2 30.8Q103.8 27.6 108.5 24.5L123.5 14.5Q127.3 11.8 130.3 12.5Q133.2 13.2 136 17.2Q138.8 21.2 138.1 24.3Q137.4 27.5 132.7 30.7Z" fill="#fff" stroke="#fff" stroke-width="9" stroke-linejoin="round"/><path d="M43.6 83.5Q38.3 84.2 36 82.4Q33.6 80.6 32.8 75.3L25.2 20.9Q24.5 15.7 26.2 13.3Q28 10.9 33.4 10.2Q38.6 9.4 41 11.3Q43.4 13.1 44.1 18.4L51.7 72.7Q52.5 77.9 50.7 80.3Q48.9 82.7 43.6 83.5ZM27 41.1Q23.8 44.7 21 45Q18.1 45.3 14.2 42.2Q10.3 39.1 10 35.8Q9.8 32.5 13.5 28.3L25 14.5Q28 10.9 31.1 10.8Q34.1 10.6 37.8 13.7Q41.6 16.8 41.8 20Q42 23.2 38.4 27.6Z" fill="#e8382b"/><path d="M94.2 40.3Q96 42.5 96.4 44.1Q96.8 45.8 96 47.2Q95.2 48.6 93.1 50.3L65.6 72.8Q63.6 74.4 62 74.9Q60.5 75.4 59 74.6Q57.6 73.8 55.8 71.7Q54 69.5 53.6 67.9Q53.2 66.3 54 64.8Q54.9 63.4 56.8 61.8L84.3 39.3Q87.5 36.8 89.5 36.9Q91.6 37 94.2 40.3ZM59.4 36.6Q61.6 34.9 63.2 34.5Q64.8 34 66.2 34.8Q67.7 35.6 69.3 37.7L91.5 65.5Q93.1 67.5 93.7 69Q94.2 70.6 93.5 72.1Q92.8 73.6 90.5 75.4Q88.2 77.1 86.7 77.6Q85.2 78 83.8 77.2Q82.4 76.4 80.6 74.4L58.4 46.6Q56.8 44.6 56.3 43.1Q55.8 41.5 56.5 40Q57.3 38.5 59.4 36.6Z" fill="#2f9e44"/><path d="M122.3 85.8Q117 85.1 115.2 82.7Q113.5 80.3 114.2 75L121.8 20.6Q122.6 15.4 125 13.6Q127.3 11.8 132.7 12.6Q137.9 13.3 139.7 15.7Q141.5 18.2 140.7 23.5L133.1 77.8Q132.3 83 130 84.8Q127.6 86.6 122.3 85.8ZM118 40.5Q114 43.1 111.1 42.6Q108.3 42.1 105.4 38.1Q102.5 34 103.2 30.8Q103.8 27.6 108.5 24.5L123.5 14.5Q127.3 11.8 130.3 12.5Q133.2 13.2 136 17.2Q138.8 21.2 138.1 24.3Q137.4 27.5 132.7 30.7Z" fill="#2f7de1"/></svg>';
const home=()=>{G={};view(`<header><h1>${LOGO}Lernapp</h1><span class="sp"></span><span class="links"><button class="quiet pg">Fortschritt</button><button class="quiet ga">Bilder</button></span>${sndBtn()}</header>
 <div class="topline"><div class="tabs" role="group" aria-label="Abschnitt">${[['mal','Malnehmen'],['geteilt','Teilen']].map(([k,t])=>`<button data-s="${k}" aria-pressed="${S.sec==k}">${t}</button>`).join('')}</div>
 <button class="pill rowbtn">${dv()?(S.rowsd.length==10?'Durch 1 bis 10':'Durch '+S.rowsd.join(', ')):S.rows.length==10?'Alle Reihen':(S.rows.length==1?'Reihe ':'Reihen ')+S.rows.join(', ')}<b>ändern</b></button>
 <span class="goal" role="img" aria-label="Heute ${day().n} von ${ZIEL} Spielen geschafft">Heute${Array.from({length:ZIEL},(_,i)=>star(i<day().n)).join('')}</span></div>
 <div id="modes">${[['Verstehen',dv()?['zuordnen','verteilen','malen','punkte']:['zuordnen','finden','malen','punkte']],['Üben',['tricks','rechnen','memory','blitz']]].map(([t,l])=>`<section><h2>${t}</h2><div>${l.map(k=>MODES.find(m=>m[0]==k)).map(m=>`<button class="mode" data-m="${m[0]}"><i>${m[2]()}</i><b>${m[1]}</b></button>`).join('')}</div></section>`).join('')}</div>`);
 $('.rowbtn').onclick=rowsView;$$('[data-s]').forEach(b=>b.onclick=()=>{S.sec=b.dataset.s;save();home()});$$('.mode').forEach(b=>b.onclick=()=>start(b.dataset.m));$('.pg').onclick=progress;$('.ga').onclick=gallery;park()};
/* Reihen auswählen */
const rowsView=()=>{view(bar('')+`<div class="card end"><h2>${dv()?'Durch welche Zahlen möchtest du teilen?':'Welche Reihen möchtest du üben?'}</h2><div class="rows">${Array.from({length:10},(_,i)=>`<button data-r="${i+1}" aria-label="${dv()?'geteilt durch '+(i+1):i+1+'er-Reihe'}">${i+1}</button>`).join('')}</div><div class="btns"><button class="pill all" style="background:var(--soft)"></button><button class="pill red" id="fertig">Fertig</button></div></div>`);
 const R=ROWS(),upd=()=>{save();$$('[data-r]').forEach(b=>b.setAttribute('aria-pressed',S[R].includes(+b.dataset.r)));$('.all').textContent=S[R].length==10?'Nur 2, 5 und 10':'Alle auswählen'};
 $$('[data-r]').forEach(b=>b.onclick=()=>{const r=+b.dataset.r,h=S[R].includes(r);if(h&&S[R].length==1)return;S[R]=h?S[R].filter(x=>x!=r):[...S[R],r].sort((x,y)=>x-y);upd()});
 $('.all').onclick=()=>{S[R]=S[R].length==10?[2,5,10]:[1,2,3,4,5,6,7,8,9,10];upd()};$('#fertig').onclick=home;upd()};
/* geparkte Figuren auf der Startseite, antippen lässt sie losfahren */
const park=()=>{const d=document.createElement('div');d.id='park';d.style.cssText='position:fixed;left:0;right:0;bottom:0;height:0;z-index:4';
 const list=[NAMES[nxt%4]];d.innerHTML=list.map((k,i)=>`<button class="rider ${k}" data-k="${k}" aria-label="${{rad:'Fuchs auf dem Fahrrad',auto:'Bär im Auto',pferd:'Schwein auf dem Pferd',zug:'Zug mit Tieren'}[k]} losschicken" style="left:${(i+.5)/list.length*100}%;transform:translateX(-50%)">${R[k](false)}</button>`).join('');
 document.body.append(d);$$('button',d).forEach(b=>b.onclick=()=>{b.style.visibility='hidden';launch(b.dataset.k);setTimeout(()=>b.style.visibility='',4500)});undo1=()=>d.remove()};

const start=(m,only)=>{G={m,n:0,total:MODES.find(x=>x[0]==m)[3],res:[],only};last=[];({rechnen,zuordnen,finden,malen,memory,blitz,punkte,tricks,verteilen})[m]()};
const dots=()=>`<span class="bar" role="img" aria-label="Aufgabe ${G.n+1} von ${G.total}"><i style="width:${G.n/G.total*100}%"></i></span>`;
const done=(q,ok)=>{G.res.push(ok);if(ok){S.stars++}save()};
const step=f=>{G.n++;later(()=>G.n>=G.total?end():f(),1700)};
const pad=()=>`<div class="pad">${G.m=='malen'&&matchMedia('(max-width:760px),(orientation:portrait)').matches?[1,2,3,4,5,'d',6,7,8,9,0,'k'].map(key).join(''):[1,2,3,4,5,6,7,8,9,'d',0,'k'].map(key).join('')}</div>`;
const key=k=>`<button class="key ${k=='k'?'go1':''}" data-k="${k}" ${k=='d'?'aria-label="Löschen"':k=='k'?'aria-label="Prüfen"':''}>${k=='d'?I.del:k=='k'?I.ok:k}</button>`;
/* Tastenfeld: check(Zahl) liefert true, wenn die Aufgabe gelöst ist */
const typing=(check,sel='.sum u')=>{let v=G.typed||'',lock=false;const out=$(sel);out.textContent=v;
 const hit=k=>{if(lock)return;if(k=='d')v=v.slice(0,-1);else if(k=='k'){if(!v)return;const r=check(+v);if(r)lock=true;else if(r===false)v=''}else if(v.length<3)v+=k;G.typed=v;out.textContent=v;if(k!='k')tone(520,0,.05,'sine',.05)};
 $$('.key').forEach(b=>b.onclick=()=>hit(b.dataset.k));
 document.onkeydown=e=>{if(e.metaKey||e.ctrlKey)return;const k=/^\d$/.test(e.key)?e.key:e.key=='Backspace'?'d':e.key=='Enter'?'k':0;if(k){e.preventDefault();hit(k)}}};
const solver=(q,next,before)=>n=>{if(before&&!before())return;
 if(n==res(q)){mark(q,!G.miss);done(q,!G.miss);$('.sum').classList.add('ok');cheer(satz(q));next();return true}
 if(!G.miss)mark(q,false);G.miss=(G.miss||0)+1;giraffe();if(G.miss>1)help(q);return false};
const help=q=>{const h=$('.hint');if(!h.innerHTML){const t=kern(q.a)?null:trick(q);h.innerHTML=(t?`<p>${t.satz}</p>`:dv()?`<p>${passt(q)} Zähle die Reihen.</p>`:`<p>${er(q)}: ${q.a} ${q.a==1?'Reihe':'Reihen'} mit je ${q.b}.</p>`)+field(q.a,q.b,t?.n)}h.classList.add('on');$('.help')?.remove()};
const fresh=(max=100)=>{for(let t=0;t<80;t++){G.q=G.only||draw();if(G.q.a*G.q.b<=max)break}G.miss=0;G.typed=''};

const rechnen=keep=>{if(keep!==true)fresh();const q=G.q;view(bar('',dots())+`<div class="play"><div class="card calc"><div class="sum">${txt(q)} = <u></u></div><button class="pill help">Zeig mir einen Tipp</button><div class="hint"></div></div>${pad()}</div>`);
 $('.help').onclick=()=>help(q);if(G.miss>1)help(q);typing(solver(q,()=>{if(dv()||q.a!=q.b){$('.help')?.remove();const h=$('.hint');h.classList.add('on');h.innerHTML=dv()?`<p>Denn ${q.a} · ${q.b} = ${q.a*q.b}.</p>`:`<p>Tauschaufgabe: ${q.b} · ${q.a} = ${q.a*q.b}</p>`}step(rechnen)}))};

/* Punktefeld: Aufgabe als Reihen und Punkte zeigen */
const punkte=()=>{fresh();const q=G.q;let a=0,b=0,lock=false;
 view(bar('',dots())+`<div class="play feld"><div class="card"><div class="dotf"></div></div><div class="side2"><div class="card"><div class="sum">${txt(q)}</div><p>${dv()?`<strong>${passt(q)}</strong><br>Ziehe im Punktefeld Reihen mit je ${q.b}, bis es ${q.a*q.b} sind.`:`Zeige <strong>${er(q)}</strong>.<br>Tippe oder ziehe im Punktefeld.`}</p></div><p class="now" aria-live="polite"></p><button class="key go1" id="chk" aria-label="Prüfen">${I.ok}</button></div></div>`);
 const f=$('.dotf'),show=()=>{f.innerHTML=field(a,b);$('.now').textContent=a?`${a} ${a==1?'Reihe':'Reihen'} mit je ${b}${dv()?`, zusammen ${a*b}`:''}`:''};show();
 const set=e=>{if(lock)return;const r=f.firstChild.getBoundingClientRect(),s=Math.min(r.width,r.height),x=(e.clientX-r.left-(r.width-s)/2)/s*208,y=(e.clientY-r.top-(r.height-s)/2)/s*208,k=v=>Math.max(1,Math.min(10,Math.ceil((v>104?v-8:v)/20)));const A=k(y),B=k(x);if(A!=a||B!=b){a=A;b=B;show();tone(420+a*20,0,.04,'sine',.04)}};
 f.onpointerdown=e=>{f.setPointerCapture(e.pointerId);set(e)};f.onpointermove=e=>{if(f.hasPointerCapture(e.pointerId))set(e)};
 document.onkeydown=e=>{const d={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key];if(!d||lock)return;e.preventDefault();a=Math.max(1,Math.min(10,a+d[0]));b=Math.max(1,Math.min(10,b+d[1]));show()};
 $('#chk').onclick=()=>{if(lock||!a)return;if(a==q.a&&b==q.b){lock=true;mark(q,!G.miss);done(q,!G.miss);$('.sum').textContent=`${txt(q)} = ${res(q)}`;$('.now').textContent=dv()?`${a} ${ER[b]} passen in ${a*b}.`:`${er(q)} sind ${a*b}.`;cheer(satz(q));step(punkte)}
  else{if(!G.miss)mark(q,false);G.miss=1;giraffe()}}};

/* Gerecht verteilen: b Körbe, in jeden kommen a Dinge */
const verteilen=()=>{fresh(20);const q=G.q,D=q.a*q.b,[it,name]=[['apfel','Äpfel'],['karo','Karotten'],['ball','Bälle']][rnd(3)],box=[];let lock=false;
 const ding=`<svg viewBox="-12 -12 24 24"><use href="#i-${it}"/></svg>`;
 view(bar('',dots())+`<div class="paint"><div class="ask"><span class="sum">${txt(q)}</span><p>Verteile ${D} ${name} gerecht auf ${q.b} ${q.b==1?'Korb':'Körbe'}. Ziehe sie hinein oder tippe auf ${q.b==1?'den Korb':'einen Korb'}.</p></div><div class="pile card"></div><div class="plates" style="--n:${Math.min(5,q.b)}">${Array.from({length:q.b},(_,i)=>`<button class="plate" data-p="${i}" aria-label="Korb ${i+1}"></button>`).join('')}</div><div class="btns"><button class="pill" id="un">Zurücknehmen</button><button class="pill red" id="chk">${I.ok}Fertig verteilt</button></div></div>`);
 const show=()=>{$('.pile').innerHTML=Array.from({length:D-box.length},()=>`<span class="ding">${ding}</span>`).join('');$$('.plate').forEach((p,i)=>{const n=box.filter(x=>x==i).length;p.innerHTML=ding.repeat(n);p.setAttribute('aria-label',`Korb ${i+1}: ${n} ${name}`)})};show();
 const put=i=>{if(lock||box.length>=D)return;box.push(i);show();tone(500+box.length*15,0,.05,'sine',.06)};
 $$('.plate').forEach((p,i)=>p.onclick=()=>put(i));$('#un').onclick=()=>{if(!lock){box.pop();show()}};
 const pile=$('.pile');let d=null;const over=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('.plate');
 pile.onpointerdown=e=>{const el=e.target.closest('.ding');if(!el||d||lock)return;d={el,x:e.clientX,y:e.clientY};pile.setPointerCapture(e.pointerId);el.classList.add('drag')};
 pile.onpointermove=e=>{if(!d)return;d.el.style.transform=`translate(${e.clientX-d.x}px,${e.clientY-d.y}px) scale(1.2)`;const o=over(e);$$('.plate').forEach(p=>p.classList.toggle('over',p==o))};
 pile.onpointerup=pile.onpointercancel=e=>{if(!d)return;const o=e.type=='pointerup'&&over(e);d.el.classList.remove('drag');d.el.style.transform='';d=null;$$('.over').forEach(p=>p.classList.remove('over'));if(o)put(+o.dataset.p)};
 $('#chk').onclick=()=>{if(lock||!box.length)return;const ok=box.length==D&&Array.from({length:q.b},(_,i)=>box.filter(x=>x==i).length).every(n=>n==q.a);
  if(!ok){if(!G.miss)mark(q,false);G.miss=1;giraffe();return}
  lock=true;mark(q,!G.miss);done(q,!G.miss);$('.sum').textContent=`${txt(q)} = ${q.a}`;$('.ask p').textContent=`In jedem Korb ${q.a==1?'liegt 1.':'liegen '+q.a+'.'}`;cheer(satz(q));step(verteilen)}};

/* Rechentricks: in drei Schritten von den Kernaufgaben zur schwierigen Aufgabe */
const tricks=()=>{fresh();const q=G.q,t=trick(q),L=[[t.n,q.b],[t.m,q.b],[q.a,q.b]];
 view(bar('',dots())+`<div class="play"><div class="card trick"><p>${t.satz}</p><div class="split"><div class="dotf">${field(q.a,q.b,t.n)}</div><div class="lines">${L.map(([a,b],i)=>`<div class="ln"><span>${i==1?t.op:''}</span>${txt({a,b})} = <u></u></div>`).join('')}</div></div></div>${pad()}</div>`);
 const go=i=>{G.typed='';$$('.ln').forEach((l,n)=>l.classList.toggle('now',n==i));
  typing(v=>{const[a,b]=L[i];if(v!=res({a,b})){if(!G.miss)mark(q,false);G.miss=1;giraffe();return false}
   if(i<2){tone(700,0,.12);later(()=>go(i+1),250)}else{mark(q,!G.miss);done(q,!G.miss);cheer(satz(q));step(tricks)}return true},`.ln:nth-child(${i+1}) u`)};go(0)};

const finden=()=>{fresh(50);const q=G.q,o=[q];
 for(const[x,y]of mix([[1,0],[-1,0],[0,1],[0,-1],[2,0],[-2,0],[1,1],[-1,-1]])){const p={a:q.a+x,b:q.b+y};if(o.length<4&&p.a>0&&p.b>0&&p.a<11&&p.b<11&&!(p.a==q.b&&p.b==q.a))o.push(p)}
 view(bar('Welche Aufgabe passt?',dots())+`<div class="play"><div class="card"><div class="big">${rnd(2)?pic(q.a,q.b,rnd(6),460,320):field(q.a,q.b)}</div></div><div class="opts">${mix(o).map(p=>`<button class="opt" data-i="${id(p)}">${txt(p)}</button>`).join('')}</div></div>`);
 let lock=false;$$('.opt').forEach(b=>b.onclick=()=>{if(lock||b.classList.contains('no'))return;
  if(b.dataset.i==id(q)){lock=true;b.classList.add('yes');b.textContent=`${er(q)} = ${q.a*q.b}`;mark(q,!G.miss);done(q,!G.miss);cheer(satz(q));step(finden)}
  else{if(!G.miss)mark(q,false);G.miss=1;b.classList.add('no');giraffe()}})};

const zuordnen=()=>{const qs=many(3,q=>q.a*q.b<=50),th=mix([0,1,2,3,4,5]),bad=new Set();let left=qs.length,sel=null;
 view(bar('Was gehört zusammen?',dots())+`<div class="match"><div class="pics">${mix(qs).map((q,i)=>`<button class="pic" data-i="${id(q)}">${pic(q.a,q.b,th[i])}<span class="slot">?</span></button>`).join('')}</div><div class="tix">${mix(qs).map(q=>`<button class="tik" data-i="${id(q)}">${txt(q)}</button>`).join('')}</div></div>`);
 const pick=t=>{sel?.classList.remove('sel');sel=t;t?.classList.add('sel')};
 const put=(t,p)=>{if(p.classList.contains('done'))return;const q=qs.find(q=>id(q)==t.dataset.i);pick(null);
  if(p.dataset.i==t.dataset.i){t.classList.add('used');p.classList.add('done');$('.slot',p).textContent=txt(q);const ok=!bad.has(id(q));mark(q,ok);G.res.push(ok);if(ok)S.stars++;save();cheer(satz(q));
   if(!--left)step(zuordnen)}else{if(!bad.has(id(q)))mark(q,false);bad.add(id(q));giraffe()}};
 $$('.pic').forEach(p=>p.onclick=()=>sel&&put(sel,p));
 $$('.tik').forEach(t=>{let s=null;const over=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('.pic');
  t.onpointerdown=e=>{s={x:e.clientX,y:e.clientY,m:false};t.setPointerCapture(e.pointerId)};
  t.onpointermove=e=>{if(!s)return;const x=e.clientX-s.x,y=e.clientY-s.y;if(!s.m&&Math.hypot(x,y)<8)return;s.m=true;t.classList.add('drag');t.style.transform=`translate(${x}px,${y}px) rotate(-3deg)`;const o=over(e);$$('.pic').forEach(p=>p.classList.toggle('over',p==o))};
  const up=e=>{if(!s)return;const m=s.m,o=e.type=='pointerup'&&m&&over(e);s=null;t.classList.remove('drag');t.style.transform='';$$('.over').forEach(p=>p.classList.remove('over'));if(o)put(t,o);else if(!m&&e.type=='pointerup')pick(sel==t?null:t)};
  t.onpointerup=up;t.onpointercancel=up;t.onclick=e=>{if(!e.detail)pick(t)}})};

const memory=()=>{const qs=many(6,(q,o)=>!o.some(p=>res(p)==res(q)));let open=[],left=qs.length,moves=0;
 const cs=mix(qs.flatMap((q,i)=>[[i,txt(q)],[i,res(q)]]));const back=`<svg viewBox="0 0 48 48"><use href="#star" fill="#e8382b" stroke="none"/></svg>`;
 view(bar('Memory',`<span class="pill" id="mv">0 Versuche</span>`)+`<div class="mem">${cs.map(c=>`<button class="mc" data-i="${c[0]}" aria-label="Verdeckte Karte">${back}</button>`).join('')}</div>`);
 $$('.mc').forEach((b,n)=>b.onclick=()=>{if(b.classList.contains('up')||open.length>1)return;b.classList.add('up');b.textContent=cs[n][1];b.setAttribute('aria-label',cs[n][1]);tone(440,0,.08,'sine',.08);open.push(b);
  if(open.length<2)return;$('#mv').textContent=++moves+(moves==1?' Versuch':' Versuche');const[x,y]=open;
  if(x.dataset.i==y.dataset.i){open=[];x.classList.add('hit');y.classList.add('hit');S.stars++;save();const q=qs[x.dataset.i];cheer(satz(q));if(!--left)later(()=>end(`Alle ${qs.length} Paare in ${moves} Versuchen gefunden.`,moves<=9?3:moves<=14?2:1),1900)}
  else later(()=>{for(const c of[x,y]){c.classList.remove('up');c.innerHTML=back;c.setAttribute('aria-label','Verdeckte Karte')}open=[]},1300)})};

const blitz=()=>{let n=0;const T=60000,t0=performance.now();
 const turn=()=>{fresh();$('.sum').className='sum';$('.sum').innerHTML=`${txt(G.q)} = <u></u>`;$('.hint').className='hint';$('.hint').innerHTML='';
  typing(v=>{const q=G.q;if(v==res(q)){mark(q,!G.miss);n++;S.stars++;save();$('#cnt').textContent=n;$('.sum').classList.add('ok');cheer('');later(turn,450);return true}
   if(!G.miss)mark(q,false);G.miss++;giraffe();if(G.miss>1)help(q);return false})};
 view(bar('Blitzrunde',`<span class="time" role="img" aria-label="Restzeit"><i></i></span><span class="pill" id="cnt">0</span>`)+`<div class="play"><div class="card calc"><div class="sum"></div><button class="pill skip">Überspringen</button><div class="hint"></div></div>${pad()}</div>`);$('.skip').onclick=()=>{if(!$('.sum').classList.contains('ok'))turn()};turn();
 const iv=setInterval(()=>{const l=1-(performance.now()-t0)/T;if(l<=0){const k=BEST(),rec=n>S[k];if(rec){S[k]=n;save()}end(`${n} ${n==1?'Aufgabe':'Aufgaben'} in 60 Sekunden. ${rec?'Das ist dein neuer Rekord!':'Dein Rekord: '+S[k]}`,n>=15?3:n>=8?2:n>0?1:0)}else $('.time i').style.width=l*100+'%'},200);undo1=()=>clearInterval(iv)};

/* ---------- Malen ---------- */
const COL=['#2b1b4d','#e8382b','#ffc400','#2f9e44','#2f7de1'];
const paint=(cv,st)=>{const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);cv.width=r.width*d;cv.height=r.height*d;const c=cv.getContext('2d');for(const s of st)line(c,cv,s,0);return c};
const line=(c,cv,s,from)=>{const k=cv.width/1000,p=s.p;c.globalCompositeOperation=s.c?'source-over':'destination-out';c.strokeStyle=c.fillStyle=s.c||'#000';c.lineWidth=s.w*k;c.lineCap=c.lineJoin='round';
 if(p.length<4){c.beginPath();c.arc(p[0]*k,p[1]*k,s.w*k/2,0,7);c.fill();return}
 c.beginPath();c.moveTo(p[Math.max(0,from)]*k,p[Math.max(0,from)+1]*k);for(let i=Math.max(2,from+2);i<p.length;i+=2)c.lineTo(p[i]*k,p[i+1]*k);c.stroke()};
const malen=keep=>{if(keep!==true){fresh(30);G.st=[]}const q=G.q;let col=COL[1],w=10,cur=null,pen=false;
 view(bar('',dots())+`<div class="play draw"><div class="paint"><div class="ask"><p>${dv()?`Male ein Bild zu <strong>${txt(q)}</strong>. ${passt(q)}`:`Male ein Bild zu <strong>${txt(q)}</strong>, also ${er(q)}: ${q.a} ${q.a==1?'Gruppe':'Gruppen'} mit je ${q.b} ${q.b==1?'Ding':'Dingen'}.`}</p></div><canvas id="cv" aria-label="Malfläche"></canvas>
 <div class="tools">${COL.map((c,i)=>`<button class="c ${i==1?'on':''}" data-c="${c}" style="background:${c}" aria-label="${['Schwarz','Rot','Gelb','Grün','Blau'][i]}"></button>`).join('')}<button class="pill" data-c="">Radierer</button><button class="pill" id="un">Rückgängig</button><button class="pill" id="cl">Alles weg</button></div></div>
 <div class="side"><div class="sum">${txt(q)} = <u></u></div><div class="hint"></div>${pad()}</div></div>`);
 const cv=$('#cv');let c=paint(cv,G.st);const ro=new ResizeObserver(()=>{c=paint(cv,G.st)});ro.observe(cv);undo1=()=>ro.disconnect();
 const pt=e=>{const r=cv.getBoundingClientRect();return[Math.round((e.clientX-r.left)/r.width*1000),Math.round((e.clientY-r.top)/r.width*1000)]};
 cv.onpointerdown=e=>{if(e.pointerType=='pen')pen=true;if(cur||(pen&&e.pointerType=='touch'))return;e.preventDefault();cv.setPointerCapture(e.pointerId);cur={id:e.pointerId,s:{c:col,w:col?w:60,p:pt(e)}};G.st.push(cur.s);line(c,cv,cur.s,0)};
 cv.onpointermove=e=>{if(!cur||cur.id!=e.pointerId)return;const n=cur.s.p.length;for(const v of e.getCoalescedEvents?.()||[e]){const[x,y]=pt(v),p=cur.s.p,l=p.length;if(Math.hypot(x-p[l-2],y-p[l-1])>=3)p.push(x,y)}if(cur.s.p.length>n)line(c,cv,cur.s,n-2)};
 cv.onpointerup=cv.onpointercancel=e=>{if(cur?.id==e.pointerId)cur=null};
 $$('[data-c]').forEach(b=>b.onclick=()=>{col=b.dataset.c;$$('[data-c]').forEach(x=>x.classList.toggle('on',x==b))});
 $('#un').onclick=()=>{if(G.old&&!G.st.length)G.st=G.old;else G.st.pop();G.old=null;c=paint(cv,G.st)};$('#cl').onclick=()=>{if(G.st.length)G.old=G.st;G.st=[];c=paint(cv,G.st)};
 if(G.miss>1)help(q);
 typing(solver(q,()=>{const r=cv.getBoundingClientRect();S.pics.unshift({t:dv()?1:0,a:q.a,b:q.b,r:r.height/r.width,s:G.st});S.pics.length=Math.min(S.pics.length,24);save();step(malen)},
  ()=>{if(G.st.some(s=>s.c))return true;const p=$('.ask p');p.textContent='Male zuerst dein Bild, dann prüfen wir das Ergebnis.';say(p.textContent);speak('Male zuerst dein Bild!');return false}))};
const gallery=()=>{view(bar('Meine Bilder')+(S.pics.length?`<div class="gal">${S.pics.map((p,i)=>`<div><canvas style="aspect-ratio:${1/p.r}"></canvas><p><span>${txt(p,!!p.t)} = ${res(p,!!p.t)}</span><button data-x="${i}">Löschen</button></p></div>`).join('')}</div>`:`<div class="card end"><h2>Hier hängen bald deine Bilder</h2><p>Male ein Bild zu einer Aufgabe. Ist das Ergebnis richtig, wird es hier aufgehängt.</p><button class="pill red" id="gm">Jetzt malen</button></div>`));
 $$('.gal canvas').forEach((c,i)=>paint(c,S.pics[i].s));$$('[data-x]').forEach(b=>b.onclick=()=>{if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Wirklich löschen?';return}S.pics.splice(+b.dataset.x,1);save();gallery()});if($('#gm'))$('#gm').onclick=()=>start('malen')};
const progress=()=>{const N=[1,2,3,4,5,6,7,8,9,10];view(bar(dv()?'Fortschritt beim Teilen':'Fortschritt beim Malnehmen',`<span class="pill" aria-label="${S.stars} Sterne gesammelt">${star(1)}${S.stars}</span>`)+`<p style="text-align:center">Tippe auf ein Feld zum Üben. ${dv()?'Oben steht, durch welche Zahl du teilst, links das Ergebnis. Die roten Spalten':'Die roten Zeilen'} 1, 2, 5 und 10 sind Kernaufgaben. Lerne sie zuerst.</p><div class="prog"><span class="h">${dv()?':':'·'}</span>${N.map(b=>`<span class="h${dv()&&kern(b)?' k':''}">${b}</span>`).join('')}${N.map(a=>`<span class="h${!dv()&&kern(a)?' k':''}">${a}</span>`+N.map(b=>{const l=LV()[a+'x'+b]||0;return `<button class="l${l}" data-q="${a}x${b}" aria-label="${dv()?`${a*b} geteilt durch ${b}`:`${a} mal ${b}`}">${l||dv()?a*b:''}</button>`}).join('')).join('')}</div>
 <div class="key4"><span><s class="l0" style="background:var(--card)"></s>noch offen</span><span><s style="background:#ffc9b5"></s>1-mal gekonnt</span><span><s style="background:#ff9f7a"></s>2-mal</span><span><s style="background:#c8281c"></s>sitzt</span></div>`);
 $$('[data-q]').forEach(b=>b.onclick=()=>{const[a,c]=b.dataset.q.split('x').map(Number);start('rechnen',{a,b:c});G.total=1;rechnen(true)})};
const end=(t,n)=>{const zaehlt=!G.only&&n!==0,ziel=zaehlt&&++day().n==ZIEL;if(zaehlt)save();const m=G.m,g=G.res.filter(Boolean).length,al=G.res.length;if(n==null){n=g/al>=.9?3:g/al>=.6?2:1;t=al==1?(g?'Gleich beim ersten Mal richtig.':'Geschafft! Du hast nicht aufgegeben.'):`${g} von ${al} gleich beim ersten Mal richtig.`}G={};
 view(bar('Geschafft')+`<div class="card end"><div class="stars" role="img" aria-label="${n} von 3 Sternen">${[1,2,3].map(i=>star(i<=n)).join('')}</div><h1>${['Weiter so!','Gut gemacht!','Super!','Fantastisch!'][n]}</h1><p style="font-size:20px">${t}</p><div class="btns"><button class="pill red" id="ag">Nochmal</button><button class="pill" id="hm">Anderes Spiel</button></div></div>`);
 if(ziel)return lob(t);$('#ag').onclick=()=>start(m);$('#hm').onclick=home;if(n){jingle();launch('zug',200)}};

/* Tagesziel geschafft: der Bär lobt und verabschiedet, Weiterspielen bleibt möglich */
const lob=t=>{view(bar('')+`<div class="lob"><svg viewBox="0 0 220 260" aria-hidden="true"><ellipse cx="110" cy="252" rx="72" ry="7" fill="#000" opacity=".12"/><path d="M80 206V246H102V206ZM118 206V246H140V206Z" fill="#8a5230"/><path d="M62 150Q30 172 40 206" stroke="#a9683f" stroke-width="22" stroke-linecap="round" fill="none"/><g class="wave"><path d="M156 152Q188 138 190 96" stroke="#a9683f" stroke-width="22" stroke-linecap="round" fill="none"/><circle cx="190" cy="92" r="15" fill="#a9683f"/><circle cx="190" cy="94" r="7" fill="#f0c79c"/></g><path d="M58 220Q50 126 110 126T162 220Q110 236 58 220Z" fill="#2f7de1"/><path d="M57 204Q110 222 163 204L162 220Q110 236 58 220Z" fill="#1c4f9c"/><use href="#star" x="90" y="156" width="40" height="40" fill="#ffd23f"/>${head('baer',110,78,2.1)}</svg>
 <div class="card"><h1>Toll gemacht!</h1><p>Du hast heute ${ZIEL} Spiele geschafft. Ich wünsche dir einen schönen Tag!</p><p>Wenn du magst, darfst du gerne noch weitermachen.</p><div class="btns"><button class="pill red" id="hm">Weitermachen</button></div></div></div>`);
 $('#hm').onclick=home;jingle();launch('zug',300);const s=`Toll gemacht! Du hast heute ${ZIEL} Spiele geschafft. Ich wünsche dir einen schönen Tag! Wenn du magst, darfst du gerne noch weitermachen.`;say(s);later(()=>speak(s),900)};

/* iPad: Stimme beim ersten Tippen freischalten, damit sie später auch ohne Tippen sprechen darf */
addEventListener('click',()=>{try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;if(!speechSynthesis.speaking)speechSynthesis.speak(u)}catch(e){}},{once:true});

/* Nach einem Update dort weitermachen, wo das Kind war */
const boot=d=>{if(d?.m&&d.q){G=d;(d.m=='malen'?malen:rechnen)(true)}else home()};
const hot=window.claude?.hot;hot?.snapshot?.(()=>['malen','rechnen'].includes(G.m)?G:{});
if(hot?.ready)hot.ready(boot);else boot(hot?.data);
}
