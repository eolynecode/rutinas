(() => {
const {DAYS,TYPE,DEF,GROUPS,plan,mins,fmt,mmss,clamp}=R;
const $=id=>document.getElementById(id);
const SKEY='rm.state.v1',LKEY='rm.log.v1',VKEY='rm.live.v1',PKEY='rm.prog.v1';
const VERSION='14 · 24 dic 2026';
/* Dentro de la app de Android existe este puente (rutinas-android/nativo.js); en la web es undefined */
const NATIVO=window.NATIVO;
const DEMO=/^#demo(\d*)$/.exec(location.hash),DF=DEMO?(+DEMO[1]||1):1;
const IOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(/mac/i.test(navigator.platform)&&navigator.maxTouchPoints>1);
const STANDALONE=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true||!!NATIVO;
const FEEL=['','Fácil','Bien','Duro','Muy duro'];
const MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const TOGS=[['jogWarm','Trote en el calentamiento'],['runs','Incluir días de trote']];

const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const p2=n=>String(n).padStart(2,'0');
const dstr=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const dparse=s=>{const[y,m,d]=String(s).split('-').map(Number);return new Date(y,m-1,d)};
const monday=s=>{const d=typeof s==='string'?dparse(s):new Date(s);d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return dstr(d)};
const short=s=>{const d=dparse(s);return d.getDate()+' '+MES[d.getMonth()]};
const km2=m=>(m/1000).toFixed(2).replace('.',',');
const paceStr=s=>!isFinite(s)||s<=0||s>=3600?'–:––':mmss(s);
const load=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch(e){return d}};
const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};

function toast(m){let t=$('toast');if(!t){t=document.createElement('div');t.id='toast';t.setAttribute('role','status');t.style.cssText='position:fixed;left:16px;right:16px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:3000;background:#1a1a1d;color:#fff;padding:12px 16px;border-radius:12px;font-weight:500;text-align:center;box-shadow:0 4px 16px rgba(0,0,0,.3)';document.body.appendChild(t)}t.textContent=m;t.hidden=false;clearTimeout(t._h);t._h=setTimeout(()=>t.hidden=true,3500)}

/* Sonido, voz y pantalla encendida */
let ac=null;
function unlockAudio(){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume?.()}catch(e){ac=null}}
function beep(f,len){try{if(!ac)return;const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;o.connect(g);g.connect(ac.destination);g.gain.setValueAtTime(.25,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+len);o.start();o.stop(ac.currentTime+len)}catch(e){}}
function say(t){if(NATIVO){if($('voice').checked)NATIVO.decir(t);return}try{if(!$('voice').checked||!window.speechSynthesis)return;const u=new SpeechSynthesisUtterance(t);u.lang='es-ES';const v=speechSynthesis.getVoices().find(v=>/^es/i.test(v.lang));if(v)u.voice=v;speechSynthesis.speak(u)}catch(e){}}
/* Vibración: Android usa vibrate; iPhone (iOS 18+) usa el truco del interruptor nativo */
let hapt=null;
function buzz(p=15){try{if(navigator.userActivation&&!navigator.userActivation.hasBeenActive)return;if(navigator.vibrate){navigator.vibrate(p);return}if(IOS){if(!hapt){hapt=document.createElement('label');hapt.hidden=true;hapt.innerHTML='<input type="checkbox" switch>';document.body.appendChild(hapt)}hapt.click()}}catch(e){}}
const sayTime=s=>{s=Math.round(s);const m=Math.floor(s/60),x=s%60;return(m?m+(m===1?' minuto':' minutos'):'')+(m&&x?' ':'')+(x?x+' segundos':'')};
const WL=NATIVO?{on(){NATIVO.pantalla(true)},off(){NATIVO.pantalla(false)}}:{lock:null,async on(){try{if('wakeLock' in navigator&&!this.lock){this.lock=await navigator.wakeLock.request('screen');this.lock.addEventListener('release',()=>this.lock=null)}}catch(e){}},off(){try{this.lock?.release()}catch(e){}this.lock=null}};

/* Estado */
const NUEVO=localStorage.getItem(SKEY)===null;
let state=load(SKEY,{}),week=[],LOG=load(LKEY,{}),PROG=load(PKEY,{});

/* Progresión de cargas: recuerda lo que hiciste en cada ejercicio y propone el siguiente paso */
const kg=w=>String(Math.round(w*10)/10).replace('.',',')+' kg';
const incOf=(x,w)=>x.inc==='m'?(w<8?1:2):2.5;
function sugg(n,x){const p=PROG[n];return x.t==='s'?{s:p?.s||x.base}:{r:p?.r||x.lo,w:x.w?(p?.w??null):null}}
function suggTxt(n,x){const g=sugg(n,x);return x.t==='s'?g.s+' s':(g.w?kg(g.w)+' × ':'')+g.r+' rep.'}
function progress(n,x,sets,rate){
 const p=PROG[n]||{},cur=sugg(n,x),o={...p};
 if(x.t==='s'){o.s=Math.max(10,cur.s+(rate==='f'?5:rate==='d'?-5:0))}
 else{
  const reps=sets.map(s=>s.r||0),min=Math.min(...reps),w=sets[sets.length-1].w??null;
  const tgt=Math.max(cur.r,min),hit=min>=cur.r,up=rate==='f'?2:1;
  o.w=x.w?w:null;o.r=tgt;
  if(rate==='d'&&!hit){if(o.w&&min<x.lo){o.w=Math.max(0,o.w-incOf(x,o.w))||null;o.r=x.lo}else o.r=Math.max(1,min)}
  else if(rate==='f'||rate==='j'||(!rate&&hit)){
   if(tgt<x.hi)o.r=Math.min(x.hi,tgt+up);
   else if(o.w){o.w=o.w+incOf(x,o.w);o.r=x.lo}
   else o.r=Math.min(60,tgt+up);
  }
 }
 const d=dstr(new Date());o.d=d;o.rate=rate||'';
 o.h=[...(p.h||[]),{d,w:o.w??null,r:o.r??null,s:o.s??null}].slice(-30);
 PROG[n]=o;
}
const saveProg=()=>store(PKEY,PROG);
if(!LOG||typeof LOG!=='object')LOG={};
state={...state,s:{...DEF,...(state.s||{})},seed:state.seed||Math.floor(Math.random()*1e9),done:state.done||{},sel:null};
if(NUEVO)state.wel=0; // 0 = bienvenida pendiente; quien ya usaba la app no la ve
const sig=()=>JSON.stringify(state.s)+state.seed;
const save=()=>store(SKEY,state);
function saveLog(){if(!store(LKEY,LOG))toast('No queda espacio. Haz una copia de seguridad y borra rutas antiguas.')}

/* Actividades con GPS. max: m/s a partir de los que un salto se considera error; sp: km por parcial */
const ACT={
 run:{chip:'Carrera',go:'Empezar a correr',end:'Carrera terminada',free:'Carrera libre',max:9,sp:1,gpx:'running'},
 walk:{chip:'Caminata',go:'Empezar a caminar',end:'Caminata terminada',free:'Caminata',max:9,sp:1,gpx:'walking'},
 bike:{chip:'Bicicleta',go:'Empezar a pedalear',end:'Salida terminada',free:'Salida en bici',max:25,sp:5,kmh:true,gpx:'cycling'}};
const actOf=e=>ACT[e.act]||ACT.run;
const label=e=>e.warm||(e.km!=null||e.act?actOf(e).chip:TYPE[e.type]||'');
/* s = segundos por km. En bici se muestra velocidad en vez de ritmo */
const speed=(s,A)=>A.kmh?(isFinite(s)&&s>0?(3600/s).toFixed(1).replace('.',','):'–'):paceStr(s);

/* Pestañas */
const VIEWS=['plan','warm','lib','run','prog'];
let view='plan';
const scrollMem={};
function show(v){
 if(v===view&&v!=='run'){$('main').scrollTo({top:0,behavior:'smooth'});return}
 scrollMem[view]=$('main').scrollTop;
 view=v;
 for(const b of document.querySelectorAll('.tabs button'))b.setAttribute('aria-selected',String(b.dataset.v===v));
 for(const s of VIEWS)$('v-'+s).hidden=s!==v;
 $('ttl').textContent={plan:'Tu plan',warm:'Calentar',lib:'Ejercicios',run:T.title||'Actividad',prog:'Perfil'}[v];
 $('main').scrollTop=scrollMem[v]||0;
 if(v==='run'){initMap();startWatch();requestAnimationFrame(()=>map.wake())}
 else if(!T.on)stopWatch();
 if(v==='prog'){ringF=0;renderHist()}
 if(v==='warm')renderWarm();
 if(v==='plan'&&!T.on)renderDetail();
 if(v==='lib'&&!$('libgrid').firstChild)renderLib();
 if(v==='lib')renderMine();
 $('cfgb').hidden=v!=='plan';
}
document.querySelector('.tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b)show(b.dataset.v)});

/* Capas (temporizador, fichas): el botón atrás de Android y el gesto atrás las cierran */
const OV=[];
function ovOpen(id){if(OV.includes(id))return;OV.push(id);try{history.pushState({ov:id},'')}catch(e){}}
function ovDo(id){const i=OV.lastIndexOf(id);if(i>=0)OV.splice(i,1);({player:closePlayer,entry:closeEntry,demo:closeDemo,cfgs:closeCfg,mines:closeMine,fest:FIESTA.cierra,wel:closeWel})[id]()}
function ovClose(id){if(OV[OV.length-1]===id&&history.state?.ov===id)history.back();else ovDo(id)}
addEventListener('popstate',()=>{
 const id=OV[OV.length-1];if(!id)return;
 if(id==='entry'&&draft){try{history.pushState({ov:id},'')}catch(e){}toast('Guarda o descarta la actividad');return}
 if(id==='wel'&&welI>0){try{history.pushState({ov:id},'')}catch(e){}welGo(welI-1,-1);return}
 ovDo(id);
});

/* Plan */
const MAIN=['goal','days','min'];
function renderForm(){
 const fs=g=>`<fieldset><legend>${g.l}</legend><div class="seg">${g.o.map(([v,t])=>`<input type="radio" name="${g.k}" id="${g.k}-${v}" value="${v}"${state.s[g.k]==v?' checked':''}><label for="${g.k}-${v}">${t}</label>`).join('')}</div></fieldset>`;
 $('f').innerHTML=MAIN.map(k=>fs(GROUPS.find(g=>g.k===k))).join('')
 +`<details class="cfg"><summary><span>Más opciones</span><span id="moresum"></span></summary><div class="in">${GROUPS.filter(g=>!MAIN.includes(g.k)).map(fs).join('')}<div class="seg tog">${TOGS.map(([k,t])=>`<input type="checkbox" id="${k}"${state.s[k]?' checked':''}><label for="${k}">${t}</label>`).join('')}</div></div></details>`;
}
$('cfgb').addEventListener('click',()=>{$('cfgs').hidden=false;$('cfgs').scrollTop=0;ovOpen('cfgs')});
$('cfgx').addEventListener('click',()=>ovClose('cfgs'));
function closeCfg(){$('cfgs').hidden=true;$('main').scrollTop=0}
const today=()=>(new Date().getDay()+6)%7;
/* Lo hecho vale para esta semana: al empezar otra, los días vuelven a estar pendientes */
function freshWeek(){
 const wk=monday(new Date()),D=state.done;if(D.wk===wk)return;
 D.wk=wk;D.d=Object.fromEntries(Object.entries(D.d||{}).filter(([,id])=>LOG[id]&&monday(LOG[id].date)===wk));
}
/* Cambios sobre el plan generado: ejercicios sueltos y sesión adaptada a una molestia */
let base=[];
const inWeek=i=>state.care?.wk===state.done.wk&&state.care.sig===sig()&&state.care.i===i?state.care:null;
/* Un día del plan puede llevar una rutina propia. cleanN quita lo que rompería el HTML, donde se pinta el título */
const cleanN=v=>String(v||'').replace(/[<>"&]/g,'').trim().slice(0,40)||'Mi rutina';
const mineOn=i=>(state.mine||[]).find(m=>m.days?.includes(i));
const mk=m=>R.custom(m,state.s);
const src=i=>{const m=mineOn(i);return m?mk(m):base[i]};
function remake(){
 if(state.swaps?.sig!==sig())state.swaps={sig:sig(),d:{}};
 week=base.map((_,i)=>{const d=src(i);if(!d)return d;const c=inWeek(i),sw=d.mine?null:state.swaps.d[i];return(c?.on&&R.tailor(d,state.s.eq,sw,c.z,c.sw))||R.tailor(d,state.s.eq,sw)});
}
/* Zonas con molestias apuntadas en los últimos 4 días */
function sore(){
 const m={};for(const e of Object.values(LOG))if(e?.pain?.length&&Date.now()-e.ts<4*864e5)for(const z of e.pain)m[z]=Math.max(m[z]||0,e.ts);
 return ZONES.filter(z=>m[z]);
}
const nextDay=()=>{const t=today();for(let k=0;k<7;k++){const i=(t+k)%7;if(week[i]&&!(state.done.d[i]&&i>=t))return i}return-1};
const andList=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' y '+a[a.length-1];
function careHtml(i){
 const c=inWeek(i),names=z=>andList(z.map(x=>x.toLowerCase()));
 if(c?.on)return`<p class="cared">Adaptada para no cargar: ${esc(names(c.z))}.${state.done.d[i]?'':' <button class="lnk" type="button" data-care="off">Volver a la original</button>'}</p>`;
 if(state.done.d[i]||i!==nextDay())return'';
 const z=sore();if(!z.length||(c&&c.z.join()===z.join()))return'';
 const b=src(i),a=R.tailor(b,state.s.eq,b.mine?null:state.swaps.d[i],z);
 if(a===b)return'';
 const txt=!a?'Casi todo lo de esta sesión cargaría esas zonas. Lo mejor es descansar.':a.walk?`¿Cambio la carrera por una caminata suave de ${mins(a.steps)} minutos? Hazla solo si caminar no te duele.`:'¿Cambio los ejercicios que cargan esa zona y hago la sesión más suave?';
 return`<div class="notice"><p><strong>Apuntaste molestias: ${esc(names(z))}.</strong> ${txt}</p><p class="rnote">Si el dolor es fuerte o no mejora, descansa y consulta con un médico o fisioterapeuta.</p><div class="acts">${a?'<button class="btn pri" type="button" data-care="on">Adaptar sesión</button>':''}<button class="btn" type="button" data-care="no">${a?'Dejarla igual':'Entendido'}</button></div></div>`;
}
function setCare(a){
 const i=state.sel,z=a==='off'?inWeek(i).z:sore();
 state.care={wk:state.done.wk,sig:sig(),i,z,on:a==='on',sw:{}};
 remake();save();renderWeek();renderDetail();$('main').scrollTop=0;
 toast(a==='on'?'Sesión adaptada':a==='off'?'Sesión original':'De acuerdo, la dejo igual');
}
function build(){
 base=plan(state.s,state.seed);
 if(state.done?.sig!==sig())state.done={sig:sig(),wk:monday(new Date()),d:{}};
 freshWeek();remake();
 if(!(state.sel>=0&&state.sel<=6)||state.sel==null){const t=today();state.sel=t;for(let k=0;k<7;k++)if(week[(t+k)%7]){state.sel=(t+k)%7;break}}
 const G=k=>GROUPS.find(g=>g.k===k).o.find(o=>o[0]==state.s[k])[1];
 $('moresum').textContent=`${G('lvl')} · ${G('eq')}`;
 renderWeek();renderDetail();renderRem();save();
}
function renderWeek(){
 const t=today();
 $('week').innerHTML=week.map((d,i)=>{
  const ok=d&&state.done.d[i];
  return`<button type="button" class="day${d?'':' rest'}" data-i="${i}" aria-pressed="${state.sel===i}" aria-label="${DAYS[i]}${i===t?', hoy':''}: ${d?`${TYPE[d.t]}, ${d.title}${ok?', hecha':''}`:'descanso'}"><b>${i===t?'Hoy':DAYS[i].slice(0,3)}</b><span class="dot ${!d?'no':ok?'ok':'c'+d.t}">${ok?'✓':''}</span></button>`}).join('');
}
const list=b=>`<ol>${b.it.map(x=>`<li><button type="button" class="ex"${x.j!=null?` data-j="${x.j}"`:''} data-ex="${esc(x.n)}" data-d="${esc(x.d)}"><span class="th">${FIG.svg(x.n)}</span><span>${x.n}${x.i?`<i>${x.i}</i>`:''}</span><em>${x.d}${x.x&&PROG[x.n]?` · <b class="nx">hoy ${suggTxt(x.n,x.x)}</b>`:''}</em></button></li>`).join('')}</ol>`;
function renderDetail(){
 const i=state.sel,d=week[i],day=i===today()?'Hoy':DAYS[i];
 if(!d){$('detail').innerHTML=`<div class="dh"><h2>${day}, descanso</h2></div><div class="note">Recupera fuerzas. Si te apetece moverte, basta con un paseo o unos estiramientos.</div>`;return}
 const done=state.done.d[i],run=d.t==='R';
 const side=(t,b)=>!b.st.length?'':`<details class="cfg"><summary><span>${t}</span><span>${mins(b.st)} min</span></summary><div class="blk">${list(b)}</div></details>`;
 $('detail').innerHTML=`<div class="dh"><span class="chip c${d.t}">${d.walk?'Caminata':TYPE[d.t]}</span><h2>${day} · ${d.title}</h2><p>${done?'✓ Hecha · ':''}Unos ${mins(d.steps)} minutos</p>${careHtml(i)}
 <button class="btn pri big" id="${run?'gorun':'go'}" type="button">${d.walk?'Caminar con GPS':run?'Correr con GPS':'Empezar sesión'}</button></div>
 <div class="blocks">${side('Calentamiento',d.W)}<div class="card blk"><h3>Bloque principal <span>${mins(d.M.st)} min</span></h3>${list(d.M)}</div>${side('Vuelta a la calma',d.C)}</div>
 <div class="quiet">${run?'<button class="lnk" id="go" type="button">Usar solo el temporizador</button>':''}<button class="lnk" id="mark" type="button">${done?'Desmarcar como hecha':'Ya la hice'}</button>${d.mine?`<button class="lnk" type="button" data-mine="${esc(d.mine)}">Ver mi rutina</button>`:''}</div>`;
}
$('f').addEventListener('change',e=>{
 const t=e.target;
 if(t.type==='checkbox')state.s[t.id]=t.checked;
 else state.s[t.name]=['days','min'].includes(t.name)?+t.value:t.value;
 state.sel=null;build();
});
$('regen').addEventListener('click',()=>{state.seed=Math.floor(Math.random()*1e9);state.sel=null;build();toast('Ejercicios cambiados')});
$('week').addEventListener('click',e=>{const b=e.target.closest('.day');if(!b)return;state.sel=+b.dataset.i;renderWeek();renderDetail();save()});
$('detail').addEventListener('click',e=>{
 const ex=e.target.closest('.ex');if(ex){openDemo(ex.dataset.ex,ex.dataset.d,ex.dataset.j);return}
 const id=e.target.id,cr=e.target.dataset.care;
 if(cr){setCare(cr);return}
 if(e.target.dataset.mine){openMine(e.target.dataset.mine);return}
 if(id==='go')openPlayer();
 if(id==='gorun')linkRun(state.sel);
 if(id==='mark'){const i=state.sel,x=state.done.d[i];if(x){delete state.done.d[i];if(typeof x==='string'){delete LOG[x];saveLog()}}else{const n=logSession(i);celebra(LOG[n],n)}renderWeek();renderDetail();save()}
});
function logSession(i,extra){
 const d=week[i],now=new Date(),id='l'+now.getTime();
 const e={ts:now.getTime(),date:dstr(now),type:d?d.t:'R',title:d?d.title:'Carrera libre',mins:d?mins(d.steps):0,goal:state.s.goal,lvl:state.s.lvl,feel:0,...(d?.walk?{act:'walk'}:{}),...extra};
 LOG[id]=e;saveLog();
 if(d){state.done.d[i]=id;save()}
 return id;
}

/* Recordatorios: un evento semanal en el calendario del teléfono, con alarma */
const BYDAY=['MO','TU','WE','TH','FR','SA','SU'];
const remT=()=>state.rem?.t||'18:00';
function remInfo(){
 const days=week.map((d,i)=>d?i:-1).filter(i=>i>=0);
 const[h,m]=remT().split(':').map(Number),now=new Date();
 let start=null;for(let k=0;k<8&&!start;k++){const d=new Date(now);d.setDate(now.getDate()+k);d.setHours(h,m,0,0);if(d>now&&days.includes((d.getDay()+6)%7))start=d}
 const dur=Math.max(...days.map(i=>mins(week[i].steps)),15),end=new Date(start.getTime()+dur*60000);
 const f=d=>d.getFullYear()+p2(d.getMonth()+1)+p2(d.getDate())+'T'+p2(d.getHours())+p2(d.getMinutes())+'00';
 const url=location.origin+location.pathname;
 const lines=days.map(i=>`${DAYS[i]}: ${TYPE[week[i].t]} · ${week[i].title} (${mins(week[i].steps)} min)`);
 return{days,start:f(start),end:f(end),rule:'FREQ=WEEKLY;BYDAY='+days.map(i=>BYDAY[i]).join(','),desc:'Tu plan de la semana:\n'+lines.join('\n')+'\n\nAbre la app: '+url,title:'Entreno · Rutinas',url};
}
function icsFile(){
 const r=remInfo(),e=s=>s.replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\n/g,'\\n');
 const fold=l=>{const o=[];let c=[...l];while(c.length>60){o.push(c.slice(0,60).join(''));c=c.slice(60)}o.push(c.join(''));return o.join('\r\n ')};
 state.rem={...state.rem,t:remT(),uid:state.rem?.uid||'rutinas-'+Date.now()+'@eolynecode.github.io',seq:(state.rem?.seq||0)+1};
 const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
 return['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Rutinas//ES','CALSCALE:GREGORIAN','METHOD:PUBLISH','BEGIN:VEVENT','UID:'+state.rem.uid,'SEQUENCE:'+state.rem.seq,'DTSTAMP:'+stamp,'DTSTART:'+r.start,'DTEND:'+r.end,'RRULE:'+r.rule,'SUMMARY:'+e(r.title),'DESCRIPTION:'+e(r.desc),'URL:'+r.url,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+e('Hora de entrenar'),'TRIGGER:-PT0M','END:VALARM','END:VEVENT','END:VCALENDAR'].map(fold).join('\r\n')+'\r\n';
}
/* En la app de Android los avisos son notificaciones propias y se ponen al día solas cuando cambia el plan */
const remDays=()=>week.map((d,i)=>d&&{dia:i,titulo:'Hoy toca entrenar',texto:`${d.title} · ${mins(d.steps)} min`}).filter(Boolean);
function remNat(days){
 const on=!!state.rem?.on;$('remgoo').hidden=true;$('remios').textContent=on?'Desactivar avisos':'Activar avisos';$('remios').classList.toggle('pri',!on);
 $('remp').textContent='Recibe una notificación los días que te toca entrenar, aunque la app esté cerrada.';$('remq').textContent='Si cambias de plan, los avisos se actualizan solos.';
 $('remdays').textContent=days.length?`${on?'Te avisa':'Te avisará'} ${days.join(', ').toLowerCase()} a las ${remT()}.`:'Tu plan no tiene días de entreno.';
 if(on)NATIVO.avisos(remDays(),remT()).catch(()=>{});
}
async function remToggle(){
 if(state.rem?.on){state.rem.on=0;await NATIVO.avisos(null,'').catch(()=>{});toast('Avisos desactivados')}
 else{const ok=await NATIVO.avisos(remDays(),remT(),true).catch(()=>false);if(!ok){toast('Activa las notificaciones de Rutinas en los ajustes del teléfono');return}state.rem={...state.rem,t:remT(),on:Date.now()};toast('Avisos activados')}
 save();renderRem();
}
function renderRem(){
 const r=state.rem,days=week.map((d,i)=>d?DAYS[i].slice(0,3):0).filter(Boolean);
 $('remsum').textContent=r?.on?`${days.join(', ')} · ${remT()}`:'Sin activar';
 $('remt').value=remT();if(NATIVO)return remNat(days);
 $('remdays').textContent=days.length?`Te avisará ${days.join(', ').toLowerCase()} a las ${remT()}.`:'Tu plan no tiene días de entreno.';
 $('remios').classList.toggle('pri',IOS);$('remgoo').classList.toggle('pri',!IOS);
}
$('remt').addEventListener('change',e=>{state.rem={...state.rem,t:e.target.value||'18:00'};save();renderRem()});
$('remios').addEventListener('click',()=>{
 if(NATIVO){remToggle();return}
 if(!week.some(Boolean))return;
 const f=new File([icsFile()],'entrenos.ics',{type:'text/calendar'}),u=URL.createObjectURL(f);
 const a=document.createElement('a');a.href=u;if(!IOS)a.download='entrenos.ics';document.body.appendChild(a);a.click();
 setTimeout(()=>{URL.revokeObjectURL(u);a.remove()},60000);
 state.rem.on=Date.now();save();renderRem();toast(IOS?'Toca «Añadir» para guardarlo en tu Calendario':'Abre el archivo descargado con tu app de calendario');
});
$('remgoo').addEventListener('click',()=>{
 if(!week.some(Boolean))return;
 const r=remInfo(),q=new URLSearchParams({action:'TEMPLATE',text:r.title,dates:r.start+'/'+r.end,recur:'RRULE:'+r.rule,details:r.desc});
 open('https://calendar.google.com/calendar/render?'+q.toString(),'_blank','noopener');
 state.rem={...state.rem,t:remT(),on:Date.now()};save();renderRem();
});

/* Ficha de ejercicio y biblioteca */
let dj=null;
/* Hueco del plan que se está viendo: permite cambiar ese ejercicio por otro del mismo grupo */
function swapUI(){
 const d=dj==null?null:week[state.sel],x=d?.M.list?.[dj],c=inWeek(state.sel),Z=c?.on?c.z:[];
 const n=x?R.alts(x,d.M.list,state.s.eq,Z).length:0,o=x&&src(state.sel).M.slots[dj];
 $('dswap').hidden=n<2||(d.mine&&!c?.on);$('dback').hidden=!x||c?.on||o===x;
 if(x&&o)$('dback').textContent='Volver a '+o.n;
}
function swapTo(name){
 const i=state.sel,c=inWeek(i),j=dj;
 if(c?.on)(c.sw=c.sw||{})[j]=name;
 else{const m=state.swaps.d[i]=state.swaps.d[i]||{};if(base[i].M.slots[j].n===name)delete m[j];else m[j]=name}
 remake();save();renderDetail();
 const it=week[i].M.it.find(x=>x.j===j);if(it)showDemo(it.n,it.d);swapUI();$('demo').scrollTop=0;
}
$('dswap').addEventListener('click',()=>{
 const d=week[state.sel],x=d.M.list[dj],c=inWeek(state.sel),A=R.alts(x,d.M.list,state.s.eq,c?.on?c.z:[]);
 swapTo(A[(A.indexOf(x)+1)%A.length].n);buzz(10);
});
$('dback').addEventListener('click',()=>swapTo(base[state.sel].M.slots[dj].n));
function openDemo(name,det,j){dj=j==null?null:+j;showDemo(name,det);swapUI();$('demo').hidden=false;ovOpen('demo')}
function showDemo(name,det){
 const x=R.info(name);
 $('dh').textContent=name;
 $('dfig').innerHTML=FIG.svg(name,{anim:true})||'<p class="ddet">Sin animación para este paso.</p>';FIG.start($('dfig'));
 $('dmeta').innerHTML=x?`<span class="chip cF">${esc(x.cat)}</span><span class="chip cX">${esc(x.mus)}</span><span class="chip cX">${esc(x.eq)}</span>`:'';
 $('dtip').textContent=x?x.t:(det||'');
 $('ddet').textContent=det&&x?'En tu sesión: '+det:'';
}
function closeDemo(){$('demo').hidden=true;$('dfig').innerHTML=''}
$('dclose').addEventListener('click',()=>ovClose('demo'));
let libCat='brazo';
const LCATS=['brazo','pierna','empuje','tiron','core','cardio'];
function renderLib(){
 $('libcats').innerHTML=LCATS.map(c=>`<button type="button" data-c="${c}" aria-pressed="${c===libCat}">${R.CATN[c]}</button>`).join('');
 const EQN={c:'Sin material',m:'Mancuernas',b:'Banda',g:'Gimnasio'};
 $('libgrid').innerHTML=R.LIB.filter(x=>x.c===libCat).map(x=>`<button type="button" data-ex="${esc(x.n)}"${pick?` aria-pressed="${E.ex.includes(x.n)}"`:''}><span class="th">${FIG.svg(x.n)}</span><b>${esc(x.n)}</b><small>${[...x.e].map(e=>EQN[e]).join(' o ')}</small></button>`).join('');
}
$('libcats').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(b){libCat=b.dataset.c;renderLib()}});
$('libgrid').addEventListener('click',e=>{const b=e.target.closest('[data-ex]');if(!b)return;
 if(!pick){openDemo(b.dataset.ex,'');return}
 const n=b.dataset.ex,on=E.ex.includes(n);
 if(!on&&E.ex.length>=12){toast('Una rutina admite hasta 12 ejercicios');return}
 E.ex=on?E.ex.filter(x=>x!==n):[...E.ex,n];b.setAttribute('aria-pressed',String(!on));buzz(8);selBar();
});

/* Mis rutinas: E es la que se está creando o editando; pick, si se están eligiendo ejercicios */
let E=null,pick=false,mineId=null,delM=false;
const plur=(n,a,b)=>n+' '+(n===1?a:b);
function selBar(){$('selbar').hidden=!pick;if(!pick)return;$('seln').textContent=E.ex.length?plur(E.ex.length,'elegido','elegidos'):'Toca los que quieras';$('selok').disabled=!E.ex.length}
function setPick(on){pick=on;renderLib();renderMine();selBar()}
function renderMine(){
 const L=state.mine||[];
 $('mine').hidden=pick;
 $('mine').innerHTML=L.length?`<div class="card"><h3>Mis rutinas</h3><ul class="rec mr">${L.map(m=>`<li><button type="button" data-id="${esc(m.id)}"><span>${esc(m.n)}<small>${plur(m.ex.length,'ejercicio','ejercicios')} · ${mins(mk(m).steps)} min${m.days?.length?' · '+m.days.map(i=>DAYS[i].slice(0,3)).join(', '):''}</small></span><span class="go">›</span></button></li>`).join('')}</ul><div class="quiet" style="margin-top:4px"><button class="lnk" type="button" data-new="1">Crear otra</button></div></div>`
 :'<button class="btn big" type="button" data-new="1">Crear mi rutina</button>';
}
$('mine').addEventListener('click',e=>{
 if(e.target.closest('[data-new]')){E={ex:[],sets:3,rest:60,xt:true,n:''};setPick(true);$('main').scrollTop=0;return}
 const b=e.target.closest('[data-id]');if(b)openMine(b.dataset.id);
});
$('selno').addEventListener('click',()=>{E=null;setPick(false)});
$('selok').addEventListener('click',()=>{mineEdit();$('mines').hidden=false;ovOpen('mines')});
function openMine(id){mineId=id;E=null;delM=false;mineView();$('mines').hidden=false;$('mines').scrollTop=0;ovOpen('mines')}
function closeMine(){$('mines').hidden=true;if(E&&!pick)E=null;renderMine()}
function mineView(){
 const m=(state.mine||[]).find(m=>m.id===mineId);if(!m)return;const d=mk(m);
 $('mih').textContent=m.n;
 $('mib').innerHTML=`<p class="rnote" style="margin:0 0 12px">Unos ${mins(d.steps)} minutos${m.xt?', con calentamiento y estiramientos':''}</p>
 <button class="btn pri big" type="button" data-m="go">Empezar</button>
 <div class="card blk" style="margin-top:16px">${list({it:d.M.it.map(x=>({...x,j:null}))})}</div>
 <fieldset style="margin-top:16px"><legend>Ponerla en tu plan</legend><div class="seg wd">${DAYS.map((x,i)=>`<input type="checkbox" id="md-${i}" value="${i}"${m.days?.includes(i)?' checked':''}><label for="md-${i}" aria-label="${x}">${x.slice(0,3)}</label>`).join('')}</div></fieldset>
 <p class="rnote">Sustituye a lo que toque ese día.</p>
 <div class="quiet"><button class="lnk" type="button" data-m="edit">Editar</button><button class="lnk" type="button" data-m="del">Borrar rutina</button></div>`;
}
function mineEdit(){
 const seg=(k,l,o)=>`<fieldset><legend>${l}</legend><div class="seg">${o.map(([v,t])=>`<input type="radio" name="${k}" id="${k}-${v}" value="${v}"${E[k]===v?' checked':''}><label for="${k}-${v}">${t}</label>`).join('')}</div></fieldset>`;
 $('mih').textContent=E.id?'Editar rutina':'Tu rutina';
 $('mib').innerHTML=`<div class="me2"><label class="revl">Nombre<input type="text" id="min" maxlength="40" placeholder="Mi rutina" value="${esc(E.n)}" enterkeyhint="done"></label>
 <div class="card"><ul class="ord">${E.ex.map((n,i)=>`<li><span class="th">${FIG.svg(n)}</span><b>${esc(n)}</b><button type="button" data-up="${i}" aria-label="Subir ${esc(n)}"${i?'':' disabled'}>↑</button><button type="button" data-rm="${i}" aria-label="Quitar ${esc(n)}"${E.ex.length>1?'':' disabled'}>✕</button></li>`).join('')}</ul>
 <div class="quiet" style="margin-top:4px"><button class="lnk" type="button" data-m="pick">Añadir ejercicios</button></div></div>
 ${seg('sets','Series',[2,3,4,5].map(n=>[n,n]))}${seg('rest','Descanso',[[30,'30 s'],[60,'1 min'],[90,'1 min 30 s']])}
 <div class="seg tog"><input type="checkbox" id="mxt"${E.xt?' checked':''}><label for="mxt">Incluir calentamiento y estiramientos</label></div>
 <button class="btn pri big" type="button" data-m="save">Guardar rutina</button></div>`;
}
$('mix').addEventListener('click',()=>ovClose('mines'));
$('mib').addEventListener('input',e=>{if(e.target.id==='min')E.n=e.target.value});
$('mib').addEventListener('change',e=>{
 const t=e.target;
 if(t.name==='sets'||t.name==='rest')E[t.name]=+t.value;
 if(t.id==='mxt')E.xt=t.checked;
 if(t.id.startsWith('md-')){
  const i=+t.value;for(const m of state.mine)m.days=(m.days||[]).filter(x=>x!==i);
  if(t.checked){const m=state.mine.find(m=>m.id===mineId);m.days=[...m.days,i].sort()}
  remake();if(!week[state.sel])state.sel=null;build();
  toast(t.checked?`${DAYS[i]}: tu rutina está en el plan`:`${DAYS[i]}: vuelve el plan de antes`);
 }
});
$('mib').addEventListener('click',e=>{
 const x=e.target.closest('.ex');if(x){openDemo(x.dataset.ex,x.dataset.d);return}
 const b=e.target.closest('button');if(!b)return;const D=b.dataset;
 if(D.up){const i=+D.up;[E.ex[i-1],E.ex[i]]=[E.ex[i],E.ex[i-1]];mineEdit()}
 if(D.rm){E.ex.splice(+D.rm,1);mineEdit();if(pick)renderLib(),selBar()}
 if(D.m==='go'){const m=state.mine.find(m=>m.id===mineId),d=mk(m);openPlayer({title:m.n,steps:d.steps,type:'F'})}
 if(D.m==='edit'){E=structuredClone(state.mine.find(m=>m.id===mineId));mineEdit();$('mines').scrollTop=0}
 if(D.m==='pick'){if(view!=='lib')show('lib');setPick(true);ovClose('mines')}
 if(D.m==='save'){
  E.n=cleanN(E.n);state.mine=state.mine||[];
  if(E.id)state.mine=state.mine.map(m=>m.id===E.id?E:m);else{E.id='m'+Date.now();E.days=[];state.mine.push(E)}
  mineId=E.id;E=null;setPick(false);remake();save();renderWeek();renderDetail();mineView();$('mines').scrollTop=0;toast('Rutina guardada');
 }
 if(D.m==='del'){
  if(!delM){delM=true;b.textContent='Toca otra vez para borrar';return}
  state.mine=state.mine.filter(m=>m.id!==mineId);remake();if(!week[state.sel])state.sel=null;build();ovClose('mines');toast('Rutina borrada');
 }
});

/* Calentar */
let W=null;
function renderWarm(){
 const d=week[(new Date().getDay()+6)%7],w=state.w=state.w||{min:5,seed:1};
 if(![5,10,15].includes(w.min))w.min=10;
 const kind=w.kind||(d&&d.wk)||'full';
 const radio=(name,val,cur,t)=>`<input type="radio" name="${name}" id="${name}-${val}" value="${val}"${val==cur?' checked':''}><label for="${name}-${val}">${t}</label>`;
 $('wf').innerHTML=`<fieldset><legend>¿Para qué?</legend><div class="seg">${Object.entries(R.WARM).map(([k,x])=>radio('wk',k,kind,x.n)).join('')}</div></fieldset>
 <fieldset><legend>Minutos</legend><div class="seg">${[5,10,15].map(m=>radio('wm',m,w.min,m)).join('')}</div></fieldset>`;
 W=R.warm(kind,w.min,kind==='run',w.seed);
 $('whint').textContent=d&&!state.done.d[today()]?'Tu sesión de hoy ya incluye calentamiento.':'';
 $('wlist').innerHTML=`<div class="card blk"><h3>${esc(W.title)} <span>${mins(W.steps)} min</span></h3>${list(W)}</div>`;
}
$('wf').addEventListener('change',e=>{
 const t=e.target,w=state.w,id=t.id;
 if(t.name==='wk')w.kind=t.value;if(t.name==='wm')w.min=+t.value;
 save();renderWarm();$(id)?.focus({preventScroll:true});
});
$('wgo').addEventListener('click',()=>openPlayer({title:W.title,steps:W.steps,warm:W.lab}));
$('wnew').addEventListener('click',()=>{state.w.seed=Math.floor(Math.random()*1e9);save();renderWarm()});
$('wlist').addEventListener('click',e=>{const x=e.target.closest('.ex');if(x)openDemo(x.dataset.ex,x.dataset.d)});

/* Reseña: sensación, texto y molestias. Vale para el temporizador, la ficha y el resumen */
const ZONES=['Cuello','Hombro','Brazo','Espalda','Cadera','Rodilla','Pierna','Pie'];
const revHtml=e=>`<div class="rev"><div class="feel"><span>¿Cómo te has sentido?</span>${[1,2,3,4].map(n=>`<button class="btn" type="button" data-f="${n}" aria-pressed="${e.feel===n}">${FEEL[n]}</button>`).join('')}</div>
<label class="revl">Reseña<textarea data-rv rows="3" maxlength="500" placeholder="Por ejemplo: me sentí bien, aunque noté dolor en la pierna">${esc(e.note||'')}</textarea></label>
<div class="feel zones"><span>¿Alguna molestia?</span>${ZONES.map(z=>`<button class="btn" type="button" data-z="${z}" aria-pressed="${!!e.pain?.includes(z)}">${z}</button>`).join('')}</div></div>`;
let revT=0;
function flushRev(){if(!revT)return;clearTimeout(revT);revT=0;saveLog();if(view==='prog')renderHist()}
function bindRev(box,get){
 const later=()=>{if(get()===draft)return;clearTimeout(revT);revT=setTimeout(flushRev,500)};
 box.addEventListener('click',ev=>{
  const b=ev.target.closest('[data-f],[data-z]'),e=get();if(!b||!e)return;
  if(b.dataset.f){const f=+b.dataset.f;e.feel=e.feel===f?0:f;b.parentNode.querySelectorAll('button').forEach(o=>o.setAttribute('aria-pressed',String(+o.dataset.f===e.feel)))}
  else{const z=b.dataset.z,p=e.pain||[];e.pain=p.includes(z)?p.filter(x=>x!==z):[...p,z];b.setAttribute('aria-pressed',String(e.pain.includes(z)))}
  buzz(8);later();
 });
 box.addEventListener('input',ev=>{const e=get();if(!e||ev.target.dataset.rv===undefined)return;e.note=ev.target.value;later()});
}

/* Temporizador de sesión */
const P={on:false,steps:[],i:0,left:0,end:0,paused:false,tm:0,day:-1,fin:false,entry:null,log:{},rate:{},cur:null};
function openPlayer(free){
 const d=free||week[state.sel];if(!d)return;
 unlockAudio();WL.on();
 const steps=d.steps.map(s=>{if(!s.x)return s;const g=sugg(s.n,s.x);return s.x.t==='s'?{...s,s:g.s,d:`Serie ${s.x.set} de ${s.x.sets} · ${g.s} s · ${s.x.tip}`}:{...s,d:`Serie ${s.x.set} de ${s.x.sets} · ${s.x.tip}`}});
 Object.assign(P,{on:true,steps,i:0,paused:false,day:free?null:state.sel,sess:d,fin:false,entry:null,fig:null,log:{},rate:{},cur:null,lui:-1});
 $('player').hidden=false;ovOpen('player');go(0);
}
function closePlayer(){flushRev();if(!P.fin)commitProg();P.on=false;clearInterval(P.tm);$('player').hidden=true;if(!T.on)WL.off();if(P.fin)renderDetail()}
function go(i){
 clearInterval(P.tm);
 if(P.on&&!P.fin&&i>P.i)rec();
 if(i>=P.steps.length){finish();return}
 P.i=clamp(i,0,P.steps.length-1);P.fin=false;
 const s=P.steps[P.i];P.left=s.s;P.paused=false;
 if(s.s){P.end=Date.now()+s.s*1000;P.tm=setInterval(tick,200)}
 if(P.i>0){beep(s.rest?440:880,.25);buzz(s.rest?10:25)}
 draw();
}
function tick(){
 if(P.paused)return;
 const l=Math.max(0,Math.ceil((P.end-Date.now())/1000));
 if(l!==P.left){P.left=l;if(l>0&&l<=3)beep(660,.12);draw()}
 if(l<=0)go(P.i+1);
}
function draw(){
 const s=P.steps[P.i],n=P.steps[P.i+1];
 $('pc').textContent=`Paso ${P.i+1} de ${P.steps.length}`;
 $('pp').style.width=(P.i/P.steps.length*100)+'%';
 $('pk').textContent=s.k;$('pn').textContent=s.n;$('pd').textContent=s.d;
 $('ring').hidden=false;$('prate').hidden=true;$('pt').hidden=!!(s.x&&s.x.t==='r');
 $('ring').classList.toggle('sm',!!(s.x&&s.x.t==='r'));
 if(P.lui!==P.i){P.lui=P.i;logUI(s)}
 if(P.fig!==s.n){P.fig=s.n;$('pfig').innerHTML=FIG.svg(s.n,{anim:true});FIG.start($('pfig'))}
 FIG.pause($('pfig'),!!(s.s&&P.paused));
 $('pt').textContent=s.s?mmss(P.left):'A tu ritmo';
 $('pt').style.fontSize=s.s?'':'clamp(30px,9vw,44px)';
 $('arc').style.strokeDashoffset=s.s?565.5*(1-P.left/s.s):0;
 $('pnext').textContent=n?`Después: ${n.n}${n.s?' · '+fmt(n.s):''}`:'Último paso';
 $('ppause').hidden=!s.s;$('ppause').textContent=P.paused?'Seguir':'Pausa';
 $('pnextb').textContent=s.s?'Siguiente':'Hecho';
 $('pprev').disabled=P.i===0;
}
function finish(){
 clearInterval(P.tm);P.fin=true;beep(988,.6);buzz([30,60,30]);
 const exs=commitProg();
 if(P.day==null){if(P.entry==null)P.entry=logSession(null,{type:P.sess.type||'M',title:P.sess.title,mins:mins(P.sess.steps),warm:P.sess.warm})}
 else{if(!state.done.d[P.day])logSession(P.day);P.entry=state.done.d[P.day]}
 if(exs&&LOG[P.entry]){LOG[P.entry].ex=exs;saveLog()}
 $('plog').innerHTML='';P.lui=-1;
 renderWeek();renderDetail();
 $('pc').textContent='Sesión completada';$('pp').style.width='100%';
 $('pk').textContent='¡Buen trabajo!';$('pn').textContent=P.sess.title;$('pd').textContent=P.day==null&&P.sess.warm==='Calentamiento'?'Ya estás listo para entrenar.':'Hidrátate y apunta cómo te has sentido.';
 $('ring').hidden=true;$('pt').hidden=true;$('pfig').innerHTML='';P.fig=null;$('pnext').textContent='';$('ppause').hidden=true;$('pnextb').textContent='Cerrar';
 $('prate').hidden=false;$('prate').innerHTML=winHtml(LOG[P.entry],P.entry)+revHtml(LOG[P.entry]||{});
 if(LOG[P.entry])celebra(LOG[P.entry],P.entry);
}
/* Registro de series dentro del temporizador */
function rec(){
 const s=P.steps[P.i];if(!s?.x)return;
 const L=(P.log[s.n]=P.log[s.n]||{x:s.x,sets:[]});
 L.sets[s.x.set-1]=s.x.t==='r'?{r:P.cur.r,w:P.cur.w}:{s:s.s};
}
function logUI(s){
 const box=$('plog');
 if(!s.x){box.innerHTML='';P.cur=null;return}
 const x=s.x,last=x.set===x.sets;
 let h='';
 if(x.t==='r'){
  const prev=P.log[s.n]?.sets[x.set-2],g=sugg(s.n,x);
  P.cur=prev?{r:prev.r,w:prev.w}:{r:g.r,w:g.w};
  $('pt').hidden=true;
  h+=`<p class="lgt">Objetivo: ${g.w?kg(g.w)+' × ':''}${g.r} repeticiones</p><div class="lg">
  <div class="stp"><button type="button" data-k="r" data-d="-1" aria-label="Una repetición menos">−</button><b><span id="lr">${P.cur.r}</span><small>reps</small></b><button type="button" data-k="r" data-d="1" aria-label="Una repetición más">+</button></div>
  ${x.w?`<div class="stp"><button type="button" data-k="w" data-d="-1" aria-label="Menos peso">−</button><b><span id="lw">${P.cur.w?kg(P.cur.w):'—'}</span><small>${P.cur.w?'peso':'sin peso'}</small></b><button type="button" data-k="w" data-d="1" aria-label="Más peso">+</button></div>`:''}</div>`;
 }
 if(last)h+=`<div class="lgr"><span>¿Cómo fue ${esc(s.n.toLowerCase())}?</span>${[['f','Fácil'],['j','Justo'],['d','Difícil']].map(([k,t])=>`<button class="btn" type="button" data-r="${k}" aria-pressed="${P.rate[s.n]===k}">${t}</button>`).join('')}</div>`;
 box.innerHTML=h;
}
$('plog').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const s=P.steps[P.i];
 if(b.dataset.r){P.rate[s.n]=b.dataset.r;b.parentNode.querySelectorAll('button').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));buzz(10);return}
 const d=+b.dataset.d;
 if(b.dataset.k==='r'){P.cur.r=clamp(P.cur.r+d,0,99);$('lr').textContent=P.cur.r}
 if(b.dataset.k==='w'){const w=P.cur.w||0,st=incOf(s.x,d>0?w:w-0.01);const nw=Math.max(0,Math.round((w+d*st)*10)/10);P.cur.w=nw||null;$('lw').textContent=P.cur.w?kg(P.cur.w):'—';$('lw').nextElementSibling.textContent=P.cur.w?'peso':'sin peso'}
 buzz(8);
});
/* Al terminar: aplica la progresión de los ejercicios completos y devuelve el resumen */
function commitProg(){
 const out={};let any=false;
 for(const[n,L]of Object.entries(P.log)){
  const sets=L.sets.filter(Boolean);if(!sets.length)continue;
  out[n]=L.x.t==='r'?{w:sets[sets.length-1].w??null,r:sets.map(s=>s.r)}:{s:sets.map(s=>s.s)};
  if(sets.length===L.x.sets){progress(n,L.x,sets,P.rate[n]);any=true}
 }
 P.log={};P.rate={};
 if(any){saveProg();renderDetail()}
 return Object.keys(out).length?out:null;
}
function togglePause(){const s=P.steps[P.i];if(!s?.s||P.fin)return;if(P.paused){P.end=Date.now()+P.left*1000;P.paused=false}else P.paused=true;draw()}
$('pclose').addEventListener('click',()=>ovClose('player'));
$('pprev').addEventListener('click',()=>go(P.i-1));
$('pnextb').addEventListener('click',()=>P.fin?ovClose('player'):go(P.i+1));
$('ppause').addEventListener('click',togglePause);
bindRev($('prate'),()=>LOG[P.entry]);

/* GPS */
const T={act:ACT[state.act]?state.act:'run',on:false,paused:false,segs:[],dist:0,acc:0,res:0,startAt:0,splits:[],lastSplit:0,script:null,si:-1,day:null,title:'',tm:0,ticks:0,hiddenAt:0,gap:0};
let watchId=null;
const geo=DEMO?demoGeo():NATIVO?NATIVO.geo:navigator.geolocation;
function demoGeo(){return{watchPosition(cb){let a=0;const c=[40.4168,-3.7038],R0=400;return setInterval(()=>{a+=3.2*DF/R0;const lat=c[0]+R0*Math.sin(a)/111320,lng=c[1]+R0*(1-Math.cos(a))/(111320*Math.cos(c[0]*Math.PI/180));cb({coords:{latitude:lat,longitude:lng,accuracy:8},timestamp:Date.now()})},1000)},clearWatch(i){clearInterval(i)}}}
function hav(a,b){const r=Math.PI/180,dl=(b[0]-a[0])*r,dg=(b[1]-a[1])*r,x=Math.sin(dl/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin(dg/2)**2;return 12742000*Math.asin(Math.sqrt(x))}
function gpsStatus(c,t){const g=$('gps');g.className=c;g.textContent=t}
/* El mapa vive en mapa.js. Empieza donde terminó tu última ruta */
const lastSpot=()=>{let b=null;for(const e of Object.values(LOG))if(e?.route?.length&&(!b||e.ts>b.ts))b=e;const p=b?.route.at(-1)?.at(-1);return p?{pt:[p[0],p[1]],z:14}:{pt:[40.4168,-3.7038],z:4}};
const map=MAPA.live($('map'),{dist:hav,start:lastSpot,onfollow:()=>camBtn(),visible:()=>view==='run'&&$('entry').hidden&&$('player').hidden});
function initMap(){map.init().then(()=>$('map').classList.remove('off'),()=>{$('map').classList.add('off')})}
addEventListener('online',()=>{if(view==='run')initMap()});
/* Un solo botón: vuelve a tu posición o, si ya te sigue, elige si el mapa gira contigo */
const turning=()=>state.nav!==false;
function camBtn(){const b=$('recenter');b.hidden=map.following&&!T.on;b.textContent=!map.following?'Centrar':turning()?'Norte arriba':'Girar conmigo'}
$('recenter').addEventListener('click',()=>{
 if(!map.following)map.center();else{state.nav=!turning();save();map.turn(turning())}
 camBtn();
});
function startWatch(){
 if(watchId!=null)return;
 if(!geo){gpsStatus('bad','Sin GPS en este dispositivo');return}
 gpsStatus('','Buscando señal…');
 watchId=geo.watchPosition(onPos,onErr,{enableHighAccuracy:true,maximumAge:0,timeout:30000});
}
function stopWatch(){if(watchId!=null){geo.clearWatch(watchId);watchId=null}gpsStatus('','GPS apagado')}
function onErr(e){
 if(NATIVO&&e.code===1){watchId=null;gpsStatus('bad','Sin permiso de ubicación');$('rnote').innerHTML='<strong>La app no tiene permiso de ubicación precisa.</strong> Ve a Ajustes del teléfono, Aplicaciones, Rutinas, Permisos, Ubicación, y elige «Permitir si la app está en uso» con la ubicación precisa activada.';return}
 if(e.code===1){gpsStatus('bad','Sin permiso de ubicación');$('rnote').innerHTML='<strong>La app no tiene permiso de ubicación.</strong> En el iPhone ve a Ajustes, Privacidad y seguridad, Localización, Safari (o Sitios web de Safari) y elige «Al usarse la app».'}
 else gpsStatus('bad','Sin señal GPS');
}
function onPos(p){
 const c=p.coords,pt=[c.latitude,c.longitude],now=p.timestamp||Date.now();
 gpsStatus(c.accuracy<=20?'good':c.accuracy<=35?'weak':'bad',`GPS ±${Math.round(c.accuracy)} m`);
 const ok=c.accuracy<=35;
 if(!T.on||T.paused){map.fix(pt,ok);return}
 if(!ok)return;
 const seg=T.segs[T.segs.length-1],last=seg[seg.length-1];
 if(last){const d=hav(last,pt),dt=(now-last[2])/1000;if(d<4||(dt>0&&d/dt>ACT[T.act].max*DF)){map.near();map.fix(pt,d<4);return}T.dist+=d}
 seg.push([pt[0],pt[1],now]);
 map.route(T.segs,true);map.fix(pt,true);
 const A=ACT[T.act];
 while(Math.floor(T.dist/1000/A.sp)>T.splits.length){const e=elapsed(Math.min(now,Date.now())),s=(e-T.lastSplit)/1000;T.splits.push(Math.round(s));T.lastSplit=e;say(`Kilómetro ${T.splits.length*A.sp}. `+(A.kmh?`Velocidad media ${Math.round(A.sp*3600/s)} kilómetros por hora.`:`Ritmo ${sayTime(s)} por kilómetro.`));beep(880,.3);buzz([20,40,20]);renderSplits()}
}
const elapsed=(at=Date.now())=>T.acc+(T.on&&!T.paused?Math.max(0,at-T.res):0);
function curPace(){
 const seg=T.segs[T.segs.length-1]||[],none=speed(NaN,ACT[T.act]);if(seg.length<2||T.paused)return none;
 const now=seg[seg.length-1][2];if(Date.now()-now>12000)return none;
 let d=0,i=seg.length-1;while(i>0&&now-seg[i-1][2]<=25000){d+=hav(seg[i-1],seg[i]);i--}
 const dt=(now-seg[i][2])/1000;if(dt<5||d/dt<.5)return none;
 return speed(dt/(d/1000),ACT[T.act]);
}
const noti=()=>({titulo:T.title||ACT[T.act].free,texto:`${km2(T.dist)} km${T.paused?' · En pausa':''}`,inicio:T.paused?0:Date.now()-elapsed(),pausa:T.paused});
NATIVO?.alLatir(()=>{if(T.on&&document.hidden)tickRun()});
function tickRun(){
 const e=elapsed();
 $('sTime').textContent=mmss(e/1000);$('sDist').textContent=km2(T.dist);
 $('sAvg').textContent=speed(T.dist>50?e/1000/(T.dist/1000):NaN,ACT[T.act]);
 $('sPace').textContent=curPace();
 if(T.script&&T.on&&!T.paused)stepScript(e/1000);
 if(NATIVO&&T.on&&!DEMO&&T.ticks%10===5)NATIVO.actualizar(noti());
 if(++T.ticks%20===0)store(VKEY,{segs:T.segs,dist:T.dist,acc:e,splits:T.splits,title:T.title,day:T.day,startAt:T.startAt,act:T.act});
}
function renderSplits(){
 const best=Math.min(...T.splits);
 $('splits').innerHTML=T.splits.map((s,i)=>`<li><span>km ${(i+1)*ACT[T.act].sp}</span><div style="width:${best/s*100}%"></div><span>${mmss(s)}</span></li>`).join('');
}
function setScript(steps){let t=0;T.script=steps.map(s=>{const o={...s,a:t};t+=s.s||40;o.b=t;return o});T.si=-1}
function stepScript(sec){
 const S=T.script,box=$('rstep'),i=S.findIndex(s=>sec<s.b);
 if(i<0){if(T.si!==S.length){T.si=S.length;box.className='cool';$('rsn').textContent='Sesión completada';$('rsd').textContent='Sigue si quieres o pulsa Terminar';$('rst').textContent='';say('Sesión completada. Termina cuando quieras y no olvides estirar.');beep(988,.5)}return}
 const s=S[i];
 if(i!==T.si){T.si=i;box.className=s.run==='hard'?'hard':s.run==='walk'?'walk':s.k==='Vuelta a la calma'?'cool':'';$('rsn').textContent=s.n;$('rsd').textContent=s.d;if(sec>1)beep(s.run==='hard'?880:660,.25);say(s.n+'. '+sayTime(s.s))}
 $('rst').textContent=mmss(s.b-sec);
}
function linkRun(i){
 if(T.on){toast('Ya hay una actividad en marcha');show('run');return}
 const d=week[i],last=d.steps.map(s=>!!s.run).lastIndexOf(true);
 T.act=d.walk?'walk':'run';setScript(d.steps.slice(0,last+1));T.title=d.title;T.day=i;
 show('run');$('rstep').hidden=false;$('rstep').className='';
 const s=T.script[0];$('rsn').textContent=s.n;$('rsd').textContent=s.d;$('rst').textContent=mmss(s.s);
 rctl();
}
function unlink(){T.script=null;T.title='';T.day=null;$('rstep').hidden=true;$('ttl').textContent='Actividad';rctl()}
function rctl(){
 const c=$('rctl'),A=ACT[T.act],r=$('act-'+T.act);
 if(r)r.checked=true;$('acts').hidden=T.on;$('v-run').classList.toggle('on',T.on);camBtn();$('stats').hidden=!T.on;
 $('lPace').textContent=A.kmh?'Velocidad km/h':'Ritmo actual /km';$('lAvg').textContent=A.kmh?'Media km/h':'Ritmo medio /km';
 if(!T.on)$('sPace').textContent=$('sAvg').textContent=speed(NaN,A);
 $('actnote').textContent=T.act==='bike'?'Usa un soporte y mira la carretera: la velocidad te llega por voz cada 5 km.':'';
 if(!T.on)c.innerHTML=T.script?`<button class="btn pri wide" id="rgo" type="button">Empezar: ${esc(T.title)}</button><button class="btn wide" id="runlink" type="button">Salir sin guion</button>`:`<button class="btn pri" id="rgo" type="button">${A.go}</button>`;
 else c.innerHTML=`<button class="btn ${T.paused?'pri':''}" id="rpause" type="button">${T.paused?'Seguir':'Pausa'}</button><button class="btn red" id="rstop" type="button">Terminar</button>`;
}
$('rctl').addEventListener('click',e=>{const id=e.target.id;if(id==='rgo')startRun();if(id==='rpause')pauseRun();if(id==='rstop')stopRun();if(id==='runlink')unlink()});
$('acts').addEventListener('change',e=>{
 if(T.on||!ACT[e.target.value])return;
 if(T.script)unlink();
 T.act=state.act=e.target.value;save();rctl();
});
const ZOOM={walk:17.2,run:16.8,bike:16};
function startRun(){
 unlockAudio();WL.on();
 NATIVO?.callar();try{speechSynthesis?.cancel()}catch(e){}
 Object.assign(T,{on:true,paused:false,segs:[[]],dist:0,acc:0,res:Date.now(),startAt:Date.now(),splits:[],lastSplit:0,si:-1,ticks:0,gap:0});
 $('splits').innerHTML='';startWatch();map.route(T.segs,true);map.turn(turning());map.mode(true,ZOOM[T.act]);
 if(!DEMO)NATIVO?.empezar(noti());
 T.tm=setInterval(tickRun,500);tickRun();rctl();
 say(T.script?'Empezamos. '+T.title:'Empezamos');buzz(30);
}
function pauseRun(){
 if(T.paused){T.res=Date.now();T.paused=false;T.segs.push([]);map.route(T.segs,true);say('Seguimos')}
 else{T.acc+=Date.now()-T.res;T.paused=true;map.route(T.segs,false);say('Pausa')}
 if(!DEMO)NATIVO?.actualizar(noti());
 rctl();tickRun();buzz(20);
}
function stopRun(){
 if(!T.paused)T.acc+=Date.now()-T.res;
 T.on=false;T.paused=false;clearInterval(T.tm);WL.off();NATIVO?.terminar();map.route(T.segs,false);map.mode(false);
 if(view!=='run')stopWatch();
 say(ACT[T.act].end);buzz([30,60,30]);rctl();openSummary(false);
}
function resetRun(){
 localStorage.removeItem(VKEY);
 map.route([],false);
 Object.assign(T,{segs:[],dist:0,acc:0,splits:[],script:null,title:'',day:null});
 $('rstep').hidden=true;$('splits').innerHTML='';
 for(const[k,v]of[['sTime','0:00'],['sDist','0,00']])$(k).textContent=v;
 rctl();
}
function simplify(segs){
 return segs.filter(s=>s.length).map(s=>{const out=[];let k=null;s.forEach((p,i)=>{if(!k||hav(k,p)>=8||i===s.length-1){out.push([+p[0].toFixed(5),+p[1].toFixed(5),Math.round((p[2]-T.startAt)/1000)]);k=p}});return out});
}

/* Hoja de resumen o detalle */
let smap=null,pendingDel=null;
function sheetMap(route){
 if(smap){smap.remove();smap=null}
 const r=(route||[]).filter(x=>x.length);
 if(r.length)smap=MAPA.route($('smap'),r);
}
function statsHtml(e){
 const dur=e.dur??e.mins*60,A=actOf(e);
 return`<div class="stats"><div><b>${e.km!=null?String(e.km.toFixed(2)).replace('.',','):'–'}</b><span>Kilómetros</span></div><div><b>${mmss(dur)}</b><span>Tiempo</span></div><div><b>${speed(e.km?dur/e.km:NaN,A)}</b><span>${A.kmh?'Media km/h':'Ritmo medio /km'}</span></div><div><b>${e.splits?.length?mmss(Math.min(...e.splits)):'–'}</b><span>${A.sp>1?`Mejores ${A.sp} km`:'Mejor km'}</span></div></div>`;
}
function splitsHtml(sp,A){if(!sp?.length)return'';const best=Math.min(...sp);return`<div class="card" style="margin-top:12px"><h3>Parciales</h3><ol id="ssplits" style="list-style:none;margin:0;padding:0">${sp.map((s,i)=>`<li style="display:grid;grid-template-columns:3em minmax(0,1fr) 4.5em;gap:10px;align-items:center;padding:6px 0;border-top:1px solid var(--line)"><span>km ${(i+1)*A.sp}</span><div style="height:10px;border-radius:5px;background:var(--trk);width:${best/s*100}%"></div><span>${mmss(s)}</span></li>`).join('')}</ol></div>`}
const exHtml=ex=>!ex?'':`<div class="card" style="margin-top:12px"><h3>Ejercicios</h3><ul class="exl">${Object.entries(ex).map(([n,v])=>`<li><span>${esc(n)}</span><b>${v.s?v.s.map(s=>s+' s').join(' · '):(v.w?kg(v.w)+' × ':'')+v.r.join(', ')}</b></li>`).join('')}</ul></div>`;
let draft=null,curId=null;
/* Objetivo semanal. Sin elegir nada, son las sesiones de tu plan */
const OBJ={ses:{n:'Sesiones',u:['sesión','sesiones'],lo:1,hi:14,st:()=>1},km:{n:'Kilómetros',u:['km','km'],def:10,lo:1,hi:300,st:v=>v>=20?5:1},min:{n:'Minutos',u:['minuto','minutos'],def:90,lo:15,hi:1500,st:()=>15}};
const planN=()=>Math.max(1,week.filter(Boolean).length);
const objOf=()=>OBJ[state.obj?.t]?state.obj:{t:'ses',n:planN()};
const part=(e,t)=>t==='ses'?(e.warm?0:1):t==='km'?+e.km||0:+e.mins||0;
const weekSum=t=>{const wk=monday(new Date());return Object.values(LOG).reduce((a,e)=>a+(e?.date&&monday(e.date)===wk?part(e,t):0),0)};
const num=(v,t)=>t==='km'?(Math.floor(v*10+1e-6)/10).toFixed(1).replace('.',',').replace(',0',''):String(v);
/* Récords: recorre el historial en orden y anota cuándo se superó la mejor marca anterior */
const LONG={run:'Tu carrera más larga',walk:'Tu caminata más larga',bike:'Tu salida en bici más larga'};
function records(extra){
 const all=Object.entries(LOG).filter(([,e])=>e?.ts);if(extra)all.push(['draft',extra]);all.sort((a,b)=>a[1].ts-b[1].ts);
 const best={},out={};
 for(const[id,e]of all){
  const put=(k,v,up,txt)=>{const b=best[k];if(b===undefined||(up?v>b:v<b)){if(b!==undefined&&txt)(out[id]=out[id]||[]).push(txt);best[k]=v}};
  if(e.km!=null){
   const a=ACT[e.act]?e.act:'run',A=ACT[a];
   if(e.km>=1)put(a+':d',+(+e.km).toFixed(2),true,`${LONG[a]}: ${km2(e.km*1000)} km`);
   if(e.splits?.length&&a!=='walk')put(a+':s',Math.min(...e.splits),false,`${A.sp>1?`Tus ${A.sp} km más rápidos`:'Tu kilómetro más rápido'}: ${mmss(Math.min(...e.splits))}`);
  }
  for(const[n,x]of Object.entries(e.ex||{})){
   if(x.w)put(n+':w',x.w,true,`${n}: ${kg(x.w)}`);
   else if(x.r?.length){const m=Math.max(...x.r);if(m>0)put(n+':r',m,true,`${n}: ${m} repeticiones`)}
  }
 }
 return{best,out};
}
const recHtml=r=>r?.length?`<div class="win"><b>★ ${r.length>1?'Nuevos récords':'Nuevo récord'}</b>${r.slice(0,3).map(t=>`<span>${esc(t)}</span>`).join('')}${r.length>3?`<span>y ${r.length-3} más</span>`:''}</div>`:'';
/* Al terminar: récords y cómo va el objetivo. Sin id, la sesión aún no está guardada */
function logro(e,id){
 const o=objOf(),p=part(e,o.t),sum=weekSum(o.t)+(id?0:p);
 return{o,p,sum,de:sum-p,meta:p>0&&sum>=o.n&&sum-p<o.n,recs:records(id?null:e).out[id||'draft']||[]};
}
function winHtml(e,id){
 if(!e)return'';
 const{o,p,sum,meta,recs}=logro(e,id);
 return recHtml(recs)+(!p?'':sum>=o.n?(meta?'<div class="win"><b>✓ Meta semanal cumplida</b></div>':''):`<p class="gl">Esta semana llevas ${num(sum,o.t)} de ${plur(o.n,...OBJ[o.t].u)}</p>`);
}
/* Semanas seguidas con al menos una sesión, contando la que se acaba de hacer */
function rachaCon(e){
 const S=new Set([e,...Object.values(LOG)].filter(x=>x?.date&&!x.warm).map(x=>monday(x.date))),d=dparse(monday(new Date()));
 let n=0;while(S.has(dstr(d))){n++;d.setDate(d.getDate()-7)}return n;
}
const festKey=o=>monday(new Date())+o.t+o.n;
/* Celebra la meta una vez por semana; si solo hay récord, basta con confeti */
function celebra(e,id){
 const g=logro(e,id),o=g.o,K=OBJ[o.t];
 if(g.meta&&state.fest!==festKey(o)&&(e.km==null||e.dur>=60||DEMO)){
  if(id){state.fest=festKey(o);save()}
  const n=rachaCon(e),v=x=>o.t==='km'?num(x,o.t):String(Math.floor(x+1e-6));
  setTimeout(()=>{ovOpen('fest');FIESTA.meta({de:g.de,a:g.sum,meta:o.n,txt:v,unidad:plur(o.n,...K.u),titulo:'¡Meta cumplida!',sub:n>1?`Llevas ${n} semanas seguidas. ¡Sigue así!`:'Lo que te propusiste esta semana, hecho.',recs:g.recs,beep,buzz})},450);
 }else if(g.recs.length)setTimeout(()=>{FIESTA.lluvia();[784,1047].forEach((f,i)=>setTimeout(()=>beep(f,.4),i*110));buzz([30,40,60])},450);
}
$('fest').addEventListener('click',()=>{if(OV.includes('fest'))ovClose('fest')});
let objOpen=false;
/* Rueda de la meta: avanza desde lo último que mostró; pasada la meta empieza otra vuelta */
let ringF=0,ringRaf=0;
function ringTo(f){
 const arc=$('rga'),tip=$('rgt'),de=ringF,C=2*Math.PI*48;cancelAnimationFrame(ringRaf);
 const pon=x=>{ringF=x;arc.style.strokeDasharray=`${Math.min(1,x)*C} ${C}`;arc.style.visibility=x>.002?'':'hidden';tip.setAttribute('transform',`rotate(${x*360} 60 60)`);tip.classList.toggle('mas',x>.95)};
 if(de===f||matchMedia('(prefers-reduced-motion:reduce)').matches)return pon(f);
 pon(de);let t0=null;const D=Math.min(1300,450+Math.abs(f-de)*850);
 const paso=t=>{t0=t0??t;const k=Math.min(1,(t-t0)/D);pon(de+(f-de)*(1-(1-k)**4));if(k<1)ringRaf=requestAnimationFrame(paso)};
 ringRaf=requestAnimationFrame(paso);
}
function renderObj(){
 const o=objOf(),K=OBJ[o.t],v=weekSum(o.t),ok=v>=o.n,q=Math.round((o.n-v)*10)/10||.1;
 $('goal').innerHTML=`<div class="gt"><div class="rg" role="progressbar" aria-label="Meta semanal" aria-valuemin="0" aria-valuemax="${o.n}" aria-valuenow="${Math.min(v,o.n)}" aria-valuetext="${num(v,o.t)} de ${plur(o.n,...K.u)}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="rb" cx="60" cy="60" r="48"/><circle class="ra" id="rga" cx="60" cy="60" r="48" transform="rotate(-90 60 60)"/><g id="rgt"><circle class="rs" cx="63.5" cy="12.2" r="9"/><circle class="rc1" cx="60" cy="12" r="9"/><circle class="rc2" cx="60" cy="12" r="5"/></g></svg><p aria-hidden="true"><b>${num(v,o.t)}</b><span>de ${o.n}</span></p></div>
 <div class="gx"><span>Meta semanal</span><b>${ok?'¡Meta cumplida!':v?`Te falta${q===1?'':'n'} ${num(q,o.t)} ${q===1?K.u[0]:K.u[1]}`:plur(o.n,...K.u)}</b><button class="lnk" type="button" id="gedit" aria-expanded="${objOpen}">${objOpen?'Listo':'Cambiar'}</button></div></div>
 ${objOpen?`<div class="seg">${Object.entries(OBJ).map(([k,x])=>`<input type="radio" name="obj" id="obj-${k}" value="${k}"${k===o.t?' checked':''}><label for="obj-${k}">${x.n}</label>`).join('')}</div>
 <div class="gst"><button class="btn" type="button" data-s="-1" aria-label="Menos">−</button><b>${o.n}</b><button class="btn" type="button" data-s="1" aria-label="Más">+</button></div>`:''}`;
 ringTo(Math.min(v/o.n,3));
}
function setObj(t,n){const K=OBJ[t];n=clamp(n,K.lo,K.hi);state.obj=t==='ses'&&n===planN()?null:{t,n};save();renderObj()}
$('goal').addEventListener('click',e=>{
 if(e.target.id==='gedit'){objOpen=!objOpen;renderObj();$('gedit').focus({preventScroll:true})}
 const s=+e.target.dataset.s;if(s){const o=objOf(),K=OBJ[o.t];setObj(o.t,o.n+s*K.st(s<0?o.n-1:o.n));$('goal').querySelector(`[data-s="${s}"]`).focus({preventScroll:true})}
});
$('goal').addEventListener('change',e=>{if(e.target.name!=='obj')return;const t=e.target.value;setObj(t,t==='ses'?planN():OBJ[t].def);$('obj-'+t).focus({preventScroll:true})});
function openSummary(recovered){
 const dur=Math.round(T.acc/1000),A=ACT[T.act];
 draft={ts:Date.now(),start:T.startAt,date:dstr(new Date(T.startAt||Date.now())),type:'R',act:T.act,title:T.title||A.free,mins:Math.round(dur/60),dur,km:+(T.dist/1000).toFixed(3),route:simplify(T.segs),splits:T.splits.slice(),goal:state.s.goal,lvl:state.s.lvl,feel:0,day:T.day};
 curId=null;
 $('eh').textContent=recovered?'Actividad recuperada':A.end;
 $('eb').innerHTML=`${recovered?'<p class="rnote">La app se cerró durante una actividad. Esto es lo que se llegó a guardar.</p>':''}<p><span class="chip cR">${A.chip}</span> ${esc(draft.title)}</p>${winHtml(draft)}${statsHtml(draft)}<div id="smap"></div>${splitsHtml(draft.splits,A)}${revHtml(draft)}${T.script?'<p class="rnote">No olvides los estiramientos de la vuelta a la calma.</p>':''}<div class="acts" style="margin-top:12px"><button class="btn pri" id="esave" type="button">Guardar</button><button class="btn" id="edisc" type="button">Descartar</button></div>`;
 $('entry').hidden=false;ovOpen('entry');sheetMap(draft.route);if(!recovered)celebra(draft);
}
function openEntry(id){
 const e=LOG[id];if(!e)return;curId=id;draft=null;pendingDel=null;
 $('eh').textContent=e.title||'Sesión';
 const route=e.route?.length&&e.route.some(s=>s.length);
 $('eb').innerHTML=`<p><span class="chip c${esc(e.type)}">${esc(label(e))}</span> ${esc(short(e.date))} · ${+e.mins||0} min</p>${recHtml(records().out[id])}${e.km!=null?statsHtml(e):''}${exHtml(e.ex)}${route?'<div id="smap"></div>':''}${splitsHtml(e.splits,actOf(e))}${revHtml(e)}<div class="acts" style="margin-top:12px">${route?'<button class="btn" id="egpx" type="button">Exportar GPX</button>':''}<button class="btn" id="edel" type="button">Borrar</button></div>`;
 $('entry').hidden=false;ovOpen('entry');if(route)sheetMap(e.route);
}
bindRev($('eb'),()=>draft||LOG[curId]);
function closeEntry(){flushRev();$('entry').hidden=true;if(smap){smap.remove();smap=null}}
$('eclose').addEventListener('click',()=>{if(draft){toast('Guarda o descarta la actividad');return}ovClose('entry')});
$('eb').addEventListener('click',e=>{
 const t=e.target,id=t.id;
 if(id==='esave'){
  const nid='l'+draft.ts,day=draft.day;delete draft.day;LOG[nid]=draft;saveLog();{const g=logro(draft,nid);if(g.meta){state.fest=festKey(g.o);save()}}
  if(day!=null&&week[day]&&!state.done.d[day]){state.done.d[day]=nid;save();renderWeek();renderDetail()}
  draft=null;resetRun();ovClose('entry');toast('Actividad guardada');show('prog');
 }
 if(id==='edisc'){if(pendingDel!=='draft'){pendingDel='draft';t.textContent='Toca otra vez para descartar';return}draft=null;resetRun();ovClose('entry');toast('Actividad descartada')}
 if(id==='edel'){if(pendingDel!==curId){pendingDel=curId;t.textContent='Toca otra vez para borrar';return}delete LOG[curId];for(const k in state.done.d)if(state.done.d[k]===curId)delete state.done.d[k];saveLog();save();renderWeek();renderDetail();ovClose('entry');renderHist();toast('Sesión borrada')}
 if(id==='egpx')shareFile(`ruta-${LOG[curId].date}.gpx`,gpx(LOG[curId]),'application/gpx+xml');
});
function gpx(e){
 const t0=e.start||e.ts;
 const segs=e.route.map(sg=>'<trkseg>'+sg.map(p=>`<trkpt lat="${p[0]}" lon="${p[1]}">${p[2]!=null?`<time>${new Date(t0+p[2]*1000).toISOString()}</time>`:''}</trkpt>`).join('')+'</trkseg>').join('');
 return`<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Rutinas" xmlns="http://www.topografix.com/GPX/1/1"><trk><name>${esc(e.title)}</name><type>${actOf(e).gpx}</type>${segs}</trk></gpx>`;
}
async function shareFile(name,text,type){
 if(NATIVO)try{return await NATIVO.archivo(name,text,type)}catch(e){toast('No se pudo guardar el archivo');return false}
 const f=new File([text],name,{type});
 try{if(navigator.canShare?.({files:[f]})){await navigator.share({files:[f],title:name});return true}}catch(e){if(e.name==='AbortError')return false}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);
}

/* Progreso */
function loadsHtml(){
 const E=Object.entries(PROG).filter(([,p])=>p.h?.length).sort((a,b)=>b[1].d.localeCompare(a[1].d)).slice(0,12);
 if(!E.length)return'';
 const now=p=>p.s?p.s+' s':(p.w?kg(p.w)+' × ':'')+p.r+' rep.';
 const diff=p=>{const a=p.h[0],b=p.h[p.h.length-1];if(p.s)return b.s-a.s?`${b.s-a.s>0?'+':''}${b.s-a.s} s`:'';if(b.w&&a.w&&b.w!==a.w)return`${b.w>a.w?'+':''}${kg(b.w-a.w)}`;if(b.r-a.r&&(b.w||0)===(a.w||0))return`${b.r>a.r?'+':''}${b.r-a.r} rep.`;return''};
 return`<div class="card"><h3>Tus cargas</h3><p class="rnote" style="margin:0 0 8px">Lo que te toca la próxima vez en cada ejercicio.</p><ul class="exl">${E.map(([n,p])=>{const d=diff(p);return`<li><span>${esc(n)}</span><b>${now(p)}${d?` <small class="up">${d}</small>`:''}</b></li>`}).join('')}</ul></div>`;
}
function renderMe(){
 const n=(state.name||'').trim(),G=k=>GROUPS.find(g=>g.k===k).o.find(o=>o[0]==state.s[k])[1];
 $('meav').textContent=n?[...n][0].toUpperCase():'';$('meav').classList.toggle('no',!n);
 if(document.activeElement!==$('mename'))$('mename').value=n;
 $('mesub').textContent=`${G('goal')} · ${G('lvl')} · ${state.s.days} días`;
}
$('mename').addEventListener('input',e=>{state.name=e.target.value.slice(0,30);save();renderMe()});
$('mename').addEventListener('keydown',e=>{if(e.key==='Enter')e.target.blur()});
function painHtml(H){
 const lim=Date.now()-14*864e5,c={};H.filter(e=>e.ts>=lim).forEach(e=>(e.pain||[]).forEach(z=>c[z]=(c[z]||0)+1));
 const r=Object.entries(c).filter(([,n])=>n>1).sort((a,b)=>b[1]-a[1]);
 return r.length?`<div class="notice"><p><strong>Molestias repetidas.</strong> En los últimos 14 días: ${r.map(([z,n])=>`${z.toLowerCase()} (${n} veces)`).join(', ')}.</p><p style="margin:0">Baja la intensidad o deja descansar esa zona. Si el dolor es fuerte o no mejora, consulta con un médico o fisioterapeuta.</p></div>`:'';
}
function kmHtml(H,B){
 const c={};H.forEach(e=>{if(e.km!=null){const k=ACT[e.act]?e.act:'run';c[k]=c[k]||{km:0,n:0};c[k].km+=+e.km||0;c[k].n++}});
 const k=Object.keys(ACT).filter(k=>c[k]);
 return k.length?`<div class="card"><h3>Tus actividades</h3><ul class="exl">${k.map(k=>`<li><span>${ACT[k].chip} <small class="mt">${c[k].n} ${c[k].n===1?'salida':'salidas'}</small>${B[k+':d']||B[k+':s']?`<small class="mt rc">${[B[k+':d']&&`La más larga, ${km2(B[k+':d']*1000)} km`,B[k+':s']&&`mejor${ACT[k].sp>1?`es ${ACT[k].sp}`:''} km, ${mmss(B[k+':s'])}`].filter(Boolean).join(' · ')}</small>`:''}</span><b>${c[k].km.toFixed(1).replace('.',',')} km</b></li>`).join('')}</ul></div>`:'';
}
let allH=false;
function renderHist(){
 renderMe();renderObj();
 const RC=records();
 const H=Object.entries(LOG).map(([id,e])=>({...e,id})).filter(e=>e&&e.date).sort((a,b)=>b.ts-a.ts);
 renderCare(H.length);
 $('more').hidden=!H.length;
 if(!H.length){$('hb').innerHTML='<div class="empty">Aquí verás tu progreso y tus reseñas cuando termines tu primera sesión.</div>';return}
 const tw=monday(new Date()),byW={};
 H.forEach(e=>{const k=monday(e.date);(byW[k]=byW[k]||{F:0,R:0,C:0,M:0,n:0});if(e.type in TYPE)byW[k][e.type]+=(+e.mins||0);if(!e.warm)byW[k].n++});
 const weeks=[];for(let i=11;i>=0;i--){const d=dparse(tw);d.setDate(d.getDate()-7*i);weeks.push(dstr(d))}
 let streak=0;{const d=dparse(tw);if(!byW[tw]?.n)d.setDate(d.getDate()-7);while(byW[dstr(d)]?.n){streak++;d.setDate(d.getDate()-7)}}
 const kmTot=H.reduce((a,e)=>a+(+e.km||0),0);
 const wm=weeks.map(k=>byW[k]?['F','R','C','M'].reduce((a,t)=>a+byW[k][t],0):0),max=Math.max(30,...wm);
 const cols=weeks.map((k,i)=>`<div class="col" title="Semana del ${short(k)}: ${wm[i]} min">${byW[k]?['F','R','C','M'].filter(t=>byW[k][t]).map(t=>`<div class="s${t}" style="height:${byW[k][t]/max*100}%"></div>`).join(''):''}</div>`).join('');
 const labs=weeks.map((k,i)=>`<span>${i%4===3?short(k):''}</span>`).join('');
 const row=e=>`<li><button type="button" data-id="${esc(e.id)}"><span class="dt">${esc(short(e.date))}</span><span>${esc(e.title)}<small>${e.km!=null?km2(e.km*1000)+' km · ':''}${+e.mins||0} min${FEEL[e.feel]?' · '+FEEL[e.feel]:''}${RC.out[e.id]?' · <b class="up">★ Récord</b>':''}</small>${e.note?.trim()?`<span class="q">«${esc(e.note.trim())}»</span>`:''}${e.pain?.length?`<span class="pz">${e.pain.map(z=>`<span class="chip cX">${esc(z)}</span>`).join('')}</span>`:''}</span><span class="go">›</span></button></li>`;
 $('hb').innerHTML=`${painHtml(H)}<div class="kpi">
 <div><b>${streak}</b><span>${streak===1?'semana seguida':'semanas seguidas'}</span></div>
 <div><b>${kmTot.toFixed(kmTot<100?1:0).replace('.',',')}</b><span>kilómetros en total</span></div></div>
 <div class="card"><h3>Sesiones y reseñas</h3><ul class="rec">${H.slice(0,allH?200:4).map(row).join('')}</ul>${H.length>4?`<div class="quiet" style="margin-top:4px"><button class="lnk" type="button" id="allh">${allH?'Ver menos':`Ver todas (${H.length})`}</button></div>`:H.some(e=>e.note?.trim())?'':'<p class="rnote" style="margin:8px 0 0">Toca una sesión para contar cómo te fue.</p>'}</div>`;
 $('hs').innerHTML=`<div class="card"><h3>Minutos por semana</h3><div class="cols">${cols}</div><div class="labs">${labs}</div>
 <div class="keys">${['F','R','C','M'].map(t=>`<span class="chip c${t}">${t==='R'?'Actividad':TYPE[t]}</span>`).join('')}</div></div>${kmHtml(H,RC.best)}${loadsHtml()}`;
}
$('hb').addEventListener('click',e=>{if(e.target.id==='allh'){allH=!allH;renderHist();return}const b=e.target.closest('[data-id]');if(b)openEntry(b.dataset.id)});
/* Cuidado de los datos */
let persisted=null;
async function protectData(){try{if(!navigator.storage?.persist)return;persisted=await navigator.storage.persisted();if(!persisted&&Object.keys(LOG).length)persisted=await navigator.storage.persist();renderCare(Object.keys(LOG).length)}catch(e){}}
function renderCare(n){
 if(!$('care')||!$('ver'))return;
 const old=!state.bk||Date.now()-state.bk>30*864e5;
 $('care').innerHTML=(n>=5&&old?`<div class="notice"><p><strong>Haz una copia de seguridad.</strong> ${state.bk?'La última fue hace más de un mes.':'Aún no has guardado ninguna.'} Tus datos solo están en este teléfono.</p><button class="btn pri" type="button" data-a="bk">Guardar copia</button></div>`:'');
 $('ver').textContent=`Versión ${VERSION} · ${persisted?'datos protegidos por el sistema':'el sistema podría borrar datos si falta espacio'}`;
}
$('care')?.addEventListener('click',e=>{if(e.target.dataset.a==='bk')backup()});
function backup(){shareFile(`rutinas-copia-${dstr(new Date())}.json`,JSON.stringify({v:1,state,log:LOG,prog:PROG}),'application/json').then(ok=>{if(ok!==false){state.bk=Date.now();save();renderHist()}})}
$('bk').addEventListener('click',backup);
$('rs').addEventListener('click',()=>$('rsf').click());
$('rsf').addEventListener('change',async e=>{
 const f=e.target.files[0];if(!f)return;
 try{const d=JSON.parse(await f.text());if(!d||typeof d.log!=='object')throw 0;const n=Object.keys(d.log).filter(k=>!LOG[k]).length;Object.assign(LOG,d.log);saveLog();if(d.prog&&typeof d.prog==='object'){for(const[k,v]of Object.entries(d.prog))if(!PROG[k]||(v.d||'')>(PROG[k].d||''))PROG[k]=v;saveProg()}
  const b=d.state;if(b&&typeof b==='object'){if(Array.isArray(b.mine)){const have=new Set((state.mine||[]).map(m=>m.id)),used=new Set((state.mine||[]).flatMap(m=>m.days||[]));state.mine=[...(state.mine||[]),...b.mine.filter(m=>m&&typeof m.id==='string'&&Array.isArray(m.ex)&&m.ex.some(n=>R.byName(n))&&!have.has(m.id)).map(m=>({id:m.id,n:cleanN(m.n),ex:m.ex.filter(n=>R.byName(n)).slice(0,12),sets:clamp(+m.sets||3,2,5),rest:clamp(+m.rest||60,30,90),xt:!!m.xt,days:(m.days||[]).filter(i=>i>=0&&i<7&&!used.has(i))}))]}if(!state.name&&typeof b.name==='string')state.name=b.name.slice(0,30);if(!state.obj&&OBJ[b.obj?.t]&&+b.obj.n>0)state.obj={t:b.obj.t,n:+b.obj.n}}
  if(state.wel===0){if(b?.s&&typeof b.s==='object'){for(const g of GROUPS)if(g.o.some(o=>o[0]==b.s[g.k]))state.s[g.k]=b.s[g.k];for(const[k]of TOGS)if(typeof b.s[k]==='boolean')state.s[k]=b.s[k];if(+b.seed)state.seed=+b.seed;renderForm()}if(OV.includes('wel'))ovDo('wel')}
  build();renderHist();toast(`Copia restaurada: ${n} sesiones nuevas`)}
 catch(err){toast('Ese archivo no es una copia de seguridad válida')}
 e.target.value='';
});

/* Ciclo de vida */
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){flushRev();if(T.on)T.hiddenAt=Date.now()}
 else{if(!P.on&&state.done.wk!==monday(new Date())){state.sel=null;build()}if(T.on||P.on)WL.on();if(T.on&&T.hiddenAt){const g=Math.round((Date.now()-T.hiddenAt)/1000);if(g>15&&!NATIVO)toast(`Sin GPS durante ${g} s con la pantalla apagada`);T.hiddenAt=0}if(view==='run')map.wake()}
});
addEventListener('beforeunload',e=>{if(T.on){e.preventDefault();e.returnValue=''}});
document.addEventListener('keydown',e=>{
 if(!P.on||e.target.closest?.('textarea,input'))return;
 if(e.key==='Escape')ovClose('player');
 else if(e.key===' '){e.preventDefault();togglePause()}
 else if(e.key==='ArrowRight'&&!P.fin)go(P.i+1);
 else if(e.key==='ArrowLeft'&&!P.fin&&P.i>0)go(P.i-1);
});

renderForm();build();rctl();
$('voice').checked=state.voice!==0;
$('voice').addEventListener('change',e=>{state.voice=e.target.checked?1:0;save()});
/* Apariencia por plataforma */
if(window.UI&&$('look')){
 const r=$('ui-'+UI.pref());if(r)r.checked=true;
 $('look').addEventListener('change',e=>UI.set(e.target.value));
 $('main').addEventListener('scroll',()=>document.documentElement.classList.toggle('scr',$('main').scrollTop>12),{passive:true});
 // Onda de Material al tocar (solo con el estilo Android)
 const calm=matchMedia('(prefers-reduced-motion:reduce)');
 document.addEventListener('pointerdown',e=>{
  if(document.documentElement.dataset.ui!=='md'||calm.matches)return;
  const b=e.target.closest('.btn,.day,.libgrid button,.cats button,.tabs button,.seg:not(.tog) label');if(!b||b.disabled)return;
  const q=b.getBoundingClientRect(),x=e.clientX-q.left,y=e.clientY-q.top,d=2*Math.hypot(Math.max(x,q.width-x),Math.max(y,q.height-y)),s=document.createElement('span');
  s.className='rip';s.style.cssText=`width:${d}px;height:${d}px;left:${x-d/2}px;top:${y-d/2}px`;
  s.addEventListener('animationend',()=>s.remove());b.appendChild(s);
 },{passive:true});
}
/* Instalación: Android ofrece su propio aviso; en iPhone se explica cómo */
let installEv=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEv=e;renderInstall()});
addEventListener('appinstalled',()=>{installEv=null;renderInstall();toast('App instalada')});
function renderInstall(){
 const box=$('install');if(!box)return;
 if(STANDALONE||state.noInst){box.innerHTML='';return}
 if(installEv)box.innerHTML='<div class="notice"><p><strong>Instala la app</strong> para abrirla desde la pantalla de inicio, a pantalla completa y sin conexión.</p><div class="acts"><button class="btn pri" type="button" data-a="inst">Instalar</button><button class="btn" type="button" data-a="no">Ahora no</button></div></div>';
 else if(IOS)box.innerHTML='<div class="notice"><p><strong>Instálala en tu iPhone:</strong> toca Compartir y luego «Añadir a pantalla de inicio». Así funciona a pantalla completa y el GPS va mejor.</p><div class="acts"><button class="btn" type="button" data-a="no">Entendido</button></div></div>';
 else box.innerHTML='';
}
$('install')?.addEventListener('click',async e=>{const a=e.target.dataset.a;if(a==='inst'&&installEv){installEv.prompt();await installEv.userChoice.catch(()=>{});installEv=null;renderInstall()}if(a==='no'){state.noInst=1;save();renderInstall()}});
renderInstall();
/* ---------- Bienvenida: tres preguntas y el plan queda hecho ---------- */
const WEL=[
 {k:'goal',h:'¿Qué quieres conseguir?',o:[['fue','Ganar fuerza','Series con pausas','Flexiones'],['res','Tener más resistencia','Correr y aguantar más','Trote suave'],['gra','Perder grasa','Circuitos con ritmo','Jumping jacks'],['mov','Moverme mejor','Movilidad y estiramientos','']]},
 {k:'lvl',h:'¿Cuánto entrenas ahora?',o:[['ini','Estoy empezando','Unos 20 minutos por sesión'],['int','Entreno a veces','Unos 30 minutos por sesión'],['ava','Entreno a menudo','Unos 45 minutos por sesión']]},
 {k:'days',h:'¿Cuántos días por semana?',p:'Mejor pocos y cumplirlos. Siempre puedes subir.',o:[[2,'2 días'],[3,'3 días'],[4,'4 días'],[5,'5 días'],[6,'6 días']]}];
let welI=0,welA={};
function welGo(i,dir=1){
 welI=i;const W=WEL[i-1],mv=R.LIB.find(x=>x.c==='movil'&&FIG.svg(x.n))?.n;let h;
 if(i===0)h=`<div class="wf">${FIG.svg('Jumping jacks',{anim:true})}</div><h2 id="welh">Te damos la bienvenida a Rutinas</h2><p>Responde tres preguntas y te hacemos un plan a tu medida.</p><div class="wb"><button class="btn pri" type="button" data-w="next">Empezar</button><button class="lnk" type="button" data-w="copy">Tengo una copia de seguridad</button></div>`;
 else if(W)h=`<h2 id="welh">${W.h}</h2>${W.p?`<p>${W.p}</p>`:''}<div class="wo">${W.o.map(([v,t,d,f])=>`<button type="button" data-o="${v}" aria-pressed="${welA[W.k]==v}">${W.k==='goal'?`<span class="th">${FIG.svg(f||mv)}</span>`:''}<span><b>${t}</b>${d?`<small>${d}</small>`:''}</span></button>`).join('')}</div>`;
 else{
  const n=week.filter(Boolean).length;
  h=`<h2 id="welh">Tu plan está listo</h2><p>${plur(n,'día','días')} por semana. Esa es también tu meta semanal.</p><ul class="wd">${week.map((d,j)=>d?`<li><b>${DAYS[j]}</b><span>${d.title}<small>${mins(d.steps)} min · ${TYPE[d.t]}</small></span></li>`:'').join('')}</ul><div class="wb"><button class="btn pri" type="button" data-w="end">Ver mi plan</button><p class="rnote">Puedes ajustarlo cuando quieras en «Cambiar plan».</p></div>`;
 }
 $('welb').innerHTML=`<div class="ws" style="--d:${dir}">${h}</div>`;$('welt').hidden=i===0;$('welk').hidden=i>WEL.length;
 $('welp').innerHTML=WEL.map((_,j)=>`<i${j<i?' class="on"':''}></i>`).join('');$('welp').setAttribute('aria-label',`Paso ${Math.min(i,3)} de 3`);$('welp').style.visibility=i?'visible':'hidden';
 $('wel').scrollTop=0;FIG.start($('welb'));if(dir)$('welh').tabIndex=-1,$('welh').focus({preventScroll:true});
}
function welPlan(){Object.assign(state.s,welA,{min:{ini:20,int:30,ava:45}[welA.lvl]});state.sel=null;renderForm();build()}
function closeWel(){state.wel=1;save();$('wel').hidden=true;$('welb').innerHTML='';welI=0}
$('wel').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const a=b.dataset.w;
 if(b.id==='welt')return welGo(welI-1,-1);
 if(b.id==='welk'||a==='end'){welI=0;return ovClose('wel')}
 if(a==='next')return welGo(1);
 if(a==='copy')return $('rsf').click();
 if(b.dataset.o&&!b.closest('.go')){
  const W=WEL[welI-1];welA[W.k]=W.k==='days'?+b.dataset.o:b.dataset.o;
  for(const x of b.parentNode.children)x.setAttribute('aria-pressed',x===b);
  b.parentNode.classList.add('go');buzz(10);
  const n=welI+1;setTimeout(()=>{if($('wel').hidden||welI!==n-1)return;if(n>WEL.length)welPlan();welGo(n)},240);
 }
});
if(state.wel===0&&!DEMO&&!load(VKEY,null)){$('wel').hidden=false;ovOpen('wel');welGo(0,0)}
/* Atajos del icono (Android): #run y #prog */
{const v=location.hash.slice(1);if(v!=='plan'&&VIEWS.includes(v))show(v)}
const live=load(VKEY,null);
/* Añade los puntos que el teléfono siguió guardando después de la última copia de la pantalla */
function addPts(pts){
 const A=ACT[T.act];let seg=T.segs[T.segs.length-1];
 for(const[t,la,lo,ac]of pts){
  if(ac>35)continue;const pt=[la,lo],last=seg?.[seg.length-1],dt=last?(t-last[2])/1000:0;
  if(!last||dt>30){seg=[[la,lo,t]];T.segs.push(seg);continue}
  const d=hav(last,pt);if(d<4||(dt>0&&d/dt>A.max))continue;
  T.dist+=d;T.acc+=dt*1000;seg.push([la,lo,t]);
 }
}
if(live&&live.segs){
 Object.assign(T,{segs:live.segs,dist:live.dist||0,acc:live.acc||0,splits:live.splits||[],title:live.title||'',day:live.day??null,startAt:live.startAt||Date.now(),act:ACT[live.act]?live.act:'run'});
 const fin=()=>openSummary(true);
 if(NATIVO)NATIVO.recuperar(live.segs.flat().at(-1)?.[2]||T.startAt).then(addPts).catch(()=>{}).then(fin);else fin();
}
if(NATIVO)$('rnote').textContent='Puedes bloquear el teléfono: la ruta se sigue grabando y verás una notificación con la distancia.';
if(DEMO)toast('Modo demostración: GPS simulado');
/* Actualizaciones: busca versión nueva al volver a la app y avisa */
function updReady(){
 const b=$('upd');if(!b){location.reload();return}b.hidden=false;
 b.onclick=()=>{if(T.on){toast('Termina la actividad para actualizar');return}location.reload()};
}
if(!NATIVO&&'serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){
 const hadCtl=!!navigator.serviceWorker.controller;
 navigator.serviceWorker.register('sw.js').then(reg=>{
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)reg.update().catch(()=>{})});
 }).catch(()=>{});
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(hadCtl)updReady()});
}
protectData();
})();
