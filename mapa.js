/* Mapa de Rutinas: estilo propio (claro y oscuro) sobre OpenFreeMap, cámara que sigue y dibujo de la ruta.
   MapLibre se carga la primera vez que hace falta un mapa, para que la app siga abriendo rápido. */
window.MAPA=(()=>{'use strict';
const CDN='https://cdnjs.cloudflare.com/ajax/libs/maplibre-gl/5.24.2/maplibre-gl.min.';
const darkQ=matchMedia('(prefers-color-scheme:dark)'),calm=matchMedia('(prefers-reduced-motion:reduce)');
const FC=f=>({type:'FeatureCollection',features:f}),line=c=>({type:'Feature',properties:{},geometry:{type:'LineString',coordinates:c}});
const ll=p=>[p[1],p[0]],R=Math.PI/180;
const toLines=segs=>FC(segs.filter(s=>s&&s.length>1).map(s=>line(s.map(ll))));

let lib=null;
function loadLib(){
 return lib=lib||new Promise((ok,no)=>{
  const c=document.createElement('link');c.rel='stylesheet';c.href=CDN+'css';
  const s=document.createElement('script');s.src=CDN+'js';s.crossOrigin='anonymous';
  s.onload=()=>ok(window.maplibregl);s.onerror=()=>{lib=null;s.remove();c.remove();no(new Error('sin conexión'))};
  document.head.append(c,s);
 });
}

const PAL={
 light:{bg:'#f4f1ec',res:'#efebe5',park:'#cfe6c4',wood:'#c0ddb6',grass:'#d9ebcd',sand:'#f3e6c4',water:'#a5d3ea',bld:'#e6dfd6',bldS:'#dad1c6',case:'#ddd5ca',road:'#ffffff',main:'#fdeec3',mainC:'#ecd49a',path:'#c9b79f',rail:'#d3ccc2',txt:'#5d564e',halo:'#ffffff',wtxt:'#3f7f9f',ptxt:'#4b7a45',route:'#d4431f',rcase:'#ffffff'},
 dark:{bg:'#17191d',res:'#1a1d21',park:'#1c3126',wood:'#1a2e23',grass:'#1c2c23',sand:'#2b281f',water:'#13324a',bld:'#23272d',bldS:'#2c3138',case:'#121417',road:'#343a43',main:'#4d4a41',mainC:'#17181a',path:'#4a4f57',rail:'#30353c',txt:'#b4bac3',halo:'#15171a',wtxt:'#6fa9cb',ptxt:'#7fae86',route:'#ff7a52',rcase:'#0d0f11'}
};
function style(){
 const P=PAL[darkQ.matches?'dark':'light'],S='om';
 const w=(...a)=>['interpolate',['exponential',1.5],['zoom'],...a];
 const cls=(...c)=>['match',['get','class'],c,true,false];
 const name=['coalesce',['get','name:es'],['get','name:latin'],['get','name']];
 const fill=(id,sl,color,f,o={})=>({id,type:'fill',source:S,'source-layer':sl,...(f?{filter:f}:{}),paint:{'fill-color':color,...o}});
 const road=(id,f,color,width,o={})=>({id,type:'line',source:S,'source-layer':'transportation',filter:['all',['match',['geometry-type'],['LineString','MultiLineString'],true,false],f],layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':color,'line-width':width,...o}});
 const text=(id,sl,f,size,color,o={},font='Regular')=>({id,type:'symbol',source:S,'source-layer':sl,...(f?{filter:f}:{}),...(o.minzoom?{minzoom:o.minzoom}:{}),...(o.maxzoom?{maxzoom:o.maxzoom}:{}),layout:{'text-field':name,'text-font':['Noto Sans '+font],'text-size':size,'text-max-width':8,...o.layout},paint:{'text-color':color,'text-halo-color':P.halo,'text-halo-width':1.4}});
 const MIN=cls('minor','service','track'),MID=cls('secondary','tertiary'),BIG=cls('motorway','trunk','primary'),PED=['==',['get','subclass'],'pedestrian'];
 const route=(src,op)=>[
  {id:src+'-c',type:'line',source:src,layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':P.rcase,'line-width':['interpolate',['linear'],['zoom'],11,6,17,12],'line-opacity':op}},
  {id:src+'-l',type:'line',source:src,layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':P.route,'line-width':['interpolate',['linear'],['zoom'],11,3.5,17,7]}}];
 const src=()=>({type:'geojson',data:FC([]),tolerance:.2});
 return{version:8,light:{anchor:'viewport',color:'#ffffff',intensity:darkQ.matches?.25:.12},glyphs:'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
  sources:{om:{type:'vector',url:'https://tiles.openfreemap.org/planet'},ruta:src(),punta:src()},
  layers:[
   {id:'bg',type:'background',paint:{'background-color':P.bg}},
   fill('res','landuse',P.res,cls('residential','suburb','neighbourhood')),
   fill('grass','landcover',P.grass,cls('grass','farmland','wetland')),
   fill('sand','landcover',P.sand,cls('sand')),
   fill('wood','landcover',P.wood,cls('wood')),
   fill('park','park',P.park,null,{'fill-opacity':.55}),
   fill('green','landcover',P.park,['match',['get','subclass'],['park','garden','golf_course','recreation_ground'],true,false]),
   fill('pitch','landuse',P.wood,cls('pitch','track','playground')),
   fill('water','water',P.water,['!=',['get','brunnel'],'tunnel']),
   {id:'river',type:'line',source:S,'source-layer':'waterway',filter:['!=',['get','brunnel'],'tunnel'],paint:{'line-color':P.water,'line-width':w(10,1,18,8)}},
   road('rail',cls('rail','transit'),P.rail,w(12,.8,18,3)),
   road('pedC',PED,P.case,w(13,1.2,18,13),{'line-opacity':['interpolate',['linear'],['zoom'],13,0,14.5,1]}),
   road('path',['all',cls('path'),['!',PED]],P.path,w(14,1,18,3),{'line-dasharray':[1.5,1.8]}),
   road('minC',MIN,P.case,w(13,1.5,18,17),{'line-opacity':['interpolate',['linear'],['zoom'],12,0,13.5,1]}),
   road('midC',MID,P.case,w(10,1.5,18,24)),
   road('bigC',BIG,P.mainC,w(6,1.2,18,31)),
   road('ped',PED,P.road,w(13,.6,18,10)),
   road('min',MIN,P.road,w(13,.8,18,14)),
   road('mid',MID,P.road,w(10,.9,18,20)),
   road('big',BIG,P.main,w(6,.7,18,26)),
   {id:'border',type:'line',source:S,'source-layer':'boundary',filter:['<=',['get','admin_level'],4],paint:{'line-color':P.path,'line-width':1,'line-dasharray':[3,2]}},
   {id:'bld',type:'fill-extrusion',source:S,'source-layer':'building',minzoom:14,filter:['!=',['get','hide_3d'],true],paint:{'fill-extrusion-color':['interpolate',['linear'],['coalesce',['get','render_height'],5],0,P.bld,40,P.bldS],'fill-extrusion-height':['interpolate',['linear'],['zoom'],14.5,0,16,['min',14,['*',.3,['coalesce',['get','render_height'],5]]]],'fill-extrusion-opacity':.6}},
   ...route('ruta',.95),...route('punta',.95),
   text('water-n','water_name',null,13,P.wtxt,{},'Italic'),
   text('road-n','transportation_name',cls('motorway','trunk','primary','secondary','tertiary','minor'),['interpolate',['linear'],['zoom'],14,11,18,14],P.txt,{minzoom:14,layout:{'symbol-placement':'line','symbol-spacing':320}}),
   text('path-n','transportation_name',cls('path','track'),11,P.txt,{minzoom:16,layout:{'symbol-placement':'line','symbol-spacing':400}},'Italic'),
   text('park-n','poi',['all',cls('park'),['<=',['get','rank'],20]],12,P.ptxt,{minzoom:14}),
   text('barrio','place',cls('suburb','neighbourhood','quarter'),12,P.txt,{minzoom:12,maxzoom:15.5}),
   text('pueblo','place',cls('village','town','hamlet'),['interpolate',['linear'],['zoom'],8,11,14,16],P.txt,{minzoom:8}),
   text('ciudad','place',cls('city'),['interpolate',['linear'],['zoom'],4,11,12,20],P.txt,{maxzoom:15},'Bold'),
   text('pais','place',cls('country'),['interpolate',['linear'],['zoom'],2,10,6,16],P.txt,{maxzoom:7},'Bold')
  ]};
}

async function make(el,o){
 const M=await loadLib();
 const m=new M.Map({container:el,style:style(),attributionControl:false,dragRotate:false,pitchWithRotate:false,touchPitch:false,keyboard:false,maxPitch:60,fadeDuration:150,pixelRatio:Math.min(devicePixelRatio||1,2),...o});
 m.touchZoomRotate.disableRotation();
 m.addControl(new M.AttributionControl({compact:true}),'bottom-left');
 // La atribución se ve entera unos segundos y después queda en su botón
 m.once('load',()=>setTimeout(()=>m.getContainer().querySelector('.maplibregl-compact-show')?.classList.remove('maplibregl-compact-show'),6000));
 const th=()=>m.setStyle(style(),{diff:false});darkQ.addEventListener('change',th);
 // Si algo no cargó por falta de conexión, se vuelve a pedir al recuperarla
 let bad=false;m.on('error',()=>{bad=true});const on=()=>{if(bad){bad=false;th()}};addEventListener('online',on);
 m.on('remove',()=>removeEventListener('online',on));
 m.on('remove',()=>darkQ.removeEventListener('change',th));
 return{M,m};
}
const setSrc=(m,id,d)=>m.getSource(id)?.setData(d);
const pin=(M,m,p,c)=>{const e=document.createElement('div');e.className='pin '+c;return new M.Marker({element:e}).setLngLat(ll(p)).addTo(m)};

/* ---------- Mapa en vivo ---------- */
function live(el,opt){
 const L={};
 let M,m,mk,puck,making=null;
 let from=null,to=null,disp=null,t0=0,dur=1000,lastFix=0;   // el punto se desliza entre lecturas del GPS
 let trail=[],head=null;
 let on=false,turn=true,follow=true,touch=false,quiet=0;
 let cam=null,wantZ=null;                                    // cámara actual; wantZ solo hasta alcanzar el zoom inicial
 let segs=[],tip=[],raf=0,last=0,frame=0;
 let slow=0,lite=false;                                      // teléfonos justos: menos detalle para que siga fluido
 const D=(a,b)=>opt.dist(a,b),wrap=a=>((a+540)%360)-180;
 const brg=(a,b)=>{const y=Math.sin((b[1]-a[1])*R)*Math.cos(b[0]*R),x=Math.cos(a[0]*R)*Math.sin(b[0]*R)-Math.sin(a[0]*R)*Math.cos(b[0]*R)*Math.cos((b[1]-a[1])*R);return Math.atan2(y,x)/R};
 const setFollow=v=>{if(follow!==v){follow=v;opt.onfollow(v)}};
 const simple=()=>{if(lite&&m){m.setLayoutProperty('bld','visibility','none');m.setPixelRatio(1)}};
 const drawTip=()=>setSrc(m,'punta',FC(tip.length?[line([...tip,disp&&L.track?disp:tip[tip.length-1]].map(ll))]:[]));
 const draw=()=>{if(!m)return;
  // la última parte de la línea acompaña al punto; el resto queda fijo
  const s=segs.map((x,i)=>i===segs.length-1&&L.track&&x.length>1?x.slice(0,-1):x);
  setSrc(m,'ruta',toLines(s));drawTip()};
 L.track=false;
 L.init=()=>making=making||(async()=>{
  const c=opt.start();
  ({M,m}=await make(el,{center:ll(c.pt),zoom:c.z}));L.map=m;
  m.on('style.load',()=>{simple();draw()});
  m.on('dragstart',e=>{if((e.originalEvent?.touches?.length||1)<2)setFollow(false)});
  const cv=m.getCanvasContainer();
  cv.addEventListener('pointerdown',()=>{touch=true});
  for(const n of['pointerup','pointercancel'])addEventListener(n,()=>{if(touch){touch=false;quiet=performance.now()+350;setTimeout(kick,360)}});
  cv.addEventListener('wheel',()=>{quiet=performance.now()+400;setTimeout(kick,410)},{passive:true});
  m.on('zoomstart',e=>{if(e.originalEvent)wantZ=null});
  if(to){place();if(follow)go(true)}
 })().catch(e=>{making=null;throw e});
 function place(){
  if(!m||!disp)return;
  if(!mk){puck=document.createElement('div');puck.className='puck';puck.innerHTML='<i></i><svg viewBox="0 0 44 44"><path d="M22 0l10 16a12 12 0 0 0-20 0z"/></svg><b></b>';
   mk=new M.Marker({element:puck,rotationAlignment:'map',pitchAlignment:'viewport'}).setLngLat(ll(disp)).addTo(m)}
  mk.setLngLat(ll(disp));puck.classList.toggle('dir',on&&head!=null);puck.classList.toggle('live',on);if(head!=null)mk.setRotation(head);
 }
 const goal=()=>{const nav=on&&turn&&head!=null;return{b:nav?head:0,p:on&&turn?48:0,pad:on&&turn?el.clientHeight*.32:0}};
 const read=()=>{const c=m.getCenter();cam={c:[c.lat,c.lng],b:m.getBearing(),p:m.getPitch(),z:m.getZoom(),pad:m.getPadding().top||0}};
 const put=()=>m.jumpTo({center:ll(cam.c),bearing:cam.b,pitch:cam.p,zoom:cam.z,padding:{top:cam.pad,bottom:0,left:0,right:0}});
 function go(snap){if(!m||!disp)return;read();const g=goal();if(wantZ==null&&cam.z<14)wantZ=16;
  if(snap||calm.matches||D(cam.c,disp)>1500){cam={c:disp,b:g.b,p:g.p,z:wantZ??cam.z,pad:g.pad};wantZ=null;put()}else kick()}
 function kick(){if(!raf&&m&&!document.hidden)raf=requestAnimationFrame(step)}
 function step(t){
  raf=0;if(!opt.visible()||document.hidden)return;
  if(t-last<30){raf=requestAnimationFrame(step);return}               // 30 imágenes por segundo: fluido y gasta menos batería
  const gap=t-last,dt=Math.min(gap,400);last=t;frame++;
  if(!lite&&gap<1500){slow=slow*.95+gap*.05;if(frame>60&&slow>70){lite=true;simple()}}
  const k=to?Math.min(1,(performance.now()-t0)/dur):1;let busy=k<1;
  if(to){disp=[from[0]+(to[0]-from[0])*k,from[1]+(to[1]-from[1])*k];place()}
  if(L.track&&(frame%4===0||k===1))drawTip();
  if(follow&&disp&&!touch&&performance.now()>quiet){
   read();const g=goal(),e=1-Math.exp(-dt/380),z=wantZ??cam.z,db=wrap(g.b-cam.b);
   const far=D(cam.c,disp),ec=far>60?1-Math.exp(-dt/220):1-Math.exp(-dt/140);
   cam.c=[cam.c[0]+(disp[0]-cam.c[0])*ec,cam.c[1]+(disp[1]-cam.c[1])*ec];
   cam.b+=db*e;cam.p+=(g.p-cam.p)*e;cam.z+=(z-cam.z)*e;cam.pad+=(g.pad-cam.pad)*e;
   if(Math.abs(z-cam.z)<.01)wantZ=null;
   if(far>.3||Math.abs(db)>.4||Math.abs(g.p-cam.p)>.2||Math.abs(g.pad-cam.pad)>1||wantZ!=null)busy=true;
   put();
  }
  if(busy)raf=requestAnimationFrame(step);
 }
 /* Nueva lectura del GPS. ok = precisión suficiente para fiarse del rumbo */
 L.fix=(pt,ok)=>{
  const n=performance.now(),gap=n-lastFix;lastFix=n;
  if(ok){const q=trail[trail.length-1];if(!q||D(q,pt)>=4){trail.push(pt);if(trail.length>5)trail.shift()}
   if(D(trail[0],pt)>=10)head=brg(trail[0],pt)}
  const first=!to;
  if(first||calm.matches||gap>8000||document.hidden||!opt.visible()){from=to=disp=pt;dur=1}else{from=disp;to=pt;dur=Math.max(300,Math.min(gap*1.05,1600))}
  t0=n;if(!m)return;
  place();if(calm.matches){if(L.track)drawTip();if(follow&&!touch)go(true)}else if(first&&follow)go(true);else kick();
 };
 L.route=(s,track)=>{segs=s;L.track=!!track;const x=s[s.length-1]||[];tip=!L.track?[]:x.slice(-2,-1).length?x.slice(-2,-1):x.slice(-1);draw()};
 /* Punto descartado por estar muy cerca: la línea pasa por el último guardado */
 L.near=()=>{const x=segs[segs.length-1]||[];tip=x.slice(-2)};
 L.mode=(v,z)=>{on=v;if(v){trail=[];head=null;if(z)wantZ=z;setFollow(true)}place();go(false)};
 L.turn=v=>{turn=v;go(false)};
 L.center=()=>{setFollow(true);if(m&&m.getZoom()<14)wantZ=16;go(false)};
 L.wake=()=>{if(m){m.resize();if(follow)go(false);kick()}};
 Object.defineProperty(L,'following',{get:()=>follow});
 return L;
}

/* ---------- Mapa de una actividad guardada: se dibuja solo ---------- */
function route(el,segs){
 let gone=false,m=null,raf=0;
 const all=segs.flat();
 make(el,{bounds:all.reduce((b,p)=>[[Math.min(b[0][0],p[1]),Math.min(b[0][1],p[0])],[Math.max(b[1][0],p[1]),Math.max(b[1][1],p[0])]],[[180,90],[-180,-90]]),fitBoundsOptions:{padding:{top:36,left:40,right:40,bottom:56},maxZoom:16.5}}).then(({M,m:x})=>{
  if(gone){x.remove();return}
  m=x;pin(M,m,all[0],'ini');let done=false;
  const end=()=>{if(!done){done=true;pin(M,m,all[all.length-1],'fin')}};
  const full=()=>{setSrc(m,'ruta',toLines(segs));end()};
  m.on('style.load',()=>{if(done||calm.matches)full()});
  m.once('load',()=>{
   if(done||calm.matches||all.length<3)return full();
   let s=null;const T=Math.min(1400,500+all.length*8);
   const f=t=>{if(gone)return;s=s??t;const k=Math.min(1,(t-s)/T),n=Math.ceil((1-(1-k)**3)*all.length);let left=n;
    setSrc(m,'ruta',toLines(segs.map(g=>{const c=g.slice(0,Math.max(0,left));left-=g.length;return c})));
    if(k<1)raf=requestAnimationFrame(f);else full()};
   raf=requestAnimationFrame(f);
  });
 }).catch(()=>{if(!gone)el.innerHTML='<p class="nomap">Ahora no se puede mostrar el mapa. Tu ruta no se pierde.</p>'});
 return{remove(){gone=true;cancelAnimationFrame(raf);m?.remove()}};
}
return{live,route};
})();
