/* Generador de rutinas: datos y lógica, sin interfaz. Expone window.R */
(() => {
const DAYS=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
const PAT={2:[0,3],3:[0,2,4],4:[0,1,3,5],5:[0,1,2,4,5],6:[0,1,2,3,4,5]};
const EQ={c:'c',m:'cm',b:'cb',g:'cmbg'};
const BUD={20:[5,12,3],30:[7,19,4],45:[8,31,6],60:[10,42,8]};
const TYPE={F:'Fuerza',C:'Circuito',R:'Trote',M:'Movilidad'};
const DEF={goal:'res',focus:'eq',lvl:'int',days:3,min:30,eq:'c',jogWarm:true,runs:true};

const EX=`Sentadilla|c|pierna|Rodillas en la línea de los pies
Zancada alterna|c|pierna|Tronco erguido, rodilla trasera cerca del suelo
Puente de glúteo|c|pierna|Aprieta glúteos arriba un segundo
Sentadilla búlgara|cm|pierna|Pie trasero sobre una silla
Subida al escalón|c|pierna|Empuja con el talón de la pierna de arriba
Elevación de talones|cm|pierna|Baja lento, sube rápido
Sentadilla goblet|mg|pierna|Mancuerna pegada al pecho
Peso muerto rumano|m|pierna|Espalda neutra, cadera hacia atrás
Peso muerto con barra|g|pierna|Barra pegada a las piernas
Sentadilla con barra|g|pierna|Baja hasta paralelo con control
Prensa de piernas|g|pierna|No bloquees las rodillas arriba
Sentadilla con banda|b|pierna|Banda bajo los pies, sobre los hombros
Paso lateral con banda|b|pierna|Banda en las rodillas, cadera baja
Sentadilla sumo|cm|pierna|Pies abiertos, rodillas hacia fuera
Zancada lateral|c|pierna|Cadera atrás, pie de apoyo plano
Sentadilla isométrica en pared|c|pierna|Rodillas a 90 grados, espalda en la pared|iso
Flexiones|c|empuje|Apoya las rodillas si hace falta
Fondos en silla|c|brazo|Codos hacia atrás, no hacia fuera
Flexión en pica|c|empuje|Cadera alta, cabeza entre las manos
Flexiones diamante|c|brazo|Manos juntas bajo el pecho
Press de hombro con mancuernas|m|empuje|Abdomen firme, no arquees
Press de suelo con mancuernas|m|empuje|Codos a 45 grados
Press de banca|g|empuje|Escápulas juntas en el banco
Press militar con barra|g|empuje|Glúteos apretados
Press de pecho con banda|b|empuje|Banda anclada detrás de ti
Flexiones abiertas|c|empuje|Manos más anchas que los hombros
Flexiones inclinadas|c|empuje|Manos sobre una silla firme o un banco
Curl de bíceps|m|brazo|Codos pegados al cuerpo, sin balanceo
Curl martillo|m|brazo|Palmas mirando hacia dentro
Curl con banda|b|brazo|Banda bajo los pies, sube controlando
Curl con barra|g|brazo|Espalda quieta, baja en dos segundos
Curl isométrico con toalla|c|brazo|Pisa la toalla y tira hacia arriba 3 segundos
Extensión de tríceps sobre la cabeza|m|brazo|Codos apuntando al techo
Patada de tríceps|m|brazo|Brazo pegado al cuerpo, estira del todo
Extensión de tríceps con banda|b|brazo|Banda anclada arriba, codos quietos
Jalón de tríceps en polea|g|brazo|Codos pegados, aprieta abajo
Elevación lateral|mb|brazo|Sube solo hasta la altura de los hombros
Elevación frontal|m|brazo|Brazos casi rectos, sin impulso
Plancha a flexión|c|brazo|Pasa de antebrazos a manos sin girar la cadera
Remo invertido bajo mesa|c|tiron|Cuerpo recto como una tabla
Superman|c|tiron|Pausa de un segundo arriba
Remo con toalla en puerta|c|tiron|Toalla firme en el pomo, inclina el cuerpo
Y-T-W tumbado|c|tiron|Pulgares hacia arriba, sin prisa
Remo a una mano|m|tiron|Lleva el codo hacia la cadera
Dominadas|g|tiron|Usa banda o máquina asistida si hace falta
Jalón al pecho|g|tiron|Saca pecho, baja a la clavícula
Remo en polea|g|tiron|Hombros abajo y atrás
Remo con banda|b|tiron|Junta las escápulas al final
Face pull con banda|b|tiron|Tira hacia la frente, codos altos
Plancha|c|core|Línea recta de hombros a talones
Plancha lateral|c|core|Cambia de lado a mitad de tiempo
Escaladores|c|core|Cadera estable, ritmo constante
Bicho muerto|c|core|Zona lumbar pegada al suelo
Press Pallof con banda|b|core|Resiste el giro, brazos estirados
Abdominales|c|core|Despega los hombros sin tirar del cuello
Giro ruso|cm|core|Apoya los pies si estás empezando
Elevación de piernas|c|core|Baja lento sin arquear la espalda
Plancha con toque de hombro|c|core|Pies abiertos para no balancear la cadera
Jumping jacks|c|cardio|Aterriza suave
Burpees|c|cardio|Sin salto si estás empezando
Skipping en el sitio|c|cardio|Rodillas a la altura de la cadera
Saltos de sentadilla|c|cardio|Amortigua al caer
Thrusters con mancuernas|m|cardio|Sentadilla y press en un solo gesto
Swing con mancuerna|m|cardio|La fuerza sale de la cadera
Remo ergómetro|g|cardio|Piernas, tronco, brazos
Sprint en bicicleta estática|g|cardio|Resistencia media, cadencia alta
Saltar la comba|c|cardio|Sin comba también vale: simula el giro
Boxeo de sombra|c|cardio|Golpes rápidos con la guardia alta
Zancadas con salto|c|cardio|Aterriza suave y sin tocar el suelo con la rodilla`.split('\n').map(l=>{const[n,e,c,t,f]=l.split('|');return{n,e,c,t,iso:f==='iso'}});

const DRILLS={
 R:['Skipping bajo','Talones al glúteo','Balanceo de piernas adelante y atrás','Balanceo lateral de piernas','Zancada con rotación','Círculos de cadera','Elevación de rodillas caminando'],
 U:['Círculos de brazos','Rotación torácica de pie','Abrazos dinámicos','Flexión escapular','Círculos de hombro','Jumping jacks suaves','Zancada con rotación'],
 L:['Sentadilla con pausa','Balanceo de piernas adelante y atrás','Círculos de cadera','Zancada con rotación','Puente de glúteo','Talones al glúteo','Skipping bajo'],
 G:['Círculos de brazos','Sentadilla con pausa','Zancada con rotación','Círculos de cadera','Balanceo de piernas adelante y atrás','Rotación torácica de pie','Jumping jacks suaves']};
const STRETCH=['Cuádriceps de pie','Isquiotibiales sentado','Gemelos en la pared','Glúteo en figura 4','Pecho en el marco de la puerta','Postura del niño','Flexor de cadera en zancada','Hombro cruzado'];
const FLOWS=['Gato-vaca','Estiramiento del corredor con rotación','Sentadilla profunda sostenida','Rotación torácica en cuadrupedia','90/90 de cadera','Perro boca abajo a cobra','Puente de glúteo lento','Bicho muerto lento','Balanceo de piernas','Plancha con toque de hombro'];
const SCH={fue:{ini:[3,'8-10',75],int:[4,'6-8',90],ava:[5,'5',120]},res:{ini:[2,'12',45],int:[3,'12-15',45],ava:[3,'15-20',40]}};
const CORE_S={ini:30,int:40,ava:45};
const CC={eq:['cardio','pierna','empuje','core','cardio','tiron'],arm:['cardio','brazo','pierna','brazo','cardio','core'],leg:['cardio','pierna','pierna','core','cardio','pierna'],core:['cardio','core','pierna','core','cardio','empuje']};
const CIR={ini:[30,30],int:[40,20],ava:[45,15]};
const SPLIT={A:['brazo','brazo','empuje','brazo','tiron','core','brazo'],K:['core','pierna','core','empuje','core','tiron','core'],F:['pierna','empuje','tiron','core','pierna','empuje','tiron'],L:['pierna','pierna','core','pierna','pierna','core','pierna'],U:['empuje','tiron','empuje','tiron','core','empuje','tiron']};
const SPLITN={A:'Brazos y hombros',K:'Abdomen y core',F:'Cuerpo completo',L:'Tren inferior',U:'Tren superior'};

const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const shuffle=(r,a)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const fmt=s=>s<60?s+' s':(s%60?Math.floor(s/60)+' min '+(s%60)+' s':s/60+' min');
const mmss=s=>{s=Math.max(0,Math.round(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=String(s%60).padStart(2,'0');return h?h+':'+String(m).padStart(2,'0')+':'+x:m+':'+x};

function pickEx(r,cat,eq,used){
 const ok=EX.filter(x=>x.c===cat&&[...x.e].some(e=>EQ[eq].includes(e)));
 const free=ok.filter(x=>!used.includes(x));
 const pool=free.length?free:ok;
 return pool[Math.floor(r()*pool.length)];
}

function warmup(r,S,t,w,key){
 const it=[],st=[],K='Calentamiento';
 const jog=S.jogWarm||t==='R';
 const a=Math.max(2,Math.round(w/2));
 const n=jog?'Trote suave':'Marcha rápida';
 it.push({n,d:fmt(a*60)});
 st.push({n,d:jog?'Ritmo en el que puedes hablar sin esfuerzo':'Sube las pulsaciones poco a poco',s:a*60,k:K,run:jog?'easy':''});
 const rem=(w-a)*60,pool=DRILLS[key];
 const k=clamp(Math.floor(rem/40),3,pool.length),per=Math.max(20,Math.floor(rem/k/5)*5);
 shuffle(r,pool).slice(0,k).forEach(x=>{it.push({n:x,d:fmt(per)});st.push({n:x,d:'Movimiento controlado, amplitud progresiva',s:per,k:K})});
 return{it,st};
}

function cooldown(r,S,t,c){
 const it=[],st=[],K='Vuelta a la calma';let rem=c*60;
 if(t==='R'||S.jogWarm){const s=Math.min(120,Math.round(rem/2/10)*10);const n=t==='R'?'Trote muy suave a caminar':'Caminar suave';it.push({n,d:fmt(s)});st.push({n,d:'Deja que baje la respiración',s,k:K,run:'easy'});rem-=s}
 const k=clamp(Math.floor(rem/30),2,STRETCH.length),per=Math.floor(rem/k/5)*5;
 shuffle(r,STRETCH).slice(0,k).forEach(x=>{it.push({n:x,d:fmt(per)});st.push({n:x,d:'Respira hondo, sin rebotes',s:per,k:K})});
 return{it,st};
}

function strength(r,S,split,m){
 const[sets,reps,rest]=(S.goal==='fue'?SCH.fue:SCH.res)[S.lvl];
 const n=clamp(Math.floor(m/(sets*(40+rest)/60)),3,7);
 const slots=[];SPLIT[split].slice(0,n).forEach(c=>slots.push(pickEx(r,c,S.eq,slots)));
 const make=(list,soft)=>buildStrength(S,list,soft?Math.max(2,sets-1):sets,reps,rest);
 return{title:SPLITN[split],slots,make,...make(slots)};
}
/* list: ejercicio de cada hueco (null = hueco vacío). j identifica el hueco para poder cambiarlo */
function buildStrength(S,list,sets,reps,rest){
 const it=[],st=[],K='Bloque principal',cs=CORE_S[S.lvl],used=list.filter(Boolean);
 used.forEach((x,j)=>{
  const core=x.c==='core'||x.c==='cardio'||x.iso;
  // Datos para la progresión: objetivo de la serie y si se usa peso
  const[lo,hi]=String(reps).split('-').map(Number),w=S.eq!=='c'&&S.eq!=='b'&&[...x.e].some(e=>e==='m'||e==='g');
  const inc=x.e.includes('m')?'m':'g';
  it.push({j:list.indexOf(x),n:x.n,i:x.t,d:core?`${sets} × ${cs} s`:`${sets} × ${reps} · descanso ${rest} s`,x:{t:core?'s':'r',lo:lo,hi:hi||lo,base:cs,w,inc}});
  for(let i=0;i<sets;i++){
   st.push({n:x.n,d:`Serie ${i+1} de ${sets} · ${core?cs+' s':reps+' repeticiones'} · ${x.t}`,s:core?cs:0,k:K,x:{set:i+1,sets,t:core?'s':'r',lo,hi:hi||lo,base:cs,w,inc,tip:x.t}});
   if(!(j===used.length-1&&i===sets-1))st.push({n:'Descanso',d:i<sets-1?'Respira y prepárate para la siguiente serie':'Siguiente: '+(used[j+1]?.n||''),s:core?30:rest,k:K,rest:1});
  }
 });
 return{it,st};
}

function circuit(r,S,m){
 const[wk,rs]=CIR[S.lvl];
 const slots=[];CC[S.focus||'eq'].forEach(c=>slots.push(pickEx(r,c,S.eq,slots)));
 const rounds=clamp(Math.floor((m*60+60)/(slots.length*(wk+rs)+60)),2,6);
 const make=(list,soft)=>buildCircuit(list,soft?Math.max(2,rounds-1):rounds,soft?Math.max(20,wk-10):wk,soft?rs+10:rs);
 return{title:'Circuito metabólico',slots,make,...make(slots)};
}
function buildCircuit(list,rounds,wk,rs){
 const used=list.filter(Boolean);
 const it=[{n:`${rounds} rondas`,d:'1 min de descanso entre rondas'}],st=[],K='Bloque principal';
 used.forEach(x=>it.push({j:list.indexOf(x),n:x.n,i:x.t,d:`${wk} s · pausa ${rs} s`}));
 for(let q=0;q<rounds;q++){used.forEach((x,j)=>{
  st.push({n:x.n,d:`Ronda ${q+1} de ${rounds} · ${x.t}`,s:wk,k:K});
  const last=j===used.length-1;
  if(!(last&&q===rounds-1))st.push({n:last?'Descanso entre rondas':'Pausa',d:'Siguiente: '+used[last?0:j+1].n,s:last?60:rs,k:K,rest:1});
 })}
 return{it,st};
}

function run(r,S,m,idx){
 const st=[],K='Bloque principal',add=(n,d,s,run)=>st.push({n,d,s,k:K,run});
 let title,it;
 const L=S.goal==='mov'?'mov':S.lvl;
 if(L==='mov'){title='Rodaje suave';it=[{n:`${m} min de trote suave`,d:'Ritmo conversacional'}];add('Trote suave','Puedes hablar con frases completas',m*60,'easy')}
 else if(L==='ini'){
  const[a,b]=idx%2?[2,2]:[1,2],reps=Math.max(2,Math.floor(m/(a+b)));
  title='Trote y caminata';it=[{n:`${reps} × (${a} min trote + ${b} min caminar)`,d:'Sin ahogarte: si no puedes hablar, baja el ritmo'}];
  for(let i=0;i<reps;i++){add('Trote',`Repetición ${i+1} de ${reps} · suave`,a*60,'easy');add('Caminar','Recupera caminando rápido',b*60,'walk')}
 }else{
  const ty=(L==='int'?['cont','fart','prog']:['int','tempo','cont'])[idx%3];
  if(ty==='cont'){title='Rodaje continuo';it=[{n:`${m} min continuos`,d:'Zona 2: cómodo, respiración controlada'}];add('Rodaje continuo','Ritmo cómodo, puedes hablar',m*60,'easy')}
  if(ty==='fart'){const reps=Math.floor(m/3);title='Fartlek';it=[{n:`${reps} × (1 min rápido + 2 min suave)`,d:'Cambios de ritmo por sensaciones'}];for(let i=0;i<reps;i++){add('Rápido',`Cambio ${i+1} de ${reps} · ritmo vivo pero controlado`,60,'hard');add('Suave','Trote de recuperación',120,'easy')}}
  if(ty==='prog'){const a=Math.floor(m/3)*60,c=m*60-2*a;title='Rodaje progresivo';it=[{n:`3 tramos de ${fmt(a)}`,d:'Suave, moderado y vivo'}];add('Tramo suave','Empieza muy cómodo',a,'easy');add('Tramo moderado','Respiración más marcada',a,'mid');add('Tramo vivo','Cómodo-duro, frases cortas',c,'hard')}
  if(ty==='int'){const reps=Math.floor(m*60/150);title='Series';it=[{n:`${reps} × (90 s fuerte + 60 s suave)`,d:'Fuerte: 8 de 10 de esfuerzo'}];for(let i=0;i<reps;i++){add('Fuerte',`Serie ${i+1} de ${reps}`,90,'hard');add('Suave','Trote muy suave para recuperar',60,'easy')}}
  if(ty==='tempo'){const b=m>=30?3:2,len=Math.floor((m-2*(b-1))/b);title='Tempo';it=[{n:`${b} × ${len} min a ritmo tempo`,d:'2 min suave entre bloques'}];for(let i=0;i<b;i++){add('Tempo',`Bloque ${i+1} de ${b} · cómodo-duro y constante`,len*60,'hard');if(i<b-1)add('Suave','Trote de recuperación',120,'easy')}}
 }
 return{title,it,st};
}

function mobility(r,S,m){
 const k=clamp(Math.floor(m*60/50),4,FLOWS.length*2),per=Math.floor(m*60/k/5)*5;
 const list=shuffle(r,FLOWS);const it=[],st=[];
 for(let i=0;i<k;i++){const x=list[i%list.length];st.push({n:x,d:'Lento y con buena respiración',s:per,k:'Bloque principal'});if(i<list.length)it.push({n:x,d:fmt(per)})}
 if(k>list.length)it.unshift({n:`${Math.ceil(k/list.length)} vueltas`,d:'Repite la secuencia'});
 return{title:'Movilidad',it,st};
}

function plan(S,seed){
 const r=rng(seed),n=S.days,c={F:0,C:0,R:0,M:0};
 if(S.goal==='fue'){c.R=S.runs&&n>=3?1:0;c.M=n>=5?1:0;c.F=n-c.R-c.M}
 if(S.goal==='res'){c.R=S.runs?Math.ceil(n/2):0;c.C=S.runs?0:Math.ceil(n/2);c.F=n-c.R-c.C}
 if(S.goal==='gra'){c.C=Math.ceil(n/2);c.R=S.runs?n-c.C:0;c.F=n-c.C-c.R}
 if(S.goal==='mov'){c.R=S.runs?Math.floor(n/2):0;c.M=n-c.R}
 if((S.focus||'eq')!=='eq'&&c.F===0){const k=['C','R','M'].sort((a,b)=>c[b]-c[a])[0];if(c[k]>0){c[k]--;c.F++}}
 const order=[];let prev='';
 for(let i=0;i<n;i++){const ks=Object.keys(c).filter(k=>c[k]>0).sort((a,b)=>c[b]-c[a]);const k=ks.find(k=>k!==prev)||ks[0];order.push(k);c[k]--;prev=k}
 const nF=order.filter(t=>t==='F').length;
 const FS={arm:['A','F','A','U'],leg:['L','F','L','U'],core:['K','F','K','U']}[S.focus];
 const splits=FS?(nF>1?FS:[FS[0]]):S.goal==='fue'&&nF>=3?['L','U','F']:['F'];
 let fi=0,ri=0;const[w,m,cd]=BUD[S.min];
 const week=Array(7).fill(null);
 order.forEach((t,i)=>{
  let M,key='G';
  if(t==='F'){const sp=splits[fi%splits.length];M=strength(r,S,sp,m);key={F:'G',A:'U',K:'G'}[sp]||sp;if(splits.length===1&&nF>1)M.title+=' '+'AB'[fi%2];fi++}
  if(t==='C')M=circuit(r,S,m);
  if(t==='R'){M=run(r,S,m,ri++);key='R'}
  if(t==='M')M=mobility(r,S,m);
  const W=warmup(r,S,t,w,key),C=cooldown(r,S,t,cd);
  week[PAT[n][i]]={t,wk:{G:'full',R:'run',U:'arm',L:'leg'}[key],title:M.title,W,M,C,steps:[...W.st,...M.st,...C.st]};
 });
 return week;
}
/* Cambiar un ejercicio y adaptar la sesión a una molestia.
   OKZ es una lista prudente de lo que apenas carga cada zona: lo que no está, se evita. */
const LOW='low',UP='up',ESP='esp',NECK='neck';
const ZONE={Cadera:LOW,Rodilla:LOW,Pierna:LOW,Pie:LOW,Hombro:UP,Brazo:UP,Espalda:ESP,Cuello:NECK};
const OKZ={
low:`Fondos en silla|Flexiones diamante|Curl de bíceps|Curl martillo|Curl con banda|Curl con barra|Extensión de tríceps sobre la cabeza|Extensión de tríceps con banda|Jalón de tríceps en polea|Elevación lateral|Elevación frontal|Plancha a flexión|Flexiones|Flexiones abiertas|Flexiones inclinadas|Press de hombro con mancuernas|Press de suelo con mancuernas|Press de banca|Press de pecho con banda|Remo invertido bajo mesa|Superman|Y-T-W tumbado|Dominadas|Jalón al pecho|Remo en polea|Remo con banda|Face pull con banda|Plancha|Plancha lateral|Bicho muerto|Press Pallof con banda|Abdominales|Plancha con toque de hombro|Boxeo de sombra|Círculos de brazos|Rotación torácica de pie|Abrazos dinámicos|Flexión escapular|Círculos de hombro|Pecho en el marco de la puerta|Hombro cruzado`,
up:`Sentadilla|Zancada alterna|Puente de glúteo|Sentadilla búlgara|Subida al escalón|Elevación de talones|Sentadilla sumo|Zancada lateral|Sentadilla isométrica en pared|Paso lateral con banda|Prensa de piernas|Bicho muerto|Abdominales|Elevación de piernas|Skipping en el sitio|Saltos de sentadilla|Zancadas con salto|Sprint en bicicleta estática|Skipping bajo|Talones al glúteo|Balanceo de piernas adelante y atrás|Balanceo lateral de piernas|Círculos de cadera|Elevación de rodillas caminando|Sentadilla con pausa|Cuádriceps de pie|Isquiotibiales sentado|Gemelos en la pared|Glúteo en figura 4|Flexor de cadera en zancada|90/90 de cadera|Puente de glúteo lento|Bicho muerto lento|Sentadilla profunda sostenida|Balanceo de piernas`,
esp:`Puente de glúteo|Subida al escalón|Elevación de talones|Sentadilla|Sentadilla isométrica en pared|Paso lateral con banda|Press de suelo con mancuernas|Press de pecho con banda|Flexiones inclinadas|Press de banca|Face pull con banda|Jalón al pecho|Curl de bíceps|Curl martillo|Curl con banda|Extensión de tríceps con banda|Jalón de tríceps en polea|Elevación lateral|Bicho muerto|Plancha|Press Pallof con banda|Círculos de brazos|Abrazos dinámicos|Círculos de hombro|Elevación de rodillas caminando|Talones al glúteo|Círculos de cadera|Cuádriceps de pie|Gemelos en la pared|Flexor de cadera en zancada|Pecho en el marco de la puerta|Hombro cruzado|Glúteo en figura 4|Gato-vaca|Puente de glúteo lento|Bicho muerto lento`,
neck:`Sentadilla|Zancada alterna|Sentadilla búlgara|Subida al escalón|Elevación de talones|Sentadilla sumo|Zancada lateral|Sentadilla isométrica en pared|Paso lateral con banda|Prensa de piernas|Press de suelo con mancuernas|Press de pecho con banda|Flexiones inclinadas|Press de banca|Remo en polea|Remo con banda|Curl de bíceps|Curl martillo|Curl con banda|Curl con barra|Extensión de tríceps con banda|Jalón de tríceps en polea|Bicho muerto|Press Pallof con banda|Plancha lateral|Sprint en bicicleta estática|Talones al glúteo|Balanceo de piernas adelante y atrás|Balanceo lateral de piernas|Círculos de cadera|Elevación de rodillas caminando|Sentadilla con pausa|Cuádriceps de pie|Isquiotibiales sentado|Gemelos en la pared|Flexor de cadera en zancada|Glúteo en figura 4|90/90 de cadera|Balanceo de piernas`};
for(const k in OKZ)OKZ[k]=new Set(OKZ[k].split('|'));
const safe=(n,Z)=>(Z||[]).every(z=>!ZONE[z]||OKZ[ZONE[z]].has(n));
const has=(Z,...g)=>(Z||[]).some(z=>g.includes(ZONE[z]));
const byName=n=>EX.find(x=>x.n===n);
const usable=(x,eq)=>[...x.e].some(e=>EQ[eq].includes(e));
/* Alternativas del mismo grupo que no estén ya en la sesión */
const alts=(x,list,eq,Z)=>EX.filter(y=>y.c===x.c&&usable(y,eq)&&safe(y.n,Z)&&(y===x||!list.includes(y)));
/* sw: cambios guardados por hueco; Z: zonas a cuidar; csw: cambios hechos sobre la sesión adaptada.
   Devuelve null si no queda una sesión razonable. */
function tailor(d,eq,sw,Z,csw){
 const out=o=>({...d,...o,steps:[...o.W.st,...o.M.st,...o.C.st]});
 const put=(l,s)=>{for(const[j,n]of Object.entries(s||{})){const x=byName(n);if(x&&l[j]!==undefined&&usable(x,eq)&&!l.includes(x))l[j]=x}return l};
 const list=d.M.slots?put(d.M.slots.slice(),sw):null;
 if(!Z?.length)return list?out({W:d.W,C:d.C,M:{...d.M,...d.M.make(list),list}}):d;
 const K='Bloque principal';
 if(d.t==='R'){
  if(!has(Z,LOW,ESP))return d;
  const s=Math.min(20,Math.round(mins(d.steps)*.75))*60;return out({walk:true,title:'Caminata suave',W:{it:[],st:[]},C:{it:[],st:[]},M:{it:[{n:'Caminar',d:fmt(s)+' · sin prisa'}],st:[{n:'Caminar',d:'Ritmo cómodo. Para si te molesta',s,k:K,run:'walk'}]}});
 }
 const move=!has(Z,LOW,ESP),fill=(st,from,k,pool)=>{if(!st.length)return[];const h=st.slice(0,from),l=st.slice(from),per=l[0]?.s||30,tpl=l[0]||{d:'',k:''};const o=l.filter(x=>safe(x.n,Z));for(const n of pool)if(o.length<k&&safe(n,Z)&&!o.some(x=>x.n===n))o.push({...tpl,n,s:per});return[...(move?h:[]),...o]};
 const wrap=st=>({st,it:st.map(x=>({n:x.n,d:fmt(x.s)}))});
 const drills=uniq(Object.values(DRILLS).flat()).filter(n=>!byName(n));
 const W=wrap(fill(d.W.st,1,4,drills).map(x=>x.run&&has(Z,NECK)?{...x,n:'Marcha rápida',d:'Sube las pulsaciones poco a poco',run:''}:x));
 const cw=d.C.st[0]?.run?1:0,C=wrap(fill(d.C.st,cw,2,STRETCH));
 if(!list){
  const pool=uniq([...FLOWS,...drills,...STRETCH]).filter(n=>safe(n,Z)).slice(0,6);if(pool.length<3)return null;
  const M=wrap([...pool,...pool].map(n=>({n,d:'Lento, sin llegar a notar dolor',s:45,k:K})));M.it=[{n:'2 vueltas',d:'Repite la secuencia'},...M.it.slice(0,pool.length)];
  return out({W,C,M});
 }
 const l=list.map(x=>safe(x.n,Z)?x:null);put(l,Object.fromEntries(Object.entries(csw||{}).filter(([,n])=>safe(n,Z))));
 list.forEach((x,j)=>{
  if(l[j])return;
  const free=EX.filter(y=>usable(y,eq)&&safe(y.n,Z)&&!l.includes(y)&&(y.c!=='cardio'||d.t==='C'));
  l[j]=free.find(y=>y.c===x.c)||free[(j*5)%(free.length||1)]||null;
 });
 if(l.filter(Boolean).length<Math.min(3,list.length)||(d.W.st.length&&!W.st.length))return null;
 return out({W,C,M:{...d.M,...d.M.make(l,true),list:l}});
}
/* Rutina creada por el usuario. Tiene la misma forma que un día del plan */
function custom(m,S){
 const slots=m.ex.map(byName).filter(Boolean),r=rng([...m.id].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)),no={it:[],st:[]};
 const up=slots.some(x=>['brazo','empuje','tiron'].includes(x.c)),lo=slots.some(x=>x.c==='pierna'),key=lo&&!up?'L':up&&!lo?'U':'G';
 const reps=(S.goal==='fue'?SCH.fue:SCH.res)[S.lvl][1],T={...S,eq:'g'};
 const make=(l,soft)=>buildStrength(T,l,soft?Math.max(2,m.sets-1):m.sets,reps,m.rest);
 const W=m.xt?warmup(r,S,'F',5,key):no,C=m.xt?cooldown(r,S,'F',3):no,M={title:m.n,slots,make,...make(slots)};
 return{t:'F',mine:m.id,wk:{L:'leg',U:'arm',G:'full'}[key],title:m.n,W,M,C,steps:[...W.st,...M.st,...C.st]};
}
/* Sesiones sueltas: calentar, movilidad y estirar */
const WARM={full:{n:'Cuerpo completo',k:'G'},run:{n:'Para correr',k:'R'},arm:{n:'Brazos y torso',k:'U'},leg:{n:'Piernas y bici',k:'L'},mov:{n:'Movilidad'},est:{n:'Estirar'}};
function warm(kind,m,jog,seed){
 const r=rng(seed);let o;
 if(kind==='mov')o=mobility(r,{},m);
 else if(kind==='est'){const k=Math.min(STRETCH.length,Math.floor(m*60/30)),per=Math.floor(m*60/k/5)*5,l=shuffle(r,STRETCH).slice(0,k);o={it:l.map(n=>({n,d:fmt(per)})),st:l.map(n=>({n,d:'Respira hondo, sin rebotes. Cambia de lado a mitad de tiempo si toca',s:per}))}}
 else o=warmup(r,{jogWarm:jog},'',m,WARM[kind].k);
 const lab=kind==='mov'?'Movilidad':kind==='est'?'Estiramientos':'Calentamiento';
 return{title:lab==='Calentamiento'?'Calentamiento · '+WARM[kind].n:lab,lab,it:o.it,steps:o.st.map(s=>({...s,k:lab}))};
}
const mins=st=>Math.round(st.reduce((a,x)=>a+(x.s||40),0)/60);

const GROUPS=[
 {k:'goal',l:'Objetivo',o:[['fue','Fuerza'],['res','Resistencia'],['gra','Perder grasa'],['mov','Movilidad']]},
 {k:'focus',l:'Enfoque',o:[['eq','Equilibrado'],['arm','Brazos'],['leg','Piernas'],['core','Abdomen']]},
 {k:'lvl',l:'Nivel',o:[['ini','Principiante'],['int','Intermedio'],['ava','Avanzado']]},
 {k:'days',l:'Días por semana',o:[[2,'2'],[3,'3'],[4,'4'],[5,'5'],[6,'6']]},
 {k:'min',l:'Minutos por sesión',o:[[20,'20'],[30,'30'],[45,'45'],[60,'60']]},
 {k:'eq',l:'Equipo',o:[['c','Peso corporal'],['m','Mancuernas'],['b','Bandas'],['g','Gimnasio']]}];

const CATN={brazo:'Brazos',pierna:'Piernas',empuje:'Pecho y hombros',tiron:'Espalda',core:'Abdomen',cardio:'Cardio',calent:'Calentamiento',estira:'Estiramientos',movil:'Movilidad'};
const MUS={brazo:'Bíceps, tríceps y hombros',pierna:'Piernas y glúteos',empuje:'Pecho, hombros y tríceps',tiron:'Espalda y bíceps',core:'Abdomen y zona media',cardio:'Cuerpo entero y corazón',calent:'Calentamiento dinámico',estira:'Estiramiento',movil:'Movilidad articular'};
const EQN={c:'Sin material',m:'Mancuernas',b:'Banda elástica',g:'Gimnasio'};
const uniq=a=>[...new Set(a)];
const LIB=[...EX.map(x=>({n:x.n,c:x.c,t:x.t,e:x.e})),
 ...uniq(Object.values(DRILLS).flat()).map(n=>({n,c:'calent',t:'Movimiento controlado, amplitud progresiva',e:'c'})),
 ...STRETCH.map(n=>({n,c:'estira',t:'Respira hondo y mantén sin rebotes',e:'c'})),
 ...FLOWS.map(n=>({n,c:'movil',t:'Lento y con buena respiración',e:'c'}))];
const info=n=>{const x=LIB.find(x=>x.n===n);return x?{...x,cat:CATN[x.c],mus:MUS[x.c],eq:[...x.e].map(e=>EQN[e]).join(' o ')}:null};

window.R={custom,tailor,alts,byName,safe,WARM,warm,DAYS,TYPE,DEF,GROUPS,plan,mins,fmt,mmss,clamp,LIB,CATN,info};
})();
