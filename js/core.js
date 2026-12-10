/* Núcleo do atlas: utilitários, renderizador, gerenciador de cenas, tempo, marcadores e painel. */
if(!window.THREE||!THREE.OrbitControls){document.getElementById('lmsg').textContent='Não foi possível carregar o motor 3D. Verifique a conexão e recarregue a página.';throw new Error('three')}

/* ---------- utilitários ---------- */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const TAU=Math.PI*2,PI=Math.PI;
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const C=c=>new THREE.Color(c),V=(x,y,z)=>new THREE.Vector3(x,y,z);
let seed=11;const setSeed=s=>{seed=s};const rnd=()=>(seed=seed*16807%2147483647)/2147483647;const rr=(a,b)=>a+(b-a)*rnd();const any=a=>a[Math.floor(rnd()*a.length)];
function hash(x,y){const h=Math.sin(x*127.1+y*311.7)*43758.5453;return h-Math.floor(h)}
function vn(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),a=hash(xi,yi),b=hash(xi+1,yi),c=hash(xi,yi+1),d=hash(xi+1,yi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function fbm(x,y,o=5){let s=0,a=.5,f=1;for(let i=0;i<o;i++){s+=a*vn(x*f,y*f);f*=2.03;a*=.5}return s}
const std=(color,o={})=>{const m=new THREE.MeshStandardMaterial(Object.assign({color,roughness:.8,metalness:0},o));if(m.metalness>.55){m.metalness=.55;m.roughness=Math.max(m.roughness,.28)}return m};
const glowM=(color,i=2,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:0x000000,emissive:color,emissiveIntensity:i},o));
const basicM=(color,o={})=>new THREE.MeshBasicMaterial(Object.assign({color},o));
const addM=(color,op=.5,o={})=>new THREE.MeshBasicMaterial(Object.assign({color,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false},o));
const mesh=(g,m,p,sh=true)=>{const x=new THREE.Mesh(g,m);if(p)x.position.set(...p);x.castShadow=sh;x.receiveShadow=true;return x};
function inst(geo,mat,n,f,shadow=true){const m=new THREE.InstancedMesh(geo,mat,Math.max(1,n));const o=new THREE.Object3D();const col=new THREE.Color();let colored=false;for(let i=0;i<n;i++){o.position.set(0,0,0);o.rotation.set(0,0,0);o.scale.set(1,1,1);const c=f(o,i);o.updateMatrix();m.setMatrixAt(i,o.matrix);if(c){col.set(c);m.setColorAt(i,col);colored=true}}if(!n)m.count=0;m.instanceMatrix.needsUpdate=true;if(colored)m.instanceColor.needsUpdate=true;m.castShadow=shadow;m.receiveShadow=true;return m}
function dotTex(){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.25,'rgba(255,255,255,.7)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)}
const DOT=dotTex();
function pts(n,fn,size,o={}){const pos=new Float32Array(n*3),col=new Float32Array(n*3),cc=new THREE.Color();for(let i=0;i<n;i++){const r=fn(i);pos[i*3]=r[0];pos[i*3+1]=r[1];pos[i*3+2]=r[2];cc.set(r[3]);col[i*3]=cc.r;col[i*3+1]=cc.g;col[i*3+2]=cc.b}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));return new THREE.Points(g,new THREE.PointsMaterial(Object.assign({size,map:DOT,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending},o)))}
const anchor=(par,x,y,z)=>{const o=new THREE.Object3D();o.position.set(x,y,z);par.add(o);return o};
const tube=(points,r,mat,seg=48,closed=false)=>new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>V(...p)),closed),seg,r,8,closed),mat);
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t}
function group(par,p,ry=0){const g=new THREE.Group();if(p)g.position.set(...p);g.rotation.y=ry;if(par)par.add(g);return g}
/* chão em disco com cor por ruído */
function groundDisc(par,r,c1,c2,o={}){const g=o.h?new THREE.RingGeometry(.01,r,o.seg||72,o.rings||44):new THREE.CircleGeometry(r,o.seg||72,0,TAU);g.rotateX(-PI/2);const p=g.attributes.position,col=new Float32Array(p.count*3),a=C(c1),b=C(c2),t=new THREE.Color();for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);t.copy(a).lerp(b,clamp(fbm(x*(o.f||.08)+3,z*(o.f||.08)+7,4)*1.4-.2,0,1));if(o.col)o.col(t,x,z);col.set([t.r,t.g,t.b],i*3);if(o.h)p.setY(i,o.h(x,z))}g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeVertexNormals();const m=mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:o.rough??.95}),o.pos,false);par.add(m);return m}

/* ---------- texturas procedurais (sem imagens): grão, pedra, madeira, folhagem, chão e telha ---------- */
const TXG=`uniform float txS;varying vec3 vTxP;varying vec3 vTxN;
float th(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float tn(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(th(i),th(i+vec2(1.,0.)),u.x),mix(th(i+vec2(0.,1.)),th(i+vec2(1.,1.)),u.x),u.y);}
float tf(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*tn(p);p*=2.03;a*=.5;}return s;}
float txPat(vec2 p){
#if TXK==1
 vec2 b=p*vec2(1.,1.9);b.x+=step(1.,mod(floor(b.y),2.))*.5;vec2 f=fract(b),id=floor(b);
 float m=smoothstep(0.,.05,f.x)*smoothstep(0.,.05,1.-f.x)*smoothstep(0.,.09,f.y)*smoothstep(0.,.09,1.-f.y);
 return (.8+.2*th(id))*(.68+.32*m)*(.9+.16*tf(p*3.));
#elif TXK==2
 float g=sin((p.x+tf(p*vec2(.7,3.))*1.4)*30.)*.5+.5;float pl=fract(p.x*1.6);float seam=smoothstep(0.,.05,pl)*smoothstep(0.,.05,1.-pl);
 return (.84+.12*g)*(.74+.26*seam)*(.88+.22*th(vec2(floor(p.x*1.6),3.)));
#elif TXK==3
 return .78+.38*tf(p*1.6)-.1*step(.7,tn(p*7.));
#elif TXK==4
 return .82+.3*tf(p*.3)+.1*(tn(p*8.)-.5);
#elif TXK==5
 vec2 b=p*vec2(2.2,3.2);b.x+=step(1.,mod(floor(b.y),2.))*.5;vec2 f=fract(b);float a=f.y-.42*pow(abs(f.x-.5)*2.,2.);
 return (.72+.28*smoothstep(0.,.3,a))*(.92+.12*th(floor(b)));
#else
 return .91+.14*tf(p*1.2)+.06*(th(floor(p*22.))-.5);
#endif
}`;
function texify(m,k,sc){if(m.userData.txDone)return;m.userData.txDone=1;m.defines=Object.assign({},m.defines,{TXK:k});
 m.onBeforeCompile=sh=>{sh.uniforms.txS={value:sc};
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vTxP;varying vec3 vTxN;').replace('#include <begin_vertex>',`#include <begin_vertex>
vec4 txp=vec4(transformed,1.);vec3 txn=objectNormal;
#ifdef USE_INSTANCING
txp=instanceMatrix*txp;txn=mat3(instanceMatrix)*txn;
#endif
vTxP=(modelMatrix*txp).xyz;vTxN=mat3(modelMatrix)*txn;`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+TXG).replace('#include <color_fragment>',`#include <color_fragment>
{vec3 n=abs(vTxN);vec3 P=vTxP*txS;float v=(n.y>n.x&&n.y>n.z)?txPat(P.xz):(n.x>n.z)?txPat(P.zy):txPat(P.xy);diffuseColor.rgb*=v;}`)};
 m.customProgramCacheKey=()=>'tx'+k+'_'+sc;m.needsUpdate=true}
/* escolhe a textura pela cor do material (ou por material.userData.tx) */
const TXSC={regiao:.05,ilha:1.3,ilhotas:1.1,talassa:1,erebo:.6};
function texWorld(w){const sc=(TXSC[w.id]??(w.id.startsWith('camada')?.8:1)),seen=new Set(),hsl={};
 w.scene.traverse(o=>{if(!o.isMesh)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(!m||seen.has(m)||!m.isMeshStandardMaterial||m.map||m.userData.noTx)return;seen.add(m);
  if(m.transparent&&m.opacity<.9)return;if(m.emissiveIntensity>0&&m.emissive&&(m.emissive.r+m.emissive.g+m.emissive.b)>0&&(m.color.r+m.color.g+m.color.b)<.2)return;
  let k=m.userData.tx;if(k==null&&w.id==='regiao')k=0;if(k==null){if(m.vertexColors)k=4;else{m.color.getHSL(hsl);const h=hsl.h,sa=hsl.s,l=hsl.l;
   k=m.metalness>.25?0:sa<.12?(l<.72?1:0):(h>.04&&h<.13&&l<.55)?2:(h>.17&&h<.45)?3:((h<.03||h>.9)&&sa>.35&&l<.6)?5:0}}
  texify(m,k,sc)})})}

/* ---------- lore ---------- */
EL.byId={};EL.LORE.forEach(e=>EL.byId[e.id]=e);
function infoOf(x){if(!x)return null;if(typeof x==='string'){const e=EL.byId[x];return e?{t:e.t,sub:e.sub,cat:e.cat,body:e.body,rel:e.rel,scene:e.scene,id:e.id}:null}return x}

/* ---------- renderizador ---------- */
const canvas=$('#c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.95;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const camera=new THREE.PerspectiveCamera(45,1,.3,6000);
const controls=new THREE.OrbitControls(camera,canvas);
controls.enableDamping=true;controls.dampingFactor=.075;controls.screenSpacePanning=false;controls.rotateSpeed=.6;
let composer=null,bloom=null,renderPass=null;
try{composer=new THREE.EffectComposer(renderer);renderPass=new THREE.RenderPass(new THREE.Scene(),camera);composer.addPass(renderPass);bloom=new THREE.UnrealBloomPass(new THREE.Vector2(512,512),.7,.5,.82);composer.addPass(bloom);if(THREE.ShaderPass){EL.grain=new THREE.ShaderPass({uniforms:{tDiffuse:{value:null},t:{value:0},amt:{value:.045}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D tDiffuse;uniform float t,amt;varying vec2 vUv;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+t)*43758.5453);}void main(){vec4 c=texture2D(tDiffuse,vUv);vec2 d=vUv-.5;float v=1.-dot(d,d)*.55;c.rgb*=v;c.rgb+=(h(vUv*913.)-.5)*amt;gl_FragColor=c;}'});composer.addPass(EL.grain)}}catch(e){composer=null}

/* ---------- cenas ---------- */
EL.scenes={};let cur=null,busy=false;
EL.def=(id,d)=>EL.scenes[id]=Object.assign({id},d);
function makeWorld(d){const w={id:d.id,def:d,scene:new THREE.Scene(),hots:[],picks:[],acts:[],win:[],update(){},enter(){},leave(){},home:{p:[40,30,40],t:[0,0,0]},min:5,max:200,polar:[.12,PI*.46],azim:null,bloom:.6,pan:false,outdoor:false};
 setSeed(d.seed||11);d.build(w);try{texWorld(w)}catch(e){console.warn('textura',e)}
 // menos coisa na tela: com muitos pontos de informação, eles só aparecem quando a câmera se aproxima
 if(w.pinNear==null&&w.hots.filter(h=>h.kind!=='exit').length>4){const a=w.home.p,b=w.home.t;w.pinNear=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])*.62}return w}
function hot(w,o){let a=o.at;if(Array.isArray(a))a=anchor(w.scene,...a);const h=Object.assign({kind:'info'},o,{anc:a,cam:o.cam?V(...o.cam):V(12,10,16)});w.hots.push(h);return h}
function door(w,to,at,o={}){return hot(w,Object.assign({id:'go-'+to,kind:'exit',to,at,name:o.name||EL.scenes[to]?.title||to},o))}
function pick(w,obj,id){obj.traverse(m=>{if(m.isMesh||m.isInstancedMesh||m.isPoints){m.userData.hot=id;w.picks.push(m)}})}

/* ---------- tempo e Lua Azul ---------- */
EL.hour=10;EL.lua=false;EL.luaK=0;EL.auto=false;
const SKY={day:[C('#3a82d2'),C('#cfe8f6')],dusk:[C('#2b3a80'),C('#f3a274')],night:[C('#050a22'),C('#132a5e')],lua:[C('#041236'),C('#0f5a8c')]};
const tmpA=new THREE.Color(),tmpB=new THREE.Color();
function skyRig(w,o={}){const R=o.R||1500,s=w.scene,r={};
 const dome=new THREE.Mesh(new THREE.SphereGeometry(R,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{top:{value:C('#3a82d2')},bot:{value:C('#cfe8f6')},sunD:{value:V(0,1,0)},sunC:{value:C('#fff2d0')},sunS:{value:1}},
  vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 top,bot,sunC,sunD;uniform float sunS;varying vec3 vP;void main(){vec3 d=normalize(vP);float h=clamp(d.y*1.5+.08,0.,1.);vec3 c=mix(bot,top,pow(h,.75));c=mix(c,bot*.55,clamp(-d.y*2.5,0.,1.));float s=max(dot(d,normalize(sunD)),0.);c+=sunC*(pow(s,900.)*4.+pow(s,10.)*.28)*sunS;gl_FragColor=vec4(c,1.);}'}));
 dome.renderOrder=-10;s.add(dome);r.dome=dome;
 const stars=pts(900,()=>{const a=rnd()*TAU,y=rr(.08,1),q=Math.sqrt(1-y*y);return[Math.cos(a)*q*R*.92,y*R*.92,Math.sin(a)*q*R*.92,rnd()<.15?'#bfe8ff':'#ffffff']},R*.004,{opacity:0,fog:false,sizeAttenuation:true});s.add(stars);
 const moon=new THREE.Mesh(new THREE.SphereGeometry(R*.035,32,16),new THREE.MeshBasicMaterial({color:'#e8f3ff',fog:false}));s.add(moon);
 const halo=new THREE.Mesh(new THREE.SphereGeometry(R*.07,24,12),addM('#7fd8ff',0,{fog:false}));moon.add(halo);
 const hemi=new THREE.HemisphereLight(0xd6ecff,0x3d5a2c,.6);s.add(hemi);
 const sun=new THREE.DirectionalLight(0xfff1d6,1.1);sun.castShadow=true;const sz=o.shadow||80;sun.shadow.mapSize.set(o.map||2048,o.map||2048);Object.assign(sun.shadow.camera,{left:-sz,right:sz,top:sz,bottom:-sz,near:1,far:sz*8});sun.shadow.bias=-.0006;s.add(sun,sun.target);
 const D=o.D||sz*3;
 r.update=()=>{const L=EL.luaK,h=EL.hour,a=(h-6)/12*PI,alt=Math.sin(a);
  const day=sstep(-.06,.32,alt)*(1-L*.95),dusk=clamp(1-Math.abs(alt)/.3,0,1)*(1-L),night=1-sstep(-.18,.08,alt);
  const nt=clamp(Math.max(night,L),0,1);
  tmpA.copy(SKY.night[0]).lerp(SKY.day[0],day).lerp(SKY.dusk[0],dusk*.55).lerp(SKY.lua[0],L);
  tmpB.copy(SKY.night[1]).lerp(SKY.day[1],day).lerp(SKY.dusk[1],dusk*.8).lerp(SKY.lua[1],L);
  dome.material.uniforms.top.value.copy(tmpA);dome.material.uniforms.bot.value.copy(tmpB);
  const sd=V(Math.cos(a),alt,.35).normalize();dome.material.uniforms.sunD.value.copy(sd);dome.material.uniforms.sunS.value=sstep(-.1,.05,alt)*(1-L);dome.material.uniforms.sunC.value.set(dusk>.4?'#ffb37a':'#fff2d0');
  let md=L>.01?V(-.45,.5,-.75).normalize():V(-Math.cos(a),Math.max(.12,-alt),-.35).normalize();moon.position.copy(md).multiplyScalar(R*.82);moon.scale.setScalar(1+L*1.6);moon.material.color.set(L>.5?'#bff0ff':'#eef4ff');halo.material.opacity=.08+L*.45;moon.visible=nt>.02;
  stars.material.opacity=nt*.9;
  if(s.fog)s.fog.color.copy(tmpB).multiplyScalar(.95);
  hemi.color.copy(tmpA).lerp(C('#ffffff'),.45);hemi.groundColor.set(o.ground||'#3d5a2c').multiplyScalar(.4+day*.6);hemi.intensity=.28+day*.38+L*.22;
  const sunI=day*1.15+dusk*.25,moonI=nt*(.32+L*.5);
  if(sunI>=moonI){sun.position.copy(sd).multiplyScalar(D);sun.color.set(dusk>.35?'#ffb684':'#fff1d6');sun.intensity=sunI}else{sun.position.copy(md).multiplyScalar(D);sun.color.set(L>.5?'#8fe0ff':'#9fb8ff');sun.intensity=moonI}
  const wk=clamp(nt*1.1,0,1)+L*.3;w.win.forEach(m=>{m.emissiveIntensity=wk*(m.userData.k||1)});
  if(w.water)w.water.forEach(m=>{m.color.copy(C(m.userData.day||'#1f6d96')).lerp(C('#0a2a48'),nt*.8);m.emissive.set('#1aa8e0');m.emissiveIntensity=L*.32});
  if(bloom)bloom.strength=(w.bloom||.5)+nt*.18+L*.45;
  r.day=day;r.night=nt;if(w.onSky)w.onSky(day,nt,L)};
 r.sun=sun;r.hemi=hemi;w.rig=r;w.outdoor=true;return r}
function waterMat(day='#1f6d96',o={}){const m=new THREE.MeshStandardMaterial(Object.assign({color:day,roughness:.14,metalness:.25,transparent:true,opacity:.88},o));m.userData.day=day;return m}
function winMat(base,glow,k=1,o={}){const m=std(base,Object.assign({emissive:glow,emissiveIntensity:0},o));m.userData.k=k;return m}

/* ---------- interface ---------- */
const labels=$('#labels'),tip=$('#tip'),panel=$('#panel');let lblEls=[],selId=null,hoverId=null;
function relTitle(id){return EL.byId[id]?EL.byId[id].t:id}
function showInfo(x,opt={}){const info=infoOf(x);if(!info)return;const was=panel.hidden;panel.hidden=false;document.body.classList.add('panel-open');if(was)resize();
 panel.dataset.theme=info.theme||'';const orn=panel.querySelector('.orn');if(orn)orn.dataset.k=info.kana||'';$('#pCat').textContent=info.cat||cur?.def.title||'';$('#pTitle').textContent=info.t;$('#pSub').textContent=info.sub||'';$('#pBody').innerHTML=info.body||'';
 const pa=$('#pActs');pa.innerHTML='';const all=(info.acts||[]).slice(),acts=all.filter(a=>!a.top),tops=all.filter(a=>a.top);
 if(tops.length){const box=document.createElement('div');box.className='cta-row';tops.forEach(a=>{const b=document.createElement('button');b.type='button';b.className='cta';if(a.c)b.style.setProperty('--cc',a.c);b.innerHTML='<i></i><span><b></b><small></small></span><svg><use href="#i-book"/></svg>';b.querySelector('i').textContent=a.k||'漫画';b.querySelector('b').textContent=a.l;b.querySelector('small').textContent=a.s||'';b.onclick=a.f;box.appendChild(b)});$('#pBody').prepend(box)}
 if(info.scene&&EL.scenes[info.scene]&&(!cur||info.scene!==cur.id))acts.push({l:'Ir até '+EL.scenes[info.scene].title,go:true,f:()=>go(info.scene,{then:()=>showInfo(info.id||info)})});
 acts.forEach(a=>{const b=document.createElement('button');b.className='b sm'+(a.go?' gold':'');b.innerHTML=(a.go?'<svg><use href="#i-door"/></svg>':'')+'<span></span>';b.querySelector('span').textContent=a.l;b.onclick=a.f;pa.appendChild(b)});
 const rl=$('#pRel');rl.innerHTML='';if(info.rel&&info.rel.length){rl.innerHTML='<span>Leia também</span>';info.rel.forEach(id=>{if(!EL.byId[id])return;const c=document.createElement('button');c.className='chip';c.textContent=relTitle(id);c.onclick=()=>showInfo(id);rl.appendChild(c)})}
 panel.scrollTop=0;if(EL.fillPortraits)EL.fillPortraits($("#pBody"));if(EL.onInfo)EL.onInfo(info)}
function closePanel(){if(panel.hidden)return;panel.hidden=true;document.body.classList.remove('panel-open');selId=null;lblEls.forEach(e=>e.classList.remove('act'));resize()}
$('#pClose').onclick=closePanel;

function buildLabels(){labels.innerHTML='';lblEls=cur.hots.map(h=>{const d=document.createElement('button');d.type='button';
 if(h.kind==='exit'){d.className='door';d.innerHTML='<i class="dk"><svg><use href="#i-door"/></svg></i><span><small></small></span>';d.querySelector('small').textContent=h.verb||'Entrar';d.querySelector('span').append(h.name);d.setAttribute('aria-label',(h.verb||'Entrar')+': '+h.name)}
 else{d.className='pin';d.innerHTML='<i class="pd"></i><span></span>';d.querySelector('span').textContent=h.name;d.setAttribute('aria-label','Ler: '+h.name)}
 d.onclick=e=>{e.stopPropagation();selectHot(h.id)};labels.appendChild(d);return d})}
let fly=null;const FLY_S=new THREE.Spherical();
const homeP=()=>{const t=V(...cur.home.t);return V(...cur.home.p).sub(t).multiplyScalar(innerWidth/innerHeight<1?1.35:1).add(t)};
// voo em arco: o alvo desliza e a câmera gira em volta dele (não atravessa a cena em linha reta)
function flyTo(p,t,d=1.6,done,o={}){const p1=p.clone?p.clone():V(...p),t1=t.clone?t.clone():V(...t),t0=controls.target.clone(),p0=camera.position.clone();
 const s0=new THREE.Spherical().setFromVector3(p0.clone().sub(t0)),s1=new THREE.Spherical().setFromVector3(p1.clone().sub(t1));let dt=s1.theta-s0.theta;dt=Math.atan2(Math.sin(dt),Math.cos(dt));
 fly={p0,t0,p1,t1,s0,s1,dth:dt,s:performance.now(),d:d*1000,done,lock:!!o.lock}}
function flyPath(steps,i=0){if(i>=steps.length)return;const s=steps[i];flyTo(V(...s.p),V(...s.t),s.d||2,()=>{if(s.f)s.f();setTimeout(()=>flyPath(steps,i+1),s.wait||0)})}
function selectHot(id){const h=cur.hots.find(x=>x.id===id);if(!h)return;
 if(h.kind==='exit'){if(h.f)h.f();else go(h.to,h.opt||{});return}
 selId=id;const wp=new THREE.Vector3();(h.look||h.anc).getWorldPosition(wp);if(!h.nofly)flyTo(wp.clone().add(h.cam),wp);
 if(h.f)h.f();if(h.lore||h.info){const src=h.info||h.lore;if(h.acts){const b=infoOf(src);if(b)showInfo(Object.assign({},b,{acts:(b.acts||[]).concat(h.acts)}))}else showInfo(src)}lblEls.forEach((el,i)=>el.classList.toggle('act',cur.hots[i].id===id))}
function goHome(){selId=null;lblEls.forEach(el=>el.classList.remove('act'));flyTo(homeP(),V(...cur.home.t))}

function crumbsOf(id){const a=[];let d=EL.scenes[id];while(d){a.unshift(d);d=EL.scenes[d.parent]}return a}
function renderChrome(){const d=cur.def;
 const cb=$('#crumbs');cb.innerHTML='';crumbsOf(cur.id).forEach((s,i,arr)=>{if(i){const x=document.createElement('i');x.textContent='›';cb.appendChild(x)}const b=document.createElement('button');b.textContent=s.short||s.title;if(i===arr.length-1)b.setAttribute('aria-current','page');else b.onclick=()=>go(s.id);cb.appendChild(b)});
 cb.scrollLeft=9999;
 $('#scKana').textContent=d.kana||'';$('#scTitle').textContent=d.title;$('#scText').textContent=d.desc||'';$('#scard').classList.remove('open');
 $('#scMore').hidden=!d.lore;$('#scMore').onclick=()=>showInfo(d.lore);
 hintFor(d);
 const par=EL.scenes[d.parent];$('#scBack').hidden=!par;if(par){$('#scBackT').textContent=par.short||par.title;$('#scBack').onclick=()=>go(par.id)}
 renderActs();
 $('#clock').hidden=!cur.outdoor;document.body.classList.toggle('no-clock',!cur.outdoor)}
let hintT=0;const seenHint=new Set();
function hintFor(d){const el=$('#hint');if(!el)return;clearTimeout(hintT);el.classList.remove('on');if(!d.desc||d.noHint||seenHint.has(d.id)||document.body.classList.contains('vista'))return;seenHint.add(d.id);
 el.querySelector('p').textContent=(d.desc.match(/^.*?[.!?](\s|$)/)||[d.desc])[0].trim();setTimeout(()=>{const ac=$('#acts');el.style.bottom=innerWidth>760?(ac.offsetHeight?ac.offsetHeight+26:22)+'px':'';el.classList.add('on')},900);hintT=setTimeout(()=>el.classList.remove('on'),6500)}
function renderActs(){const ac=$('#acts');ac.innerHTML='';cur.actEls={};const mk=a=>{const b=document.createElement('button');b.className='b sm'+(a.cls?' '+a.cls:'');if(a.pressed!=null)b.setAttribute('aria-pressed',a.pressed);b.innerHTML=(a.icon?`<svg><use href="#i-${a.icon}"/></svg>`:'')+'<span></span>';b.querySelector('span').textContent=a.l;b.onclick=()=>a.f(b);if(a.id)cur.actEls[a.id]=b;return b};
 // muitos botões: ficam à mostra o principal, a vista geral e o voltar; o resto vai para "Mais"
 const A=cur.acts,txt=A.some(a=>a.text);let main=A,more=[];
 if(!txt&&A.length>4){const keep=new Set();A.forEach((a,i)=>{if(a.cls&&/gold/.test(a.cls))keep.add(i)});keep.add(A.length-1);for(let i=0;i<A.length&&keep.size<3;i++)keep.add(i);main=A.filter((a,i)=>keep.has(i));more=A.filter((a,i)=>!keep.has(i))}
 A.forEach(a=>{if(a.text){const s=document.createElement('span');s.className='lbl-t';s.textContent=a.text;ac.appendChild(s);return}if(main.includes(a))ac.appendChild(mk(a))});
 if(more.length){const wrap=document.createElement('div');wrap.className='acts-more';const pop=document.createElement('div');pop.className='acts-pop';pop.hidden=true;more.forEach(a=>{const b=mk(a);const f=b.onclick;b.onclick=()=>{pop.hidden=true;f()};pop.appendChild(b)});
  const t=document.createElement('button');t.className='b sm';t.setAttribute('aria-expanded','false');t.innerHTML='<span>Mais</span><b class="mais-n">'+more.length+'</b>';t.onclick=()=>{pop.hidden=!pop.hidden;t.setAttribute('aria-expanded',String(!pop.hidden))};
  wrap.append(pop,t);ac.insertBefore(wrap,ac.lastChild)}}

const veil=$('#veil');
function go(id,o={}){const d=EL.scenes[id];if(!d||busy)return;if(cur&&cur.id===id){if(o.then)o.then();return}
 const swap=()=>{if(cur)cur.leave();closePanel();let w=d.w;if(!w){try{w=d.w=makeWorld(d)}catch(err){console.error(err);w=d.w}}cur=w;
  if(renderPass)renderPass.scene=w.scene;controls.minDistance=w.min;controls.maxDistance=w.max;controls.minPolarAngle=w.polar[0];controls.maxPolarAngle=w.polar[1];
  controls.minAzimuthAngle=w.azim?w.azim[0]:-Infinity;controls.maxAzimuthAngle=w.azim?w.azim[1]:Infinity;controls.enablePan=!!w.pan;
  selId=null;hoverId=null;const hp=homeP(),t=V(...w.home.t);camera.position.copy(hp.clone().sub(t).multiplyScalar(o.from||1.35).add(t));controls.target.copy(t);controls.update();flyTo(hp,t,1.5);
  buildLabels();renderChrome();resize();w.enter(o);if(w.rig)w.rig.update();try{history.replaceState(null,'','#'+id)}catch(e){}if(EL.onGo)EL.onGo(id);if(o.then)setTimeout(o.then,350)};
 if(!cur||o.instant){swap();return}
 busy=true;$('#vKana').textContent=d.kana||'';$('#vTitle').textContent=d.title;$('#vSub').textContent=d.sub||'';veil.classList.add('on');
 setTimeout(()=>{veil.classList.add('t');setTimeout(()=>{swap();setTimeout(()=>{veil.classList.remove('t');setTimeout(()=>{veil.classList.remove('on');busy=false},200)},420)},40)},560)}

/* ---------- seleção no 3D ---------- */
const ray=new THREE.Raycaster(),mouse=new THREE.Vector2();let down=null;
function hitAt(x,y){if(!cur.picks.length)return null;mouse.set(x/innerWidth*2-1,-(y/innerHeight)*2+1);ray.setFromCamera(mouse,camera);ray.params.Points.threshold=1;const h=ray.intersectObjects(cur.picks,false);return h.length?h[0].object.userData.hot:null}
canvas.addEventListener('wheel',()=>{if(fly&&!fly.lock)fly=null},{passive:true});
canvas.addEventListener('pointerdown',e=>{if(fly&&!fly.lock)fly=null;down=[e.clientX,e.clientY];canvas.style.cursor='grabbing';if(cur.onDown)cur.onDown(e)});
canvas.addEventListener('pointerup',e=>{canvas.style.cursor='grab';if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<6){const id=hitAt(e.clientX,e.clientY);if(id&&cur.hots.find(h=>h.id===id))selectHot(id);else if(cur.onClick)cur.onClick(e)}down=null});
canvas.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||e.buttons)return;const id=hitAt(e.clientX,e.clientY);hoverId=id;const h=id&&cur.hots.find(x=>x.id===id);
 if(h){tip.style.display='block';tip.innerHTML='<b></b><span></span>';tip.querySelector('b').textContent=h.name;tip.querySelector('span').textContent=h.kind==='exit'?'Clique para '+(h.verb||'entrar').toLowerCase():(h.hint||'Clique para ler');tip.style.left=Math.min(e.clientX+16,innerWidth-300)+'px';tip.style.top=(e.clientY+16)+'px';canvas.style.cursor='pointer'}else{tip.style.display='none';canvas.style.cursor='grab'}});
canvas.addEventListener('pointerleave',()=>{tip.style.display='none';hoverId=null});
labels.addEventListener('pointerover',e=>{const b=e.target.closest('button');const i=lblEls.indexOf(b);if(i>=0)hoverId=cur.hots[i].id});labels.addEventListener('pointerout',e=>{if(!e.relatedTarget||!labels.contains(e.relatedTarget))hoverId=null});

/* ---------- tamanho ---------- */
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w/h<1?62:45;const open=!panel.hidden;const off=(open&&w>760)?Math.min(424,w*.42):0,offV=(open&&w<=760)?Math.round(h*.46):0;
 if(off)camera.setViewOffset(w+off,h,off,0,w,h);else if(offV)camera.setViewOffset(w,h+offV,0,offV,w,h);else camera.clearViewOffset();camera.updateProjectionMatrix();if(composer)composer.setSize(w,h)}
addEventListener('resize',resize);

/* ---------- relógio ---------- */
const HL=h=>h<5?'Madrugada':h<7?'Amanhecer':h<12?'Manhã':h<17?'Tarde':h<19?'Entardecer':'Noite';
function clockUI(){const h=EL.hour,hh=Math.floor(h),mm=Math.floor((h-hh)*60);$('#tTxt').textContent=EL.lua?'Lua Azul':String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0');$('#tLbl').textContent=EL.lua?'Noite da Trégua':HL(h);$('#tIco').setAttribute('href',(EL.lua||h<6||h>18.5)?'#i-moon':'#i-sun');$('#tRange').value=h;$('#clock').classList.toggle('lua',EL.lua)}
$('#tRange').oninput=e=>{EL.hour=+e.target.value;if(EL.lua)setLua(false);clockUI()};
$('#tPlay').onclick=()=>{EL.auto=!EL.auto;$('#tPlay').innerHTML=`<svg><use href="#i-${EL.auto?'pause':'play'}"/></svg>`;$('#tPlay').setAttribute('aria-label',EL.auto?'Pausar o tempo':'Passar o tempo')};
function setLua(on){EL.lua=on;$('#tLua').setAttribute('aria-pressed',on);clockUI();if(on&&cur&&cur.onLua)cur.onLua()}
$('#tLua').onclick=()=>{setLua(!EL.lua);if(EL.lua)showInfo('lua-azul')};

/* ---------- laço ---------- */
const clock=new THREE.Clock(),wp=new THREE.Vector3();let fails=0;
function loop(){requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.05),now=clock.elapsedTime;if(!cur)return;
 if(fly){const k=Math.min(1,(performance.now()-fly.s)/fly.d),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;controls.target.lerpVectors(fly.t0,fly.t1,e);
  {const S=fly.s0,T=fly.s1;FLY_S.set(lerp(S.radius,T.radius,e),lerp(S.phi,T.phi,e),S.theta+fly.dth*e);camera.position.setFromSpherical(FLY_S).add(controls.target)}if(k>=1){const f=fly.done;fly=null;if(f)f()}}
 controls.update();
 if(cur.bound){const b=cur.bound,t=controls.target;const d=Math.hypot(t.x-b[0],t.z-b[1]);if(d>b[2]){const k=b[2]/d;const nx=b[0]+(t.x-b[0])*k,nz=b[1]+(t.z-b[1])*k;camera.position.x+=nx-t.x;camera.position.z+=nz-t.z;t.x=nx;t.z=nz}}
 if(EL.auto&&!EL.lua){EL.hour=(EL.hour+dt*.25)%24;clockUI()}
 EL.luaK+=((EL.lua?1:0)-EL.luaK)*Math.min(1,dt*1.6);
 if(cur.rig)cur.rig.update();cur.update(dt,now);if(cur.fa)for(const a of cur.fa)if(a.up)a.up(dt,now);
 const W=innerWidth,H=innerHeight;const LB=[],PB=[];
 for(let i=0;i<cur.hots.length;i++){const h=cur.hots[i],el=lblEls[i];h.anc.getWorldPosition(wp);const dd=camera.position.distanceTo(wp),nr=h.near||(h.kind!=='exit'?cur.pinNear:0);
  if((nr&&dd>nr&&selId!==h.id)||(h.far&&dd<h.far)||(h.show&&!h.show())){if(el.style.display!=='none')el.style.display='none';continue}
  wp.project(camera);if(wp.z>1||Math.abs(wp.x)>1.08||Math.abs(wp.y)>1.08){if(el.style.display!=='none')el.style.display='none';continue}
  if(el.style.display!=='flex'){el.classList.remove('mini');el.style.display='flex';el._w=0;el._y=null;el._x=null}el.classList.toggle('hov',hoverId===h.id);el.classList.toggle('act',selId===h.id);if(!el._w){el._w=el.offsetWidth;el._h=el.offsetHeight}
  const x=(wp.x*.5+.5)*W,y=(-wp.y*.5+.5)*H;
  if(h.kind==='exit')LB.push({el,x,y,w:el._w,h:el._h,id:h.id,k:dd*(el._full?.8:1)*(h.pri||1)});else PB.push({el,h,x,y,dd})}
 // placas de entrada: a mais perto da câmera fica inteira; as que encostariam nela viram só o ícone (o nome volta ao passar o mouse)
 LB.sort((a,b)=>a.k-b.k);const placed=[],hit=(P,x,y,w,h)=>Math.abs(P.x-x)<(P.w+w)/2+6&&y<P.y+P.h+4&&y+h+4>P.y;
 let nFull=0;for(const L of LB){const el=L.el,big=hoverId===L.id||selId===L.id,mini=!big&&(nFull>=4||placed.some(P=>hit(P,L.x,L.y-14-L.h,L.w,L.h))),w=mini?36:L.w,hh=mini?36:L.h;
  // o ícone fica ao lado de quem o cobre, na altura do próprio lugar (nada de pilha subindo pelo céu)
  let x=L.x,y=L.y-14-hh;const col=(x,y)=>placed.filter(P=>hit(P,x,y,w,hh));let Cc=col(x,y);
  if(Cc.length){const P=Cc[0],xs=[P.x-(P.w+w)/2-8,P.x+(P.w+w)/2+8].sort((a,b)=>Math.abs(a-L.x)-Math.abs(b-L.x));for(const nx of xs)if(!col(nx,y).length){x=nx;Cc=[];break}
   if(Cc.length){const ny=P.y+P.h+8;if(!col(L.x,ny).length){y=ny;x=L.x}}}
  el.classList.toggle('mini',mini);el._full=!mini;if(!mini)nFull++;placed.push({x,y,w,h:hh});el._y=el._y==null?y:el._y+(y-el._y)*.22;el._x=el._x==null?x:el._x+(x-el._x)*.22;
  el.style.transform=`translate(${el._x.toFixed(1)}px,${el._y.toFixed(1)}px) translate(-50%,0)`;el.style.zIndex=big?4:mini?1:2}
 // losangos: somem quando ficam debaixo de uma placa ou em cima de outro losango
 PB.sort((a,b)=>a.dd-b.dd);let shown=0;const pp=[];for(const P of PB){const el=P.el,act=hoverId===P.h.id||selId===P.h.id,cov=!act&&(placed.some(Q=>Math.abs(Q.x-P.x)<Q.w/2+10&&P.y>Q.y-10&&P.y<Q.y+Q.h+24)||pp.some(Q=>Math.hypot(Q[0]-P.x,Q[1]-P.y)<28)||shown>=5);if(!cov)shown++;
  el.classList.toggle('cov',cov);if(!cov)pp.push([P.x,P.y]);el.style.transform=`translate(${P.x.toFixed(1)}px,${P.y.toFixed(1)}px)`;el.style.zIndex=act?3:1}
 if(EL.grain)EL.grain.uniforms.t.value=now%10;
 try{if(cur.render)cur.render(dt,now);else if(composer)composer.render();else renderer.render(cur.scene,camera)}catch(err){console.error(err);if(++fails>3)composer=null}}
