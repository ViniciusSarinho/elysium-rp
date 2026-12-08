/* ================= FLORA DE ÉREBO =================
 Plantas, pedras, ossos, cristais e a vida miúda de cada camada, esculpidos em código.
 Cada peça é uma geometria única com cor por vértice, instanciada muitas vezes.
 O material balança com o vento no shader e acende por vértice (atributo fgl). */
const FL_T={value:0};(function flTick(){FL_T.value=performance.now()/1000;requestAnimationFrame(flTick)})();
let flSd=424242;const flR=(a,b)=>a+(b-a)*((flSd=flSd*16807%2147483647)/2147483647);
const FLG={},flG=(key,f)=>FLG[key]||(FLG[key]=f());
const flQ=new THREE.Quaternion(),flE=new THREE.Euler();
const flMx=(p,r,s)=>{flE.set(...(r||[0,0,0]));flQ.setFromEuler(flE);const sc=Array.isArray(s)?s:[s??1,s??1,s??1];return new THREE.Matrix4().compose(new THREE.Vector3(...(p||[0,0,0])),flQ,new THREE.Vector3(...sc))};
const flCol=(a,b,f)=>{const A=C(a),B=C(b);return(c,u)=>c.copy(A).lerp(B,f?f(u):u)};

/* ---------- material: vento + brilho por vértice ---------- */
const FL_VS=`#include <begin_vertex>
vec3 fO=modelMatrix[3].xyz;
#ifdef USE_INSTANCING
fO+=(modelMatrix*vec4(instanceMatrix[3].xyz,0.)).xyz;
#endif
float fH=max(0.,position.y),fk=fH*fH*uB,fw=sin(uT*uS+fO.x*.21+fO.z*.17)+.35*sin(uT*uS*2.7+fO.x*.5-fO.z*.3);
transformed.x+=fw*fk;transformed.z+=fw*fk*.45;vGl=fgl;`;
function flMat(o={}){const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:o.rough??.85,metalness:o.metal||0,flatShading:!!o.flat,side:o.ds?THREE.DoubleSide:THREE.FrontSide,transparent:!!o.op,opacity:o.op||1,depthWrite:!o.op});
 const U={uB:{value:o.bend||0},uS:{value:o.sp||1.3},uGI:{value:o.gi??1.6}};m.userData={noTx:1,U};
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U,{uT:FL_T});sh.vertexShader='uniform float uT,uB,uS;attribute float fgl;varying float vGl;\n'+sh.vertexShader.replace('#include <begin_vertex>',FL_VS);
  sh.fragmentShader='uniform float uGI;varying float vGl;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor*vGl*uGI;')};
 m.customProgramCacheKey=()=>'flora';return m}
function flInst(geo,mat,n,f,sh){const m=inst(geo,mat,n,f,sh);m.frustumCulled=false;return m}

/* ---------- geometria base ---------- */
// junta peças [geo, cor (string | fn(c,x,y,z,ny) | null = a da geo), matriz, brilho] numa geometria só
function flMerge(parts){let n=0;const L=parts.map(([g,c,m,gl])=>{const x=g.index?g.toNonIndexed():g.clone();if(m)x.applyMatrix4(m);if(!x.attributes.normal)x.computeVertexNormals();n+=x.attributes.position.count;return[x,c,gl]});
 const P=new Float32Array(n*3),N=new Float32Array(n*3),Cc=new Float32Array(n*3),G=new Float32Array(n),c=new THREE.Color();let o=0;
 L.forEach(([x,cs,gl])=>{const p=x.attributes.position,nn=x.attributes.normal,col=x.attributes.color,ga=x.attributes.fgl;const fixed=typeof cs==='string'?C(cs):null;
  for(let i=0;i<p.count;i++){const j=(o+i)*3;P[j]=p.getX(i);P[j+1]=p.getY(i);P[j+2]=p.getZ(i);N[j]=nn.getX(i);N[j+1]=nn.getY(i);N[j+2]=nn.getZ(i);
   if(fixed)c.copy(fixed);else if(typeof cs==='function')cs(c,P[j],P[j+1],P[j+2],N[j+1]);else if(col)c.setRGB(col.getX(i),col.getY(i),col.getZ(i));else c.set('#ffffff');
   Cc[j]=c.r;Cc[j+1]=c.g;Cc[j+2]=c.b;G[o+i]=gl!=null?gl:(ga?ga.getX(i):0)}o+=p.count});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',new THREE.BufferAttribute(Cc,3));g.setAttribute('fgl',new THREE.BufferAttribute(G,1));g.computeBoundingSphere();return g}
// fita: lâminas de capim, folhas, pétalas, algas
function flRib(P,wv,W,cf){const n=P.length,pos=[],col=[],c=new THREE.Color();const v=(i,s)=>{const p=P[i],w=W[i]*s;pos.push(p[0]+wv[0]*w,p[1]+wv[1]*w,p[2]+wv[2]*w);cf(c,i/(n-1),s);col.push(c.r,c.g,c.b)};
 for(let i=0;i<n-1;i++){v(i,-1);v(i,1);v(i+1,1);v(i,-1);v(i+1,1);v(i+1,-1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();return g}
// galho afinando ao longo de uma curva
function flLimb(pts,r0,r1,seg=8,rad=6,cf){const cv=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)));const fr=cv.computeFrenetFrames(seg,false);const pos=[],col=[],idx=[],c=new THREE.Color(),v=new THREE.Vector3();
 for(let i=0;i<=seg;i++){const u=i/seg,P=cv.getPointAt(u),r=lerp(r0,r1,u),N=fr.normals[i],B=fr.binormals[i];
  for(let j=0;j<=rad;j++){const a=j/rad*TAU;v.copy(N).multiplyScalar(-Math.cos(a)).addScaledVector(B,Math.sin(a));pos.push(P.x+v.x*r,P.y+v.y*r,P.z+v.z*r);if(cf)cf(c,u,j/rad);else c.set('#ffffff');col.push(c.r,c.g,c.b)}}
 for(let i=0;i<seg;i++)for(let j=0;j<rad;j++){const a=i*(rad+1)+j,b=a+rad+1;idx.push(a,b,a+1,b,b+1,a+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g}
// bolha irregular (copas, pedras, crânios)
function flBlob(r,det,jit,sy=1){const g=new THREE.IcosahedronGeometry(r,det);const p=g.attributes.position,v=new THREE.Vector3(),n=new THREE.Vector3(),s0=flR(0,90);
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);n.copy(v).normalize();v.multiplyScalar(1+(fbm(n.x*1.8+s0,n.y*1.8+n.z*1.3+s0,3)-.5)*jit*2);v.y*=sy;p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g}
const flBark=(a,b)=>{const A=C(a),B=C(b);return(c,u,s)=>c.copy(A).lerp(B,.5+.5*Math.sin(s*TAU*5+u*7))};

/* ---------- peças ---------- */
function flTree(o){const P=[],h=o.h,bc=flBark(o.bark||'#5b4334',o.bark2||'#3a2a20'),lean=o.lean||0;
 P.push([flLimb([[0,0,0],[lean*.3,h*.35,0],[lean*.7,h*.7,lean*.15],[lean,h,0]],o.r,o.r*.35,10,9,bc)]);
 for(let i=0;i<(o.roots||0);i++){const a=i/o.roots*TAU+flR(-.3,.3),R=o.rootR||o.r*3,y0=o.rootH||o.r*2;P.push([flLimb([[Math.cos(a)*o.r*.3,y0,Math.sin(a)*o.r*.3],[Math.cos(a)*R*.55,y0*.75,Math.sin(a)*R*.55],[Math.cos(a)*R,-.3,Math.sin(a)*R]],o.r*.34,o.r*.14,7,6,bc)])}
 const tips=[[lean,h,0]];for(let i=0;i<(o.br||0);i++){const a=i/o.br*TAU+flR(-.4,.4),y=h*flR(o.brY||.55,.92),L=(o.brL||h*.35)*flR(.75,1.2),x0=lean*y/h,up=o.brUp??.45;const e=[x0+Math.cos(a)*L,y+L*up,Math.sin(a)*L];P.push([flLimb([[x0,y,0],[x0+Math.cos(a)*L*.5,y+L*up*.3,Math.sin(a)*L*.5],e],o.r*.36,o.r*.1,6,6,bc)]);tips.push(e)}
 if(o.leaf){const A=C(o.leaf[0]),B=C(o.leaf[1]);tips.forEach(e=>{for(let j=0;j<(o.cl||3);j++){const r=(o.cr||h*.18)*flR(.7,1.15);P.push([flBlob(r,1,.25,o.sy||.7),(c,x,y,z,ny)=>c.copy(A).lerp(B,clamp(ny*.55+.45,0,1)),flMx([e[0]+flR(-1,1)*r*.7,e[1]+flR(-.2,.5)*r,e[2]+flR(-1,1)*r*.7])])}})}
 if(o.vines){const vc=flCol(o.vineC||'#3f7a3a',o.vineC2||'#2a5a2a');tips.forEach(e=>{for(let j=0;j<o.vines;j++){const L=flR(.25,.6)*h,x=e[0]+flR(-1,1)*(o.cr||2)*.8,z=e[2]+flR(-1,1)*(o.cr||2)*.8,y=e[1]-(o.cr||2)*.3;P.push([flLimb([[x,y,z],[x+flR(-.3,.3),y-L*.5,z+flR(-.3,.3)],[x,y-L,z]],.06,.03,5,4,vc)]);if(o.vineGlow)P.push([flBlob(.14,0,0),o.vineGlow,flMx([x,y-L,z]),1])}})}
 return flMerge(P)}
function flBranchy(P,p,d,L,r,dep,o){const e=[p[0]+d[0]*L,p[1]+d[1]*L,p[2]+d[2]*L],m=[p[0]+d[0]*L*.5+flR(-.12,.12)*L,p[1]+d[1]*L*.5,p[2]+d[2]*L*.5+flR(-.12,.12)*L];P.push([flLimb([p,m,e],r,r*.65,4,o.rad||6,o.bc),null,null,o.gB||0]);
 if(dep<=0){if(o.tip)o.tip(P,e,r);return}const n=o.n||2;for(let i=0;i<n;i++){const a=flR(0,TAU),sp=o.spread||.6;const nd=new THREE.Vector3(d[0]+Math.cos(a)*sp,d[1]+(o.up||0),d[2]+Math.sin(a)*sp).normalize();flBranchy(P,e,[nd.x,nd.y,nd.z],L*(o.dec||.72),r*.65,dep-1,o)}}
function flShroom(o){const P=[],h=o.h,cr=o.cr,sr=o.sr||cr*.2,stem=[[0,0,0],[flR(-.08,.08)*h,h*.5,flR(-.08,.08)*h],[flR(-.12,.12)*h,h,0]];P.push([flLimb(stem,sr,sr*.75,6,8,flCol(o.stem||'#efe6d8',o.stem2||'#c8bba8')),null,null,o.gs||0]);
 const t=stem[2],ch=o.cap||.5,out=[],ins=[];for(let i=0;i<=10;i++){const a=(1-i/10)*PI/2;out.push(new THREE.Vector2(Math.sin(a)*cr*(1+.06*Math.sin(i*2)),Math.cos(a)*cr*ch))}
 ins.push(new THREE.Vector2(sr*.9,-cr*.02),new THREE.Vector2(cr*.96,-cr*.06),new THREE.Vector2(cr,0));
 const A=C(o.c0),B=C(o.c1||o.c0);P.push([new THREE.LatheGeometry(out,16),(c,x,y)=>c.copy(A).lerp(B,clamp((y-t[1])/(cr*ch),0,1)),flMx(t),o.gc||0]);
 P.push([new THREE.LatheGeometry(ins,16),o.gill||'#f4e8d8',flMx(t),o.gg??0]);
 for(let i=0;i<(o.spots||0);i++){const a=flR(0,TAU),b=flR(.2,1.2);P.push([flBlob(cr*.09,0,0,.4),o.spot||'#ffffff',flMx([t[0]+Math.sin(b)*Math.cos(a)*cr*.97,t[1]+Math.cos(b)*cr*ch,t[2]+Math.sin(b)*Math.sin(a)*cr*.97]),o.gsp??0])}
 return P}
function flFlower(o){const P=[],h=o.h||.8,t=[flR(-.08,.08),h,flR(-.08,.08)];P.push([flLimb([[0,0,0],[flR(-.05,.05),h*.5,0],t],.025,.015,4,4),o.stemC||'#3f6a2a']);
 const pc=flCol(o.c0,o.c1);for(let i=0;i<o.n;i++){const a=i/o.n*TAU+flR(-.15,.15),L=o.pl||.2,dx=Math.cos(a),dz=Math.sin(a);P.push([flRib([t,[t[0]+dx*L*.5,t[1]+L*.2,t[2]+dz*L*.5],[t[0]+dx*L,t[1]+L*(o.cup??.05),t[2]+dz*L]],[-dz,0,dx],[L*.12,L*.32,L*.06],pc),null,null,o.pg||0])}
 P.push([flBlob(o.cc||.055,0,0),o.ctr||'#ffd36b',flMx(t),o.cg??0]);return P}
function flGrass(n,h,c0,c1,o={}){const P=[],cf=flCol(c0,c1,u=>u*u);for(let b=0;b<n;b++){const a=flR(0,TAU),L=h*flR(.55,1.1),lean=flR(.15,.45)*L,ox=flR(-1,1)*(o.sp||.3),oz=flR(-1,1)*(o.sp||.3),w=(o.w||.05)*flR(.8,1.25),pp=[];for(let i=0;i<=3;i++){const u=i/3;pp.push([ox+Math.sin(a)*lean*u*u,L*u,oz+Math.cos(a)*lean*u*u])}
  P.push([flRib(pp,[Math.cos(a),0,-Math.sin(a)],[w,w*.8,w*.5,.002],cf)]);if(o.seed&&flR(0,1)<o.seed)P.push([flBlob(w*1.6,0,0,2.2),o.seedC||'#e8d08a',flMx(pp[3]),o.sg||0])}return P}
function flFern(n,L,c0,c1){const P=[],cf=flCol(c0,c1);for(let f=0;f<n;f++){const a=f/n*TAU+flR(-.2,.2),dx=Math.cos(a),dz=Math.sin(a),pp=[],W=[];const len=L*flR(.7,1.1);for(let i=0;i<=8;i++){const u=i/8;pp.push([dx*len*u*.8,len*(Math.sin(u*PI*.8)*.6),dz*len*u*.8]);W.push(len*.16*Math.sin(u*PI)*(.55+.45*Math.abs(Math.sin(u*28))))}
  P.push([flRib(pp,[-dz,0,dx],W,cf)])}return P}
function flCrys(o){const P=[],A=C(o.c0),B=C(o.c1),H=o.h||3;for(let i=0;i<o.n;i++){const h=(i?flR(.35,.8):1)*H,r=h*flR(.11,.17);const g=new THREE.CylinderGeometry(r,r*1.1,h,6,1);g.translate(0,h/2,0);const tp=new THREE.ConeGeometry(r,r*2.4,6,1);tp.translate(0,h+r*1.2,0);
  const m=flMx(i?[flR(-.3,.3)*H*.3,0,flR(-.3,.3)*H*.3]:[0,0,0],i?[flR(-.7,.7),flR(0,TAU),flR(-.7,.7)]:[0,0,0]);const cf=(c,x,y)=>c.copy(A).lerp(B,clamp(y/H,0,1));P.push([g,cf,m,o.g||0],[tp,cf,m,(o.g||0)*1.5])}return P}
function flRock(o){const A=C(o.c0),B=C(o.c1||o.c0),M=o.moss?C(o.moss):null;return[[flBlob(1,1,o.j||.3,o.sy||.6),(c,x,y,z,ny)=>{c.copy(A).lerp(B,clamp(y*.6+.5,0,1));if(M&&ny>.5)c.lerp(M,.85)}]]}
const flBone=flCol('#efe6d0','#c8bca0');
const flAt=m=>p=>{p[2]=p[2]?new THREE.Matrix4().multiplyMatrices(m,p[2]):m.clone();return p};

/* ---------- vida que se move ---------- */
function flDrift(t,w,n,at,col,size,o={}){const P=pts(n,()=>{const p=at();return[p[0],p[1],p[2],typeof col==='function'?col():col]},size,{opacity:o.op??.85});t.add(P);P.frustumCulled=false;
 const a=P.geometry.attributes.position,B=[];for(let i=0;i<n;i++)B.push([a.getX(i),a.getY(i),a.getZ(i),flR(0,TAU),flR(.6,1.4)]);const vy=o.vy||0,amp=o.amp??.6,sw=o.sw??.8,bob=o.bob||0,y0=o.y0??0,y1=o.y1??20;
 (w.fx=w.fx||[]).push((dt,now)=>{if(!P.visible)return;for(let i=0;i<n;i++){const b=B[i];b[1]+=vy*b[4]*dt;if(vy>0&&b[1]>y1)b[1]=y0;if(vy<0&&b[1]<y0)b[1]=y1;a.setXYZ(i,b[0]+Math.sin(now*sw+b[3])*amp,b[1]+Math.sin(now*sw*1.7+b[3]*2)*bob,b[2]+Math.cos(now*sw*.8+b[3])*amp)}a.needsUpdate=true;if(o.blink)P.material.opacity=(o.op??.85)*(.65+.35*Math.sin(now*o.blink))});return P}
// asas: borboletas, libélulas, mariposas (dobram as asas), pássaros (batem em V)
function flFlyers(t,w,n,at,o={}){const kind=o.kind||'bug',P=[];
 if(kind==='bird'){const s=o.size||1;P.push([flRib([[0,s*.3,-s*.9],[0,0,0],[0,s*.3,s*.9]],[1,0,0],[.05*s,.35*s,.05*s],flCol(o.c0||'#2a2a30',o.c1||'#4a4a50')),null,flMx([0,0,0],[0,0,0],1)]);P.push([flBlob(.16*s,0,0),o.c0||'#2a2a30',flMx([0,0,0],[0,0,0],[2.2,.8,.8])])}
 else{const s=o.size||.35,cA=C(o.c0||'#ff9a3c'),cB=C(o.c1||'#ffd36b');[1,-1].forEach(sd=>{P.push([flRib([[0,0,0],[0,0,sd*s*.6],[0,0,sd*s]],[1,0,0],[s*.25,s*.55,s*.3],(c,u)=>c.copy(cA).lerp(cB,u)),null,null,o.g||0])});P.push([flBlob(s*.12,0,0),'#1a1a1a',flMx([0,0,0],[0,0,0],[3,1,1])])}
 const geo=flMerge(P),mat=flMat({ds:1,gi:o.gi??1.2}),m=new THREE.InstancedMesh(geo,mat,n);m.frustumCulled=false;t.add(m);const d=[],q=new THREE.Object3D(),cc=new THREE.Color();
 for(let i=0;i<n;i++){const p=at();d.push({c:p,r:flR(o.r0??1,o.r1??4),sp:flR(.4,1)*(o.sp||1)*(flR(0,1)<.5?1:-1),ph:flR(0,TAU),f:flR(.85,1.2)});if(o.tint){cc.set(o.tint[i%o.tint.length]);m.setColorAt(i,cc)}}if(o.tint)m.instanceColor.needsUpdate=true;
 (w.fx=w.fx||[]).push((dt,now)=>{if(!m.parent||!m.parent.visible)return;for(let i=0;i<n;i++){const D=d[i],a=now*D.sp+D.ph;q.position.set(D.c[0]+Math.cos(a)*D.r,D.c[1]+Math.sin(now*1.3+D.ph)*(kind==='bird'?1.5:.8)+(kind==='bug'?Math.sin(now*7+D.ph)*.15:0),D.c[2]+Math.sin(a)*D.r);q.rotation.set(0,-a+(D.sp>0?-PI/2:PI/2),0);
  const fl=Math.sin(now*(kind==='bird'?6:16)*D.f+D.ph);if(kind==='bird')q.scale.set(1,1,1),q.rotation.z=0,q.scale.y=fl;else q.scale.set(1,1,.25+.75*Math.abs(fl));q.updateMatrix();m.setMatrixAt(i,q.matrix)}m.instanceMatrix.needsUpdate=true});return m}
function flFish(t,w,n,at,o={}){const s=o.size||.6,P=[[flBlob(s*.5,1,.05),flCol(o.c1||'#cfe8ff',o.c0||'#2a6a9a'),flMx([0,0,0],[0,0,0],[1,.55,.35])],[flRib([[-s*.45,0,0],[-s*.9,0,0]],[0,1,0],[s*.05,s*.32],flCol(o.c0||'#2a6a9a',o.c1||'#cfe8ff')),null,null,o.g||0]];
 const m=new THREE.InstancedMesh(flMerge(P),flMat({ds:1,rough:.4,gi:1.4}),n);m.frustumCulled=false;t.add(m);const d=[],q=new THREE.Object3D();for(let i=0;i<n;i++){const p=at();d.push({c:p,r:flR(o.r0??2,o.r1??6),sp:flR(.3,.7)*(i%2?1:-1),ph:flR(0,TAU)})}
 (w.fx=w.fx||[]).push((dt,now)=>{if(!m.parent||!m.parent.visible)return;for(let i=0;i<n;i++){const D=d[i],a=now*D.sp+D.ph;q.position.set(D.c[0]+Math.cos(a)*D.r,D.c[1]+Math.sin(now*.7+D.ph)*.3,D.c[2]+Math.sin(a)*D.r);q.rotation.set(0,-a+(D.sp>0?-PI/2:PI/2)+Math.sin(now*9+D.ph)*.2,0);q.scale.setScalar(o.k||1);q.updateMatrix();m.setMatrixAt(i,q.matrix)}m.instanceMatrix.needsUpdate=true});return m}

/* ---------- os biomas de cada camada (corte k=1, elevador k=.95, diorama k=1.5) ---------- */
function biome(i,t,hp,k,w){const S=v=>v*k,big=k>1,N=v=>Math.max(1,Math.round(v*(big?1:.4))),gh=big&&w.gh?w.gh:()=>0;
 // o que é alto fica no fundo do diorama, para não tampar a câmera
 const far=side=>{let p=hp(side);for(let j=0;j<12&&big;j++){if(p[1]<-6||(Math.hypot(p[0],p[1])>42&&p[1]<12))break;p=hp(side)}return p};
 const put=(geo,mat,n,side,o={})=>{const m=flInst(geo,mat,N(n),q=>{const[x,z]=(o.tall?far:hp)(side);const s=k*rr(...(o.s||[.8,1.2]));q.position.set(x,o.y0!=null?o.y0:gh(x,z)+(o.y||0)*k,z);const tl=o.tilt||0;q.rotation.set(rr(-tl,tl),rnd()*TAU,rr(-tl,tl));q.scale.set(s,s*(o.sy?rr(...o.sy):1),s);return o.tint?any(o.tint):'#ffffff'},!!o.sh);t.add(m);return m};
 const at=(side,y0,y1)=>()=>{const[x,z]=hp(side);return[x,rr(y0,y1)*k,z]};
 const leaf=flMat({bend:.0008,ds:1}),soft=flMat({bend:.3,ds:1}),hard=flMat({flat:1,rough:.95,ds:1});
 if(i===0){// Selva dos Gigantes | Estepe Dourada
  put(flG('selva',()=>flTree({h:18,r:1.3,roots:6,rootR:4.2,rootH:2.8,br:4,brY:.6,brL:6,leaf:['#16482a','#4f9a4a'],cl:3,cr:3.4,vines:5,vineGlow:'#d8ff8a'})),leaf,9,0,{tall:1,s:[.75,1.2],sh:1});
  put(flG('selva2',()=>flTree({h:9,r:.55,roots:4,rootR:1.6,rootH:1.2,br:3,brL:3,leaf:['#1f5a32','#7ab85a'],cl:2,cr:2,lean:1.2})),leaf,12,0,{tall:1,s:[.7,1.2],sh:1});
  put(flG('feto',()=>flMerge(flFern(9,2.4,'#1f5a2a','#8acb5a'))),soft,80,0,{s:[.6,1.5]});
  put(flG('arbusto',()=>flMerge([0,1,2,3].map(j=>[flBlob(flR(.8,1.2),1,.25,.8),(c,x,y,z,ny)=>c.set('#2a6a36').lerp(C('#6aa84a'),clamp(ny*.5+.5,0,1)),flMx([flR(-.8,.8),.5,flR(-.8,.8)])]))),leaf,34,0,{s:[.45,.9]});
  put(flG('pedraMusgo',()=>flMerge(flRock({c0:'#5a5a52',c1:'#8a8a7a',moss:'#4a8a3a'}))),hard,16,0,{s:[.8,2.2],y:-.2});
  put(flG('tronco',()=>{const P=[[flLimb([[-3,.5,0],[0,.6,.3],[3,.45,0]],.7,.55,8,9,flBark('#5b4334','#3a2a20'))]];for(let j=0;j<6;j++)P.push([new THREE.CylinderGeometry(.45,.45,.08,10,1,false,0,PI),'#e8c890',flMx([flR(-2.5,2.5),flR(.6,1),.6],[0,PI/2,0]),.0]);for(let j=0;j<5;j++)P.push(...flShroom({h:.35,cr:.18,c0:'#7affb0',gc:1.2,gg:.6}).map(flAt(flMx([flR(-2.5,2.5),1.1,flR(-.3,.3)]))));return flMerge(P)}),hard,4,0,{s:[.9,1.3]});
  put(flG('cogBrilho',()=>flMerge([0,1,2,3].flatMap(j=>flShroom({h:flR(.3,.7),cr:flR(.12,.25),c0:'#3affc0',c1:'#c8ffe8',gc:1,gg:.8,gsp:1.4,spots:3}).map(flAt(flMx([flR(-.4,.4),0,flR(-.4,.4)])))))),hard,30,0,{s:[.8,1.6]});
  put(flG('capimDourado',()=>flMerge(flGrass(9,1.4,'#8a7a2a','#f2d27a',{seed:.4,seedC:'#fff0b0'}))),soft,big?620:500,1,{s:[.7,1.4],tint:['#ffffff','#fff2d8','#f0f8d8']});
  put(flG('florCampo',()=>flMerge([0,1,2,3,4].flatMap(j=>{const P=flFlower({n:5,h:flR(.5,.9),c0:'#ffffff',c1:['#c890ff','#ffe066','#ff8fb1'][j%3],pl:.16});return P.map(flAt(flMx([flR(-.5,.5),0,flR(-.5,.5)])))}))),soft,100,1,{s:[.9,1.4]});
  put(flG('acacia',()=>flTree({h:8,r:.45,br:3,brY:.7,brL:3.4,brUp:.25,leaf:['#5a6a2a','#a8b85a'],cl:3,cr:2,sy:.35,lean:.8,bark:'#6a5440',bark2:'#4a3a2a'})),leaf,7,1,{tall:1,s:[.9,1.3],sh:1});
  put(flG('menir',()=>flMerge(flRock({c0:'#7a6a52',c1:'#b8a88a',j:.18,sy:1}).map(p=>(p[2]=flMx([0,2.6,0],[0,0,0],[1,3,.8]),p)))),hard,9,1,{tall:1,s:[.8,1.3],tilt:.25,sh:1});
  put(flG('pedra',()=>flMerge(flRock({c0:'#8a7a5a',c1:'#c8b890'}))),hard,12,1,{s:[.6,1.8],y:-.1});
  flDrift(t,w,N(70),at(0,.5,6),()=>rnd()<.7?'#d8ff6a':'#9affd0',.5*k,{amp:.8,bob:.6,sw:.7,blink:2.2});
  flDrift(t,w,N(50),at(0,1,14),'#7ab85a',.35*k,{vy:-.8,y0:0,y1:14*k,amp:1.2,sw:1.1,op:.7});
  flFlyers(t,w,N(14),at(0,1,4),{c0:'#ff8a2a',c1:'#ffd36b',tint:['#ffffff','#7fd8ff','#ff9ad0'],r0:1,r1:3,size:.35*k});
  flFlyers(t,w,N(8),at(1,14,22),{kind:'bird',c0:'#3a2a22',c1:'#8a6a4a',r0:6,r1:14,sp:.35,size:.9*k});
  flDrift(t,w,N(80),at(1,.5,5),'#fff2b0',.3*k,{amp:1.5,sw:.4,bob:.8,op:.6})}
 if(i===1){// Floresta Alagada | Cânions de Arenito
  const wy=.25,wt=new THREE.Mesh(new THREE.CircleGeometry(S(33),48,0,PI),std('#2a5a4a',{transparent:true,opacity:.78,roughness:.08,metalness:.1}));wt.rotation.x=-PI/2;wt.position.y=wy;if(big)wt.rotation.z=PI/2;t.add(wt);
  put(flG('mangue',()=>flTree({h:11,r:.6,roots:9,rootR:3.2,rootH:3.6,br:4,brL:3.4,leaf:['#6a1a1a','#d8483a'],cl:3,cr:2.4,vines:4,vineC:'#5a6a4a',vineC2:'#8a9a6a'})),leaf,13,0,{tall:1,s:[.8,1.2],sh:1,y:-.6});
  put(flG('junco',()=>{const P=[];for(let j=0;j<7;j++){const x=flR(-.4,.4),z=flR(-.4,.4),h=flR(1.4,2.4),a=flR(0,TAU);P.push([flRib([[x,0,z],[x+.05,h*.6,z],[x+.12,h,z]],[Math.cos(a),0,Math.sin(a)],[.05,.04,.005],flCol('#3a5a2a','#8aa85a'))]);if(j<3)P.push([new THREE.CylinderGeometry(.07,.07,.38,6).translate(x+.08,h*.82,z),'#5a3a22'])}return flMerge(P)}),soft,120,0,{s:[.8,1.3],y0:0});
  const pad=()=>[new THREE.CircleGeometry(.6,14,.35,TAU-.35).rotateX(-PI/2),(c,x,y,z)=>c.set('#2f6a3a').lerp(C('#6aa84a'),Math.hypot(x,z)/.6)];
  put(flG('vitoria',()=>flMerge([pad()])),flMat({ds:1}),50,0,{s:[.8,1.8],y0:wy+.02});put(flG('vitoriaFlor',()=>flMerge([pad(),...flFlower({n:7,h:.12,c0:'#ffffff',c1:'#ff9ad0',pl:.22,cup:.25,pg:.25,cg:.6})])),flMat({ds:1,gi:1.2}),18,0,{s:[.9,1.6],y0:wy+.02});
  put(flG('tronco2',()=>flMerge([[flLimb([[-3,0,0],[0,.1,.4],[3,0,0]],.5,.4,8,8,flBark('#4a3a2a','#2a2018'))],[flBlob(.4,0,.2,.5),'#4a7a3a',flMx([-.5,.4,0])]])),hard,5,0,{y0:wy});
  flDrift(t,w,N(40),at(0,.5,4),'#c8ffd0',.45*k,{amp:1,bob:.5,sw:.6,blink:1.8});
  flDrift(t,w,N(36),at(0,.4,1.5),'#cfe8e0',6*k,{amp:2,sw:.15,op:.16});
  flFish(t,w,N(18),()=>{const[x,z]=hp(0);return[x,wy-.5,z]},{c0:'#c84a2a',c1:'#ffe0c0',k});
  flFlyers(t,w,N(14),at(0,.8,3),{c0:'#2affd0',c1:'#7fd8ff',g:.6,r0:1,r1:4,sp:1.6,size:.4*k});
  put(flG('mesa',()=>{const g=new THREE.CylinderGeometry(1,1.25,1,12,10);g.translate(0,.5,0);const p=g.attributes.position;for(let j=0;j<p.count;j++){const x=p.getX(j),y=p.getY(j),z=p.getZ(j),a=Math.atan2(z,x),q=1+(fbm(a*2+5,y*3,3)-.5)*.5-Math.sin(y*PI)*.18;p.setXYZ(j,x*q,y,z*q)}g.computeVertexNormals();const B=['#c06a3e','#e8a874','#9a4a2a','#f0c890','#b85a32'].map(C);return flMerge([[g,(c,x,y,z)=>c.copy(B[Math.floor(y*9+fbm(x*2,z*2,2)*1.5)%5])]])}),hard,26,1,{tall:1,s:[3,5.5],sy:[1.2,3.2],sh:1});
  put(flG('cacto',()=>{const P=[],cf=flCol('#2f6a4a','#6aa87a');P.push([flLimb([[0,0,0],[0,1.4,0],[0,2.6,0]],.28,.22,6,10,cf)]);[1,-1].forEach(s=>{const y=flR(.8,1.5);P.push([flLimb([[0,y,0],[s*.6,y+.1,0],[s*.7,y+.9,0]],.17,.14,6,8,cf)]);P.push([flBlob(.1,0,0),'#ff4a6a',flMx([s*.7,y+.95,0]),1])});P.push([flBlob(.13,0,0),'#ffb0c0',flMx([0,2.7,0]),1]);return flMerge(P)}),hard,30,1,{s:[.7,1.4]});
  put(flG('arbustoSeco',()=>{const P=[];flBranchy(P,[0,0,0],[0,1,0],.7,.06,3,{n:3,spread:.9,bc:flCol('#5a4030','#8a6a4a'),rad:4});return flMerge(P)}),hard,50,1,{s:[.8,1.6]});
  flFlyers(t,w,N(6),at(1,18,26),{kind:'bird',c0:'#2a2420',c1:'#5a4a40',r0:8,r1:16,sp:.25,size:1.3*k});
  flDrift(t,w,N(70),at(1,.3,3),'#e8a874',.6*k,{amp:2.5,sw:.5,op:.45})}
 if(i===2){// Planalto Rosado | Bosque dos Cogumelos
  put(flG('coralArv',()=>{const P=[];flBranchy(P,[0,0,0],[0,1,0],3,.35,4,{n:2,spread:.75,up:.4,bc:flCol('#c8508a','#f2a0c8'),tip:(P2,e)=>P2.push([flBlob(.35,1,.2),'#ffd0ea',flMx(e),.5])});return flMerge(P)}),flMat({bend:.003}),18,0,{tall:1,s:[.8,1.4],sh:1});
  put(flG('espiral',()=>{const pp=[];for(let j=0;j<=14;j++){const u=j/14,a=u*PI*2.2,r=.6*(1-u*.8);pp.push([u<.5?0:Math.sin(a)*r*.1,u<.5?u*2.6:1.3+Math.cos(a)*r+.6*(1-u),u<.5?0:(1-Math.cos(a))*r*.6])}return flMerge([[flLimb(pp,.09,.05,20,6,flCol('#6a3a7a','#f29cc6'))],[flBlob(.12,0,0),'#ffe0f4',flMx(pp[14]),.8]])}),flMat({bend:.08}),45,0,{s:[.7,1.4]});
  put(flG('capimRosa',()=>flMerge(flGrass(8,1,'#8a3a6a','#ffb8dc'))),soft,big?320:260,0,{s:[.7,1.3]});
  put(flG('baiacu',()=>flMerge([[flBlob(.5,1,.1),'#ffd0ea',flMx([0,.6,0]),.35],[flLimb([[0,0,0],[0,.4,0]],.06,.05,2,5),'#a8508a']])),hard,26,0,{s:[.6,1.4]});
  w.float=w.float||[];const fcr=flG('crisRosa',()=>flMerge(flCrys({n:5,h:2,c0:'#a8508a',c1:'#ffd0ea',g:.5}))),frt=flG('raizPend',()=>{const P=[];for(let q=0;q<6;q++){const x=flR(-1,1),z=flR(-1,1),L=flR(2,5);P.push([flLimb([[x,0,z],[x+flR(-.4,.4),-L*.5,z],[x,-L,z]],.12,.03,5,4,flCol('#6a4a5a','#3a2a3a'))])}return flMerge(P)}),fm1=flMat({rough:.2}),fm2=flMat({ds:1});
  for(let j=0;j<5;j++){const[x,z]=far(0);const r=group(t,[x,S(rr(9,14)),z]);r.add(mesh(new THREE.DodecahedronGeometry(S(rr(2,3.5)),0),std('#8a6a8a',{flatShading:true}),null));const c=new THREE.Mesh(fcr,fm1);c.scale.setScalar(k);c.position.y=S(1.4);r.add(c);const rt=new THREE.Mesh(frt,fm2);rt.scale.setScalar(k);rt.position.y=-S(1.5);r.add(rt);w.float.push(r)}
  put(flG('cogGigante',()=>flMerge(flShroom({h:9,cr:4,cap:.45,sr:.7,c0:'#1a6a8a',c1:'#7ff0ff',gc:.55,gill:'#bff8ff',gg:1.1,spots:10,spot:'#e8ffff',gsp:1.4}))),flMat({rough:.6,gi:1.4,ds:1}),14,1,{tall:1,s:[.7,1.3],sh:1});
  const cm=flMat({gi:1.6,ds:1});put(flG('cogTufo',()=>flMerge([0,1,2,3,4].flatMap(j=>flShroom({h:flR(.4,1.2),cr:flR(.2,.45),c0:['#2affd0','#7dffb0','#a78bfa'][j%3],c1:'#ffffff',gc:1,gg:.6,spots:2,gsp:1.5}).map(flAt(flMx([flR(-.6,.6),0,flR(-.6,.6)])))))),cm,90,1,{s:[.8,1.6]});
  put(flG('prateleira',()=>{const P=[[flLimb([[0,0,0],[.1,1.6,0],[0,3,0]],.5,.4,5,9,flBark('#4a3a4a','#2a2030'))]];for(let j=0;j<7;j++){const a=flR(0,TAU),y=flR(.6,2.8);P.push([new THREE.CylinderGeometry(.55,.55,.07,10,1,false,0,PI).rotateY(-a+PI/2),'#ffb86a',flMx([Math.cos(a)*.42,y,Math.sin(a)*.42]),.5])}return flMerge(P)}),hard,12,1,{s:[.8,1.3]});
  put(flG('musgoLuz',()=>flMerge([[flBlob(1,1,.2,.18),'#2a8a7a',null,.25]])),flMat({gi:1}),40,1,{s:[.8,2],y:-.05});
  (w.fx=w.fx||[]).push((dt,now)=>{cm.userData.U.uGI.value=1.3+.5*Math.sin(now*1.1)});
  flDrift(t,w,N(150),at(1,0,10),()=>rnd()<.6?'#7ff0ff':'#b0ffd0',.4*k,{vy:.5,y0:0,y1:12*k,amp:.8,sw:.5});
  flDrift(t,w,N(80),at(0,1,12),'#ffc0e0',.45*k,{vy:-.6,y0:0,y1:12*k,amp:1.4,sw:1,op:.8});
  flFlyers(t,w,N(14),at(0,1,5),{c0:'#ffffff',c1:'#ffb8dc',tint:['#ffffff','#e8d0ff'],r0:1,r1:3,size:.4*k})}
 if(i===3){// Mar Interior | Picos do Silêncio
  const wy=S(2.2)*(big?.3:1),wt=new THREE.Mesh(new THREE.CircleGeometry(S(33),48,0,PI),std('#38b4e8',{transparent:true,opacity:.5,roughness:.05,metalness:.1,emissive:'#0a4f7a',emissiveIntensity:.5}));wt.rotation.x=-PI/2;wt.position.y=wy;if(big)wt.rotation.z=PI/2;t.add(wt);
  put(flG('alga',()=>{const P=[];for(let j=0;j<3;j++){const x=flR(-.3,.3),z=flR(-.3,.3),h=flR(2.5,4),pp=[],W=[];for(let q=0;q<=8;q++){const u=q/8;pp.push([x+Math.sin(u*9+j)*.15,u*h,z]);W.push(.22*(1-u*.6))}P.push([flRib(pp,[1,0,0],W,flCol('#2a4a1a','#9ac84a'))])}return flMerge(P)}),flMat({bend:.08,sp:.7,ds:1}),60,0,{s:[.5,.8]});
  put(flG('recife',()=>{const P=[];flBranchy(P,[0,0,0],[0,1,0],.8,.12,3,{n:3,spread:.9,up:.2,bc:(c,u)=>c.set('#ff8fb1').lerp(C('#ffe0c0'),u),gB:.15});return flMerge(P)}),hard,40,0,{s:[.6,1.3],tint:['#ffffff','#a0f0ff','#ffe066','#c8a0ff'],y:-.3});
  put(flG('anemona',()=>{const P=[[new THREE.CylinderGeometry(.25,.3,.4,10).translate(0,.2,0),'#7a3a8a']];for(let j=0;j<12;j++){const a=j/12*TAU;P.push([flLimb([[Math.cos(a)*.2,.4,Math.sin(a)*.2],[Math.cos(a)*.4,.7,Math.sin(a)*.4],[Math.cos(a)*.55,.8,Math.sin(a)*.55]],.04,.02,4,4),'#ffb0f0',null,.8])}return flMerge(P)}),flMat({bend:.6,sp:1}),30,0,{s:[.7,1.4]});
  put(flG('rochaMar',()=>flMerge([...flRock({c0:'#3a4a5a',c1:'#7a8a9a',j:.25,sy:1}).map(p=>(p[2]=flMx([0,3,0],[0,0,0],[1.4,3.4,1.2]),p)),[flBlob(1,1,.2,.25),'#4a8a5a',flMx([0,6.4,0],[0,0,0],[1.3,1,1.1])]])),hard,8,0,{tall:1,s:[.9,1.6],sh:1});
  flFish(t,w,N(30),()=>{const[x,z]=hp(0);return[x,wy-rr(.4,1.2),z]},{c0:'#ffd36b',c1:'#ffffff',k,r0:2,r1:5});
  flFish(t,w,N(10),()=>{const[x,z]=hp(0);return[x,wy-rr(.5,1),z]},{c0:'#2a6a9a',c1:'#7fd8ff',k:k*1.6,g:.8});
  flDrift(t,w,N(60),at(0,0,1),'#dff6ff',.35*k,{vy:.6,y0:0,y1:wy,amp:.3,sw:2});
  put(flG('pinheiro',()=>{const P=[[flLimb([[0,0,0],[0,9,0]],.3,.1,3,6),'#3a2a20']],G=C('#1f4a3a'),Wt=C('#f4faff');for(let j=0;j<5;j++){const u=j/5,r=2.6*(1-u*.75),y=1.2+u*6.6,hh=2.6;const g=new THREE.ConeGeometry(r,hh,10,2);g.translate(0,y+hh/2,0);P.push([g,(c,x,yy,z)=>c.copy((yy-y)/hh>.5||fbm(x*2,z*2,2)>.62?Wt:G)])}return flMerge(P)}),leaf,30,1,{tall:1,s:[.7,1.3],sh:1});
  put(flG('agulhaGelo',()=>flMerge(flCrys({n:6,h:9,c0:'#a8d8f0',c1:'#f4fcff',g:.18}))),flMat({rough:.15,metal:.1,gi:1.2}),22,1,{tall:1,s:[.7,1.4],sh:1});
  put(flG('neve',()=>flMerge([[flBlob(1,1,.15,.35),'#f4faff']])),hard,22,1,{s:[1,2.6],y:-.1});
  flDrift(t,w,N(240),at(1,0,24),'#ffffff',.45*k,{vy:-1.2,y0:0,y1:24*k,amp:1,sw:.6,op:.9})}
 if(i===4){// Vale das Carcaças | Campo de Ossos Brancos
  put(flG('esqueleto',()=>{const P=[],L=16,sp=[];for(let j=0;j<=8;j++){const u=j/8;sp.push([-L/2+u*L,1+Math.sin(u*PI)*L*.14,Math.sin(u*5)*.4])}P.push([flLimb(sp,.4,.18,24,6,flBone)]);
   for(let j=1;j<8;j++){const u=.2+j/8*.6,x=-L/2+u*L,y=1+Math.sin(u*PI)*L*.14,R=L*.17*Math.sin(u*PI*.9+.2);[1,-1].forEach(s=>P.push([flLimb([[x,y,0],[x+.3,y+R*.25,s*R*.8],[x+.7,y-R*.5,s*R*1.05],[x+1,-.3,s*R*.75]],.22,.1,8,5,flBone)]))}
   const hx=L/2+1.4;P.push([flBlob(1.6,1,.15,.7),'#e8dfc8',flMx([hx,1.6,0],[0,0,-.25],[1.6,1,1])]);[1,-1].forEach(s=>{P.push([flBlob(.4,0,0),'#1a1410',flMx([hx+.6,2,s*.7])]);P.push([flLimb([[hx-.6,2.4,s*.8],[hx-1.6,3.6,s*1.6],[hx-3,3.4,s*2]],.35,.05,8,6,flCol('#d8cfb8','#6a5a48'))])});return flMerge(P)}),hard,4,0,{tall:1,s:[.8,1.4],sh:1});
  put(flG('arvMorta',()=>{const P=[];flBranchy(P,[0,0,0],[0,1,0],3,.35,4,{n:2,spread:1.1,up:-.1,dec:.7,bc:flBark('#3a3438','#5a5258')});return flMerge(P)}),hard,14,0,{tall:1,s:[.8,1.4],sh:1});
  put(flG('poçoAcido',()=>flMerge([[new THREE.CircleGeometry(1,20).rotateX(-PI/2),'#7aff3a',null,1],[new THREE.TorusGeometry(1,.12,5,20).rotateX(PI/2),'#3a4a2a']])),flMat({gi:1.3}),7,0,{s:[1.5,3],y:.05});
  put(flG('espinho',()=>{const P=[];for(let j=0;j<5;j++){const a=flR(0,TAU),h=flR(1,2.2);P.push([flLimb([[0,0,0],[Math.cos(a)*.3,h*.6,Math.sin(a)*.3],[Math.cos(a)*.7,h,Math.sin(a)*.7]],.1,.01,5,5,flBone)])}return flMerge(P)}),hard,30,0,{s:[.7,1.4]});
  flDrift(t,w,N(140),at(0,.3,6),'#9adf6a',2.4*k,{vy:.25,y0:0,y1:7*k,amp:1.5,sw:.3,op:.3});
  put(flG('femur',()=>flMerge([[flLimb([[-1,0,0],[0,.05,0],[1,0,0]],.12,.12,4,6,flBone)],[flBlob(.22,0,.1),'#efe6d0',flMx([-1.05,0,0])],[flBlob(.22,0,.1),'#efe6d0',flMx([1.05,0,0])]])),hard,100,1,{s:[.6,1.4],y:.1});
  put(flG('cranio',()=>flMerge([[flBlob(.5,1,.12,.75),'#efe6d0'],[flBlob(.14,0,0),'#1a1410',flMx([.3,.08,.18])],[flBlob(.14,0,0),'#1a1410',flMx([.3,.08,-.18])]])),hard,24,1,{s:[.7,1.6],y:.15});
  put(flG('costela',()=>flMerge([[flLimb([[0,0,0],[.4,1.6,0],[1.2,2.6,0]],.15,.05,8,5,flBone)]])),hard,40,1,{s:[.8,1.6]});
  put(flG('florPalida',()=>flMerge(flFlower({n:6,h:.7,c0:'#f4f0ff',c1:'#cfe0ff',pl:.2,cup:.2,pg:.35,ctr:'#bfefff',cg:1.2,stemC:'#8a8a9a'}))),flMat({bend:.3,ds:1,gi:1.4}),70,1,{s:[.8,1.4]});
  flFlyers(t,w,N(14),at(1,1,4),{c0:'#e8e0d0',c1:'#ffffff',g:.3,r0:1,r1:3,sp:.8,size:.45*k});
  flDrift(t,w,N(80),at(1,0,14),'#d8d0c8',.35*k,{vy:-.4,y0:0,y1:14*k,amp:1,sw:.5,op:.6})}
 if(i===5){// Fornalha de Cristal | Santuário Ardente
  const lava=new THREE.Mesh(new THREE.CircleGeometry(S(33),48,0,PI),glowM('#ff5a1f',1.6));lava.rotation.x=-PI/2;lava.position.y=.15;if(big)lava.rotation.z=PI/2;t.add(lava);
  put(flG('basalto',()=>{const P=[];for(let j=0;j<7;j++){const h=flR(1.5,5),r=flR(.5,.8),x=flR(-1.4,1.4),z=flR(-1.4,1.4);P.push([new THREE.CylinderGeometry(r,r,h,6).translate(x,h/2,z),(c,xx,y)=>c.set('#1e1a1c').lerp(C('#3a3236'),y/h)],[new THREE.CylinderGeometry(r*.92,r*.92,.08,6).translate(x,h+.02,z),'#ff7a2a',null,1.2])}return flMerge(P)}),flMat({flat:1,rough:.9,gi:1.3}),24,0,{tall:1,s:[.8,1.6],sh:1});
  put(flG('elisita',()=>flMerge(flCrys({n:7,h:6,c0:'#c84aa8',c1:'#ffe6ff',g:.7}))),flMat({rough:.1,gi:1.6}),18,0,{tall:1,s:[.6,1.3],sh:1});
  put(flG('lasca',()=>flMerge(flCrys({n:3,h:1.2,c0:'#ff7ad9',c1:'#fff0ff',g:.9}))),flMat({rough:.1,gi:1.6}),50,0,{s:[.6,1.4]});
  flDrift(t,w,N(170),at(0,0,10),()=>rnd()<.7?'#ffb347':'#ff5a1f',.45*k,{vy:1.4,y0:0,y1:16*k,amp:.8,sw:1.4});
  const tp=group(t,big?[S(14),0,0]:[0,0,15]);if(big)tp.rotation.y=-PI/2;[0,1,2].forEach(j=>tp.add(mesh(new THREE.BoxGeometry(22-j*5,1,10-j*2),std('#6b5a4a'),[0,.5+j,-j*1.5])));
  const lab=new THREE.Mesh(new THREE.RingGeometry(3,6,48,3),std('#c8a670',{emissive:'#ff9a3c',emissiveIntensity:.4}));lab.rotation.x=-PI/2;lab.position.set(-12,.12,4);tp.add(lab);
  w.flames=w.flames||[];for(let j=0;j<8;j++){const x=-10+j%4*6.6,z=j<4?-3:3;tp.add(mesh(new THREE.CylinderGeometry(.8,1,8,10),std('#8a7560'),[x,4,z]));const f=mesh(new THREE.ConeGeometry(1,3.2,12),glowM('#ffb347',3),[x,9.5,z],false);tp.add(f);w.flames.push(f)}
  put(flG('lirioFogo',()=>flMerge([0,1,2].flatMap(j=>flFlower({n:6,h:flR(.6,1.1),c0:'#ff3a1a',c1:'#ffd36b',pl:.22,cup:.35,pg:.8,ctr:'#fff0a0',cg:1.5,stemC:'#2a1a14'}).map(flAt(flMx([flR(-.4,.4),0,flR(-.4,.4)])))))),flMat({bend:.3,ds:1,gi:1.5}),60,1,{s:[.8,1.4]});
  put(flG('carvao',()=>{const P=[];flBranchy(P,[0,0,0],[0,1,0],.9,.09,3,{n:2,spread:1,bc:flCol('#1a1414','#3a2a26'),tip:(P2,e)=>P2.push([flBlob(.06,0,0),'#ff7a2a',flMx(e),1.5])});return flMerge(P)}),flMat({gi:1.4}),30,1,{s:[.8,1.5]});
  flDrift(t,w,N(90),at(1,0,12),'#8a8080',.35*k,{vy:-.3,y0:0,y1:12*k,amp:1.2,sw:.4,op:.55});
  flDrift(t,w,N(60),at(1,0,8),'#ffb347',.4*k,{vy:1,y0:0,y1:12*k,amp:.6,sw:1.2})}
 if(i===6){// Mosaico de biomas | Campo de Flores Brancas
  if(['selva2','coralArv','cogGigante','elisita','agulhaGelo','pinheiro','capimDourado','capimRosa','cogTufo','esqueleto'].some(x=>!FLG[x]))[0,2,3,4,5].forEach(j=>biome(j,new THREE.Group(),hp,1,{}));
  put(flG('selva2',()=>null),leaf,6,0,{tall:1,s:[.6,.9],sh:1});put(flG('coralArv',()=>null),flMat({bend:.003}),6,0,{tall:1,s:[.6,1]});put(flG('cogGigante',()=>null),flMat({rough:.6,gi:1.4,ds:1}),5,0,{tall:1,s:[.4,.7]});
  put(flG('elisita',()=>null),flMat({rough:.1,gi:1.6}),6,0,{s:[.5,.9]});put(flG('agulhaGelo',()=>null),flMat({rough:.15,gi:1.2}),5,0,{s:[.4,.7]});put(flG('pinheiro',()=>null),leaf,5,0,{s:[.5,.8]});
  put(flG('capimDourado',()=>null),soft,120,0,{s:[.6,1.1]});put(flG('capimRosa',()=>null),soft,100,0,{s:[.6,1.1]});put(flG('cogTufo',()=>null),flMat({gi:1.6}),30,0,{s:[.6,1.2]});put(flG('esqueleto',()=>null),hard,1,0,{s:[.4,.5]});
  put(flG('florBranca',()=>flMerge([0,1,2,3].flatMap(j=>flFlower({n:7,h:flR(.4,.8),c0:'#ffffff',c1:'#e8f8ff',pl:.2,cup:.12,pg:.3,ctr:'#dff6ff',cg:1.6}).map(flAt(flMx([flR(-.6,.6),0,flR(-.6,.6)])))))),flMat({bend:.25,ds:1,gi:1.3}),big?520:420,1,{s:[.8,1.4]});
  flDrift(t,w,N(140),at(1,0,10),()=>rnd()<.7?'#ffffff':'#bfefff',.4*k,{vy:.3,y0:0,y1:14*k,amp:.6,sw:.4});
  flDrift(t,w,N(60),at(0,.5,6),()=>any(['#d8ff6a','#7ff0ff','#ffb347','#ffc0e0']),.45*k,{amp:1,bob:.6,sw:.6,blink:1.5})}
}
