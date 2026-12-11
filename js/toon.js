/* Personagens em estilo anime: sombra em degraus (toon), contorno escuro e rosto desenhado (olhos, sobrancelhas, boca, piscar).
   Modelos: models/familia.glb e models/contos.glb (tools/blender/build_anime.py). Cada personagem tem peças com pivô nas juntas. */
const TOON={cache:{}};
TOON.grad=(()=>{const d=new Uint8Array([100,100,100,255,176,176,176,255,236,236,236,255]);const t=new THREE.DataTexture(d,3,1,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;return t})();
TOON.mat=(o={})=>{const m=new THREE.MeshToonMaterial(Object.assign({gradientMap:TOON.grad},o));m.userData.noTx=1;return m};
TOON.vmat=TOON.mat({vertexColors:true});TOON.vmatS=TOON.mat({vertexColors:true,skinning:true});
TOON.lineM=new THREE.MeshBasicMaterial({color:'#1d1724',side:THREE.BackSide});TOON.lineM.userData.noTx=1;TOON.lineMS=TOON.lineM.clone();TOON.lineMS.skinning=true;TOON.lineMS.userData.noTx=1;
const _inf=new Map();
TOON.inflate=(g,t)=>{const k=g.uuid+':'+t;if(_inf.has(k))return _inf.get(k);const n=new THREE.BufferGeometry();const p=g.attributes.position;if(!g.attributes.normal)g.computeVertexNormals();const N=g.attributes.normal,a=new Float32Array(p.count*3);
 for(let i=0;i<p.count;i++){a[i*3]=p.getX(i)+N.getX(i)*t;a[i*3+1]=p.getY(i)+N.getY(i)*t;a[i*3+2]=p.getZ(i)+N.getZ(i)*t}n.setAttribute('position',new THREE.BufferAttribute(a,3));if(g.attributes.skinIndex){n.setAttribute('skinIndex',g.attributes.skinIndex);n.setAttribute('skinWeight',g.attributes.skinWeight)}if(g.index)n.setIndex(g.index);_inf.set(k,n);return n};
/* troca materiais por toon e põe contorno; o.line = espessura no espaço da peça */
TOON.ize=(root,o={})=>{const list=[];root.traverse(m=>{if(m.isMesh&&!m.userData.decal&&!m.userData.line)list.push(m)});
 list.forEach(m=>{const vc=!!m.geometry.attributes.color;m.material=vc?(m.isSkinnedMesh?TOON.vmatS:TOON.vmat):TOON.mat({color:(m.material&&m.material.color)||'#ffffff'});m.castShadow=true;
  if(o.line!==0){if(o.rel&&!m.geometry.boundingSphere)m.geometry.computeBoundingSphere();const t=o.rel?m.geometry.boundingSphere.radius*o.rel:(o.line||.0055)*(/cabelo|extra/.test(m.name)?.75:1);const ig=TOON.inflate(m.geometry,t),l=m.isSkinnedMesh?new THREE.SkinnedMesh(ig,TOON.lineMS):new THREE.Mesh(ig,TOON.lineM);l.userData.line=1;l.raycast=()=>{};m.add(l);if(m.isSkinnedMesh){l.bind(m.skeleton,m.bindMatrix);l.frustumCulled=false}}})};
/* recolore vértices: pares [de, para] (cor mais próxima dentro da tolerância) */
TOON.swap=(geo,pairs,tol=.12)=>{const g=geo.clone(),a=g.attributes.color;if(!a)return g;const n=a.count,is=a.itemSize,src=a.array,div=a.normalized?(src instanceof Uint16Array?65535:src instanceof Uint8Array?255:1):1,out=new Float32Array(n*3);const P=pairs.map(([f,t])=>[C(f),C(t)]);
 for(let i=0;i<n;i++){let r=src[i*is]/div,gg=src[i*is+1]/div,b=src[i*is+2]/div;for(const[f,t]of P){const lf=(f.r+f.g+f.b)/3||1,l=(r+gg+b)/3;if(Math.abs(r/l*lf-f.r)+Math.abs(gg/l*lf-f.g)+Math.abs(b/l*lf-f.b)<tol*3&&l>.02){const k=l/lf;r=t.r*k;gg=t.g*k;b=t.b*k;break}}out[i*3]=r;out[i*3+1]=gg;out[i*3+2]=b}
 g.setAttribute('color',new THREE.BufferAttribute(out,3));return g};

/* ---------- rosto ---------- */
TOON.eyeTex=(iris,kind)=>{const key='e'+iris+kind;if(TOON.cache[key])return TOON.cache[key];const f=kind!=='m',kid=kind==='kid';
 const t=canvasTex(128,128,(c,W,H)=>{c.clearRect(0,0,W,H);const ry=kid?36:f?32:22,rx=40,cy=70;
  c.save();c.beginPath();c.ellipse(64,cy,rx,ry,0,0,TAU);c.clip();c.fillStyle='#fbf8f4';c.fillRect(0,0,W,H);
  const g=c.createLinearGradient(0,cy-ry,0,cy+ry);const ic=C(iris);g.addColorStop(0,'#'+ic.clone().multiplyScalar(.35).getHexString());g.addColorStop(.55,'#'+ic.getHexString());g.addColorStop(1,'#'+ic.clone().lerp(C('#ffffff'),.35).getHexString());
  c.fillStyle=g;c.beginPath();c.ellipse(60,cy+2,f?27:21,f?33:26,0,0,TAU);c.fill();c.fillStyle='rgba(10,8,14,.9)';c.beginPath();c.ellipse(60,cy+2,f?10:8,f?14:11,0,0,TAU);c.fill();
  c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=4;c.beginPath();c.ellipse(60,cy+2,f?27:21,f?33:26,0,0,TAU);c.stroke();
  c.fillStyle='#ffffff';c.beginPath();c.arc(71,cy-12,f?8:6,0,TAU);c.fill();c.beginPath();c.arc(50,cy+16,f?4:3,0,TAU);c.fill();c.restore();
  c.strokeStyle='#17121c';c.lineCap='round';c.lineWidth=f?10:8;c.beginPath();c.moveTo(20,cy+(f?0:2));c.quadraticCurveTo(62,cy-ry-(f?14:8),110,cy-ry*.55);c.stroke();
  if(f){c.lineWidth=6;c.beginPath();c.moveTo(104,cy-ry*.6);c.lineTo(120,cy-ry*.95);c.stroke()}
  c.lineWidth=3;c.beginPath();c.moveTo(70,cy+ry*.95);c.quadraticCurveTo(96,cy+ry*.8,106,cy+ry*.3);c.stroke()});
 TOON.cache[key]=t;return t};
TOON.dotTex=col=>{const key='d'+col;if(TOON.cache[key])return TOON.cache[key];const t=canvasTex(32,32,(c,W)=>{c.clearRect(0,0,W,W);c.fillStyle=col;c.beginPath();c.arc(16,16,12,0,TAU);c.fill()});TOON.cache[key]=t;return t};
TOON.browTex=(col)=>{const key='b'+col;if(TOON.cache[key])return TOON.cache[key];const t=canvasTex(128,32,(c,W,H)=>{c.clearRect(0,0,W,H);c.fillStyle=col;c.beginPath();c.moveTo(8,22);c.quadraticCurveTo(64,4,122,12);c.quadraticCurveTo(64,14,8,26);c.closePath();c.fill()});TOON.cache[key]=t;return t};
TOON.mouthTex=(v)=>{const key='m'+v;if(TOON.cache[key])return TOON.cache[key];const t=canvasTex(64,32,(c,W,H)=>{c.clearRect(0,0,W,H);c.strokeStyle='#5a2a2a';c.fillStyle='#5a1e24';c.lineCap='round';c.lineWidth=4;
  if(v==='o'){c.beginPath();c.ellipse(32,16,9,10,0,0,TAU);c.fill()}else if(v==='s'){c.beginPath();c.moveTo(14,12);c.quadraticCurveTo(32,26,50,12);c.stroke()}else if(v==='g'){c.beginPath();c.moveTo(12,18);c.quadraticCurveTo(32,10,52,18);c.stroke()}else{c.beginPath();c.moveTo(18,16);c.lineTo(46,16);c.stroke()}});TOON.cache[key]=t;return t};
const _rc=new THREE.Raycaster(),_dm=new THREE.MeshBasicMaterial();
TOON.hit=(geo,x,y)=>{const m=new THREE.Mesh(geo,_dm);_rc.set(V(x,y,1),V(0,0,-1));const h=_rc.intersectObject(m)[0];return h?{p:h.point,n:h.face.normal.clone().normalize()}:null};
TOON.decal=(head,tex,x,y,w,h,flip,off=.0025)=>{const hit=TOON.hit(head.geometry,x,y);if(!hit)return null;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,side:THREE.DoubleSide}));
 m.userData.decal=1;m.material.userData.noTx=1;m.position.copy(hit.p).addScaledVector(hit.n,off);m.quaternion.setFromUnitVectors(V(0,0,1),hit.n);if(flip)m.scale.x=-1;m.renderOrder=2;head.add(m);return m};

/* ---------- personagens ---------- */
TOON.SPEC={yuno:{eyes:'#e8b23a',k:'m',brow:'#1c1a22'},hyoga:{eyes:'#f0c43a',k:'m',brow:'#9a9ca4'},setsuko:{eyes:'#6a6c7a',k:'f',brow:'#15141c'},satsuki:{eyes:'#8a78d8',k:'f',brow:'#1e1a26'},
 etienne:{eyes:'#5a8ab0',k:'m',brow:'#5a4c40',glasses:1},aldeao:{eyes:'#3a2a20',k:'m',brow:'#1a1410'},aldea:{eyes:'#3a2a20',k:'f',brow:'#1a1410'},crianca:{eyes:'#3a2a20',k:'kid',brow:'#1e1812',hs:1.25},
 amargo:{eyes:'#c08aff',k:'m',brow:'#c8c6d0'},mare:{eyes:'#3f8fd0',k:'f',brow:'#1a2030'},raiz:{eyes:'#5aa04a',k:'m',brow:'#1a1418'},veu:{eyes:'#9a8ad0',k:'f',brow:'#8a7a5a'},ladrao:{eyes:'#4a3a2a',k:'m',brow:'#3a2a1a'},
 gilgamesh:{eyes:'#c8302a',k:'m',brow:'#806b31'},hideki:{eyes:'#3a9ae0',k:'m',brow:'#7d8287'},hera:{eyes:'#e8b83a',k:'f',brow:'#3a2616'},gura:{eyes:'#d83040',k:'f',brow:'#0f111a',mouth:'s'},fishe:{noface:1},libelle:{eyes:'#f0a020',k:'f',brow:'#651619'},rosalina:{eyes:'#7ab0e0',k:'f',brow:'#170f0e'},zofia:{eyes:'#c87a5a',k:'f',brow:'#547482',marks:'#3a6aa0'},yennefer:{eyes:'#7ad07a',k:'f',brow:'#817b65',mouth:'s'},sarah:{eyes:'#e8a82a',k:'f',brow:'#312217',glasses:1},nika:{eyes:'#e05aa8',k:'f',brow:'#6e5c7f'},diane:{eyes:'#9ad8f0',k:'f',brow:'#7f868c',mouth:'s'},himawari:{eyes:'#e04a7a',k:'f',brow:'#697f72',mouth:'s'},isan:{eyes:'#7ac8f0',k:'f',brow:'#1f4b76',marks:'#1a1a22',mk1:1},mirulian:{eyes:'#d84a6a',k:'f',brow:'#544a6e',mouth:'s'},dorian:{eyes:'#e8b040',k:'m',brow:'#0f0c08',mouth:'s'},busshu:{eyes:'#f4f4ee',k:'kid',simple:1},zhuo:{eyes:'#5ab08a',k:'m',brow:'#7f6e28',mouth:'s'},yasashi:{eyes:'#b07ae0',k:'m',brow:'#697f6e'},noah:{eyes:'#e8a84a',k:'m',brow:'#1f3172',mouth:'s',frk:'#b0704a'},ludovic:{eyes:'#8a9ab8',k:'m',brow:'#7c7b79'},akai:{eyes:'#3ac8a0',k:'m',brow:'#7f3f1f',mouth:'s',marks:'#c8303a',mk2:1},
 julius:{eyes:'#8a7ad0',k:'m',brow:'#79633a',mouth:'s'},jinbe:{eyes:'#e8c23a',k:'m',brow:'#0b0b0d'},suoh:{eyes:'#e05a3a',k:'m',brow:'#5c1317'},zephyr:{eyes:'#e8a040',k:'f',brow:'#4a7aa0',nomouth:1},onyx:{eyes:'#5fe8ff',k:'m',brow:'#282a2e',glow:1},shen:{eyes:'#c83030',k:'m',brow:'#868582'},bonclay:{eyes:'#3a5aa0',k:'m',brow:'#0c0b0f',mouth:'s'},homura:{eyes:'#9a4a5a',k:'f',brow:'#2b5c4e'},suzune:{eyes:'#3a3a40',k:'f',brow:'#6e6e70'},seraphine:{eyes:'#b07ad8',k:'f',brow:'#a85c78',mouth:'s'},erza:{eyes:'#c8303a',k:'f',brow:'#7f6e6b'},illumi:{eyes:'#e8b040',k:'m',brow:'#846e70',mouth:'s'},harold:{eyes:'#8ab0e8',k:'m',brow:'#717479'},richard:{noface:1},hanabe:{eyes:'#e8d040',k:'f',brow:'#6e6b7f',mouth:'s'}};
const _glb={};
TOON.glb=url=>_glb[url]||(_glb[url]=(THREE.GLTFLoader?fetch(url,{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}):Promise.reject(new Error('sem GLTFLoader')))
 .then(buf=>new Promise((ok,no)=>new THREE.GLTFLoader().parse(buf,'',ok,no))).then(gl=>{const T={};gl.scene.traverse(o=>{if(o.name)T[o.name]=o});return T}));
TOON.URL={familia:'models/familia.glb?v=2',contos:'models/contos.glb?v=4',turma:'models/turma.glb?v=2',conclave:'models/conclave.glb?v=2'};
/* prende um objeto na mão (peça antebraço): a mão fica ~0,3 abaixo do cotovelo, no tamanho-base */
TOON.hand=(A,side,obj)=>{const p=A.P['antebraco'+side];if(!p)return;obj.position.set(side==='E'?.012:-.012,-.31,.03);obj.scale.multiplyScalar(1/1);p.add(obj);return obj};
/* bichos do fauna.glb em estilo anime (quando o modelo chegar) */
TOON.fauna=A=>{if(A.toon||!A.g.children.length)return;A.toon=1;TOON.ize(A.g,{rel:.018})};
const TOON_REST={bracoE:[0,0,.1],bracoD:[0,0,-.1],antebracoE:[-.16,0,0],antebracoD:[-.16,0,0]};
/* corpo contínuo: uma malha só (models/*.glb, <id>_corpo) com pesos de pele gravados em _skj/_skw; as peças viram ossos.
   A malha foi modelada com braços (TA) e pernas (TL) abertos: o esqueleto é ligado nessa pose e depois volta ao descanso. */
const TOON_J=['tronco','coxaE','canelaE','coxaD','canelaD','bracoE','antebracoE','bracoD','antebracoD','cabeca'];TOON.TA=.42;TOON.TL=.12;
TOON.skin=(A,m)=>{const b=A.P.corpo;if(!b||!b.isMesh||b.isSkinnedMesh)return;const g=b.geometry;
 if(!g.attributes.skinIndex){const j=g.attributes._skj,wt=g.attributes._skw;if(!j||!wt)return;const n=j.count,si=new Uint16Array(n*4),sw=new Float32Array(n*4);
  for(let i=0;i<n;i++){si[i*4]=Math.round(j.getX(i));si[i*4+1]=Math.round(j.getY(i));si[i*4+2]=Math.round(j.getZ(i));sw[i*4]=wt.getX(i);sw[i*4+1]=wt.getY(i);sw[i*4+2]=wt.getZ(i)}
  g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4))}
 const bones=TOON_J.map(k=>A.P[k]);if(bones.some(x=>!x))return;bones.forEach(x=>x.rotation.set(0,0,0));
 A.P.bracoE.rotation.z=TOON.TA;A.P.bracoD.rotation.z=-TOON.TA;A.P.coxaE.rotation.z=TOON.TL;A.P.coxaD.rotation.z=-TOON.TL;m.updateMatrixWorld(true);
 const sm=new THREE.SkinnedMesh(g,b.material);sm.name=b.name;sm.position.copy(b.position);sm.quaternion.copy(b.quaternion);sm.scale.copy(b.scale);const par=b.parent;par.remove(b);par.add(sm);sm.updateMatrixWorld(true);
 sm.bind(new THREE.Skeleton(bones),sm.matrixWorld);sm.frustumCulled=false;A.P.corpo=sm;bones.forEach(x=>x.rotation.set(0,0,0));m.updateMatrixWorld(true)};
/* cria um personagem já (grupo vazio) e põe o modelo quando o arquivo chega. o: {swap:[[de,para]], line, mouth} */
TOON.make=(par,pack,id,o={})=>{const g=new THREE.Group();g.rotation.order='YXZ';par.add(g);const sp=Object.assign({hs:1},TOON.SPEC[id]||{},o);const A={g,id,P:{},S:1,ready:false,blink:rr(1,4),pz:{},ph:rr(0,50)};
 TOON.glb(TOON.URL[pack]).then(T=>{const src=T[id];if(!src)return;src.traverse(x=>{if(x.isMesh&&!x.geometry.attributes.normal)x.geometry.computeVertexNormals()});const m=src.clone(true);A.S=m.scale.x;
  if(sp.swap)m.traverse(x=>{if(x.isMesh)x.geometry=TOON.swap(x.geometry,sp.swap)});
  m.traverse(x=>{const k=x.name.replace(id+'_','');if(x!==m&&x.name.startsWith(id+'_'))A.P[k]=x});TOON.skin(A,m);
  if(sp.ghost){const gm=new THREE.MeshBasicMaterial({color:sp.ghost,transparent:true,opacity:.22,blending:THREE.AdditiveBlending,depthWrite:false});gm.userData.noTx=1;const gmS=gm.clone();gmS.skinning=true;gmS.userData.noTx=1;A.ghostM=gm;m.traverse(x=>{if(x.isMesh)x.material=x.isSkinnedMesh?gmS:gm});g.add(m);A.m=m;A.ready=true;A.pose(A.pz);return}
  TOON.ize(m,{line:sp.line});g.add(m);A.m=m;
  const hd=sp.noface?null:A.P.cabeca;if(hd){const hs=sp.hs*1.1,hy=y=>1.6+(y-1.6)*hs*.92-1.455,ex=.037*hs,ey=hy(1.578),ew=.05*hs;
   A.eyes=[TOON.decal(hd,TOON.eyeTex(sp.eyes,sp.k),ex,ey,ew,ew,false),TOON.decal(hd,TOON.eyeTex(sp.eyes,sp.k),-ex,ey,ew,ew,true)].filter(Boolean);
   if(!sp.simple)[1,-1].forEach(sx=>{const b=TOON.decal(hd,TOON.browTex(sp.brow||'#1a1418'),sx*.04*hs,ey+.03*hs,.05*hs,.0125*hs,sx<0,.004);if(b)b.rotation.z+=sx*(sp.k==='m'?-.12:.05)});
   if(!sp.simple&&!sp.nomouth)A.mouth=TOON.decal(hd,TOON.mouthTex(sp.mouth||'n'),0,hy(1.512),.024*hs,.012*hs,false);
   // marcas no rosto: duas gotas abaixo do olho esquerdo (mk1: uma pinta só)
   if(sp.marks){const mt=TOON.dotTex(sp.marks);(sp.mk1?[[-1,0]]:sp.mk2?[[1,0],[-1,0]]:[[1,0],[1,1]]).forEach(([sx,k])=>TOON.decal(hd,mt,sx*(ex+.006*hs),ey-.034*hs-k*.013*hs,.009*hs,.009*hs,false,.003))}
   if(sp.frk){const ft=TOON.dotTex(sp.frk);[1,-1].forEach(sx=>[[0,0],[.012,.006],[-.011,.007],[.004,.014]].forEach(([dx,dy])=>TOON.decal(hd,ft,sx*(ex+dx*hs),ey-.042*hs-dy*hs,.006*hs,.006*hs,false,.003)))}
   if(sp.glasses){const br=TOON.mat({color:'#c9a24a'});A.eyes.forEach(e=>{const r=new THREE.Mesh(new THREE.TorusGeometry(.024*hs,.0035,6,20),br);r.position.copy(e.position).addScaledVector(V(0,0,1).applyQuaternion(e.quaternion),.008);r.quaternion.copy(e.quaternion);hd.add(r)})}
   if(sp.glow)A.eyes.forEach(e=>{e.material=e.material.clone();e.material.color.set('#ffffff')})}
  A.ready=true;if(sp.onReady)sp.onReady(A);A.pose(A.pz)}).catch(e=>console.warn('toon:',e.message));
 A.face=v=>{if(A.mouth)A.mouth.material.map=TOON.mouthTex(v)};
 /* pose: {peça:[x,y,z]}; o que não vier usa o descanso */
 A.pose=(o={})=>{A.pz=o;if(!A.ready)return;for(const k in A.P){const n=A.P[k];if(!n.isObject3D||/cabelo|extra|capa|corpo/.test(k))continue;const r=o[k]||TOON_REST[k];if(r)n.rotation.set(r[0]||0,r[1]||0,r[2]||0);else n.rotation.set(0,0,0)}
  // vida: respiração, peso trocando de perna e braços que balançam de leve (o.still desliga)
  if(!o.still){const t=performance.now()/1000+A.ph,b=Math.sin(t*1.8),w=Math.sin(t*.55),P=A.P;if(P.tronco){P.tronco.rotation.x+=b*.012;P.tronco.rotation.z+=w*.012}if(P.cabeca){P.cabeca.rotation.x-=b*.008;P.cabeca.rotation.y+=Math.sin(t*.37)*.05}
   if(P.bracoE){P.bracoE.rotation.z+=b*.012+w*.01;P.bracoE.rotation.x+=Math.sin(t*.8)*.02}if(P.bracoD){P.bracoD.rotation.z-=b*.012-w*.01;P.bracoD.rotation.x+=Math.sin(t*.8+1)*.02}}
  if(A.m)A.m.position.y=(o.y||0)*A.S};
 A.update=(dt)=>{if(!A.eyes)return;A.blink-=dt;const b=A.blink<0&&A.blink>-.12;A.eyes.forEach(e=>e.scale.y=b?.12:1);if(A.blink<-.12)A.blink=rr(2,5)};
 return A};
/* poses prontas (base 1,70 m; o site multiplica pela escala do personagem) */
TOON.walk=(ph,a=1,extra={})=>{const s=Math.sin(ph),c=Math.cos(ph);return Object.assign({coxaE:[s*.5*a],coxaD:[-s*.5*a],canelaE:[(.15+Math.max(0,-c)*.7)*a],canelaD:[(.15+Math.max(0,c)*.7)*a],bracoE:[-s*.38*a,0,.08],bracoD:[s*.38*a,0,-.08],antebracoE:[-.3],antebracoD:[-.3],tronco:[.04*a,s*.06*a,0],y:Math.abs(c)*.025*a},extra)};
TOON.sit=(extra={})=>Object.assign({coxaE:[-1.5,0,.06],coxaD:[-1.5,0,-.06],canelaE:[1.45],canelaD:[1.45],y:-.44},extra);
TOON.seiza=(bow=0,extra={})=>Object.assign({coxaE:[-1.42,0,.08],coxaD:[-1.42,0,-.08],canelaE:[2.95],canelaD:[2.95],tronco:[bow],cabeca:[bow*.4],bracoE:[-.4-bow*.6,0,.08],bracoD:[-.4-bow*.6,0,-.08],antebracoE:[-.6],antebracoD:[-.6],y:-.66},extra);
