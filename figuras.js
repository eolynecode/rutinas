/* Figuras animadas que explican cada ejercicio. Expone window.FIG
   Cada animación son 2 o más poses: cadera (hip), hombro (sh) o inclinación (t),
   manos (hn cerca, hf lejos) y pies (fn, ff). Codos y rodillas se calculan con
   cinemática inversa, así los huesos mantienen su largo. La figura mira a la derecha. */
(() => {
const L={t:24,ua:12,fa:12,th:15,sh:15},HR=6.5,NK=2.5,G=90;
const rad=d=>d*Math.PI/180,lerp=(a,b,t)=>a+(b-a)*t,f=n=>n.toFixed(1);

const ST={hip:[50,60],t:0,hn:[53,60],hf:[49,60],fn:[53,90],ff:[47,90]};
const P=o=>({...ST,...o});
const PL={hip:[48,76],sh:[74,66],hn:[75,90],hf:[73,90],fn:[20,89],ff:[18,89]};
const FP={hip:[47,80],sh:[72,78],hn:[84,90],hf:[82,90],fn:[22,89],ff:[20,89]};
const SU={hip:[50,87],sh:[26,87],hn:[44,90],hf:[42,90],fn:[68,90],ff:[66,90]};
const QD={hip:[44,76],sh:[68,68],hn:[70,90],hf:[68,90],fn:[28,90],ff:[26,90]};
const SQ={hip:[40,73],t:35,hn:[77,53],hf:[75,53],fn:[52,90],ff:[50,90]};
const LU={hip:[48,72],t:0,hn:[51,70],hf:[49,70],fn:[64,90],ff:[32,90]};
const BENCH=[['r',30,76,46,4],['r',34,80,3,10],['r',70,80,3,10]];
const CHAIR=[['r',16,64,22,3],['r',18,67,2.5,23],['r',34,67,2.5,23],['r',16,38,2.5,26]];
const bikeK=[...Array(8)].map((_,i)=>{const a=i*Math.PI/4,c=[54,80],r=8;return{hip:[40,60],t:30,hn:[68,47],hf:[66,47],fn:[c[0]+r*Math.cos(a),c[1]+r*Math.sin(a)],ff:[c[0]-r*Math.cos(a),c[1]-r*Math.sin(a)]}});

const A={
 rest:{k:[P({hn:[56,62],hf:[53,62]}),P({t:2,hn:[56,61],hf:[53,61]})],d:3200},
 walk:{k:[P({hip:[50,61],fn:[60,90],ff:[40,90],hn:[44,58],hf:[58,57]}),P({hip:[50,61],fn:[40,90],ff:[60,90],hn:[58,57],hf:[44,58]})],d:1100},
 run:{k:[P({hip:[50,58],t:12,fn:[62,80],ff:[38,88],hn:[44,50],hf:[64,46]}),P({hip:[50,58],t:12,fn:[38,88],ff:[62,80],hn:[64,46],hf:[44,50]})],d:760},
 sprint:{k:[P({hip:[50,57],t:16,fn:[66,78],ff:[34,86],hn:[42,48],hf:[68,42]}),P({hip:[50,57],t:16,fn:[34,86],ff:[66,78],hn:[68,42],hf:[42,48]})],d:520},
 skip:{k:[P({hip:[50,58],fn:[58,73],ff:[50,90],hn:[42,50],hf:[62,44]}),P({hip:[50,58],fn:[50,90],ff:[58,73],hn:[62,44],hf:[42,50]})],d:620},
 buttkick:{k:[P({hip:[50,59],fn:[38,70],ff:[50,90],hn:[60,46],hf:[42,52]}),P({hip:[50,59],fn:[50,90],ff:[38,70],hn:[42,52],hf:[60,46]})],d:650},
 squat:{k:[P({hip:[52,60],hn:[74,38],hf:[72,38]}),SQ],d:2200},
 goblet:{k:[P({hip:[52,60],hn:[57,44],hf:[56,44]}),{...SQ,hn:[61,58],hf:[60,58]}],d:2200},
 squatbar:{k:[P({hip:[52,60],hn:[49,37],hf:[48,37]}),{...SQ,hn:[52,54],hf:[51,54]}],d:2200},
 jumpsquat:{k:[{...SQ,hn:[36,70],hf:[34,70]},P({hip:[52,55],hn:[56,10],hf:[54,10],fn:[52,86],ff:[50,86]})],d:1200},
 thruster:{k:[{...SQ,hn:[58,51],hf:[57,51]},P({hip:[52,60],hn:[53,12],hf:[51,12]})],d:2000},
 sumo:{front:1,k:[{hip:[50,61],t:0,hn:[53,70],fn:[64,90]},{hip:[50,72],t:0,hn:[53,80],fn:[64,90]}],d:2200},
 wallsit:{k:[{hip:[35,74],t:0,hn:[46,72],hf:[44,72],fn:[52,90],ff:[50,90]},{hip:[35,75],t:0,hn:[46,73],hf:[44,73],fn:[52,90],ff:[50,90]}],d:3000,props:[['r',26,8,4,82]]},
 lunge:{k:[P({hn:[53,60],hf:[51,60],fn:[54,90],ff:[46,90]}),LU],d:2200},
 bulgarian:{k:[P({hip:[50,61],fn:[58,90],ff:[30,74],hn:[53,61],hf:[51,61]}),{hip:[46,73],t:0,fn:[58,90],ff:[30,74],hn:[49,73],hf:[47,73]}],d:2200,props:[['r',14,74,24,4],['r',16,78,2.5,12],['r',34,78,2.5,12]]},
 stepup:{k:[P({hip:[48,62],fn:[64,76],ff:[46,90],hn:[51,62],hf:[49,62]}),P({hip:[62,47],fn:[64,76],ff:[68,68],hn:[65,47],hf:[63,47]})],d:2000,props:[['r',56,76,28,14]]},
 calf:{k:[ST,P({hip:[50,56],fn:[52,86],ff:[48,86],hn:[52,56],hf:[49,56]})],d:1600},
 bridge:{k:[{...SU,hip:[48,88]},{...SU,hip:[50,73],sh:[27,85]}],d:2000},
 deadlift:{k:[P({hn:[54,60],hf:[52,60]}),{hip:[40,62],t:72,hn:[63,78],hf:[61,78],fn:[52,90],ff:[50,90]}],d:2400},
 swing:{k:[{hip:[40,62],t:70,hn:[50,76],hf:[49,76],fn:[54,90],ff:[44,90]},P({hip:[52,60],hn:[76,38],hf:[75,38],fn:[54,90],ff:[44,90]})],d:1300},
 legpress:{k:[{hip:[36,80],sh:[18,62],hn:[36,82],hf:[34,82],fn:[62,56],ff:[60,56]},{hip:[36,80],sh:[18,62],hn:[36,82],hf:[34,82],fn:[50,64],ff:[48,64]}],d:2200,props:[['l',12,58,40,88]]},
 lateralwalk:{front:1,k:[{hip:[50,64],t:0,hn:[56,62],fn:[56,90]},{hip:[50,64],t:0,hn:[56,62],fn:[63,90]}],d:1000},
 pushup:{k:[PL,{...PL,hip:[49,83],sh:[76,79]}],d:1800},
 inclinepush:{k:[{hip:[52,66],sh:[70,47],hn:[74,70],hf:[72,70],fn:[30,89],ff:[28,89]},{hip:[51,71],sh:[70,57],hn:[74,70],hf:[72,70],fn:[30,89],ff:[28,89]}],d:1800,props:[['r',64,70,20,3],['r',66,73,2.5,17],['r',80,73,2.5,17]]},
 pike:{k:[{hip:[46,58],sh:[60,72],hn:[68,90],hf:[66,90],fn:[30,90],ff:[28,90],hd:20},{hip:[46,60],sh:[64,80],hn:[68,90],hf:[66,90],fn:[30,90],ff:[28,90],hd:20}],d:1800},
 dips:{k:[{hip:[42,70],sh:[42,46],hn:[34,64],hf:[32,64],fn:[70,90],ff:[68,90]},{hip:[42,82],sh:[42,58],hn:[34,64],hf:[32,64],fn:[70,90],ff:[68,90]}],d:1800,props:CHAIR},
 press:{k:[P({hn:[55,32],hf:[53,32]}),P({hn:[52,12],hf:[50,12]})],d:1800},
 bench:{k:[{hip:[42,73],sh:[66,73],hn:[67,49],hf:[65,49],fn:[28,90],ff:[26,90]},{hip:[42,73],sh:[66,73],hn:[67,63],hf:[65,63],fn:[28,90],ff:[26,90]}],d:1800,props:BENCH,bend:{k:1}},
 floorpress:{k:[{hip:[42,86],sh:[66,86],hn:[67,62],hf:[65,62],fn:[28,90],ff:[26,90]},{hip:[42,86],sh:[66,86],hn:[67,76],hf:[65,76],fn:[28,90],ff:[26,90]}],d:1800,bend:{k:1}},
 chestpress:{k:[P({hn:[58,42],hf:[56,42]}),P({hn:[76,40],hf:[74,40]})],d:1800,anchor:[6,42]},
 invrow:{k:[{hip:[46,84],sh:[68,79],hn:[70,57],hf:[68,57],fn:[20,89],ff:[18,89]},{hip:[46,76],sh:[68,66],hn:[70,57],hf:[68,57],fn:[20,89],ff:[18,89]}],d:1800,props:[['r',50,54,44,3],['r',88,57,2.5,33]],bend:{e:-1}},
 superman:{k:[{hip:[48,87],sh:[72,87],hn:[94,88],hf:[92,88],fn:[24,89],ff:[22,89]},{hip:[48,87],sh:[72,83],hn:[93,77],hf:[91,77],fn:[25,81],ff:[23,81]}],d:2000},
 rowstand:{k:[P({hn:[74,46],hf:[72,46]}),P({hn:[54,50],hf:[52,50]})],d:1800,anchor:[94,46]},
 row:{k:[{hip:[42,60],sh:[63,48],hn:[64,72],hf:[62,72],fn:[50,90],ff:[40,90]},{hip:[42,60],sh:[63,48],hn:[52,55],hf:[62,72],fn:[50,90],ff:[40,90]}],d:1800},
 pullup:{k:[{hip:[50,58],t:0,hn:[51,10],hf:[49,10],fn:[48,86],ff:[46,86]},{hip:[50,44],t:0,hn:[51,10],hf:[49,10],fn:[46,72],ff:[44,72]}],d:2000,props:[['r',28,8,44,2.5],['r',28,8,2.5,82],['r',70,8,2.5,82]]},
 pulldown:{k:[{hip:[42,78],t:-8,hn:[47,14],hf:[45,14],fn:[66,90],ff:[64,90]},{hip:[42,78],t:-8,hn:[47,44],hf:[45,44],fn:[66,90],ff:[64,90]}],d:1800,props:[['r',30,80,22,3],['r',39,83,3,7]],anchor:[47,2]},
 cablerow:{k:[{hip:[40,80],t:0,hn:[68,60],hf:[66,60],fn:[66,84],ff:[64,84]},{hip:[40,80],t:-6,hn:[50,62],hf:[48,62],fn:[66,84],ff:[64,84]}],d:1800,props:[['r',28,82,22,3],['r',72,78,3,12]],anchor:[94,62]},
 facepull:{k:[P({hn:[74,38],hf:[72,38]}),P({hn:[57,28],hf:[55,28]})],d:1800,anchor:[94,34],bend:{e:-1}},
 plank:{k:[FP,{...FP,hip:[47,79]}],d:3000},
 sideplank:{k:[{...FP,hip:[47,83]},{...FP,hip:[47,77]}],d:2400},
 scap:{k:[PL,{...PL,sh:[74,69]}],d:1400},
 shouldertap:{k:[PL,{...PL,hn:[70,70]}],d:1200},
 mountain:{k:[{...PL,hip:[48,74],ff:[52,82]},{...PL,hip:[48,74],fn:[52,82],ff:[20,89]}],d:700},
 plankup:{k:[FP,PL],d:2400},
 deadbug:{k:[{hip:[52,86],sh:[28,86],hn:[10,80],hf:[30,62],fn:[76,84],ff:[66,70]},{hip:[52,86],sh:[28,86],hn:[30,62],hf:[10,80],fn:[66,70],ff:[76,84]}],d:2400},
 crunch:{k:[{hip:[46,88],sh:[24,87],hn:[18,82],hf:[17,82],fn:[64,90],ff:[62,90]},{hip:[46,88],sh:[30,76],hn:[24,70],hf:[23,70],fn:[64,90],ff:[62,90]}],d:1800},
 legraise:{k:[{hip:[48,88],sh:[24,88],hn:[40,90],hf:[38,90],fn:[80,87],ff:[78,87]},{hip:[48,88],sh:[24,88],hn:[40,90],hf:[38,90],fn:[54,58],ff:[52,58]}],d:2200},
 russian:{k:[{hip:[46,86],t:-30,hn:[54,66],hf:[53,66],fn:[68,80],ff:[66,80]},{hip:[46,86],t:-30,hn:[52,76],hf:[51,76],fn:[68,80],ff:[66,80]}],d:1400},
 jacks:{front:1,k:[{hip:[50,60],t:0,hn:[57,62],fn:[53,90]},{hip:[50,58],t:0,hn:[68,14],fn:[64,88]}],d:900},
 burpee:{k:[P({hip:[50,57],hn:[54,10],hf:[52,10],fn:[50,87],ff:[48,87]}),PL],d:1600},
 rope:{k:[P({hip:[50,59],hn:[60,62],hf:[58,62],fn:[51,89],ff:[49,89]}),P({hip:[50,56],hn:[62,60],hf:[60,60],fn:[51,86],ff:[49,86]})],d:460},
 boxing:{k:[P({t:6,hn:[82,36],hf:[60,32],fn:[58,90],ff:[42,90]}),P({t:6,hn:[60,32],hf:[80,37],fn:[58,90],ff:[42,90]})],d:700},
 jumplunge:{k:[LU,{...LU,fn:[32,90],ff:[64,90]}],d:1100},
 erg:{k:[{hip:[38,84],t:18,hn:[68,66],hf:[66,66],fn:[64,84],ff:[62,84]},{hip:[22,84],t:-18,hn:[40,66],hf:[38,66],fn:[64,84],ff:[62,84]}],d:1800,props:[['r',12,88,76,2.5],['c',84,80,7]],anchor:[84,80]},
 bike:{m:'cyc',k:bikeK,d:900,props:[['l',40,62,54,80],['l',54,80,70,50],['l',34,61,46,61],['l',66,48,72,46],['c',54,80,9]]},
 curl:{k:[P({hn:[53,60],hf:[50,60]}),P({hn:[58,40],hf:[56,40]})],d:1800},
 overhead:{k:[P({hn:[52,13],hf:[50,13]}),P({hn:[42,30],hf:[41,30]})],d:2000},
 pushdown:{k:[P({hn:[60,46],hf:[58,46]}),P({hn:[55,61],hf:[53,61]})],d:1600,anchor:[62,4]},
 kickback:{k:[{hip:[44,62],t:55,hn:[56,67],hf:[54,67],fn:[52,90],ff:[40,90]},{hip:[44,62],t:55,hn:[42,57],hf:[40,57],fn:[52,90],ff:[40,90]}],d:1800},
 lateral:{front:1,k:[{hip:[50,60],t:0,hn:[59,60],fn:[54,90]},{hip:[50,60],t:0,hn:[74,40],fn:[54,90]}],d:1800},
 frontraise:{k:[P({hn:[53,60],hf:[50,60]}),P({hn:[74,37],hf:[72,37]})],d:1800},
 armcircle:{m:'cyc',k:[P({hn:[51,12],hf:[50,12]}),P({hn:[74,37],hf:[73,37]}),P({hn:[52,60],hf:[50,60]}),P({hn:[27,40],hf:[28,40]})],d:1800},
 legswing:{k:[P({fn:[72,70],ff:[49,90],hn:[56,56],hf:[44,50]}),P({fn:[33,80],ff:[49,90],hn:[56,56],hf:[60,46]})],d:1300},
 hipcircle:{m:'cyc',k:[P({hip:[46,60],hn:[50,58],hf:[47,58]}),P({hip:[50,62],hn:[54,60],hf:[51,60]}),P({hip:[54,60],hn:[58,58],hf:[55,58]}),P({hip:[50,58],hn:[54,56],hf:[51,56]})],d:2000},
 lungetwist:{k:[P({hn:[64,46],hf:[62,46]}),{...LU,hn:[70,52],hf:[34,52]}],d:2400},
 thoracic:{k:[P({hn:[74,37],hf:[27,37]}),P({hn:[27,37],hf:[74,37]})],d:1800},
 hug:{front:1,k:[{hip:[50,60],t:0,hn:[76,38],fn:[54,90]},{hip:[50,60],t:0,hn:[40,44],fn:[54,90]}],d:1400},
 quad:{k:[P({fn:[40,66],hn:[40,64],hf:[56,58]}),P({fn:[40,65],hn:[40,63],hf:[56,57]})],d:3000},
 hamstring:{k:[{hip:[36,88],t:50,hn:[72,86],hf:[70,86],fn:[66,89],ff:[64,89]},{hip:[36,88],t:58,hn:[74,87],hf:[72,87],fn:[66,89],ff:[64,89]}],d:3200},
 calfwall:{k:[{hip:[54,62],t:20,hn:[84,40],hf:[83,42],fn:[68,90],ff:[38,90]},{hip:[55,63],t:24,hn:[84,40],hf:[83,42],fn:[68,90],ff:[38,90]}],d:3200,props:[['r',86,14,4,76]]},
 fig4:{k:[{...SU,hip:[52,87],sh:[28,87],fn:[60,70],ff:[66,90],hn:[52,72],hf:[50,74]},{...SU,hip:[52,87],sh:[28,86],fn:[60,68],ff:[66,90],hn:[52,70],hf:[50,72]}],d:3200},
 doorway:{k:[P({t:4,hn:[30,32],hf:[52,60],fn:[58,90],ff:[46,90]}),P({t:8,hn:[30,32],hf:[52,60],fn:[58,90],ff:[46,90]})],d:3200,props:[['r',26,8,3,82]]},
 child:{k:[{hip:[40,82],sh:[62,84],hn:[86,88],hf:[84,88],fn:[40,90],ff:[38,90],hd:10},{hip:[40,81],sh:[62,84],hn:[87,88],hf:[85,88],fn:[40,90],ff:[38,90],hd:10}],d:3200},
 hipflexor:{k:[{hip:[46,74],t:-4,hn:[60,70],hf:[58,70],fn:[64,90],ff:[22,88]},{hip:[48,76],t:-6,hn:[62,72],hf:[60,72],fn:[64,90],ff:[22,88]}],d:3200},
 crossarm:{k:[P({hn:[70,40],hf:[58,42]}),P({hn:[71,40],hf:[59,42]})],d:3000},
 catcow:{k:[{...QD,hd:-30,hip:[44,77],sh:[68,70]},{...QD,hd:45,hip:[44,74],sh:[68,66]}],d:3000},
 runnerrot:{k:[{hip:[48,72],sh:[68,60],hn:[70,90],hf:[72,90],fn:[66,90],ff:[24,88]},{hip:[48,72],sh:[68,60],hn:[70,90],hf:[66,36],fn:[66,90],ff:[24,88]}],d:2800},
 deepsquat:{k:[{hip:[44,80],t:20,hn:[60,62],hf:[59,62],fn:[54,90],ff:[52,90]},{hip:[44,81],t:22,hn:[60,63],hf:[59,63],fn:[54,90],ff:[52,90]}],d:3200},
 quadrot:{k:[QD,{...QD,hf:[68,42]}],d:2600},
 n9090:{k:[{hip:[46,86],t:0,hn:[54,86],hf:[40,86],fn:[66,88],ff:[30,88]},{hip:[46,86],t:14,hn:[58,86],hf:[44,86],fn:[66,88],ff:[30,88]}],d:3200},
 dogcobra:{k:[{hip:[50,56],sh:[66,74],hn:[78,90],hf:[76,90],fn:[28,90],ff:[26,90],hd:30},{hip:[46,86],sh:[66,72],hn:[68,90],hf:[66,90],fn:[22,89],ff:[20,89],hd:-20}],d:3200}
};

/* Nombre del ejercicio → animación (y accesorio: db mancuernas, db1 una mancuerna, bar barra, band banda) */
const MAP={};
`rest|Descanso;Pausa;Descanso entre rondas
walk|Caminar;Caminar suave;Marcha rápida;Trote muy suave a caminar
run|Trote suave;Trote;Rodaje continuo;Suave;Tramo suave;Tramo moderado
sprint|Rápido;Fuerte;Tempo;Tramo vivo
skip|Skipping en el sitio;Skipping bajo;Elevación de rodillas caminando
buttkick|Talones al glúteo
squat|Sentadilla;Sentadilla con pausa
squatbar:bar|Sentadilla con barra
squatbar:band|Sentadilla con banda
goblet:db1|Sentadilla goblet
sumo:db|Sentadilla sumo
wallsit|Sentadilla isométrica en pared
lunge|Zancada alterna;Zancada lateral
bulgarian|Sentadilla búlgara
stepup|Subida al escalón
calf|Elevación de talones
bridge|Puente de glúteo;Puente de glúteo lento
deadlift:db|Peso muerto rumano
deadlift:bar|Peso muerto con barra
legpress|Prensa de piernas
lateralwalk|Paso lateral con banda
pushup|Flexiones;Flexiones abiertas;Flexiones diamante
inclinepush|Flexiones inclinadas
pike|Flexión en pica
dips|Fondos en silla
press:db|Press de hombro con mancuernas
press:bar|Press militar con barra
bench:bar|Press de banca
floorpress:db|Press de suelo con mancuernas
chestpress|Press de pecho con banda;Press Pallof con banda
invrow|Remo invertido bajo mesa
superman|Superman;Y-T-W tumbado
rowstand|Remo con toalla en puerta;Remo con banda
row:db1|Remo a una mano
pullup|Dominadas
pulldown|Jalón al pecho
cablerow|Remo en polea
facepull|Face pull con banda
plank|Plancha
sideplank|Plancha lateral
scap|Flexión escapular
shouldertap|Plancha con toque de hombro
mountain|Escaladores
plankup|Plancha a flexión
deadbug|Bicho muerto;Bicho muerto lento
crunch|Abdominales
legraise|Elevación de piernas
russian|Giro ruso
jacks|Jumping jacks;Jumping jacks suaves
burpee|Burpees
jumpsquat|Saltos de sentadilla
thruster:db|Thrusters con mancuernas
swing:db1|Swing con mancuerna
erg|Remo ergómetro
bike|Sprint en bicicleta estática
rope|Saltar la comba
boxing|Boxeo de sombra
jumplunge|Zancadas con salto
curl:db|Curl de bíceps;Curl martillo
curl:band|Curl con banda;Curl isométrico con toalla
curl:bar|Curl con barra
overhead:db1|Extensión de tríceps sobre la cabeza
kickback:db|Patada de tríceps
pushdown|Extensión de tríceps con banda;Jalón de tríceps en polea
lateral:db|Elevación lateral
frontraise:db|Elevación frontal
armcircle|Círculos de brazos;Círculos de hombro
legswing|Balanceo de piernas adelante y atrás;Balanceo lateral de piernas;Balanceo de piernas
hipcircle|Círculos de cadera
lungetwist|Zancada con rotación
thoracic|Rotación torácica de pie
hug|Abrazos dinámicos
quad|Cuádriceps de pie
hamstring|Isquiotibiales sentado
calfwall|Gemelos en la pared
fig4|Glúteo en figura 4
doorway|Pecho en el marco de la puerta
child|Postura del niño
hipflexor|Flexor de cadera en zancada
crossarm|Hombro cruzado
catcow|Gato-vaca
runnerrot|Estiramiento del corredor con rotación
deepsquat|Sentadilla profunda sostenida
quadrot|Rotación torácica en cuadrupedia
n9090|90/90 de cadera
dogcobra|Perro boca abajo a cobra`.split('\n').forEach(l=>{const[k,n]=l.split('|');n.split(';').forEach(x=>MAP[x]=k)});

function key(name){
 if(MAP[name])return MAP[name];
 if(/descanso|pausa/i.test(name))return'rest';
 if(/caminar|marcha/i.test(name))return'walk';
 if(/rápido|fuerte|tempo|vivo/i.test(name))return'sprint';
 if(/trote|rodaje|suave|moderado|tramo/i.test(name))return'run';
 return null;
}

/* Preparar poses: pasar inclinación t a punto de hombro */
for(const a of Object.values(A))a.k=a.k.map(p=>{p={...p};if(!p.sh){const t=rad(p.t||0);p.sh=[p.hip[0]+L.t*Math.sin(t),p.hip[1]-L.t*Math.cos(t)]}delete p.t;p.hf=p.hf||p.hn;p.ff=p.ff||p.fn;p.hd=p.hd||0;return p});

function lerpP(a,b,t){const o={};for(const k in a){const x=a[k],y=b[k]??x;o[k]=Array.isArray(x)?[lerp(x[0],y[0],t),lerp(x[1],y[1],t)]:lerp(x,y,t)}return o}
function poseAt(a,ph){
 const k=a.k;
 if(a.m==='cyc'){const N=k.length,x=(ph%1)*N,i=Math.floor(x),w=(1-Math.cos(Math.PI*(x-i)))/2;return lerpP(k[i],k[(i+1)%N],w)}
 return lerpP(k[0],k[1],(1-Math.cos(2*Math.PI*ph))/2);
}
function ik(r,t,l1,l2,s){
 const dx=t[0]-r[0],dy=t[1]-r[1],d=Math.hypot(dx,dy)||.001;
 const dd=Math.min(Math.max(d,Math.abs(l1-l2)+.01),l1+l2-.01);
 const ph=Math.atan2(dy,dx),A2=Math.acos(Math.max(-1,Math.min(1,(l1*l1+dd*dd-l2*l2)/(2*l1*dd)))),an=ph+s*A2;
 return[[r[0]+l1*Math.cos(an),r[1]+l1*Math.sin(an)],[r[0]+dx/d*dd,r[1]+dy/d*dd]];
}
function solve(p,a){
 const b=a.bend||{},eb=b.e??1,kb=b.k??-1;
 const hip=p.hip,sh=p.sh;let dx=sh[0]-hip[0],dy=sh[1]-hip[1];const dl=Math.hypot(dx,dy)||1;dx/=dl;dy/=dl;
 const c=Math.cos(rad(p.hd)),s=Math.sin(rad(p.hd));
 const head=[sh[0]+(dx*c-dy*s)*(NK+HR),sh[1]+(dx*s+dy*c)*(NK+HR)];
 if(a.front){
  const m=q=>[2*sh[0]-q[0],q[1]],mh=q=>[2*hip[0]-q[0],q[1]];
  const sR=[sh[0]+7,sh[1]+2],sL=[sh[0]-7,sh[1]+2],hR=[hip[0]+4,hip[1]],hL=[hip[0]-4,hip[1]];
  return{front:1,head,sh,hip,sR,sL,hR,hL,aR:ik(sR,p.hn,L.ua,L.fa,eb),aL:ik(sL,m(p.hn),L.ua,L.fa,-eb),lR:ik(hR,p.fn,L.th,L.sh,kb),lL:ik(hL,mh(p.fn),L.th,L.sh,-kb)};
 }
 // Profundidad: lado lejano un poco a la izquierda, cercano a la derecha
 const N=1.8,F=-2.6,x=(q,o)=>[q[0]+o,q[1]];
 const shN=x(sh,N),shF=x(sh,F),hN=x(hip,N*.6),hF=x(hip,F*.6);
 return{head,sh,hip,shN,shF,hN,hF,an:ik(shN,x(p.hn,N),L.ua,L.fa,eb),af:ik(shF,x(p.hf,F),L.ua,L.fa,eb),ln:ik(hN,x(p.fn,N*.6),L.th,L.sh,kb),lf:ik(hF,x(p.ff,F*.6),L.th,L.sh,kb)};
}
const pt=q=>f(q[0])+' '+f(q[1]);
const limb=(r,[j,e])=>`M${pt(r)}L${pt(j)}L${pt(e)}`;
const leg=(r,l)=>{const[j,e]=l;return limb(r,l)+(e[1]-j[1]>6?`L${f(e[0]+4)} ${f(e[1]>87?e[1]:Math.min(G,e[1]+3))}`:'')};
function db(j,e,big,op){
 let dx=e[0]-j[0],dy=e[1]-j[1];const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;const w=big?5.5:4.2,a=[e[0]-dy*w,e[1]+dx*w],b=[e[0]+dy*w,e[1]-dx*w];
 return`<g${op?' opacity=".45"':''}><path d="M${pt(a)}L${pt(b)}" stroke-width="3"/><circle cx="${f(a[0])}" cy="${f(a[1])}" r="${big?3.4:2.8}"/><circle cx="${f(b[0])}" cy="${f(b[1])}" r="${big?3.4:2.8}"/></g>`;
}
function parts(a,dyn,s){
 const o={};
 if(s.front){
  o.far='';
  o.tor=`M${pt(s.hL)}L${pt(s.hR)}M${pt(s.hip)}L${pt(s.sh)}M${pt(s.sL)}L${pt(s.sR)}`;
  o.near=limb(s.sR,s.aR)+limb(s.sL,s.aL)+limb(s.hR,s.lR)+limb(s.hL,s.lL);
  o.dy=dyn==='db'?db(s.aR[0],s.aR[1])+db(s.aL[0],s.aL[1]):'';
 }else{
  o.far=limb(s.shF,s.af)+leg(s.hF,s.lf);
  o.tor=`M${pt(s.hip)}L${pt(s.sh)}`;
  o.near=limb(s.shN,s.an)+leg(s.hN,s.ln);
  const hn=s.an[1],hf=s.af[1];let d='';
  if(dyn==='db')d=db(s.af[0],hf,0,1)+db(s.an[0],hn);
  if(dyn==='db1')d=db(s.an[0],[(hn[0]+hf[0])/2,(hn[1]+hf[1])/2],1);
  if(dyn==='bar')d=`<circle cx="${f(hn[0])}" cy="${f(hn[1])}" r="7" fill="none" stroke-width="2.5"/><circle cx="${f(hn[0])}" cy="${f(hn[1])}" r="2"/>`;
  if(dyn==='band')d=`<path d="M${pt(s.ln[1])}L${pt(hn)}" stroke-width="2" fill="none"/>`;
  if(a.anchor)d+=`<path d="M${pt(hn)}L${pt(a.anchor)}" stroke-width="1.8" fill="none"/><circle cx="${a.anchor[0]}" cy="${a.anchor[1]}" r="2.5"/>`;
  if(a===A.legpress)d+=`<path d="M${f(s.ln[1][0]+2)} ${f(s.ln[1][1]-11)}L${f(s.ln[1][0]+8)} ${f(s.ln[1][1]+8)}" stroke-width="3" fill="none"/>`;
  o.dy=d;
 }
 o.head=s.head;return o;
}
const propSvg=a=>(a.props||[]).map(p=>p[0]==='r'?`<rect x="${p[1]}" y="${p[2]}" width="${p[3]}" height="${p[4]}" rx="1"/>`:p[0]==='l'?`<path d="M${p[1]} ${p[2]}L${p[3]} ${p[4]}" class="ln"/>`:`<circle cx="${p[1]}" cy="${p[2]}" r="${p[3]}" class="ln"/>`).join('');

function svg(name,opt={}){
 const k=key(name);if(!k)return'';
 const[ak,dyn]=k.split(':'),a=A[ak];if(!a)return'';
 const o=parts(a,dyn,solve(poseAt(a,a.m==='cyc'?0:.37),a));
 return`<svg viewBox="0 0 100 100" class="fig" aria-hidden="true"${opt.anim?` data-fa="${k}"`:''}><g class="fp">${propSvg(a)}</g><path class="fg" d="M6 ${G+.8}H94"/><path class="far" d="${o.far}"/><path class="tor" d="${o.tor}"/><circle class="hd" r="${HR}" cx="${f(o.head[0])}" cy="${f(o.head[1])}"/><path class="near" d="${o.near}"/><g class="dy">${o.dy}</g></svg>`;
}

/* Bucle de animación compartido */
const live=new Set();let raf=0;
const still=matchMedia('(prefers-reduced-motion: reduce)');
function loop(now){
 raf=0;
 for(const x of live){
  if(!x.el.isConnected){live.delete(x);continue}
  if(x.paused||x.el.closest('[hidden]'))continue;
  const o=parts(x.a,x.dyn,solve(poseAt(x.a,((now-x.t0)%x.a.d)/x.a.d),x.a));
  x.far.setAttribute('d',o.far);x.tor.setAttribute('d',o.tor);x.near.setAttribute('d',o.near);
  x.hd.setAttribute('cx',f(o.head[0]));x.hd.setAttribute('cy',f(o.head[1]));x.dy.innerHTML=o.dy;
 }
 if(live.size)raf=requestAnimationFrame(loop);
}
function start(root){
 if(still.matches)return;
 root.querySelectorAll('svg[data-fa]').forEach(el=>{
  const[ak,dyn]=el.dataset.fa.split(':');
  live.add({el,a:A[ak],dyn,t0:performance.now(),far:el.querySelector('.far'),tor:el.querySelector('.tor'),near:el.querySelector('.near'),hd:el.querySelector('.hd'),dy:el.querySelector('.dy')});
 });
 if(live.size&&!raf)raf=requestAnimationFrame(loop);
}
function pause(root,on){for(const x of live)if(root.contains(x.el)){if(!on&&x.paused)x.t0=performance.now()-(x.pt-x.t0);if(on)x.pt=performance.now();x.paused=on}}

window.FIG={key,svg,start,pause};
})();
