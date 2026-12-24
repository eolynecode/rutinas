/* Celebración al cumplir una meta: la última vuelta a la pista, confeti y sonido.
   FIESTA.meta(datos) pantalla completa · FIESTA.lluvia() solo confeti, para los récords */
window.FIESTA=(()=>{'use strict';
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const COL=['#f2cf1d','#ffffff','#ff9a76','#3fb79a','#ffe88a','#8fd3ea'];
const $=id=>document.getElementById(id),esc=v=>String(v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const TRACK=(r,y)=>`M160,${y}h50a${r},${r} 0 0 1 0,${2*r}h-100a${r},${r} 0 0 1 0,${-2*r}z`;

/* ---------- Confeti ---------- */
let P=[],raf=0,cv=null,cx=null,last=0;
function lienzo(){
 if(!cv){cv=document.createElement('canvas');cv.id='confeti';cv.setAttribute('aria-hidden','true');document.body.appendChild(cv);cx=cv.getContext('2d')}
 const d=Math.min(devicePixelRatio||1,2);cv.width=innerWidth*d;cv.height=innerHeight*d;cx.setTransform(d,0,0,d,0,0);
}
function tira(x,y,n,ang,abre,v){
 if(calm.matches)return;if(!P.length)lienzo();
 for(let i=0;i<n;i++){
  const a=ang+(Math.random()-.5)*abre,s=v*(.35+Math.random()*.75);
  P.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,w:6+Math.random()*7,h:4+Math.random()*6,c:COL[i%COL.length],r:Math.random()*6.3,vr:(Math.random()-.5)*9,f:Math.random()*6.3,vf:5+Math.random()*8,t:0,o:i%4===0});
 }
 if(!raf){last=performance.now();raf=requestAnimationFrame(cae)}
}
function cae(t){
 const dt=Math.min((t-last)/1000,.04);last=t;const H=innerHeight;cx.clearRect(0,0,innerWidth,H);
 P=P.filter(p=>p.y<H+30&&p.t<4.5);
 for(const p of P){
  p.t+=dt;const k=Math.exp(-1.9*dt);p.vx*=k;p.vy=p.vy*k+760*dt;p.x+=(p.vx+Math.sin(p.f)*26)*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;p.f+=p.vf*dt;
  cx.save();cx.translate(p.x,p.y);cx.rotate(p.r);cx.scale(1,Math.cos(p.f));cx.globalAlpha=Math.min(1,(4.5-p.t)*2);cx.fillStyle=p.c;
  if(p.o){cx.beginPath();cx.arc(0,0,p.h*.7,0,7);cx.fill()}else cx.fillRect(-p.w/2,-p.h/2,p.w,p.h);
  cx.restore();
 }
 if(P.length)raf=requestAnimationFrame(cae);else{raf=0;cv.remove();cv=null}
}
function quita(){P=[];cancelAnimationFrame(raf);raf=0;cv?.remove();cv=null}
const lluvia=()=>{const W=innerWidth,H=innerHeight;tira(-10,H*.62,42,-1.05,.7,1150);tira(W+10,H*.62,42,-2.09,.7,1150)};

/* ---------- Pantalla ---------- */
let anim=0,tms=[],son=null;
/* d: {de,a,meta: número · txt(v): número escrito · unidad · titulo · sub · recs · beep(f,l) · buzz(p) · alCerrar} */
function meta(d){
 para();son=d;const e=$('fest'),ir=Math.min(1,d.de/d.meta);
 e.innerHTML=`<div class="caja"><div class="pista"><svg viewBox="0 0 320 220" aria-hidden="true"><path class="l" d="${TRACK(62,48)}"/><path class="l" d="${TRACK(76,34)}"/><path class="l" d="${TRACK(90,20)}"/><path class="m" d="M160,8V60"/><path class="g" id="fg" d="${TRACK(90,20)}"/><circle id="fd" r="13"/></svg><div class="fn"><b id="fv">${d.txt(d.de)}</b><span>de ${esc(d.unidad)}</span></div><svg class="fk" viewBox="0 0 100 100" aria-hidden="true"><path d="M22,53L42,73L80,29"/></svg></div>
 <h2 id="festh">${esc(d.titulo)}</h2><p>${esc(d.sub)}</p>${d.recs?.length?`<ul>${d.recs.slice(0,2).map(r=>`<li>★ ${esc(r)}</li>`).join('')}</ul>`:''}</div><button class="btn pri" id="festx" type="button">Seguir</button>`;
 e.className='';e.hidden=false;$('festx').focus({preventScroll:true});
 const g=$('fg'),dot=$('fd'),L=g.getTotalLength();
 const pon=k=>{const f=ir+(1-ir)*k,p=g.getPointAtLength(L*(f%1));g.style.strokeDasharray=`${L*f} ${L}`;dot.setAttribute('cx',p.x);dot.setAttribute('cy',p.y);$('fv').textContent=d.txt(k===1?d.a:d.de+(Math.min(d.a,d.meta)-d.de)*k)};
 const llega=()=>{
  pon(1);e.classList.add('ya');d.buzz([40,50,40,50,90]);
  [523,659,784,1047].forEach((f,i)=>tms.push(setTimeout(()=>d.beep(f,i===3?.9:.35),i*95)));
  const r=e.querySelector('.pista').getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
  tira(x,y,80,-Math.PI/2,6.28,820);tms.push(setTimeout(lluvia,260),setTimeout(()=>tira(innerWidth/2,-10,50,Math.PI/2,2.6,420),900));
 };
 pon(0);if(calm.matches){llega();return}
 const D=1150;let s=null,paso=0;
 const f=t=>{s=s??t;const x=Math.max(0,Math.min(1,(t-s-250)/D)),k=x<.5?4*x*x*x:1-(-2*x+2)**3/2;pon(k);
  if(Math.floor(k*6)>paso&&k<1){paso=Math.floor(k*6);d.buzz(6)}
  if(x<1)anim=requestAnimationFrame(f);else llega()};
 anim=requestAnimationFrame(f);
}
function para(){cancelAnimationFrame(anim);tms.forEach(clearTimeout);tms=[]}
function cierra(){para();quita();$('fest').hidden=true;$('fest').innerHTML='';son=null}
return{meta,lluvia,cierra};
})();
