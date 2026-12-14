'use strict'
const $=s=>document.querySelector(s),ui=$('#ui'),canvas=$('canvas'),ctx=canvas.getContext('2d'),img=new Image(),key='MM67-v1'
img.src='tiles.png'
let data={profiles:[],pin:''},db,p,screen='',notice,timer,start,lock=0,mode='',sel,zoom=1,cx=50,cy=50,mark,source,sound=true,audio
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'),btn=(t,f,c='')=>'<button class="'+c+'" onclick="'+f+'">'+t+'</button>',row=s=>'<div class="row">'+s+'</div>',box=s=>'<div class="card">'+s+'</div>',opt=(a,v)=>a.map((x,i)=>'<option value="'+i+'" '+(i==v?'selected':'')+'>'+x+'</option>').join(''),rnd=n=>Math.floor(Math.random()*n),day=()=>new Date().toDateString()
function toast(t){clearTimeout(notice);$('.toast')?.remove();let d=document.createElement('div');d.className='toast';d.textContent=t;document.body.append(d);notice=setTimeout(()=>d.remove(),2300)}
function beep(good=true){try{if(!sound)return;audio??=new AudioContext();let a=audio.createOscillator(),v=audio.createGain();a.frequency.value=good?700:245;v.gain.setValueAtTime(.055,audio.currentTime);v.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.2);a.connect(v).connect(audio.destination);a.start();a.stop(audio.currentTime+.21)}catch{}}
let lastCopy=0
function save(){try{if(db){let tx=db.transaction('game','readwrite');tx.onabort=fail;let store=tx.objectStore('game');store.put(data,key)
if(Date.now()-lastCopy>300000){lastCopy=Date.now();store.put({at:lastCopy,profiles:data.profiles},'copy'+Math.floor(lastCopy/300000)%10)}
}else localStorage.setItem(key,JSON.stringify(data))}catch{fail()}}
function fail(){$('#error').textContent='Błąd zapisu! Zrób kopię w panelu rodzica.'}
async function boot(){try{let r=indexedDB.open(key,1);r.onupgradeneeded=()=>r.result.createObjectStore('game');let read=q=>new Promise((yes,no)=>{q.onsuccess=()=>yes(q.result);q.onerror=no});db=await read(r);data=await read(db.transaction('game').objectStore('game').get(key))||data}catch{db=null;try{data=JSON.parse(localStorage.getItem(key))||data}catch{fail()}}home()}
function show(id,s){clearInterval(timer);screen=id;ui.innerHTML=s}
function panel(title,s,back='city()',id='panel'){show(id,'<div class="veil"><section class="panel stack"><div class="bar"><h2>'+title+'</h2>'+btn('✕',back)+'</div>'+s+'</section></div>')}
function home(){canvas.style.visibility='hidden';p=null;show('home','<div class="cover"><div class="intro"><div class="art"></div><div class="home"><h1>Kto gra?</h1>'+data.profiles.map((x,i)=>btn(esc(x.name)+' · '+esc(x.city)+' ›','enter('+i+')','teal')).join('')+btn('＋ Dodaj profil','create()','gold')+btn('Panel rodzica','pin()')+'<small>Matematyczne Miasto · 20261214.1</small></div></div></div>')}
function create(){panel('Nowy profil','<label>Imię lub pseudonim<input id="name" maxlength="20" placeholder="Sasza"></label><label>Nazwa miasta<input id="town" maxlength="25" value="Nowogród"></label>'+btn('Zaczynamy!','add()','gold'),'home()')}
const defaults={pay:[10,5,2],fine:5,hint:2,fast:2,tables:'1 2 3 4 5 6 7 8 9 10'}
function add(){let name=$('#name').value.trim(),town=$('#town').value.trim();if(!name||!town)return toast('Wpisz imię i nazwę miasta');let b=[[0,49,49,1],[1,52,50,1]];for(let i=47;i<=54;i++)b.push([16,i,51,1]);data.profiles.push({name,city:town,b,m:200,w:50,s:30,k:10,f:30,metal:0,min:540,xp:0,h:[],badges:[],cfg:structuredClone(defaults),radius:7});save();enter(data.profiles.length-1);help()}
function enter(i){p=data.profiles[i];[cx,cy,zoom]=p.cam||[50,50,1];city()}
function help(){panel('Witaj, '+esc(p.name)+'!','<div class="face"></div>'+box('1. Wybierz „Graj i zarabiaj”. Rozwiąż 5 zadań. Za dobrą odpowiedź otrzymasz do '+(p.cfg.pay[0]+p.cfg.fast)+' monet. Błąd kosztuje '+p.cfg.fine+' monet.')+box('2. Wybierz „Buduj”, a potem dotknij wolnego pola przy drodze. Zielone pole oznacza, że możesz budować.')+box('3. Zbuduj tartak i kamieniołom. Każda dobra odpowiedź przesuwa czas w mieście i uruchamia produkcję.')+btn('Pierwsze 5 zadań','setup()','gold'))}
const names=['Ratusz','Mały dom','Bliźniak','Wieżowiec','Tartak','Kamieniołom','Cegielnia','Huta','Farma','Wieża ciśnień','Elektrownia','Magazyn','Szkoła','Park','Zamek','Kosmodrom','Droga']
const price=[0,100,450,8000,75,80,150,240,90,120,125,160,300,65,0,0,5],size=i=>[0,2,14,15].includes(i)?2:i===3?4:1
const units=i=>p.b.reduce((a,b)=>a+(b[0]===i?b[3]:0),0),pop=()=>5*units(1)+24*units(2)+500*units(3),cap=()=>100+100*units(11),time=()=>String(Math.floor(p.min/60)%24).padStart(2,'0')+':'+String(p.min%60).padStart(2,'0')
function advance(n){let hours=Math.floor((p.min%60+n)/60);p.min+=n
while(hours--){for(let [k,i,a] of [['w',4,4],['s',5,3],['f',8,5]])p[k]=Math.min(cap(),p[k]+units(i)*a)
for(let [k,i,a] of [['k',6,2],['metal',7,3]]){let x=Math.min(units(i),Math.floor(p.s/a),Math.floor((cap()-p[k])/(i===6?2:1)));p.s-=x*a;p[k]+=x*(i===6?2:1)}}}
function city(){canvas.style.visibility='visible';mode='';mark=source=null;show('city','<div class="top">'+btn('🪙 '+p.m+'　🪵 '+p.w+'　🪨 '+p.s,'stock()','dark')+btn('☰','menu()')+'<div style="width:100%;display:flex;gap:6px"><button class="face" aria-label="Pomoc" onclick="help()"></button>'+btn(esc(p.city)+' · '+pop()+' os. · '+time(),'stock()')+'</div></div><div class="side">'+btn('＋','scale(1.2)')+btn('−','scale(.83)')+btn('⌂','centerMap()')+btn('★','quests()','gold')+'</div><div class="bottom">'+btn('⚒ Buduj','shop(1)','teal')+btn(p.q?'Wznów trening':'Graj i zarabiaj',p.q?'quiz()':'setup()','gold')+'</div>');draw()}
function centerMap(){cx=cy=50;zoom=1;draw()}
function menu(){panel('Miasto',btn('Mapa wiedzy','stats(0)')+btn('Zadania i odznaki','quests()')+btn('Magazyn i handel','stock()')+btn('Pomoc','help()')+btn('Dźwięk: '+(sound?'tak':'nie'),'sound=!sound;menu()')+btn('Zmień profil','home()')+btn('Panel rodzica','pin()'))}
function stock(){panel('Magazyn · '+p.m+' monet',box('Mieszkańcy: '+pop()+' · Dzień '+(1+Math.floor(p.min/1440))+' · '+time()+'<br>Energia: '+units(10)*50+' · Woda: '+units(9)*50+'<br>Parki: '+units(13)+' · Szkoły: '+units(12)+'<br>Limit na surowiec: '+cap())+['Drewno','Kamień','Cegły','Metal','Żywność'].map((s,i)=>{let k=['w','s','k','metal','f'][i];return row(s+' '+p[k]+btn('+10 · 25 🪙',"buy('"+k+"')"))}).join('')+btn('Powiększ teren · 250 🪙','expand()'))}
function buy(k){if(p.m<25||p[k]+10>cap())return toast('Za mało monet lub miejsca');p.m-=25;p[k]+=10;save();stock()}
function expand(){if(p.m<250||p.radius>=47)return toast('Nie można powiększyć');p.radius+=5;p.m-=250;save();city()}
function quests(){let n=p.h.filter(h=>h.ok).length;panel('Zadania · '+p.xp+' XP',[[n,5,'Pierwsze 5 dobrych odpowiedzi'],[units(1),3,'Małe domy'],[pop(),50,'Mieszkańcy'],[n,67,'Sekret 67'],[units(12),1,'Pierwsza szkoła'],[n,500,'Odblokuj zamek'],[n,1000,'Odblokuj kosmodrom']].map(([x,y,s],i)=>box(s+' · '+x+'/'+y+'<progress max="'+y+'" value="'+x+'"></progress>'+(p.badges.includes(i)?'★ Zdobyto':x>=y?btn('Odbierz 50 monet','award('+i+')','gold'):''))).join(''))}
function award(i){if(!p.badges.includes(i)){p.badges.push(i);p.m+=50;save();beep();quests()}}
let W,H,u,oy
const pos=(x,y)=>[W/2+(x-cx-y+cy)*u,oy+(x-cx+y-cy)*u/2],water=(x,y)=>x===55+Math.round(Math.sin(y*.34)*1.5),inside=(x,y)=>Math.max(Math.abs(x-50),Math.abs(y-50))<=p.radius
function at(x,y){return p.b.find(([i,a,b])=>x>=a&&y>=b&&x<a+size(i)&&y<b+size(i))}
function poly(points,c){ctx.beginPath();points.forEach(([x,y])=>ctx.lineTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill()}
function dot(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
function diamond(x,y,c){poly([[x-u,y],[x,y-u/2],[x+u,y],[x,y+u/2]],c)}
function sprite(i,x,y,d){if(!img.naturalWidth)return;let a=img.width/4,b=img.height/4;ctx.drawImage(img,(i%4)*a+2,Math.floor(i/4)*b+2,a-4,b-4,x-d/2,y-d*.78,d,d)}
function draw(t=0){if(!p)return;W=innerWidth;H=innerHeight;let ratio=Math.min(2,devicePixelRatio);if(canvas.width!==Math.floor(W*ratio)||canvas.height!==Math.floor(H*ratio)){canvas.width=W*ratio;canvas.height=H*ratio}ctx.setTransform(ratio,0,0,ratio,0,0)
u=Math.max(42,Math.min(W/9,H/7,85))*zoom;oy=H*(mode&&H>520?.39:.54)
let objs=[],r=Math.ceil((W+H*2)/u)+3
for(let x=Math.floor(cx-r);x<cx+r;x++)for(let y=Math.floor(cy-r);y<cy+r;y++){
let [a,b]=pos(x,y);if(a<-u||a>W+u||b<-u||b>H+2*u)continue
let seed=Math.abs(Math.sin(x*217+y*531)),wet=water(x,y),own=inside(x,y)
diamond(a,b,wet?'#35b9c9':!own?'#619953':seed>.75?'#aeda64':'#a5d461')
ctx.strokeStyle=mode?'#fffff088':wet?'#35b9c9':'#90c354';ctx.stroke()
if(wet){ctx.fillStyle='#baf9ff';ctx.fillRect(a-u*.3+Math.sin(t/900+seed*9)*u*.2,b,u*.32,1.8)}
else if(!at(x,y)&&(!own||seed<.18)){objs.push([b,()=>{let d=u*(own?.34:.53);ctx.fillStyle='#72442d';ctx.fillRect(a-d*.1,b-d,d*.2,d);dot(a,b-d,d*.64,'#24864c');dot(a-d*.12,b-d*1.25,d*.52,'#67b640');dot(a-d*.2,b-d*1.47,d*.29,'#acd853')}])}
else{dot(a+seed*u*.3,b,u*.024,'#f9eb98');dot(a-seed*u*.35,b+3,u*.025,'#7bb549')}}
for(let [i,x,y,l] of p.b){let s=size(i),[a,b]=pos(x+(s-1)/2,y+(s-1)/2)
if(i===16){diamond(a,b,'#d7c6a9');dot(a,b,2,'#fff');continue}
objs.push([b,()=>{ctx.fillStyle='#24432e44';ctx.beginPath();ctx.ellipse(a,b,u*.77*s,u*.32*s,0,0,7);ctx.fill();sprite(i,a,b,u*s*(1.45+l*.05));if(l>1){dot(a,b-1.1*u*s,10,'#124651');ctx.fillStyle='white';ctx.fillText(l,a-3,b-1.1*u*s+3)}}])}
objs.sort((a,b)=>a[0]-b[0]).forEach(o=>o[1]())
if(mark&&mode){let [x,y]=mark,s=size(sel),c=invalid()?'#f0444499':'#00e887aa';ctx.globalAlpha=.75;for(let i=0;i<s;i++)for(let j=0;j<s;j++)diamond(...pos(x+i,y+j),c);if(sel!==16)sprite(sel,...pos(x+(s-1)/2,y+(s-1)/2),u*s*1.5);ctx.globalAlpha=1}
if(p.min%1440>=1200||p.min%1440<300){ctx.fillStyle='#24367555';ctx.fillRect(0,0,W,H)}}
setInterval(()=>{if(screen==='city'||screen==='shop')draw(performance.now())},150)
function scale(f){zoom=Math.max(.4,Math.min(2,zoom*f));draw()}
let fingers=new Map(),drag=false,dist=()=>{let [a,b]=[...fingers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e);drag=fingers.size>1}
canvas.onpointermove=e=>{let old=fingers.get(e.pointerId);if(!old)return;let d=fingers.size>1?dist():0,dx=e.x-old.x,dy=e.y-old.y;if(!drag&&Math.hypot(dx,dy)<5)return;drag=true;fingers.set(e.pointerId,e);if(d)return scale(dist()/d)
let clamp=v=>Math.min(50+p.radius,Math.max(50-p.radius,v));cx=clamp(cx-(dx/2+dy)/u);cy=clamp(cy+(dx/2-dy)/u);draw()}
canvas.onpointercancel=()=>fingers.clear()
canvas.onwheel=e=>scale(e.deltaY<0?1.1:.91)
canvas.onpointerup=e=>{fingers.delete(e.pointerId);if(drag){p.cam=[cx,cy,zoom];save();return}
let x=Math.round(cx+((e.x-W/2)/2+e.y-oy)/u),y=Math.round(cy+((W/2-e.x)/2+e.y-oy)/u);if(mode){mark=[x,y];draw();$('#msg').textContent=invalid()||'Tu możesz budować';return}let b=at(x,y);if(b)info(b);else shop(1,[x,y])}
function cost(i){return [price[i],i&&i<16&&i!==4?5:0,i>1&&i<16&&i!==5?3:0]}
function invalid(){if(!mark)return 'Dotknij pola na mapie';let [x,y]=mark,s=size(sel),road=false
for(let a=x;a<x+s;a++)for(let b=y;b<y+s;b++){if(!inside(a,b))return 'Poza terenem';if(water(a,b)&&sel!==16)return 'Tutaj jest rzeka';let o=at(a,b);if(o&&o!==source)return 'Pole zajęte'
for(let [i,j] of [[1,0],[0,1],[-1,0],[0,-1]]){let v=at(a+i,b+j);if(v&&v!==source&&(v[0]===16||sel===16&&!v[0]))road=true}}
if(!road&&sel!==13)return 'Wybierz pole przy drodze'
if(sel>=14&&sel<=15&&!p.badges.includes(sel-9))return 'Najpierw zdobądź odznakę ★'
let [m,w,k]=cost(sel);if(!source&&(p.m<m||p.w<w||p.s<k))return 'Brakuje monet lub surowców';return ''}
function shop(i,m=null,b=null){mode='shop';sel=i;mark=m;source=b;let [a,w,s]=cost(i)
show('shop','<div class="top">'+btn('🪙 '+p.m+'　🪵 '+p.w+'　🪨 '+p.s,'city()','dark')+btn('✕','city()')+'</div><section class="shop"><div class="bar"><b>'+names[i]+'</b><small>'+(b?'Przenieś':a+' 🪙 · '+w+' 🪵 · '+s+' 🪨')+'</small></div>'+(b?'':'<div class="rail">'+[1,16,4,5,8,2,3,6,7,9,10,11,12,13,14,15].map(j=>btn((j===16?'<span class="sprite" style="background:none;font-size:42px">▦</span>':'<span class="sprite" style="background-position:'+j%4*100/3+'% '+Math.floor(j/4)*100/3+'%"></span>')+names[j],'shop('+j+',mark)',i===j?'pick':'')).join('')+'</div>')+row('<small id="msg">'+(invalid()||'Tu możesz budować')+'</small>'+btn(b?'Przenieś':'Zbuduj','build()','gold'))+'</section>');if($('.pick'))$('.pick').scrollIntoView({block:'nearest',inline:'center'});draw()}
function build(){let err=invalid();if(err)return toast(err);if(source){source[1]=mark[0];source[2]=mark[1]}else{let [a,w,s]=cost(sel);p.m-=a;p.w-=w;p.s-=s;p.b.push([sel,...mark,1]);p.xp+=5}save();beep();if(sel===16&&!source)shop(16);else city()}
function info(b){let i=b[0],n=p.b.indexOf(b);panel(names[i],box('Poziom '+b[3]+' · '+size(i)+' × '+size(i))+(i&&i!==16&&b[3]<5?btn('Ulepsz · '+b[3]*100+' 🪙','upgrade('+n+')','gold'):'')+(i&&i!==16?btn('Przenieś','shop('+i+',null,p.b['+n+'])'):'')+(i?btn('Wyburz','removeB('+n+')','warn'):'')+btn('Wróć','city()'))}
function upgrade(n){let b=p.b[n];if(p.m<b[3]*100)return toast('Brakuje monet');p.m-=b[3]++*100;save();city()}
function removeB(n){let [i]=p.b[n];if(i===16){
let roads=p.b.filter((b,j)=>b[0]===16&&j!==n),reached=[p.b.find(b=>b[0]===0)]
const touch=(a,b)=>{let x=a[1]-b[1],y=a[2]-b[2],m=size(a[0]),r=size(b[0]);return (x===r||x===-m)&&y<r&&y> -m||(y===r||y===-m)&&x<r&&x> -m}
for(let a of reached)for(let b of roads)if(!reached.includes(b)&&touch(a,b))reached.push(b)
if(reached.length<=roads.length||p.b.some(b=>![0,13,16].includes(b[0])&&!roads.some(a=>touch(a,b))))return toast('Ta droga jest potrzebna!')
}if(!confirm('Wyburzyć budynek? Zwrot 50% ceny podstawowej.'))return;let [a,w,s]=cost(i);p.m+=Math.floor(a/2);p.w+=Math.floor(w/2);p.s+=Math.floor(s/2);p.b.splice(n,1);save();city()}
const modes=['Trening','Mnożenie','Dzielenie','Tryb mieszany','Poprawa błędów','Na czas','Sprawdzian','Wyzwanie dnia','Pełna tabliczka'],lengths=[5,10,20,50,100,200,Infinity]
function task(id,type=id>=100?1:0){let a=Math.floor(id%100/10)+1,b=id%10+1,c=a*b,d=1+rnd(10),e=1+rnd(10),f=rnd(2)?c:c+1
let [text,val]=[[a+' × '+b,c],[c+' ÷ '+a,b],[a+' × ? = '+c,b],['? ÷ '+a+' = '+b,c],[c+' ÷ ? = '+b,a],[a+' × '+b+' ☐ '+d+' × '+e,c>d*e?'>':c===d*e?'=':'<'],[a+' × '+b+' = '+f,f===c?'Tak':'Nie'],[a+' × '+b+' ÷ '+b,a]][type]
return {id,a,b,c,type,text,val,tries:0,hint:false,seconds:0}}
function setup(){if(p.q)return quiz();panel('Trening', '<label>Tryb<select id="kind" onchange="options()">'+opt(modes,0)+'</select></label><label id="count">Liczba zadań<select id="len">'+opt([5,10,20,50,100,200,'Bez limitu'],0)+'</select></label><label id="tab">Tabliczka<select id="table">'+opt(['Wszystkie',1,2,3,4,5,6,7,8,9,10],0)+'</select></label><label>Odpowiedzi<select id="choice">'+opt(['Wpisuję wynik','Wybieram z 4 odpowiedzi'],0)+'</select></label><small id="desc">Mnożenie i dzielenie</small>'+btn('Start','begin()','gold')+btn('Mapa wiedzy','stats(0)'))}
function options(){let k=+$('#kind').value;$('#count').hidden=k>=7;$('#tab').hidden=k>=7;$('#desc').textContent=['Mnożenie i dzielenie','Tylko mnożenie','Tylko dzielenie','Osiem rodzajów zadań','Powtórka trudnych przykładów','15 sekund na zadanie','Jedna próba. Wyniki na końcu.','10 zadań · raz dziennie','200 zadań bez powtórzeń'][k]}
function begin(single){let k=single==null?+$('#kind').value:0,t=k>=7||single!=null?0:+$('#table').value
if(k===7&&p.daily===day())return toast('Wyzwanie już ukończone!')
let pool=single!=null?[single]:Array.from({length:200},(_,i)=>i).filter(i=>(k===8||p.cfg.tables.split(' ').includes(String(task(i).a)))&&(!t||t===task(i).a)&&(k!==1||i<100)&&(k!==2||i>=100))
if(k===4)pool=pool.filter(i=>p.h.some(h=>h.id===i&&!h.ok))
if(!pool.length)return toast('Brak zadań dla tego wyboru')
for(let i=pool.length-1;i;i--){let j=rnd(i+1);[pool[i],pool[j]]=[pool[j],pool[i]]}
p.q={k,pool,N:single!=null?5:k===8?200:k===7?10:lengths[$('#len').value]||999999,choice:single==null&&+$('#choice').value===1,done:0,first:0,streak:0,gain:0,loss:0,errors:[],due:[]};next()}
function next(){let q=p.q;if(q.done>=q.N)return finish(true)
let list=q.pool.filter(i=>i!==q.last);if(!list.length)list=q.pool
let id=list[rnd(list.length)],due=q.due.find(x=>x.n<=q.done&&x.id!==q.last)
if(q.k===8)id=q.pool[q.done];else if(due&&q.k!==6){id=due.id;q.due.splice(q.due.indexOf(due),1)}
else if(q.k!==6){let z=historyTable(),r=rnd(10),a=list.filter(i=>r<4?z[i].n&&z[i].good/z[i].n<.85:r<7?z[i].n<3:r<9?true:z[i].n&&z[i].good/z[i].n>=.85);if(a.length)id=a[rnd(a.length)]}
let t=q.t=task(id,q.k===3?rnd(8):undefined);q.last=id
if(q.choice&&typeof t.val==='number'){let a=new Set([t.val]);while(a.size<4)a.add(Math.max(0,t.val+rnd(15)-7));t.opts=[...a].sort(()=>Math.random()-.5)}
save();quiz()}
function coins(n){let q=p.q;n=Math.max(-p.m,n);p.m+=n;if(n>=0)q.gain+=n;else q.loss-=n;return n}
function quiz(){let q=p.q,t=q.t,opts=t.type===5?['<','=','>']:t.type===6?['Tak','Nie']:t.opts
show('quiz','<div class="veil"><section class="panel quiz"><div><div class="bar"><b>'+modes[q.k]+'</b>'+btn('Ⅱ','pause()')+'</div><div class="bar">'+(q.done+1)+' / '+(q.N===Infinity?'∞':q.N)+'<span id="clock"></span><b>'+(q.k===6?'':'🪙 '+p.m+' · 🔥 '+q.streak)+'</b></div><progress max="'+q.N+'" value="'+q.done+'"></progress><div class="expr">'+t.text+([0,1,7].includes(t.type)?' = ?':'')+'</div><center id="feedback" class="warn">'+(t.tries>=3?'Wpisz poprawną odpowiedź: '+t.val:t.tries?'Spróbuj jeszcze raz!':'')+'</center>'+(t.hint?box(t.a+' × '+t.b+' = '+t.c+'<br>'+Array(t.a).fill('●'.repeat(t.b)).join('<br>')):'')+'</div><div class="stack">'+(opts?'<div class="grid">'+opts.map(v=>btn(v,"answer('"+v+"')",'teal')).join('')+'</div>':'<input readonly aria-label="Wynik" id="ans" style="text-align:center;font-size:26px"><div class="keys">'+[1,2,3,4,5,6,7,8,9,'⌫',0,'OK'].map(v=>btn(v,"keypad('"+v+"')",v==='OK'?'gold':'')).join('')+'</div>')+row((t.tries>=2&&!t.hint&&t.tries<3?btn('Pomoc −'+p.cfg.hint,'hint()'):'')+btn('Pomiń','answer(null)')+('speechSynthesis' in window?btn('🔊','speak()'):''))+'</div></section></div>')
start=Date.now();if(q.k===5){timer=setInterval(()=>{let s=15-Math.floor(t.seconds+(Date.now()-start)/1000);$('#clock').textContent=s+' s';if(s<=0)answer(null)},200)}}
function speak(){let u=new SpeechSynthesisUtterance(p.q.t.text.replace('×','razy').replace('÷','podzielić przez').replace('?','ile'));u.lang='pl-PL';speechSynthesis.cancel();speechSynthesis.speak(u)}
function elapsed(){let t=p.q.t;t.seconds+=(Date.now()-start)/1000;start=Date.now()}
function hint(){elapsed();p.q.t.hint=true;coins(-p.cfg.hint);save();quiz()}
function pause(){elapsed();save();panel('Pauza',btn('Wróć do zadań','quiz()','gold')+btn('Zapisz i wróć do miasta','city()')+btn('Zakończ teraz','finish(false)'),'quiz()')}
function keypad(v){if(screen!=='quiz'||!$('#ans'))return;let a=$('#ans');if(v==='OK'){if(a.value)answer(+a.value)}else if(v==='⌫')a.value=a.value.slice(0,-1);else if(a.value.length<3)a.value+=v}
document.onkeydown=e=>{if(screen!=='quiz'||e.repeat)return;if(e.key==='Escape')pause();else if(/^[0-9]$/.test(e.key)||['Enter','Backspace'].includes(e.key)){e.preventDefault();keypad(e.key==='Enter'?'OK':e.key==='Backspace'?'⌫':e.key)}}
function answer(v){if(screen!=='quiz'||Date.now()<lock)return;lock=Date.now()+180;elapsed()
let q=p.q,t=q.t,ok=String(v)===String(t.val),exam=q.k===6,n=0
if(t.tries>=3&&!ok&&v!==null)return toast('Poprawny wynik: '+t.val)
if(t.tries<3){if(ok){q.streak=t.tries?0:q.streak+1;n=coins(p.cfg.pay[t.tries]+(!t.tries&&t.seconds<3?p.cfg.fast:0)+({5:10,10:25,20:60}[q.streak]||0));advance([60,30,15][t.tries]);p.xp+=1;if(!t.tries)q.first++}
else{q.streak=0;n=coins(-p.cfg.fine);if(!t.tries){q.errors.push(t.text+' → '+t.val);q.due.push({id:t.id,n:q.done+4+rnd(3)})}t.tries++}
p.h.push({at:Date.now(),id:t.id,text:t.text,val:v,correct:t.val,ok,sec:+t.seconds.toFixed(1),n})
if(!exam){beep(ok);toast((ok?'Brawo! +':'Błąd ')+n+' 🪙')}
if(!ok&&!exam&&v!==null){save();return quiz()}}
q.done++;next()}
function finish(full){let q=p.q;if(full&&q.N===20)coins(30+(q.first===20?50:0));if(full&&q.k===7&&p.daily!==day()){coins(100);p.daily=day()}
p.q=null;save();panel('Podsumowanie',box('Za pierwszym razem: '+q.first+' / '+q.done+'<h1>'+Math.round(100*q.first/(q.done||1))+'%</h1>')+box('Nagrody +'+q.gain+' · Kary −'+q.loss+'<h2>Razem: '+(q.gain-q.loss)+' 🪙</h2>')+(q.errors.length?box('Do powtórzenia<br>'+q.errors.join('<br>')):'')+btn('Wróć do miasta','city()','gold')+btn('Trenuj dalej','setup()'))}
function historyTable(){let a=Array.from({length:200},()=>({n:0,good:0,s:0}));for(let h of p.h){let v=a[h.id];v.n++;v.good+=+h.ok;v.s+=h.sec}return a}
function stats(k){let z=historyTable();panel('Mapa wiedzy',row(btn('Mnożenie','stats(0)',!k?'teal':'')+btn('Dzielenie','stats(1)',k?'teal':''))+'<small>Wiersz = '+(k?'dzielnik':'pierwszy czynnik')+' · Kolumna = '+(k?'wynik':'drugi czynnik')+'</small><div class="map">'+z.slice(k*100,k*100+100).map((v,i)=>{let r=v.good/v.n,t=task(i+100*k);return '<button style="background:'+(!v.n?'#e1e6e5':r<.5?'#ff8b76':r<.7?'#ffc278':r<.85?'#ffeb86':r<.95?'#a1db87':'#58cca0')+'" onclick="detail('+(i+k*100)+')">'+(r>=.95&&v.n>=5&&v.s/v.n<3?'★':k?t.c:t.val)+'</button>'}).join('')+'</div><small>Szary — brak prób · czerwony — do powtórki · zielony — świetnie! Dotknij pola, aby zobaczyć szczegóły.</small>')}
function detail(i){let z=historyTable()[i];panel(task(i).text,box('Poprawne odpowiedzi: '+z.good+' / '+z.n+' · '+(z.s/(z.n||1)).toFixed(1)+' s')+(!p.q?btn('Ćwicz 5 razy','begin('+i+')','gold'):btn('Wznów trening','quiz()')),'stats('+Math.floor(i/100)+')')}
let attempts=0,until=0
function pin(){panel(data.pin?'Введите PIN':'Задайте PIN родителя','<input type="password" maxlength="6" inputmode="numeric" id="pass" placeholder="6 цифр">'+btn('Продолжить','verify()','teal')+'<small>PIN ограничивает доступ к меню на этом устройстве. Запомните его.</small>',p?'city()':'home()')}
async function verify(){if(Date.now()<until)return toast('Повторите через минуту');let a=$('#pass').value;if(!/^\d{6}$/.test(a))return toast('Введите 6 цифр');let hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key+a)))).join('-');if(data.pin&&data.pin!==hash){if(++attempts>=5){attempts=0;until=Date.now()+60000}return toast('Неверный PIN')}data.pin=hash;save();parentPage(Math.max(0,data.profiles.indexOf(p)))}
function parentPage(i){p=data.profiles[i];let a=p?.cfg,h=p?.h||[],g=h.filter(x=>x.ok).length
panel('Для родителей',row(btn('Скачать копию','backup()')+btn('Восстановить',"document.getElementById('imp').click()"))+(db?btn('Локальные копии','copies()'):'')+'<input hidden id="imp" type="file" onchange="restore(this)">'+(p?'<select onchange="parentPage(+this.value)">'+opt(data.profiles.map(x=>esc(x.name)),i)+'</select>'+box('Попыток: '+h.length+' · Верных: '+g+' · '+Math.round(g*100/(h.length||1))+'%<br>В среднем '+(h.reduce((s,x)=>s+x.sec,0)/(h.length||1)).toFixed(1)+' с<br>Повторить: '+historyTable().map((x,j)=>[x,j]).filter(([x])=>x.good<x.n).sort(([a],[b])=>a.good/a.n-b.good/b.n).slice(0,5).map(([,j])=>task(j).text).join(', '))+btn('История ответов · CSV','csv()')+'<label>Таблицы через пробел<input id="tabs" value="'+esc(a.tables)+'"></label><div class="grid">'+['За 1-ю попытку','За 2-ю попытку','За 3-ю попытку','Штраф за ошибку','Цена подсказки','Бонус за скорость'].map((l,j)=>'<label>'+l+'<input type="number" min="0" max="100" id="v'+j+'" value="'+[...a.pay,a.fine,a.hint,a.fast][j]+'"></label>').join('')+'</div>'+btn('Сохранить','prefs()','teal')+btn('Удалить профиль','del('+i+')','warn'):'')+btn('К профилям','home()'),'home()','parent');timer=setTimeout(home,300000)}
function prefs(){let t=$('#tabs').value.trim().split(/\s+/),v=Array.from({length:6},(_,i)=>+$('#v'+i).value);if(t.some(x=>!/^([1-9]|10)$/.test(x))||v.some(x=>!Number.isInteger(x)||x<0||x>100))return toast('Проверьте значения');p.cfg={tables:t.join(' '),pay:v.slice(0,3),fine:v[3],hint:v[4],fast:v[5]};save();toast('Сохранено')}
function del(i){if(confirm('Удалить профиль?')&&confirm('Весь прогресс будет удалён. Продолжить?')){data.profiles.splice(i,1);save();home()}}
async function copies(){
let tx=db.transaction('game'),items=await Promise.all(Array.from({length:10},(_,i)=>new Promise(resolve=>{let r=tx.objectStore('game').get('copy'+i);r.onsuccess=()=>resolve(r.result);r.onerror=()=>resolve(null)})))
window.snaps=items.filter(Boolean).sort((a,b)=>b.at-a.at)
panel('Копии на устройстве','<small>Выберите дату, чтобы скачать файл. Для восстановления загрузите его в панели родителя.</small>'+window.snaps.map((x,i)=>btn(new Date(x.at).toLocaleString('ru')+' · '+x.profiles.length+' проф.','backup('+i+')')).join(''),'parentPage(Math.max(0,data.profiles.indexOf(p)))')
}
function download(name,str){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([str]));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
function backup(i){download('Miasto-'+Date.now()+'.mm67',JSON.stringify({version:1,profiles:i==null?data.profiles:window.snaps[i].profiles},(k,v)=>v===Infinity?'unlimited':v))}
async function restore(input){try{let obj=JSON.parse(await input.files[0].text(),(k,v)=>k==='N'&&v==='unlimited'?Infinity:v);if(obj.version!==1||!Array.isArray(obj.profiles))throw Error()
for(let x of obj.profiles){if(!Array.isArray(x.badges)||!x.badges.every(Number.isInteger)||!Number.isInteger(x.radius)||x.radius<7||x.radius>47||!['m','w','s','metal','f','k','min','xp'].every(k=>Number.isSafeInteger(x[k])&&x[k]>=0)||typeof x.city!=='string'||!Array.isArray(x.cfg?.pay)||![...x.cfg.pay,x.cfg.fine,x.cfg.hint,x.cfg.fast].every(Number.isInteger)||typeof x.cfg.tables!=='string'||x.q&&(!Array.isArray(x.q.pool)||!x.q.pool.every(Number.isInteger)||!Number.isInteger(x.q.done)||!Number.isInteger(x.q.k)||!Array.isArray(x.q.errors)||!x.q.errors.every(e=>typeof e==='string'&&!/[<>&]/.test(e))||!x.q.t||!Number.isInteger(x.q.t.id)||!Number.isInteger(x.q.t.type)||!Number.isInteger(x.q.N)&&x.q.N!==Infinity||x.q.t.opts&&!x.q.t.opts.every(Number.isInteger)||!Number.isInteger(x.q.streak)||!Number.isInteger(x.q.gain)||!Number.isInteger(x.q.loss)||!Number.isInteger(x.q.first)))throw Error()
if(x.q){let t=x.q.t;if(typeof t.text!=='string'||!/^[0-9 ×÷?=☐]+$/.test(t.text))throw Error();if(![t.a,t.b,t.c].every(Number.isInteger)||!/^([0-9]+|Tak|Nie|[<>=])$/.test(t.val))throw Error();}
if(!Array.isArray(x.b)||!Array.isArray(x.h)||typeof x.name!=='string'||!x.cfg||x.b.some(b=>!b.every(Number.isFinite))||!Number.isFinite(x.m))throw Error()}
if(confirm('Добавить профили из копии? Текущие профили сохранятся.')){data.profiles.push(...obj.profiles);save();home()}}catch{toast('Не удалось прочитать файл')}}
function csv(){download('wyniki.csv','\ufeffData;Zadanie;Odpowiedź;Wynik;Sekundy;Monety\n'+p.h.map(x=>[new Date(x.at).toLocaleString('pl'),x.text,x.val,x.correct,x.sec,x.n].join(';')).join('\n'))}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&screen==='quiz')pause()})
if(location.protocol!=='file:'&&'serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>toast('Tryb offline niedostępny'))
boot()
