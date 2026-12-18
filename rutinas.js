/* Generador de rutinas: datos y lógica, sin interfaz. Expone window.R */
(() => {
const DAYS=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
const PAT={2:[0,3],3:[0,2,4],4:[0,1,3,5],5:[0,1,2,4,5],6:[0,1,2,3,4,5]};
const EQ={c:'c',m:'cm',b:'cb',g:'cmbg'};
const BUD={20:[5,12,3],30:[7,19,4],45:[8,31,6],60:[10,42,8]};
const TYPE={F:'Fuerza',C:'Circuito',R:'Trote',M:'Movilidad'};
const DEF={goal:'res',lvl:'int',days:3,min:30,eq:'c',jogWarm:true,runs:true};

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
Flexiones|c|empuje|Apoya las rodillas si hace falta
Fondos en silla|c|empuje|Codos hacia atrás, no hacia fuera
Flexión en pica|c|empuje|Cadera alta, cabeza entre las manos
Flexiones diamante|c|empuje|Manos juntas bajo el pecho
Press de hombro con mancuernas|m|empuje|Abdomen firme, no arquees
Press de suelo con mancuernas|m|empuje|Codos a 45 grados
Press de banca|g|empuje|Escápulas juntas en el banco
Press militar con barra|g|empuje|Glúteos apretados
Press de pecho con banda|b|empuje|Banda anclada detrás de ti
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
Jumping jacks|c|cardio|Aterriza suave
Burpees|c|cardio|Sin salto si estás empezando
Skipping en el sitio|c|cardio|Rodillas a la altura de la cadera
Saltos de sentadilla|c|cardio|Amortigua al caer
Thrusters con mancuernas|m|cardio|Sentadilla y press en un solo gesto
Swing con mancuerna|m|cardio|La fuerza sale de la cadera
Remo ergómetro|g|cardio|Piernas, tronco, brazos
Sprint en bicicleta estática|g|cardio|Resistencia media, cadencia alta`.split('\n').map(l=>{const[n,e,c,t]=l.split('|');return{n,e,c,t}});

const DRILLS={
 R:['Skipping bajo','Talones al glúteo','Balanceo de piernas adelante y atrás','Balanceo lateral de piernas','Zancada con rotación','Círculos de cadera','Elevación de rodillas caminando'],
 U:['Círculos de brazos','Rotación torácica de pie','Abrazos dinámicos','Flexión escapular','Círculos de hombro','Jumping jacks suaves','Zancada con rotación'],
 L:['Sentadilla con pausa','Balanceo de piernas adelante y atrás','Círculos de cadera','Zancada con rotación','Puente de glúteo','Talones al glúteo','Skipping bajo'],
 G:['Círculos de brazos','Sentadilla con pausa','Zancada con rotación','Círculos de cadera','Balanceo de piernas adelante y atrás','Rotación torácica de pie','Jumping jacks suaves']};
const STRETCH=['Cuádriceps de pie','Isquiotibiales sentado','Gemelos en la pared','Glúteo en figura 4','Pecho en el marco de la puerta','Postura del niño','Flexor de cadera en zancada','Hombro cruzado'];
const FLOWS=['Gato-vaca','Estiramiento del corredor con rotación','Sentadilla profunda sostenida','Rotación torácica en cuadrupedia','90/90 de cadera','Perro boca abajo a cobra','Puente de glúteo lento','Bicho muerto lento','Balanceo de piernas','Plancha con toque de hombro'];
const SCH={fue:{ini:[3,'8-10',75],int:[4,'6-8',90],ava:[5,'5',120]},res:{ini:[2,'12',45],int:[3,'12-15',45],ava:[3,'15-20',40]}};
const CORE_S={ini:30,int:40,ava:45};
const CIR={ini:[30,30],int:[40,20],ava:[45,15]};
const SPLIT={F:['pierna','empuje','tiron','core','pierna','empuje','tiron'],L:['pierna','pierna','core','pierna','pierna','core','pierna'],U:['empuje','tiron','empuje','tiron','core','empuje','tiron']};
const SPLITN={F:'Cuerpo completo',L:'Tren inferior',U:'Tren superior'};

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
 const used=[];SPLIT[split].slice(0,n).forEach(c=>used.push(pickEx(r,c,S.eq,used)));
 const it=[],st=[],K='Bloque principal',cs=CORE_S[S.lvl];
 used.forEach((x,j)=>{
  const core=x.c==='core';
  it.push({n:x.n,i:x.t,d:core?`${sets} × ${cs} s`:`${sets} × ${reps} · descanso ${rest} s`});
  for(let i=0;i<sets;i++){
   st.push({n:x.n,d:`Serie ${i+1} de ${sets} · ${core?cs+' s':reps+' repeticiones'} · ${x.t}`,s:core?cs:0,k:K});
   if(!(j===used.length-1&&i===sets-1))st.push({n:'Descanso',d:i<sets-1?'Respira y prepárate para la siguiente serie':'Siguiente: '+(used[j+1]?.n||''),s:core?30:rest,k:K,rest:1});
  }
 });
 return{title:SPLITN[split],it,st};
}

function circuit(r,S,m){
 const[wk,rs]=CIR[S.lvl];
 const used=[];['cardio','pierna','empuje','core','cardio','tiron'].forEach(c=>used.push(pickEx(r,c,S.eq,used)));
 const rounds=clamp(Math.floor((m*60+60)/(used.length*(wk+rs)+60)),2,6);
 const it=[{n:`${rounds} rondas`,d:'1 min de descanso entre rondas'}],st=[],K='Bloque principal';
 used.forEach(x=>it.push({n:x.n,i:x.t,d:`${wk} s · pausa ${rs} s`}));
 for(let q=0;q<rounds;q++){used.forEach((x,j)=>{
  st.push({n:x.n,d:`Ronda ${q+1} de ${rounds} · ${x.t}`,s:wk,k:K});
  const last=j===used.length-1;
  if(!(last&&q===rounds-1))st.push({n:last?'Descanso entre rondas':'Pausa',d:'Siguiente: '+used[last?0:j+1].n,s:last?60:rs,k:K,rest:1});
 })}
 return{title:'Circuito metabólico',it,st};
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
 const order=[];let prev='';
 for(let i=0;i<n;i++){const ks=Object.keys(c).filter(k=>c[k]>0).sort((a,b)=>c[b]-c[a]);const k=ks.find(k=>k!==prev)||ks[0];order.push(k);c[k]--;prev=k}
 const nF=order.filter(t=>t==='F').length;
 const splits=S.goal==='fue'&&nF>=3?['L','U','F']:['F'];
 let fi=0,ri=0;const[w,m,cd]=BUD[S.min];
 const week=Array(7).fill(null);
 order.forEach((t,i)=>{
  let M,key='G';
  if(t==='F'){const sp=splits[fi%splits.length];M=strength(r,S,sp,m);key=sp==='F'?'G':sp;if(splits.length===1&&nF>1)M.title+=' '+'AB'[fi%2];fi++}
  if(t==='C')M=circuit(r,S,m);
  if(t==='R'){M=run(r,S,m,ri++);key='R'}
  if(t==='M')M=mobility(r,S,m);
  const W=warmup(r,S,t,w,key),C=cooldown(r,S,t,cd);
  week[PAT[n][i]]={t,title:M.title,W,M,C,steps:[...W.st,...M.st,...C.st]};
 });
 return week;
}
const mins=st=>Math.round(st.reduce((a,x)=>a+(x.s||40),0)/60);

const GROUPS=[
 {k:'goal',l:'Objetivo',o:[['fue','Fuerza'],['res','Resistencia'],['gra','Perder grasa'],['mov','Movilidad']]},
 {k:'lvl',l:'Nivel',o:[['ini','Principiante'],['int','Intermedio'],['ava','Avanzado']]},
 {k:'days',l:'Días por semana',o:[[2,'2'],[3,'3'],[4,'4'],[5,'5'],[6,'6']]},
 {k:'min',l:'Minutos por sesión',o:[[20,'20'],[30,'30'],[45,'45'],[60,'60']]},
 {k:'eq',l:'Equipo',o:[['c','Peso corporal'],['m','Mancuernas'],['b','Bandas'],['g','Gimnasio']]}];

window.R={DAYS,TYPE,DEF,GROUPS,plan,mins,fmt,mmss,clamp};
})();
