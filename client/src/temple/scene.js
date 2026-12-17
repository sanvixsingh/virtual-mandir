// The walkable Ram Mandir scene (vanilla Three.js).
// mountTemple(root) builds everything inside `root` (which must contain the HUD markup from hud.html)
// and returns hooks the React app uses: setUserDiyas, goTo, toast, dispose.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

export function mountTemple(root){
const $=s=>root.querySelector(s);
const cleanups=[];const win=(t,f)=>{window.addEventListener(t,f);cleanups.push(()=>window.removeEventListener(t,f))};

const isTouch=matchMedia('(pointer:coarse)').matches;
$('#how').textContent=isTouch?'Left thumb: drag to walk · Right side: drag to look · Tap the bell to ring it':'WASD or arrows to walk · Shift to run · Drag to look · Click the bell or press E';

/* ---------- renderer ---------- */
const renderer=new THREE.WebGLRenderer({antialias:!isTouch,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,isTouch?1.5:1.75));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
$('#stage').appendChild(renderer.domElement);
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(68,innerWidth/innerHeight,.1,2600);
camera.rotation.order='YXZ';
const pmrem=new THREE.PMREMGenerator(renderer);
scene.environment=pmrem.fromScene(new RoomEnvironment(),.04).texture;

/* ---------- random + textures ---------- */
let seed=11;const R=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cnv=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return c};
const tex=(c,{srgb=true,rx=1,ry=1}={})=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
function grain(g,w,h,n,a){for(let i=0;i<n;i++){g.fillStyle=R()<.5?'#7a3e26':'#fff1dc';g.globalAlpha=R()*a;g.fillRect(R()*w,R()*h,1+R()*2.5,1+R()*2.5)}g.globalAlpha=1}
const STONE='#e2a985';
function hl(g,x,y,w,h){g.fillStyle='rgba(255,236,212,.45)';g.fillRect(x,y,w,Math.max(2,h*.12));g.fillStyle='rgba(84,34,18,.42)';g.fillRect(x,y+h-Math.max(2,h*.16),w,Math.max(2,h*.16))}
function figure(g,x,y,w,h){ // carved figure in a niche
  g.fillStyle='rgba(78,30,16,.5)';g.beginPath();g.moveTo(x,y+h);g.lineTo(x,y+w*.5);g.arc(x+w/2,y+w*.5,w/2,Math.PI,0);g.lineTo(x+w,y+h);g.fill();
  g.fillStyle='rgba(255,222,190,.62)';const cx=x+w/2;
  g.beginPath();g.arc(cx,y+w*.55,w*.13,0,7);g.fill();
  g.beginPath();g.ellipse(cx,y+w*.55+h*.28,w*.17,h*.22,0,0,7);g.fill();
  g.fillRect(cx-w*.3,y+w*.55+h*.14,w*.6,h*.05);
  g.beginPath();g.moveTo(cx-w*.18,y+h*.95);g.lineTo(cx-w*.05,y+h*.55);g.lineTo(cx+w*.05,y+h*.55);g.lineTo(cx+w*.18,y+h*.95);g.fill();
  g.strokeStyle='rgba(255,226,196,.5)';g.lineWidth=2;g.beginPath();g.arc(cx,y+w*.55,w*.3,Math.PI*1.05,Math.PI*1.95);g.stroke();
}
function band(g,type,y0,y1,w){
  const h=y1-y0;
  if(type==='mold'){g.fillStyle='rgba(255,230,205,.12)';g.fillRect(0,y0,w,h);hl(g,0,y0,w,h)}
  else if(type==='dentil'){for(let x=0;x<w;x+=16){hl(g,x+2,y0+2,10,h-4)}}
  else if(type==='lotus'){g.strokeStyle='rgba(84,34,18,.5)';g.lineWidth=2;for(let x=0;x<w;x+=32){g.fillStyle='rgba(255,232,206,.3)';g.beginPath();g.ellipse(x+16,y1,13,h*.9,0,Math.PI,0);g.fill();g.stroke()}}
  else if(type==='diamond'){g.strokeStyle='rgba(84,34,18,.45)';g.lineWidth=2;for(let x=0;x<w;x+=32){g.beginPath();g.moveTo(x,y0+h/2);g.lineTo(x+16,y0+2);g.lineTo(x+32,y0+h/2);g.lineTo(x+16,y1-2);g.closePath();g.stroke();g.fillStyle='rgba(255,232,206,.25)';g.fill()}}
  else if(type==='kirti'){g.strokeStyle='rgba(84,34,18,.45)';g.lineWidth=3;for(let x=0;x<w+20;x+=28){g.beginPath();g.arc(x,y0+h/2,h*.42,0,7);g.stroke()}hl(g,0,y0,w,h)}
  else if(type==='niche'){const n=4,pw=w/n;for(let i=0;i<n;i++){const x=i*pw;g.fillStyle='rgba(84,34,18,.28)';g.fillRect(x,y0,5,h);g.fillRect(x+pw-5,y0,5,h);figure(g,x+pw*.2,y0+h*.06,pw*.6,h*.88)}}
}
const carvedC=cnv(512,512,(g,w,h)=>{g.fillStyle=STONE;g.fillRect(0,0,w,h);grain(g,w,h,9000,.1);
  [['mold',0,.04],['dentil',.04,.08],['lotus',.08,.15],['mold',.15,.19],['niche',.19,.6],['mold',.6,.64],['diamond',.64,.72],['mold',.72,.76],['kirti',.76,.88],['mold',.88,.94],['dentil',.94,1]].forEach(([t,a,b])=>band(g,t,a*h,b*h,w))});
const stoneC=cnv(512,512,(g,w,h)=>{g.fillStyle=STONE;g.fillRect(0,0,w,h);grain(g,w,h,14000,.09);
  g.strokeStyle='rgba(110,55,35,.35)';g.lineWidth=2;const rows=4,rh=h/rows;
  for(let r=0;r<rows;r++){g.fillStyle=`rgba(${R()<.5?255:140},${200},${170},${R()*.06})`;g.fillRect(0,r*rh,w,rh);g.beginPath();g.moveTo(0,r*rh);g.lineTo(w,r*rh);g.stroke();for(let k=0;k<2;k++){const x=((r%2)*w/4+k*w/2)%w;g.beginPath();g.moveTo(x,r*rh);g.lineTo(x,r*rh+rh);g.stroke()}}});
const pillarC=cnv(256,1024,(g,w,h)=>{g.fillStyle=STONE;g.fillRect(0,0,w,h);grain(g,w,h,5000,.1);
  // top: capital/bracket
  hl(g,0,0,w,40);band(g,'dentil',40,70,w);hl(g,0,70,w,30);band(g,'lotus',100,140,w);
  // ghanta-mala (bell chains)
  g.strokeStyle='rgba(84,34,18,.5)';g.lineWidth=3;
  for(const x of [w*.3,w*.7]){g.beginPath();g.moveTo(x,150);g.lineTo(x,260);g.stroke();g.fillStyle='rgba(255,228,200,.45)';g.beginPath();g.moveTo(x-14,290);g.quadraticCurveTo(x-12,258,x,256);g.quadraticCurveTo(x+12,258,x+14,290);g.closePath();g.fill();g.stroke()}
  hl(g,0,310,w,26);band(g,'diamond',336,380,w);hl(g,0,380,w,24);
  figure(g,w*.18,410,w*.64,230);
  hl(g,0,650,w,26);band(g,'kirti',676,730,w);hl(g,0,730,w,24);
  g.strokeStyle='rgba(84,34,18,.4)';g.lineWidth=2;for(let y=760;y<820;y+=12){g.beginPath();g.moveTo(10,y);g.lineTo(w-10,y);g.stroke()}
  // base niche
  hl(g,0,830,w,20);figure(g,w*.22,850,w*.56,160);hl(g,0,1004,w,20)});
const shikC=cnv(256,256,(g,w,h)=>{g.fillStyle=STONE;g.fillRect(0,0,w,h);grain(g,w,h,4000,.1);
  for(let r=0;r<4;r++)for(let c=0;c<5;c++){const x=c*64-(r%2)*32+32,y=r*56+40;g.fillStyle='rgba(84,34,18,.32)';g.beginPath();g.arc(x,y,22,Math.PI*.9,Math.PI*2.1);g.lineTo(x+22,y+16);g.lineTo(x-22,y+16);g.closePath();g.fill();g.fillStyle='rgba(255,230,205,.35)';g.beginPath();g.arc(x,y+2,11,0,7);g.fill()}
  hl(g,0,h-22,w,22);hl(g,0,0,w,8)});
const marbleC=cnv(1024,1024,(g,w,h)=>{g.fillStyle='#f2eee8';g.fillRect(0,0,w,h);
  for(let i=0;i<40;i++){g.strokeStyle=`rgba(140,140,150,${.05+R()*.1})`;g.lineWidth=.5+R()*2.5;g.beginPath();g.moveTo(R()*w,R()*h);g.bezierCurveTo(R()*w,R()*h,R()*w,R()*h,R()*w,R()*h);g.stroke()}
  g.strokeStyle='rgba(150,140,130,.35)';g.lineWidth=2;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*256,0);g.lineTo(i*256,h);g.stroke();g.beginPath();g.moveTo(0,i*256);g.lineTo(w,i*256);g.stroke()}
  [[10,'#a3332a'],[6,'#f2eee8'],[8,'#2b2420'],[6,'#f2eee8'],[10,'#c9932f']].reduce((o,[t,c])=>{g.strokeStyle=c;g.lineWidth=t;g.strokeRect(70+o,70+o,w-140-2*o,h-140-2*o);return o+t},0);
  const ros=(x,y,r)=>{for(let k=0;k<16;k++){const a=k/16*Math.PI*2;g.fillStyle=k%2?'#c9932f':'#a3332a';g.beginPath();g.ellipse(x+Math.cos(a)*r*.55,y+Math.sin(a)*r*.55,r*.42,r*.13,a,0,7);g.fill()}g.fillStyle='#2b2420';g.beginPath();g.arc(x,y,r*.22,0,7);g.fill();g.fillStyle='#c9932f';g.beginPath();g.arc(x,y,r*.12,0,7);g.fill()};
  ros(512,512,200);[[0,0],[w,0],[0,h],[w,h]].forEach(([x,y])=>ros(x,y,90))});
const wallC=cnv(512,512,(g,w,h)=>{g.fillStyle='#f4f0ea';g.fillRect(0,0,w,h);for(let i=0;i<22;i++){g.strokeStyle=`rgba(150,150,160,${.04+R()*.08})`;g.lineWidth=.5+R()*2;g.beginPath();g.moveTo(R()*w,R()*h);g.bezierCurveTo(R()*w,R()*h,R()*w,R()*h,R()*w,R()*h);g.stroke()}
  g.strokeStyle='rgba(200,150,60,.5)';g.lineWidth=6;g.strokeRect(30,30,w-60,h-60);g.strokeStyle='rgba(163,51,42,.35)';g.lineWidth=3;g.strokeRect(44,44,w-88,h-88)});
const ceilC=cnv(1024,1024,(g,w,h)=>{const c=w/2;g.fillStyle=STONE;g.fillRect(0,0,w,h);grain(g,w,h,8000,.1);
  for(let ring=0;ring<7;ring++){const r=c*(1-ring*.13);const n=12+ring*0,petals=Math.max(8,40-ring*5);
    g.strokeStyle='rgba(84,34,18,.45)';g.lineWidth=4;g.beginPath();g.arc(c,c,r,0,7);g.stroke();
    for(let k=0;k<petals;k++){const a=k/petals*Math.PI*2;g.fillStyle=ring%2?'rgba(255,226,196,.45)':'rgba(214,160,62,.55)';g.beginPath();g.ellipse(c+Math.cos(a)*(r-c*.065),c+Math.sin(a)*(r-c*.065),c*.05,c*.022,a,0,7);g.fill()}}
  const gr=g.createRadialGradient(c,c,0,c,c,c*.18);gr.addColorStop(0,'#ffe28a');gr.addColorStop(1,'#b87a26');g.fillStyle=gr;g.beginPath();g.arc(c,c,c*.18,0,7);g.fill();
  for(let k=0;k<12;k++){const a=k/12*Math.PI*2;g.fillStyle='#a3332a';g.beginPath();g.ellipse(c+Math.cos(a)*c*.24,c+Math.sin(a)*c*.24,c*.07,c*.03,a,0,7);g.fill()}});
const paveC=cnv(512,512,(g,w,h)=>{g.fillStyle='#d8b596';g.fillRect(0,0,w,h);for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle=`rgba(${R()<.5?255:150},${190},${160},${R()*.12})`;g.fillRect(i*128,j*128,128,128)}grain(g,w,h,9000,.08);g.strokeStyle='rgba(120,80,60,.35)';g.lineWidth=2;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*128,0);g.lineTo(i*128,h);g.stroke();g.beginPath();g.moveTo(0,i*128);g.lineTo(w,i*128);g.stroke()}});
const grassC=cnv(256,256,(g,w,h)=>{g.fillStyle='#557d36';g.fillRect(0,0,w,h);for(let i=0;i<6000;i++){g.fillStyle=R()<.5?'#3f6a28':'#7ea04a';g.globalAlpha=R()*.5;g.fillRect(R()*w,R()*h,1,2+R()*3)}g.globalAlpha=1});
const glowC=cnv(128,128,(g,w)=>{const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,240,200,1)');gr.addColorStop(.3,'rgba(255,190,90,.5)');gr.addColorStop(1,'rgba(255,140,40,0)');g.fillStyle=gr;g.fillRect(0,0,w,w)});
const flagC=cnv(256,160,(g,w,h)=>{g.fillStyle='#ff6f12';g.fillRect(0,0,w,h);g.fillStyle='#ffd27a';g.beginPath();g.arc(w*.38,h/2,32,0,7);g.fill();g.strokeStyle='#ffd27a';g.lineWidth=4;for(let k=0;k<16;k++){const a=k/16*Math.PI*2;g.beginPath();g.moveTo(w*.38+Math.cos(a)*38,h/2+Math.sin(a)*38);g.lineTo(w*.38+Math.cos(a)*52,h/2+Math.sin(a)*52);g.stroke()}});

const stoneT=tex(stoneC),carvedT=tex(carvedC),pillarT=tex(pillarC,{rx:8}),shikT=tex(shikC),marbleT=tex(marbleC),wallT=tex(wallC),paveT=tex(paveC,{rx:60,ry:51}),grassT=tex(grassC,{rx:700,ry:700});
const bump=c=>tex(c,{srgb:false});
const M={
  stone:new THREE.MeshStandardMaterial({map:stoneT,bumpMap:bump(stoneC),bumpScale:1.2,roughness:.86}),
  carved:new THREE.MeshStandardMaterial({map:carvedT,bumpMap:bump(carvedC),bumpScale:3,roughness:.85}),
  pillar:new THREE.MeshStandardMaterial({map:pillarT,bumpMap:tex(pillarC,{srgb:false,rx:8}),bumpScale:3,roughness:.85}),
  shik:new THREE.MeshStandardMaterial({map:shikT,bumpMap:bump(shikC),bumpScale:3,roughness:.85}),
  marble:new THREE.MeshStandardMaterial({map:marbleT,color:'#ddd6cc',roughness:.3}),
  wall:new THREE.MeshStandardMaterial({map:wallT,color:'#d9d1c6',roughness:.45}),
  gold:new THREE.MeshStandardMaterial({color:'#e3ab3c',metalness:1,roughness:.26}),
  brass:new THREE.MeshStandardMaterial({color:'#c98f2e',metalness:.9,roughness:.34,side:THREE.DoubleSide}),
  clay:new THREE.MeshStandardMaterial({color:'#8f4426',roughness:.9}),
  dark:new THREE.MeshStandardMaterial({color:'#2a160e',roughness:.8}),
  ceil:new THREE.MeshStandardMaterial({map:stoneT,roughness:.9,side:THREE.DoubleSide}),
};
const ceilDiscMat=new THREE.MeshStandardMaterial({map:tex(ceilC),roughness:.8,side:THREE.DoubleSide});

/* ---------- geometry buckets (merged per material) ---------- */
const buckets={};
const bucket=(k,mat,uv='world',scale=3,cast=true)=>buckets[k]={mat,geos:[],uv,scale,cast};
bucket('stone',M.stone);bucket('carved',M.carved);bucket('plinth',M.carved,'world',5);bucket('shik',M.shik,'keep');
bucket('marble',M.marble,'world',4,false);bucket('wall',M.wall,'world',4);bucket('gold',M.gold,'keep');bucket('dark',M.dark,'keep');bucket('ceil',M.ceil,'world',3,false);
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_s=new THREE.Vector3(),_p=new THREE.Vector3();
function put(k,geo,x=0,y=0,z=0,ry=0,sx=1,sy=1,sz=1){_e.set(0,ry,0);_q.setFromEuler(_e);_m.compose(_p.set(x,y,z),_q,_s.set(sx,sy,sz));let g=geo.clone().applyMatrix4(_m);if(g.index)g=g.toNonIndexed();buckets[k].geos.push(g)}
function box(k,x0,x1,y0,y1,z0,z1){put(k,new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),(x0+x1)/2,(y0+y1)/2,(z0+z1)/2)}
function worldUV(g,s){const p=g.attributes.position,n=g.attributes.normal,uv=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i+=3){ // per-triangle planar projection
    let nx=0,ny=0,nz=0;for(let k=0;k<3;k++){nx+=n.getX(i+k);ny+=n.getY(i+k);nz+=n.getZ(i+k)}
    const ax=Math.abs(nx),ay=Math.abs(ny),az=Math.abs(nz);
    for(let k=0;k<3;k++){const j=i+k;let u,v;
      if(ay>=ax&&ay>=az){u=p.getX(j);v=p.getZ(j)}else if(ax>=az){u=-p.getZ(j)*Math.sign(nx);v=p.getY(j)}else{u=p.getX(j)*Math.sign(nz);v=p.getY(j)}
      uv[j*2]=u/s;uv[j*2+1]=v/s}}
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2))}
function lathe(pts,seg,H=1,phi=0,ux=1){const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg,phi);const p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++){uv.setY(i,p.getY(i)/H);uv.setX(i,uv.getX(i)*ux)}return g}
const flat=g=>{const n=g.index?g.toNonIndexed():g;n.computeVertexNormals();return n};
const S2=Math.SQRT2,P=5;

const kalashG=lathe([[0,0],[.35,0],[.5,.15],[.56,.36],[.46,.56],[.2,.66],[.26,.74],[.12,.8],[.16,.98],[.06,1.25],[0,1.4]],16,1.4);
const kalashLo=lathe([[0,0],[.35,0],[.5,.15],[.56,.36],[.46,.56],[.2,.66],[.26,.74],[.12,.8],[.16,.98],[.06,1.25],[0,1.4]],8,1.4);
const amalakaG=(()=>{const g=lathe([[0,-.5],[.55,-.5],[.92,-.32],[1,0],[.92,.32],[.55,.5],[0,.5]],40,1,0,6);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),a=Math.atan2(x,z),f=1+.07*Math.cos(a*24);p.setX(i,x*f);p.setZ(i,z*f)}g.computeVertexNormals();return g})();
const ghantaG=lathe([[0,0],[1,0],[1.04,.1],[.96,.35],[.72,.7],[.36,.93],[0,1]],28,1,0,6);
const samvG=(()=>{const pts=[];let a=1;for(let i=0;i<5;i++){pts.push([a*S2,i],[a*S2,i+.5],[(a-.08)*S2,i+.62],[(a-.08)*S2,i+.9]);a-=.16;pts.push([a*S2,i+.9])}pts.push([a*S2,5.1],[0,5.1]);return flat(lathe(pts,4,1,Math.PI/4,4))})();

function shikGeo(B,H,rows,cn){const pos=[],uv=[],idx=[];const ss=(e0,e1,v)=>{const q=Math.min(1,Math.max(0,(v-e0)/(e1-e0)));return q*q*(3-2*q)};
  for(let i=0;i<=rows;i++){const t=i/rows,prof=B*(1-.74*Math.pow(t,1.35))*(1-.12*t*t),bd=1+.035*Math.pow(Math.max(0,Math.cos(t*Math.PI*18)),6);
    for(let j=0;j<=cn;j++){const th=j/cn*Math.PI*2,c=Math.cos(th),s=Math.sin(th),m=Math.max(Math.abs(c),Math.abs(s));let px=c/m,pz=s/m;const xf=Math.abs(px)>=Math.abs(pz),a=Math.abs(xf?pz:px);
      const off=.1*ss(.4,.3,a)+.05*ss(.74,.64,a)-.03*ss(.85,1,a);if(xf)px+=Math.sign(px)*off;else pz+=Math.sign(pz)*off;
      pos.push(px*prof*bd,t*H,pz*prof*bd);uv.push(j/cn*8,t*9)}}
  for(let i=0;i<rows;i++)for(let j=0;j<cn;j++){const a=i*(cn+1)+j,b=a+cn+1;idx.push(a,b,a+1,b,b+1,a+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g}
const shikHi=shikGeo(1,1,56,112),shikLo=shikGeo(1,1,22,48);
function spire(x,y,z,B,H,hi=false){put('shik',hi?shikHi:shikLo,x,y,z,0,B,H,B);const tr=B*.25;
  put('stone',new THREE.CylinderGeometry(tr*.8,tr*.85,H*.03,16),x,y+H+H*.015,z);
  put('shik',amalakaG,x,y+H*1.03+tr*.3,z,0,tr*1.25,tr*.6,tr*1.25);
  put('gold',hi?kalashG:kalashLo,x,y+H*1.03+tr*.6,z,0,tr*.75,tr*.95,tr*.75);
  return y+H*1.03+tr*.6+tr*.95*1.4}

/* ---------- collision + pillars ---------- */
const cols=[],pillars=[];
const col=(x0,x1,z0,z1,y0,y1)=>cols.push({x0,x1,z0,z1,y0,y1});
function addPillar(x,z,y=P,sy=1,c=true){pillars.push([x,y,z,sy]);if(c)col(x-.55,x+.55,z-.55,z+.55,y,y+6*sy)}
function offs(half,gap=2){if(half<gap+1)return[half];const n=Math.max(1,Math.round((half-gap)/3.4)),o=[];for(let k=0;k<=n;k++)o.push(gap+(half-gap)*k/n);return o}
function ring(cx,cz,hx,hz,y,sy,c){const seen=new Set(),add=(x,z)=>{const k=x.toFixed(2)+z.toFixed(2);if(!seen.has(k)){seen.add(k);addPillar(x,z,y,sy,c)}};
  for(const o of offs(hx))for(const s of[-1,1]){add(cx+s*o,cz-hz);add(cx+s*o,cz+hz)}
  for(const o of offs(hz))for(const s of[-1,1]){add(cx-hx,cz+s*o);add(cx+hx,cz+s*o)}}

/* ---------- decorations lists ---------- */
const diyas=[],cups=[],flowers=[];
const FL=['#ff8c1a','#ffb01f','#ff8c1a','#ffc93c','#d81e2c'];
function garland(ax,ay,az,bx,by,bz,sag=.5,strands=true){const L=Math.hypot(bx-ax,by-ay,bz-az),n=Math.max(4,Math.floor(L/.13));
  for(let i=0;i<=n;i++){const t=i/n,x=ax+(bx-ax)*t,z=az+(bz-az)*t,y=ay+(by-ay)*t-sag*4*t*(1-t);flowers.push([x,y,z,i%5]);
    if(strands&&i%7===3)for(let k=1;k<6;k++)flowers.push([x,y-k*.13,z,(i+k)%5])}}
function diya(x,y,z,s=1,cup=true){diyas.push([x,y+.07*s,z,s]);if(cup)cups.push([x,y,z,s])}

/* ---------- mandapa ---------- */
const lights=[],mandapas=[];
function mandapa(m){const{x0,x1,z0,z1,roofH=5,upper=true,k=0,garl='e'}=m,cx=(x0+x1)/2,cz=(z0+z1)/2,hx=(x1-x0)/2,hz=(z1-z0)/2;
  mandapas.push(m);
  ring(cx,cz,hx-.6,hz-.6,P,1,true);
  const inner=Math.min(hx,hz)>=10;if(inner)ring(cx,cz,hx-4.2,hz-4.2,P,1,true);
  const Rd=Math.max(1.6,inner?Math.min(hx,hz)-5.4:Math.min(hx,hz)-1.7),Y=P+6;
  if(Rd<hx&&Rd<hz){box('stone',x0,x1,Y,Y+.6,z0,cz-Rd);box('stone',x0,x1,Y,Y+.6,cz+Rd,z1);box('stone',x0,cx-Rd,Y,Y+.6,cz-Rd,cz+Rd);box('stone',cx+Rd,x1,Y,Y+.6,cz-Rd,cz+Rd)}
  // lintels
  box('carved',x0+.1,x1-.1,Y-.6,Y,z0+.15,z0+1.05);box('carved',x0+.1,x1-.1,Y-.6,Y,z1-1.05,z1-.15);box('carved',x0+.15,x0+1.05,Y-.6,Y,z0+.1,z1-.1);box('carved',x1-1.05,x1-.15,Y-.6,Y,z0+.1,z1-.1);
  // pendentive + corbelled dome
  const sh=new THREE.Shape();sh.moveTo(-Rd,-Rd);sh.lineTo(Rd,-Rd);sh.lineTo(Rd,Rd);sh.lineTo(-Rd,Rd);sh.lineTo(-Rd,-Rd);const ho=new THREE.Path();ho.absarc(0,0,Rd*.97,0,Math.PI*2,true);sh.holes.push(ho);
  const pg=new THREE.ShapeGeometry(sh,24);pg.rotateX(Math.PI/2);put('ceil',pg,cx,Y+.6,cz);
  const dp=[],st=5;for(let i=0;i<=st;i++){const r=Rd*.97*(1-i/st*.78);dp.push([r,i*.42]);if(i<st)dp.push([r,i*.42+.42])}
  put('ceil',lathe(dp,32,1),cx,Y+.6,cz);
  const top=Y+.6+st*.42,rt=Rd*.97*.22;
  const disc=new THREE.Mesh(new THREE.CircleGeometry(rt,32),ceilDiscMat);disc.rotation.x=Math.PI/2;disc.position.set(cx,top-.01,cz);scene.add(disc);
  const disc2=new THREE.Mesh(new THREE.CircleGeometry(Rd*.96,48),ceilDiscMat);disc2.rotation.x=Math.PI/2;disc2.position.set(cx,Y+.58,cz);disc2.material=ceilDiscMat;
  // hanging lotus pendant
  put('gold',lathe([[0,0],[.25,.05],[.4,.3],[.2,.55],[0,.6]],16,.6),cx,top-.75,cz,0,rt*.6,1,rt*.6);
  box('stone',x0,x1,top+.05,Y+3.2,z0,z1);
  // outer parapet + chhajja
  box('carved',x0-.3,x1+.3,Y,Y+3.2,z0-.3,z0+.2);box('carved',x0-.3,x1+.3,Y,Y+3.2,z1-.2,z1+.3);box('carved',x0-.3,x0+.2,Y,Y+3.2,z0,z1);box('carved',x1-.2,x1+.3,Y,Y+3.2,z0,z1);
  const c0=Y+3.2+k*.02;box('stone',x0-1.2,x1+1.2,c0,c0+.28,z0-1.2,z1+1.2);
  let yr=c0+.28;
  if(upper){ring(cx,cz,hx-.6,hz-.6,yr,.72,false);box('carved',x0+1.6,x1-1.6,yr,yr+4.32,z0+1.6,z1-1.6);
    box('carved',x0-.2,x1+.2,yr,yr+.9,z0-.2,z0+.1);box('carved',x0-.2,x1+.2,yr,yr+.9,z1-.1,z1+.2);box('carved',x0-.2,x0+.1,yr,yr+.9,z0,z1);box('carved',x1-.1,x1+.2,yr,yr+.9,z0,z1);
    box('stone',x0-.7,x1+.7,yr+4.32,yr+4.7,z0-.7,z1+.7);yr+=4.7}
  const sy=roofH/5.1*.7;put('shik',samvG,cx,yr,cz,0,hx*.95,sy,hz*.95);
  const ty=yr+5.1*sy,Rg=Math.min(hx,hz)*.36,Hg=roofH*.3;
  put('shik',ghantaG,cx,ty,cz,0,Rg,Hg,Rg);
  put('shik',amalakaG,cx,ty+Hg+Rg*.12,cz,0,Rg*.42,Rg*.25,Rg*.42);
  put('gold',kalashG,cx,ty+Hg+Rg*.25,cz,0,Rg*.32,Rg*.4,Rg*.32);
  // corner finials on chhajja
  for(const sx of[-1,1])for(const sz of[-1,1])put('gold',kalashLo,cx+sx*(hx+.6),c0+.28,cz+sz*(hz+.6),0,.45,.6,.45);
  // lights + garlands + diyas
  const L=new THREE.PointLight('#ffb36a',20,24,1.7);L.position.set(cx,P+4.6,cz);scene.add(L);lights.push(L);
  if(garl==='e'){const zs=[...new Set(offs(hz-.6).flatMap(o=>[cz-o,cz+o]))].sort((a,b)=>a-b);for(let i=0;i<zs.length-1;i++)garland(x1-.6,P+5.3,zs[i]+.5,x1-.6,P+5.3,zs[i+1]-.5,.45)}
  if(garl==='z'){const s=z0<0?z0+.6:z1-.6;const xs=[...new Set(offs(hx-.6).flatMap(o=>[cx-o,cx+o]))].sort((a,b)=>a-b);for(let i=0;i<xs.length-1;i++)garland(xs[i]+.5,P+5.3,s,xs[i+1]-.5,P+5.3,s,.45)}
}

/* ---------- main temple ---------- */
// plinth (adhishthan) + marble top + steps
box('plinth',-42,47,0,4.96,-32,32);box('stone',-42.4,47.4,4.6,4.96,-32.4,32.4);box('marble',-42,47,4.96,5.02,-32,32);
for(let i=0;i<32;i++){const x1=47+(i+1)*10/32,h=5-i*5/32;box('stone',47,x1,0,h,-8,8)}
for(let i=0;i<8;i++){const x1=47+(i+1)*10/8,h=5-i*5/8+.9;box('carved',47,x1,0,h,-9.6,-8);box('carved',47,x1,0,h,8,9.6)}
for(const s of[-1,1]){box('carved',55.5,58.5,0,2.4,s*9.6-1.5,s*9.6+1.5);put('gold',kalashG,57,2.4,s*9.6,0,.8,1,.8)}
col(47,58.5,-11.1,-8,0,7);col(47,58.5,8,11.1,0,7);
for(let i=0;i<32;i+=2){const x=47+(i+.5)*10/32,y=5-i*5/32;diya(x,y,-7.6);diya(x,y,7.6)}
// diyas on plinth edge
for(let x=-41;x<=46;x+=2.2){diya(x,P,-31.5);diya(x,P,31.5)}
for(let z=-31;z<=31;z+=2.2){diya(-41.5,P,z);if(Math.abs(z)>9)diya(46.5,P,z)}

mandapa({x0:42,x1:47,z0:-6,z1:6,roofH:3,upper:false,k:0});
mandapa({x0:28,x1:42,z0:-9,z1:9,roofH:5,k:1});
mandapa({x0:10,x1:28,z0:-12,z1:12,roofH:6,k:2});
mandapa({x0:-14,x1:10,z0:-16,z1:16,roofH:8,k:3});
mandapa({x0:-10,x1:6,z0:-28,z1:-16,roofH:5,k:4,garl:'z'});
mandapa({x0:-10,x1:6,z0:16,z1:28,roofH:5,k:5,garl:'z'});

// garbhagriha
const GX0=-36,GX1=-14,GZ=11,GT=17.5;
box('carved',GX0,GX1,P,GT,-GZ,-GZ+2);box('carved',GX0,GX1,P,GT,GZ-2,GZ);box('carved',GX0,GX0+2,P,GT,-GZ+2,GZ-2);
box('carved',GX1-2,GX1,P,GT,-GZ+2,-1.8);box('carved',GX1-2,GX1,P,GT,1.8,GZ-2);box('carved',GX1-2,GX1,P+5.6,GT,-1.8,1.8);
col(GX0,GX1,-GZ,-GZ+2,P,GT);col(GX0,GX1,GZ-2,GZ,P,GT);col(GX0,GX0+2,-GZ,GZ,P,GT);col(GX1-2,GX1,-GZ,-1.8,P,GT);col(GX1-2,GX1,1.8,GZ,P,GT);
box('wall',GX0+1.98,GX1-1.98,P,P+8.6,-GZ+1.98,-GZ+2.02);box('wall',GX0+1.98,GX1-1.98,P,P+8.6,GZ-2.02,GZ-1.98);box('wall',GX0+1.98,GX0+2.02,P,P+8.6,-GZ+2,GZ-2);
box('wall',GX1-2.02,GX1-1.98,P,P+8.6,-GZ+2,-1.8);box('wall',GX1-2.02,GX1-1.98,P,P+8.6,1.8,GZ-2);box('wall',GX1-2.02,GX1-1.98,P+5.6,P+8.6,-1.8,1.8);
box('wall',GX0+2,GX1-2,P+8.6,P+9,-GZ+2,GZ-2);
{const d=new THREE.Mesh(new THREE.CircleGeometry(4.5,48),ceilDiscMat);d.rotation.x=Math.PI/2;d.position.set(-25,P+8.58,0);scene.add(d)}
// golden door frame
box('gold',GX1-.1,GX1+.25,P,P+5.9,-2.2,-1.8);box('gold',GX1-.1,GX1+.25,P,P+5.9,1.8,2.2);box('gold',GX1-.1,GX1+.25,P+5.6,P+6.1,-2.2,2.2);
box('gold',GX1-2.1,GX1-1.9,P,P+5.7,-2.1,-1.8);box('gold',GX1-2.1,GX1-1.9,P,P+5.7,1.8,2.1);
garland(GX1+.3,P+5.5,-1.8,GX1+.3,P+5.5,1.8,.4);for(const s of[-1,1])garland(GX1+.3,P+5.5,s*2.1,GX1+.3,P+.6,s*2.1,0,false);
box('stone',GX0-.8,GX1+.8,GT-.4,GT+.1,-GZ-.8,GZ+.8);box('carved',GX0,GX1,GT+.1,GT+.6,-GZ,GZ);
const SX=-25;
const shTop=spire(SX,GT+.6,0,10.6,24,true);
const B=10.6;for(const[dx,dz]of[[0,-1],[0,1],[-1,0]])spire(SX+dx*B*.78,GT+.6,dz*B*.78,B*.4,24*.45);
for(const sx of[-1,1])for(const sz of[-1,1])spire(SX+sx*B*.74,GT+.6,sz*B*.74,B*.26,24*.3);
spire(GX1+1.2,GT+.6,0,B*.38,24*.42); // sukanasa-side spire
// flag
const pole=new THREE.Mesh(new THREE.CylinderGeometry(.07,.09,6,8),M.gold);pole.position.set(SX,shTop+3,0);scene.add(pole);
const flagG=new THREE.PlaneGeometry(4.2,2.6,14,7);flagG.translate(2.1,0,0);
const flag=new THREE.Mesh(flagG,new THREE.MeshStandardMaterial({map:tex(flagC),side:THREE.DoubleSide,roughness:.8}));flag.position.set(SX,shTop+4.6,0);scene.add(flag);
const flagBase=flagG.attributes.position.array.slice();

// sanctum interior
const AX=-30.5;
put('wall',lathe([[0,0],[2.2,0],[2.2,.4],[1.9,.5],[1.5,.9],[1.9,1.2],[2,1.5],[0,1.5]],32,1.5),AX,P,0);
box('gold',AX-1.2,AX+.6,P+1.5,P+2.1,-1.4,1.4);
{const arch=new THREE.Mesh(new THREE.TorusGeometry(2.3,.22,10,48,Math.PI),M.gold);arch.rotation.y=Math.PI/2;arch.position.set(AX-.9,P+3.4,0);scene.add(arch);
 for(const s of[-1,1]){const c=new THREE.Mesh(new THREE.CylinderGeometry(.22,.26,1.9,16),M.gold);c.position.set(AX-.9,P+2.45,s*2.3);scene.add(c)}
 put('gold',kalashG,AX-.9,P+5.7,0,0,.5,.6,.5)}
const aura=new THREE.Sprite(new THREE.SpriteMaterial({map:tex(glowC),color:'#ffcf7a',blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));aura.scale.set(3.6,5.4,1);aura.position.set(AX-.6,P+3.6,0);scene.add(aura);
const presence=new THREE.Sprite(new THREE.SpriteMaterial({map:tex(glowC),color:'#fff2c8',blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));presence.scale.set(1.3,3.2,1);presence.position.set(AX-.4,P+3.3,0);scene.add(presence);
const nameMat=new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,color:'#ffffff'});
const namePlate=new THREE.Mesh(new THREE.PlaneGeometry(3.2,1),nameMat);namePlate.rotation.y=Math.PI/2;namePlate.position.set(AX-.8,P+6.4,0);scene.add(namePlate);
document.fonts.ready.then(()=>{nameMat.map=tex(cnv(512,160,(g,w,h)=>{g.font='96px "Yatra One", "Kohinoor Devanagari", serif';g.textAlign='center';g.textBaseline='middle';g.shadowColor='#ff9b2e';g.shadowBlur=18;g.fillStyle='#ffd36a';g.fillText('श्री राम',w/2,h/2+6)}));nameMat.needsUpdate=true});
garland(AX-.9,P+5.9,-2.4,AX-.9,P+5.9,2.4,1.1);garland(AX+.7,P+2.1,-1.4,AX+.7,P+2.1,1.4,.15,false);
for(const s of[-1,1])for(let z=1.2;z<=8;z+=1.7)diya(GX0+3,P,s*z);
for(let z=-7;z<=7;z+=1.4)diya(AX+2.6,P,z);
const SL=new THREE.PointLight('#ffbf73',22,22,1.6);SL.position.set(-24,P+5,0);scene.add(SL);lights.push(SL);
const SL2=new THREE.PointLight('#ffd08a',9,8,1.6);SL2.position.set(AX+1.6,P+2.4,0);scene.add(SL2);lights.push(SL2);

// deepastambha (tiered brass lamp stands)
const stambhaG=lathe([[0,0],[.55,0],[.55,.12],[.18,.3],[.12,.4],[.12,3.2],[.2,3.3],[0,3.4]],16,3.4);
function stambha(x,z,y=P){put('gold',stambhaG,x,y,z);for(let t=0;t<5;t++){const h=y+.9+t*.55,r=.75-t*.12;put('gold',new THREE.CylinderGeometry(r,r*.6,.08,20),x,h,z);const n=8-t;for(let k=0;k<n;k++){const a=k/n*Math.PI*2;diya(x+Math.cos(a)*r*.9,h+.04,z+Math.sin(a)*r*.9,.9,false)}}diya(x,y+3.42,z,1.3,false);col(x-.5,x+.5,z-.5,z+.5,y,y+3.4)}
stambha(-18,-3.5);stambha(-18,3.5);stambha(40,-6.2);stambha(40,6.2);stambha(45.8,-4.6);stambha(45.8,4.6);

// ghanta (bell) in Nritya mandap
const bellPivot=new THREE.Group();bellPivot.position.set(35,P+6.6,0);scene.add(bellPivot);
const chain=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,2.4,6),M.brass);chain.position.y=-1.2;bellPivot.add(chain);
const bellMesh=new THREE.Mesh(lathe([[.001,1],[.16,.98],[.25,.86],[.3,.6],[.37,.32],[.5,.07],[.54,0],[.47,.02]],32),M.brass);bellMesh.position.y=-3.4;bellMesh.scale.setScalar(1.15);bellPivot.add(bellMesh);
const clap=new THREE.Mesh(new THREE.SphereGeometry(.09,12,8),M.brass);clap.position.y=-3.35;bellPivot.add(clap);
for(const s of[-1,1])garland(35,P+6.55,s*.1,35+s*3,P+6.4,s*4,.3,false);

/* ---------- parkota, gate, shrines ---------- */
const PX=100,PZ=85,T=3,WH=6.5;
box('carved',-PX-T,PX+T,0,WH,-PZ-T,-PZ);box('carved',-PX-T,PX+T,0,WH,PZ,PZ+T);box('carved',-PX-T,-PX,0,WH,-PZ,PZ);box('carved',PX,PX+T,0,WH,-PZ,-7);box('carved',PX,PX+T,0,WH,7,PZ);
box('stone',-PX-T-.4,PX+T+.4,WH,WH+.4,-PZ-T-.4,-PZ+.4);box('stone',-PX-T-.4,PX+T+.4,WH,WH+.4,PZ-.4,PZ+T+.4);box('stone',-PX-T-.4,-PX+.4,WH,WH+.4,-PZ,PZ);box('stone',PX-.4,PX+T+.4,WH,WH+.4,-PZ,-7);box('stone',PX-.4,PX+T+.4,WH,WH+.4,7,PZ);
col(-PX-T,PX+T,-PZ-T,-PZ,0,WH);col(-PX-T,PX+T,PZ,PZ+T,0,WH);col(-PX-T,-PX,-PZ,PZ,0,WH);col(PX,PX+T,-PZ,-7,0,WH);col(PX,PX+T,7,PZ,0,WH);
// inner colonnade + roof
for(let x=-94;x<=94;x+=6){for(const s of[-1,1])addPillar(x,s*(PZ-4),0,.75)}
for(let z=-78;z<=78;z+=6){addPillar(-PX+4,z,0,.75);if(Math.abs(z)>12)addPillar(PX-4,z,0,.75)}
box('stone',-PX,PX,4.5,5,-PZ,-PZ+4.6);box('stone',-PX,PX,4.5,5,PZ-4.6,PZ);box('stone',-PX,-PX+4.6,4.5,5,-PZ+4.6,PZ-4.6);box('stone',PX-4.6,PX,4.5,5,-PZ+4.6,-12);box('stone',PX-4.6,PX,4.5,5,12,PZ-4.6);
for(let x=-PX;x<=PX;x+=6){for(const s of[-1,1]){put('gold',kalashLo,x,WH+.4,s*(PZ+1.5),0,.4,.55,.4);diya(x+3,WH+.4,s*(PZ+.3),1.2)}}
for(let z=-PZ+6;z<PZ;z+=6){put('gold',kalashLo,-PX-1.5,WH+.4,z,0,.4,.55,.4);diya(-PX-.3,WH+.4,z+3,1.2);if(Math.abs(z)>14){put('gold',kalashLo,PX+1.5,WH+.4,z,0,.4,.55,.4);diya(PX+.3,WH+.4,z+3,1.2)}}
// gate
box('carved',98,106,0,13,7,13);box('carved',98,106,0,13,-13,-7);box('carved',98,106,9,13,-7,7);box('stone',97,107,13,13.5,-14,14);
col(98,106,7,13,0,13);col(98,106,-13,-7,0,13);
spire(102,13.5,0,3.4,7.5);spire(102,13.5,-10,2.4,5.2);spire(102,13.5,10,2.4,5.2);
garland(106.3,8.6,-6.8,106.3,8.6,6.8,1);garland(97.7,8.6,-6.8,97.7,8.6,6.8,1);
for(const s of[-1,1]){stambha(110,s*9,0)}

function shrine(x,z,s=1,y=0){const h=v=>y+v*s;
  box('carved',x-5*s,x+5*s,y,h(1.6),z-5*s,z+5*s);box('carved',x-3*s,x+3*s,h(1.6),h(6.6),z-3*s,z+3*s);box('stone',x-3.6*s,x+3.6*s,h(6.6),h(7),z-3.6*s,z+3.6*s);
  box('dark',x+3*s,x+3.05*s,h(1.6),h(4.8),z-1*s,z+1*s);box('gold',x+3*s,x+3.12*s,h(4.8),h(5.05),z-1.15*s,z+1.15*s);
  spire(x,h(7),z,3*s,7.5*s);
  for(const sz of[-1,1])addPillar(x+4.4*s,z+sz*1.7*s,h(1.6),.65*s,false);box('stone',x+3*s,x+5*s,h(5.5),h(5.9),z-2.4*s,z+2.4*s);
  garland(x+4.5*s,h(5.3),z-1.4*s,x+4.5*s,h(5.3),z+1.4*s,.35*s);
  diya(x+5.3*s,y,z-1*s,1.2);diya(x+5.3*s,y,z+1*s,1.2);
  col(x-5*s,x+5*s,z-5*s,z+5*s,y,h(9))}
const shrines=[[-86,-70,'Surya'],[86,-70,'Ganesh'],[-86,70,'Shiv'],[86,70,'Devi Bhagwati'],[0,-74,'Annapurna'],[0,74,'Hanuman']];
shrines.forEach(([x,z],i)=>shrine(x,z,i>3?.85:1));
// Kuber Tila
const KX=-62,KZ=46;
{const m=new THREE.Mesh(lathe([[0,4],[6,4],[9,3],[13,1.2],[16,0]],40,4),new THREE.MeshStandardMaterial({map:tex(grassC,{rx:4,ry:4}),roughness:.95}));m.position.set(KX,0,KZ);m.receiveShadow=true;scene.add(m);shrine(KX,KZ,.55,4)}
// Sita Koop
const KPX=64,KPZ=-52;
put('stone',lathe([[1.4,0],[1.9,0],[1.9,.9],[1.4,.9]],28),KPX,0,KPZ);
{const w=new THREE.Mesh(new THREE.CircleGeometry(1.4,28),new THREE.MeshStandardMaterial({color:'#0e2a2a',roughness:.05,metalness:.2}));w.rotation.x=-Math.PI/2;w.position.set(KPX,.55,KPZ);scene.add(w)}
for(const sx of[-1,1])for(const sz of[-1,1])addPillar(KPX+sx*2.6,KPZ+sz*2.6,0,.6);
box('stone',KPX-3.4,KPX+3.4,3.6,4,KPZ-3.4,KPZ+3.4);put('shik',ghantaG,KPX,4,KPZ,0,2.2,1.8,2.2);put('gold',kalashLo,KPX,5.8,KPZ,0,.5,.6,.5);
col(KPX-1.9,KPX+1.9,KPZ-1.9,KPZ+1.9,0,1);

/* ---------- finalize merged meshes ---------- */
for(const k in buckets){const b=buckets[k];if(!b.geos.length)continue;if(b.uv==='world')b.geos.forEach(g=>worldUV(g,b.scale));
  const geo=mergeGeometries(b.geos.map(g=>{for(const a of Object.keys(g.attributes))if(!['position','normal','uv'].includes(a))g.deleteAttribute(a);return g}),false);
  const mesh=new THREE.Mesh(geo,b.mat);mesh.castShadow=b.cast;mesh.receiveShadow=true;scene.add(mesh);b.geos=null}

// pillars (instanced)
{const s2=S2,r=.5/Math.cos(Math.PI/8);
 const base=flat(lathe([[0,0],[.8*s2,0],[.8*s2,.7],[.7*s2,.85],[.7*s2,1],[.55*s2,1.15],[0,1.15]],4,6,Math.PI/4));
 const shaft=flat(lathe([[0,1.1],[r*1.05,1.1],[r,1.3],[r,2.3],[r*1.15,2.4],[r*1.15,2.6],[r,2.7],[r,3.6],[r*1.12,3.7],[r*1.12,3.9],[r*.92,4],[r*.92,4.7],[r*1.1,4.9],[r*1.25,5.1],[0,5.1]],8,6,Math.PI/8));
 const cap=flat(lathe([[0,5.05],[.62*s2,5.05],[.62*s2,5.3],[.85*s2,5.45],[.85*s2,5.75],[.95*s2,5.85],[.95*s2,6],[0,6]],4,6,Math.PI/4));
 const g=mergeGeometries([base,shaft,cap]);const im=new THREE.InstancedMesh(g,M.pillar,pillars.length);
 pillars.forEach(([x,y,z,sy],i)=>{_m.compose(_p.set(x,y,z),_q.identity(),_s.set(sy<1?Math.max(.75,sy):1,sy,sy<1?Math.max(.75,sy):1));im.setMatrixAt(i,_m)});
 im.castShadow=im.receiveShadow=true;scene.add(im)}
// clay cups
{const g=lathe([[0,0],[.08,0],[.12,.05],[.1,.07],[0,.04]],10,.07);const im=new THREE.InstancedMesh(g,M.clay,cups.length);
 cups.forEach(([x,y,z,s],i)=>{_m.compose(_p.set(x,y,z),_q.identity(),_s.set(s,s,s));im.setMatrixAt(i,_m)});scene.add(im)}
// flowers
{const im=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.075,0),new THREE.MeshStandardMaterial({roughness:.8}),flowers.length);const c=new THREE.Color();
 flowers.forEach(([x,y,z,k],i)=>{_m.compose(_p.set(x,y,z),_q.identity(),_s.set(1,1,1));im.setMatrixAt(i,_m);im.setColorAt(i,c.set(FL[k]))});scene.add(im)}

/* ---------- ground, trees, sky ---------- */
{const g=new THREE.Mesh(new THREE.PlaneGeometry(5000,5000),new THREE.MeshStandardMaterial({map:grassT,roughness:.95}));g.rotation.x=-Math.PI/2;g.receiveShadow=true;scene.add(g);
 const pv=new THREE.Mesh(new THREE.PlaneGeometry(240,204),new THREE.MeshStandardMaterial({map:paveT,roughness:.8}));pv.rotation.x=-Math.PI/2;pv.position.y=.02;pv.receiveShadow=true;scene.add(pv);
 paveT.repeat.set(240/4,204/4);
 const pathT=tex(paveC,{rx:80,ry:4});const path=new THREE.Mesh(new THREE.PlaneGeometry(320,16),new THREE.MeshStandardMaterial({map:pathT,color:'#e8c3a8',roughness:.8}));path.rotation.x=-Math.PI/2;path.position.set(263,.03,0);path.receiveShadow=true;scene.add(path);
 const ins=new THREE.Mesh(new THREE.PlaneGeometry(43,14),new THREE.MeshStandardMaterial({map:tex(paveC,{rx:11,ry:3.5}),color:'#f0b48c',roughness:.75}));ins.rotation.x=-Math.PI/2;ins.position.set(78.5,.04,0);ins.receiveShadow=true;scene.add(ins);
 const lawnM=new THREE.MeshStandardMaterial({map:tex(grassC,{rx:24,ry:6}),roughness:.95});
 for(const s of[-1,1]){const l=new THREE.Mesh(new THREE.PlaneGeometry(100,22),lawnM);l.rotation.x=-Math.PI/2;l.position.set(-5,.04,s*50);l.receiveShadow=true;scene.add(l)}}
{const list=[];
 for(let i=0;i<380;i++){const a=R()*Math.PI*2,r=118+R()*360,x=Math.cos(a)*r,z=Math.sin(a)*r;if(x>100&&Math.abs(z)<16)continue;list.push([x,z,1+R()*1.3,R()<.35])}
 for(let x=-50;x<=40;x+=9)for(const s of[-1,1])list.push([x+R()*2,s*(40+R()*20),.8+R()*.4,true]);
 const tg=new THREE.CylinderGeometry(.14,.22,1,6);tg.translate(0,.5,0);const cg=new THREE.IcosahedronGeometry(1,1);
 const tm=new THREE.InstancedMesh(tg,new THREE.MeshStandardMaterial({color:'#4a3022',roughness:1}),list.length),cm=new THREE.InstancedMesh(cg,new THREE.MeshStandardMaterial({roughness:.9,flatShading:true}),list.length);const c=new THREE.Color();
 list.forEach(([x,z,s,tall],i)=>{const h=(tall?3:2.4)*s;_m.compose(_p.set(x,0,z),_q.identity(),_s.set(s*1.4,h,s*1.4));tm.setMatrixAt(i,_m);
  _m.compose(_p.set(x,h+(tall?2.4:1.4)*s,z),_q.setFromEuler(_e.set(0,R()*6,0)),_s.set((tall?1.3:2.4)*s,(tall?3.4:1.9)*s,(tall?1.3:2.4)*s));cm.setMatrixAt(i,_m);cm.setColorAt(i,c.setHSL(.24+R()*.08,.45+R()*.2,.2+R()*.12))});
 tm.castShadow=cm.castShadow=true;scene.add(tm,cm)}
const skyU={top:{value:new THREE.Color()},hor:{value:new THREE.Color()},bot:{value:new THREE.Color()},sunDir:{value:new THREE.Vector3()},sunCol:{value:new THREE.Color()}};
scene.add(new THREE.Mesh(new THREE.SphereGeometry(2000,32,16),new THREE.ShaderMaterial({uniforms:skyU,side:THREE.BackSide,depthWrite:false,
  vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 top,hor,bot,sunDir,sunCol;varying vec3 v;void main(){float h=v.y;vec3 c=h>0.?mix(hor,top,pow(smoothstep(0.,1.,h),.55)):mix(hor,bot,smoothstep(0.,-.15,h));float s=max(dot(v,normalize(sunDir)),0.);c+=sunCol*(pow(s,900.)*6.+pow(s,10.)*.3);gl_FragColor=vec4(c,1.);}'})));
const stars=(()=>{const p=[];for(let i=0;i<1600;i++){const a=R()*Math.PI*2,y=.08+R()*.92,r=Math.sqrt(1-y*y);p.push(Math.cos(a)*r*1800,y*1800,Math.sin(a)*r*1800)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const s=new THREE.Points(g,new THREE.PointsMaterial({color:'#dfe8ff',size:1.6,sizeAttenuation:false,transparent:true,depthWrite:false,fog:false}));scene.add(s);return s})();

/* ---------- flames ---------- */
const flameU={t:{value:0},k:{value:1},glow:{value:1}};
const flameMat=new THREE.ShaderMaterial({uniforms:flameU,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  vertexShader:'attribute float ph;attribute float sz;uniform float t,k;varying float f;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);f=.82+.14*sin(t*11.+ph)+.07*sin(t*23.+ph*3.);gl_PointSize=min(64.,sz*k*f/-mv.z);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform float glow;varying float f;void main(){vec2 p=gl_PointCoord*2.-1.;p.y=-p.y;float w=.95-.45*p.y;float d=length(vec2(p.x/w*1.7,(p.y+.25)*1.15));float a=smoothstep(1.,.15,d);vec3 c=mix(vec3(1.,.42,.06),vec3(1.,.96,.78),smoothstep(.7,.05,d));float halo=smoothstep(1.,0.,length(p))*.25;gl_FragColor=vec4(c*(a*2.4+halo)*f*glow,1.);}'});
function flamePoints(list){const p=[],ph=[],sz=[];list.forEach(([x,y,z,s])=>{p.push(x,y,z);ph.push(R()*20);sz.push(.16*s)});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('ph',new THREE.Float32BufferAttribute(ph,1));g.setAttribute('sz',new THREE.Float32BufferAttribute(sz,1));const pts=new THREE.Points(g,flameMat);pts.frustumCulled=false;return pts}
scene.add(flamePoints(diyas));
// aarti plate
const aarti=new THREE.Group();aarti.visible=false;scene.add(aarti);
aarti.add(new THREE.Mesh(new THREE.CylinderGeometry(.32,.26,.04,24),M.brass));
aarti.add(flamePoints([0,1,2,3,4].map(i=>{const a=i/5*Math.PI*2;return[Math.cos(a)*.2,.06,Math.sin(a)*.2,1.1]}).concat([[0,.07,0,1.4]])));
const aartiLight=new THREE.PointLight('#ffb060',0,8,1.5);aarti.add(aartiLight);
// petals
const PET=400;const petG=new THREE.BufferGeometry();const petP=new Float32Array(PET*3),petC=new Float32Array(PET*3),petV=new Float32Array(PET);
{const c=new THREE.Color();for(let i=0;i<PET;i++){c.set(FL[i%5]);petC.set([c.r,c.g,c.b],i*3);petV[i]=.4+R()*.6}}
petG.setAttribute('position',new THREE.BufferAttribute(petP,3));petG.setAttribute('color',new THREE.BufferAttribute(petC,3));
const petals=new THREE.Points(petG,new THREE.PointsMaterial({size:.11,vertexColors:true,transparent:true}));petals.visible=false;petals.frustumCulled=false;scene.add(petals);

/* ---------- lights + presets ---------- */
const hemi=new THREE.HemisphereLight('#fff','#000',1);scene.add(hemi);
const sun=new THREE.DirectionalLight('#fff',3);sun.castShadow=true;sun.shadow.mapSize.set(isTouch?1024:2048,isTouch?1024:2048);
Object.assign(sun.shadow.camera,{left:-125,right:125,top:110,bottom:-110,near:10,far:600});sun.shadow.bias=-.0006;sun.shadow.normalBias=.04;scene.add(sun,sun.target);
const floods=[[85,40,-25,32,0,.32],[85,-40,-25,32,0,.32],[70,0,18,12,0,.6]].map(([x,z,tx,ty,tz,a])=>{const s=new THREE.SpotLight('#ffc77d',0,0,a,.7,0);s.position.set(x,.6,z);s.target.position.set(tx,ty,tz);scene.add(s,s.target);return s});
scene.fog=new THREE.Fog('#fff',160,1100);
const PRE={
 Sunrise:{top:'#4b6ea8',hor:'#ffc086',bot:'#f2cfae',sun:[1,.2,.38],sc:'#ffb46a',si:3.3,hs:'#bfd2ff',hg:'#9a6a4c',hi:.85,fog:'#f1c9a4',env:.45,exp:1,fl:0,st:0,inner:1,bloom:.35,glow:.8},
 Day:{top:'#3a7ad6',hor:'#cfe3f5',bot:'#e4edf4',sun:[.35,.9,.45],sc:'#fff4e2',si:3.4,hs:'#d6e6ff',hg:'#b28c6c',hi:1.05,fog:'#d8e6f2',env:.6,exp:.92,fl:0,st:0,inner:.6,bloom:.22,glow:.55},
 Night:{top:'#03060f',hor:'#18203e',bot:'#090d1b',sun:[-.45,.6,-.35],sc:'#7d93c8',si:.35,hs:'#2c3866',hg:'#140e0a',hi:.4,fog:'#0c1124',env:.08,exp:1.1,fl:2,st:1,inner:1.4,bloom:.6,glow:1.2}};
let preset='Sunrise';
const composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,camera));
const bloom=new UnrealBloomPass(new THREE.Vector2(innerWidth/2,innerHeight/2),.4,.5,.92);composer.addPass(bloom);composer.addPass(new OutputPass());
function applyPreset(n){const p=PRE[n];preset=n;skyU.top.value.set(p.top);skyU.hor.value.set(p.hor);skyU.bot.value.set(p.bot);skyU.sunCol.value.set(p.sc).multiplyScalar(n==='Night'?.15:1);
  const d=new THREE.Vector3(...p.sun).normalize();skyU.sunDir.value.copy(d);sun.position.copy(d).multiplyScalar(260);sun.color.set(p.sc);sun.intensity=p.si;
  hemi.color.set(p.hs);hemi.groundColor.set(p.hg);hemi.intensity=p.hi;scene.fog.color.set(p.fog);scene.environmentIntensity=p.env;renderer.toneMappingExposure=p.exp;
  floods.forEach(f=>f.intensity=p.fl);stars.material.opacity=p.st;lights.forEach(l=>l.userData.base??=l.intensity);lights.forEach(l=>l.intensity=l.userData.base*p.inner);
  bloom.strength=p.bloom;flameU.glow.value=p.glow;$('#bTime').textContent=n}
applyPreset('Sunrise');

/* ---------- walking ---------- */
function heightAt(x,z){if(x>=-42&&x<=47&&z>=-32&&z<=32)return P;if(x>47&&x<=57&&Math.abs(z)<=8)return P*(57-x)/10;const r=Math.hypot(x-KX,z-KZ);if(r<16){if(r<6)return 4;if(r<9)return 4-(r-6)/3;if(r<13)return 3-(r-9)*.45;return 1.2-(r-13)*.4}return 0}
const pl={x:150,z:0,y:0,yaw:Math.PI/2,pitch:0};
function blocked(x,z){if(Math.hypot(x,z)>470)return true;const h=heightAt(x,z);if(Math.abs(h-heightAt(pl.x,pl.z))>.8)return true;const r=.3;
  for(const c of cols)if(x>c.x0-r&&x<c.x1+r&&z>c.z0-r&&z<c.z1+r&&h+1.75>c.y0&&h<c.y1-.01)return true;return false}
let mode='aerial',aa=.6,walkT=0;
const keys={};win('keydown',e=>{keys[e.code]=true;if(e.code==='KeyE')ringBell()});win('keyup',e=>keys[e.code]=false);
const joy={id:null,ox:0,oy:0,x:0,y:0},look={id:null,lx:0,ly:0,sx:0,sy:0,t:0};
const cv=renderer.domElement;
cv.addEventListener('pointerdown',e=>{if(mode==='intro')return;cv.setPointerCapture(e.pointerId);
  if(e.pointerType!=='mouse'&&e.clientX<innerWidth*.45&&joy.id===null&&mode==='walk'){joy.id=e.pointerId;joy.ox=e.clientX;joy.oy=e.clientY;joy.x=joy.y=0;const j=$('#joy');j.style.left=e.clientX+'px';j.style.top=e.clientY+'px';j.style.display='block';$('#hint').style.opacity=0;return}
  if(look.id===null){look.id=e.pointerId;look.lx=look.sx=e.clientX;look.ly=look.sy=e.clientY;look.t=performance.now()}});
cv.addEventListener('pointermove',e=>{if(e.pointerId===joy.id){let dx=e.clientX-joy.ox,dy=e.clientY-joy.oy;const l=Math.hypot(dx,dy);if(l>55){dx*=55/l;dy*=55/l}joy.x=dx/55;joy.y=dy/55;$('#knob').style.transform=`translate(${dx}px,${dy}px)`}
  else if(e.pointerId===look.id){const dx=e.clientX-look.lx,dy=e.clientY-look.ly;look.lx=e.clientX;look.ly=e.clientY;const k=e.pointerType==='mouse'?.0042:.0058;
    if(mode==='walk'){pl.yaw-=dx*k;pl.pitch=Math.max(-1.2,Math.min(1.2,pl.pitch-dy*k))}else aa-=dx*.004}});
const endPtr=e=>{if(e.pointerId===joy.id){joy.id=null;joy.x=joy.y=0;$('#joy').style.display='none';$('#knob').style.transform=''}
  if(e.pointerId===look.id){if(Math.hypot(e.clientX-look.sx,e.clientY-look.sy)<8&&performance.now()-look.t<350)tap(e.clientX,e.clientY);look.id=null}};
cv.addEventListener('pointerup',endPtr);cv.addEventListener('pointercancel',endPtr);
const ray=new THREE.Raycaster();
function tap(x,y){if(mode!=='walk')return;ray.setFromCamera(new THREE.Vector2(x/innerWidth*2-1,-(y/innerHeight)*2+1),camera);const h=ray.intersectObject(bellMesh);if(h.length&&h[0].distance<16)ringBell()}
function bellDist(){return Math.hypot(pl.x-35,pl.z,pl.y-P)}

/* ---------- audio ---------- */
let ac=null,master,sound=true,droneTimer=null;
function initAudio(){if(ac)return;try{ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=.9;
  const len=ac.sampleRate*3.2,b=ac.createBuffer(2,len,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6)}
  const conv=ac.createConvolver();conv.buffer=b;const wet=ac.createGain();wet.gain.value=.5;master.connect(ac.destination);master.connect(conv);conv.connect(wet);wet.connect(ac.destination);startDrone()}catch(e){ac=null}}
function bellSound(vol=1,f0=540){if(!ac||!sound)return;const t=ac.currentTime;
  for(const[r,a,d]of[[.5,.3,6],[1,1,4.5],[1.19,.5,3.4],[1.5,.35,2.8],[2,.42,2.3],[2.52,.25,1.7],[2.66,.2,1.5],[3.01,.18,1.2],[4.17,.12,.8],[5.43,.08,.5]]){const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f0*r*(1+(Math.random()-.5)*.004);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a*.1*vol,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(master);o.start(t);o.stop(t+d+.1)}}
function conch(){if(!ac||!sound)return;const t=ac.currentTime,o=ac.createOscillator(),o2=ac.createOscillator(),lfo=ac.createOscillator(),lg=ac.createGain(),bp=ac.createBiquadFilter(),lp=ac.createBiquadFilter(),g=ac.createGain();
  o.type='sawtooth';o2.type='square';o.frequency.setValueAtTime(170,t);o.frequency.linearRampToValueAtTime(233,t+.7);o.frequency.setValueAtTime(233,t+3);o.frequency.linearRampToValueAtTime(205,t+3.6);o2.frequency.value=466;
  lfo.frequency.value=5;lg.gain.value=3;lfo.connect(lg).connect(o.frequency);bp.type='bandpass';bp.frequency.value=720;bp.Q.value=1.1;lp.type='lowpass';lp.frequency.value=1900;
  const g2=ac.createGain();g2.gain.value=.15;o.connect(bp);o2.connect(g2).connect(bp);bp.connect(lp).connect(g);g.connect(master);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.3,t+.6);g.gain.setValueAtTime(.3,t+3.1);g.gain.linearRampToValueAtTime(0,t+3.8);[o,o2,lfo].forEach(x=>{x.start(t);x.stop(t+3.9)})}
function pluck(f){if(!ac||!sound)return;const t=ac.currentTime,o=ac.createOscillator(),lp=ac.createBiquadFilter(),g=ac.createGain();o.type='sawtooth';o.frequency.value=f;lp.type='lowpass';lp.frequency.setValueAtTime(2200,t);lp.frequency.exponentialRampToValueAtTime(500,t+2.5);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.035,t+.03);g.gain.exponentialRampToValueAtTime(.0008,t+4);o.connect(lp).connect(g).connect(master);o.start(t);o.stop(t+4.1)}
function startDrone(){let i=0;const notes=[98,261.6,261.6,130.8];droneTimer=setInterval(()=>pluck(notes[i++%4]),950)}
let swing=0;
function ringBell(v=1){if(mode!=='walk'&&!aartiOn)return;if(!aartiOn&&bellDist()>14)return;swing=Math.min(.45,swing+.28*v);bellSound(v)}

/* ---------- UI ---------- */
const toast=m=>{const t=$('#toast');t.textContent=m;t.style.opacity=1;clearTimeout(toast.h);toast.h=setTimeout(()=>t.style.opacity=0,2600)};
const ZONES=[
 ['Singh Dwar','The lion gate at the top of the 32 steps',r=>pl.x>42&&pl.x<58&&Math.abs(pl.z)<9],
 ['Nritya Mandap','Hall of dance, first of the five mandapas',r=>pl.x>=28&&pl.x<=42&&Math.abs(pl.z)<=9],
 ['Rang Mandap','Hall of colour and celebration',r=>pl.x>=10&&pl.x<28&&Math.abs(pl.z)<=12],
 ['Sabha Mandap','The great assembly hall',r=>pl.x>=-14&&pl.x<10&&Math.abs(pl.z)<=16],
 ['Prarthana Mandap','Hall of prayer',r=>pl.x>=-10&&pl.x<=6&&pl.z<-16&&pl.z>=-28],
 ['Kirtan Mandap','Hall of devotional singing',r=>pl.x>=-10&&pl.x<=6&&pl.z>16&&pl.z<=28],
 ['Garbhagriha','Sanctum of Ram Lalla',r=>pl.x>=-36&&pl.x<-14&&Math.abs(pl.z)<=11],
 ['Adhishthan','The raised plinth around the temple',r=>heightAt(pl.x,pl.z)===P],
 ['Sita Koop','The ancient well',r=>Math.hypot(pl.x-KPX,pl.z-KPZ)<9],
 ['Kuber Tila','Mound with the restored Shiva temple',r=>Math.hypot(pl.x-KX,pl.z-KZ)<16],
 ['Main gate','Entrance through the parkota',r=>pl.x>94&&pl.x<112&&Math.abs(pl.z)<14],
 ...shrines.map(([x,z,n])=>[n+' shrine','In the parkota',r=>Math.hypot(pl.x-x,pl.z-z)<9]),
 ['Temple courtyard','Inside the parkota',r=>Math.abs(pl.x)<PX&&Math.abs(pl.z)<PZ],
 ['Approach','Walk west to the main gate',r=>true]];
let zoneNow='';
function zoneCheck(){const z=ZONES.find(z=>z[2]());if(z&&z[0]!==zoneNow){zoneNow=z[0];const el=$('#zone');el.querySelector('b').textContent=z[0];el.querySelector('span').textContent=z[1];el.style.opacity=1;clearTimeout(zoneCheck.h);zoneCheck.h=setTimeout(()=>el.style.opacity=.0,3800)}}
// minimap
const mapC=$('#map'),mg=mapC.getContext('2d'),mapBg=cnv(240,204,(g,w,h)=>{const sx=w/230,sz=h/196,X=x=>(x+115)*sx,Z=z=>(z+98)*sz,rect=(x0,x1,z0,z1,c)=>{g.fillStyle=c;g.fillRect(X(x0),Z(z0),(x1-x0)*sx,(z1-z0)*sz)};
  rect(-PX-T,PX+T,-PZ-T,PZ+T,'rgba(216,181,150,.35)');g.strokeStyle='#f2c14e';g.lineWidth=2;g.strokeRect(X(-PX),Z(-PZ),2*PX*sx,2*PZ*sz);
  rect(-42,47,-32,32,'rgba(242,193,78,.4)');rect(47,57,-8,8,'rgba(242,193,78,.3)');
  mandapas.forEach(m=>rect(m.x0,m.x1,m.z0,m.z1,'rgba(232,100,27,.8)'));rect(GX0,GX1,-GZ,GZ,'#c0392b');
  shrines.forEach(([x,z])=>rect(x-4,x+4,z-4,z+4,'#e8641b'));g.fillStyle='#7fb24a';g.beginPath();g.arc(X(KX),Z(KZ),14*sx,0,7);g.fill();g.fillStyle='#5aa9c9';g.beginPath();g.arc(X(KPX),Z(KPZ),4,0,7);g.fill()});
function drawMap(){const w=240,h=204,sx=w/230,sz=h/196;mg.clearRect(0,0,w,h);mg.drawImage(mapBg,0,0);const x=Math.max(4,Math.min(w-4,(pl.x+115)*sx)),y=Math.max(4,Math.min(h-4,(pl.z+98)*sz));
  mg.save();mg.translate(x,y);mg.rotate(-pl.yaw);mg.fillStyle='#fff';mg.beginPath();mg.moveTo(0,-11);mg.lineTo(7,7);mg.lineTo(0,3);mg.lineTo(-7,7);mg.closePath();mg.fill();mg.restore()}
const GO=[['Main gate',112,0,Math.PI/2],['Foot of steps',64,0,Math.PI/2],['Nritya Mandap',41,0,Math.PI/2],['Sabha Mandap',8,0,Math.PI/2],['Garbhagriha',-19,0,Math.PI/2],['Kirtan Mandap',-2,26,0],['Sita Koop',72,-52,Math.PI/2],['Kuber Tila',-55,46,Math.PI/2],['Hanuman shrine',10,72,Math.PI/2],['Parkota corner',90,-58,Math.PI*.8]];
$('#goList').innerHTML=GO.map((g,i)=>`<button data-go="${i}">${g[0]}</button>`).join('');
const panels=['#goPanel','#infoPanel'];const closeP=()=>panels.forEach(p=>$(p).style.display='none');
root.querySelectorAll('[data-close]').forEach(b=>b.onclick=closeP);
$('#goList').onclick=e=>{const i=e.target.dataset.go;if(i===undefined)return;const[,x,z,yaw]=GO[i];setWalk(x,z,yaw);closeP()};
$('#bGo').onclick=()=>{closeP();$('#goPanel').style.display='block'};
$('#bInfo').onclick=()=>{closeP();$('#infoPanel').style.display='block'};
$('#bTime').onclick=()=>{const n=Object.keys(PRE);applyPreset(n[(n.indexOf(preset)+1)%n.length]);toast(preset==='Night'?'Night — the diyas are lit':preset)};
$('#bSound').onclick=e=>{sound=!sound;e.target.classList.toggle('on',sound);if(master)master.gain.value=sound?.9:0;initAudio()};
$('#bView').onclick=()=>{if(mode==='walk'){mode='aerial';$('#bView').textContent='Walk';$('#ring').style.display='none'}else setWalk(pl.x,pl.z,pl.yaw)};
$('#ring').onclick=()=>ringBell();
function setWalk(x,z,yaw){mode='walk';pl.x=x;pl.z=z;pl.y=heightAt(x,z);pl.yaw=yaw;pl.pitch=0;$('#bView').textContent='Aerial'}
let aartiOn=false,aartiT=0,nextBell=0;
$('#bAarti').onclick=()=>{if(aartiOn)return;initAudio();setWalk(-6,0,Math.PI/2);if(preset==='Day')applyPreset('Night');aartiOn=true;aartiT=0;nextBell=1.2;aarti.visible=petals.visible=true;conch();$('#bAarti').classList.add('on');toast('Sandhya aarti in the garbhagriha');
  for(let i=0;i<PET;i++){petP[i*3]=-24+R()*16;petP[i*3+1]=P+1+R()*9;petP[i*3+2]=-7+R()*14}};
$('#enter').onclick=()=>{root.classList.remove('intro');initAudio();$('#intro').classList.add('hide');setWalk(150,0,Math.PI/2);$('#hint').textContent=isTouch?'Drag on the left to walk, right to look':'';setTimeout(()=>$('#hint').style.opacity=0,6000)};

/* ---------- loop ---------- */
function resize(){renderer.setSize(innerWidth,innerHeight);composer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();flameU.k.value=innerHeight*renderer.getPixelRatio()/2/Math.tan(THREE.MathUtils.degToRad(camera.fov/2))}
win('resize',resize);resize();
let last=performance.now(),tt=0,zt=0;
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;tt+=dt;flameU.t.value=tt;
  if(mode==='walk'){let mx=0,mz=0;if(keys.KeyW||keys.ArrowUp)mz+=1;if(keys.KeyS||keys.ArrowDown)mz-=1;if(keys.KeyA||keys.ArrowLeft)mx-=1;if(keys.KeyD||keys.ArrowRight)mx+=1;
    mx+=joy.x;mz-=joy.y;const jm=Math.hypot(joy.x,joy.y),l=Math.hypot(mx,mz);if(l>1){mx/=l;mz/=l}
    const sp=(keys.ShiftLeft||keys.ShiftRight||jm>.95)?9.5:4.4,fx=-Math.sin(pl.yaw),fz=-Math.cos(pl.yaw),rx=Math.cos(pl.yaw),rz=-Math.sin(pl.yaw);
    const dx=(fx*mz+rx*mx)*sp*dt,dz=(fz*mz+rz*mx)*sp*dt;if(!blocked(pl.x+dx,pl.z))pl.x+=dx;if(!blocked(pl.x,pl.z+dz))pl.z+=dz;
    if(l>.05)walkT+=dt*sp*1.6;pl.y+=(heightAt(pl.x,pl.z)-pl.y)*Math.min(1,dt*12);
    camera.position.set(pl.x,pl.y+1.65+Math.sin(walkT)*.035,pl.z);camera.rotation.set(pl.pitch,pl.yaw,0);
    $('#ring').style.display=bellDist()<12?'block':'none';
    zt+=dt;if(zt>.25){zt=0;zoneCheck()}drawMap()}
  else{aa+=dt*.05;camera.position.set(Math.cos(aa)*185-5,92,Math.sin(aa)*185);camera.lookAt(-8,14,0)}
  // bell swing
  swing*=Math.pow(.35,dt);bellPivot.rotation.z=Math.sin(tt*5.2)*swing;clap.position.x=-Math.sin(tt*5.2+.6)*swing*.25;
  // flag
  {const a=flagG.attributes.position;for(let i=0;i<a.count;i++){const x=flagBase[i*3],y=flagBase[i*3+1];a.setZ(i,Math.sin(x*1.6-tt*5+y*.6)*.32*(x/4.2));a.setY(i,y-x*.08)}a.needsUpdate=true;flagG.computeVertexNormals()}
  presence.material.opacity=.75+.1*Math.sin(tt*1.3);aura.material.opacity=.55+.08*Math.sin(tt*.9);
  if(aartiOn){aartiT+=dt;const a=aartiT*2.6;aarti.position.set(AX+1.9,P+3.1+Math.sin(a)*.75,Math.cos(a)*.75);aartiLight.intensity=6*(preset==='Night'?1.4:1);
    if(aartiT>nextBell&&aartiT<15){ringBell(.6+Math.random()*.25);nextBell=aartiT+.42+Math.random()*.2}
    for(let i=0;i<PET;i++){petP[i*3+1]-=petV[i]*dt;petP[i*3]+=Math.sin(tt*2+i)*dt*.3;if(petP[i*3+1]<P+.02){petP[i*3+1]=P+.02}}petG.attributes.position.needsUpdate=true;
    if(aartiT>17){aartiOn=false;aarti.visible=false;aartiLight.intensity=0;petals.visible=false;$('#bAarti').classList.remove('on')}}
  composer.render();if(alive)raf=requestAnimationFrame(frame)}
let alive=true,raf=requestAnimationFrame(frame);
$('#enter').disabled=false;$('#enter').textContent='Enter · प्रवेश';

/* ---------- hooks for the React app ---------- */
let userDiyas=null;
function setUserDiyas(list){
  if(userDiyas){scene.remove(userDiyas.flames,userDiyas.cups);userDiyas.flames.geometry.dispose();userDiyas.cups.dispose()}
  if(!list.length){userDiyas=null;return}
  const flames=flamePoints(list.map(d=>[d.x,.1,d.z,1.4]));
  const cupG=lathe([[0,0],[.08,0],[.12,.05],[.1,.07],[0,.04]],10,.07);
  const cupsM=new THREE.InstancedMesh(cupG,M.clay,list.length);
  list.forEach((d,i)=>{_m.compose(_p.set(d.x,.03,d.z),_q.identity(),_s.set(1.4,1.4,1.4));cupsM.setMatrixAt(i,_m)});
  scene.add(flames,cupsM);userDiyas={flames,cups:cupsM};
}
function goTo(x,z,yaw=Math.PI/2){root.classList.remove('intro');$('#intro').classList.add('hide');setWalk(x,z,yaw)}
function dispose(){
  alive=false;cancelAnimationFrame(raf);cleanups.forEach(f=>f());clearInterval(droneTimer);
  try{ac&&ac.close()}catch(e){}
  scene.traverse(o=>{o.geometry?.dispose?.();const m=o.material;(Array.isArray(m)?m:m?[m]:[]).forEach(x=>{x.map?.dispose?.();x.dispose?.()})});
  composer.dispose?.();pmrem.dispose();renderer.dispose();renderer.domElement.remove();
}
return {setUserDiyas,goTo,toast,dispose};
}
