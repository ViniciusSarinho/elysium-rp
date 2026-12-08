/* Bestiário vivo de Érebo.
   Cada criatura é esculpida como um corpo contínuo (um tubo com ossos que dobra de verdade),
   com pele texturizada (escama, pelo, couro, quitina, casca, osso) e um comportamento próprio.
   As montagens genéricas de fauna.js continuam valendo para quem não tem ficha aqui. */

const BX={tex:{},wt:{}};
const bxR=(a,b)=>a+(b-a)*Math.random();
function bxWrap(W,H,x,y,r,f){for(const dx of[-W,0,W])for(const dy of[-H,0,H]){const X=x+dx,Y=y+dy;if(X>-r&&X<W+r&&Y>-r&&Y<H+r)f(X,Y)}}

/* ---------- texturas de pele (cinza, tingidas pela cor do vértice) ---------- */
function bxTex(kind){if(BX.tex[kind])return BX.tex[kind];
 const t=canvasTex(256,256,(g,W,H)=>{const R=Math.random;const dark=kind==='fenda'||kind==='pintas';
  g.fillStyle=dark?'#000':'#cfcfcf';g.fillRect(0,0,W,H);
  if(!dark)for(let i=0;i<2600;i++){const v=165+R()*80|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(R()*W,R()*H,1+R()*2,1+R()*2)}
  if(kind==='escama'){for(let row=0;row<16;row++)for(let c=0;c<8;c++){const x=c*32+(row%2)*16,y=row*16;bxWrap(W,H,x,y,20,(X,Y)=>{const gr=g.createRadialGradient(X,Y-5,1,X,Y-1,17);gr.addColorStop(0,'#ffffff');gr.addColorStop(.6,'#c2c2c2');gr.addColorStop(1,'#4e4e4e');g.fillStyle=gr;g.beginPath();g.ellipse(X,Y,15.5,13,0,0,PI);g.fill()})}}
  if(kind==='pelo'){for(let i=0;i<5200;i++){const x=R()*W,y=R()*H,l=5+R()*12,a=(R()-.5)*.5,v=R()<.5?90+R()*60|0:200+R()*55|0;g.strokeStyle=`rgba(${v},${v},${v},.8)`;g.lineWidth=1+R();bxWrap(W,H,x,y,l,(X,Y)=>{g.beginPath();g.moveTo(X,Y);g.lineTo(X+Math.cos(a)*l,Y+Math.sin(a)*l);g.stroke()})}}
  if(kind==='couro'){for(let i=0;i<180;i++){const x=R()*W,y=R()*H,r=6+R()*22,v=R()<.5?120:230;bxWrap(W,H,x,y,r,(X,Y)=>{const gr=g.createRadialGradient(X,Y,0,X,Y,r);gr.addColorStop(0,`rgba(${v},${v},${v},.35)`);gr.addColorStop(1,`rgba(${v},${v},${v},0)`);g.fillStyle=gr;g.fillRect(X-r,Y-r,r*2,r*2)})}
   g.strokeStyle='rgba(60,60,60,.55)';for(let i=0;i<90;i++){const x=R()*W,y=R()*H;g.lineWidth=.6+R()*1.4;bxWrap(W,H,x,y,30,(X,Y)=>{g.beginPath();g.moveTo(X,Y);g.bezierCurveTo(X+R()*20-10,Y+R()*20-10,X+R()*30-15,Y+R()*30-15,X+R()*36-18,Y+R()*36-18);g.stroke()})}}
  if(kind==='quitina'){for(let x=0;x<W;x+=32){const gr=g.createLinearGradient(x,0,x+32,0);gr.addColorStop(0,'#5a5a5a');gr.addColorStop(.12,'#f2f2f2');gr.addColorStop(.7,'#c8c8c8');gr.addColorStop(1,'#8a8a8a');g.fillStyle=gr;g.fillRect(x,0,32,H)}
   for(let i=0;i<500;i++){g.fillStyle=`rgba(70,70,70,${R()*.5})`;g.beginPath();g.arc(R()*W,R()*H,R()*1.8,0,TAU);g.fill()}}
  if(kind==='casca'){for(let i=0;i<70;i++){let x=R()*W,y=R()*H;g.strokeStyle=`rgba(40,40,40,${.4+R()*.5})`;g.lineWidth=1+R()*3;g.beginPath();g.moveTo(x,y);for(let k=0;k<8;k++){x+=6+R()*10;y+=(R()-.5)*8;g.lineTo(x%W,y)}g.stroke()}
   for(let i=0;i<40;i++){g.fillStyle='rgba(230,230,230,.4)';g.fillRect(R()*W,R()*H,10+R()*20,2+R()*3)}}
  if(kind==='osso'){g.fillStyle='#ececec';g.fillRect(0,0,W,H);for(let i=0;i<1500;i++){const v=200+R()*55|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(R()*W,R()*H,2,2)}
   g.strokeStyle='rgba(70,60,50,.6)';for(let i=0;i<30;i++){let x=R()*W,y=R()*H;g.lineWidth=.5+R();g.beginPath();g.moveTo(x,y);for(let k=0;k<10;k++){x+=(R()-.5)*14;y+=(R()-.5)*14;g.lineTo(x,y)}g.stroke()}
   for(let i=0;i<120;i++){g.fillStyle='rgba(90,80,70,.5)';g.beginPath();g.arc(R()*W,R()*H,R()*1.5,0,TAU);g.fill()}}
  if(kind==='pena'){for(let row=0;row<16;row++)for(let c=0;c<10;c++){const x=c*25.6+(row%2)*12.8,y=row*16;bxWrap(W,H,x,y,24,(X,Y)=>{const gr=g.createLinearGradient(X-14,Y,X+8,Y);gr.addColorStop(0,'#6a6a6a');gr.addColorStop(1,'#ffffff');g.fillStyle=gr;g.beginPath();g.moveTo(X-16,Y-8);g.quadraticCurveTo(X+10,Y-9,X+12,Y);g.quadraticCurveTo(X+10,Y+9,X-16,Y+8);g.fill();g.strokeStyle='rgba(80,80,80,.6)';g.lineWidth=1;g.beginPath();g.moveTo(X-16,Y);g.lineTo(X+10,Y);g.stroke()})}}
  if(kind==='pedra'){for(let i=0;i<260;i++){const x=R()*W,y=R()*H,r=4+R()*18,v=110+R()*140|0;g.fillStyle=`rgba(${v},${v},${v},.45)`;bxWrap(W,H,x,y,r,(X,Y)=>{g.beginPath();g.arc(X,Y,r,0,TAU);g.fill()})}}
  if(kind==='fenda'){g.strokeStyle='#fff';for(let i=0;i<34;i++){let x=R()*W,y=R()*H;g.lineWidth=1.5+R()*3.5;g.shadowColor='#fff';g.shadowBlur=6;g.beginPath();g.moveTo(x,y);for(let k=0;k<7;k++){x+=(R()-.5)*40;y+=(R()-.5)*40;g.lineTo(x,y)}g.stroke()}}
  if(kind==='pintas'){for(let i=0;i<70;i++){const x=R()*W,y=R()*H,r=3+R()*7;bxWrap(W,H,x,y,r*2,(X,Y)=>{const gr=g.createRadialGradient(X,Y,0,X,Y,r*1.6);gr.addColorStop(0,'#fff');gr.addColorStop(.5,'#bbb');gr.addColorStop(1,'#000');g.fillStyle=gr;g.beginPath();g.arc(X,Y,r*1.6,0,TAU);g.fill()})}}
 });t.wrapS=t.wrapT=THREE.RepeatWrapping;BX.tex[kind]=t;return t}

/* material de pele: vc = usa a cor do vértice (corpos esculpidos); skin = acompanha os ossos */
function bxM(col,kind,o={}){const T=kind?bxTex(kind):null;
 const m=new THREE.MeshStandardMaterial({color:o.vc?'#ffffff':col,map:T,bumpMap:T,bumpScale:o.bump??.03,roughness:o.rough??.6,metalness:o.metal??0,vertexColors:!!o.vc,side:o.side||THREE.FrontSide,transparent:!!o.tr,opacity:o.op??1,depthWrite:o.dw??true});
 if(o.em){m.emissive=C(o.em);m.emissiveIntensity=o.ei??1;if(o.emk)m.emissiveMap=bxTex(o.emk)}
 m.skinning=!!o.skin;m.userData.tx=0;m.userData.noTx=1;return m}
const bxHorn=(col,o={})=>bxM(col,'osso',Object.assign({rough:.38,bump:.015},o));
const bxGlass=(col,em,o={})=>{const m=new THREE.MeshStandardMaterial(Object.assign({color:col,emissive:em||col,emissiveIntensity:.6,roughness:.08,metalness:.1,transparent:true,opacity:.78},o));m.userData.tx=0;m.userData.noTx=1;return m};

/* ---------- escultura: tubo com seção elíptica ao longo de uma curva ---------- */
function bxFrame(cv,t){const p=cv.getPoint(t),tg=cv.getTangent(t);const sd=V(0,0,0).crossVectors(tg,V(0,1,0));if(sd.lengthSq()<1e-4)sd.set(0,0,1);sd.normalize();const up=V(0,0,0).crossVectors(sd,tg).normalize();return{p,tg,sd,up}}
/* P: [[x,y,z,raio-lado,raio-alto],...]; o.top/o.belly: cor do dorso e da barriga; o.pat(cor,t,ângulo,comp): desenho */
function bxGeo(P,o={}){const N=P.length,n=o.n||Math.max(18,N*7),m=o.m||16;
 const cv=new THREE.CatmullRomCurve3(P.map(p=>V(p[0],p[1],p[2])));
 const R=t=>{const f=clamp(t,0,1)*(N-1),i=Math.min(N-2,Math.floor(f)),u=f-i,s=u*u*(3-2*u);return[lerp(P[i][3],P[i+1][3],s),lerp(P[i][4]??P[i][3],P[i+1][4]??P[i+1][3],s)]};
 const pos=[],col=[],uv=[],tt=[],idx=[];const top=C(o.top||'#888888'),bel=C(o.belly||o.top||'#aaaaaa'),cc=new THREE.Color();let L=0,prev=null;
 for(let i=0;i<=n;i++){const t=i/n,F=bxFrame(cv,t);if(prev)L+=F.p.distanceTo(prev);prev=F.p;const[rw,rh]=R(t);
  for(let j=0;j<=m;j++){const a=j/m*TAU,ca=Math.cos(a),sa=Math.sin(a);const k=o.prof?o.prof(t,a):1;
   pos.push(F.p.x+(F.sd.x*ca*rw+F.up.x*sa*rh)*k,F.p.y+(F.sd.y*ca*rw+F.up.y*sa*rh)*k,F.p.z+(F.sd.z*ca*rw+F.up.z*sa*rh)*k);
   cc.copy(top).lerp(bel,sstep(.15,-.85,sa));if(o.pat)o.pat(cc,t,a,L);col.push(cc.r,cc.g,cc.b);uv.push(L/(o.tex||1),j/m*(o.tv||2));tt.push(t)}}
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+m+1;idx.push(a,b,a+1,b,b+1,a+1)}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
 return{geo,cv,R,tt,len:L}}
const bxTube=(P,mat,o={})=>mesh(bxGeo(P,o).geo,mat);
/* corpo com ossos: a raiz fica no meio (tronco); para trás vai a cauda, para frente o pescoço */
function bxBody(P,o){const G=bxGeo(P,o),nb=o.nb||8,root=o.root??Math.floor(nb/2);const rest=[],bones=[];
 for(let k=0;k<nb;k++){rest.push(G.cv.getPoint(k/(nb-1)));bones.push(new THREE.Bone())}
 bones[root].position.copy(rest[root]);for(let k=root+1;k<nb;k++){bones[k-1].add(bones[k]);bones[k].position.copy(rest[k]).sub(rest[k-1])}for(let k=root-1;k>=0;k--){bones[k+1].add(bones[k]);bones[k].position.copy(rest[k]).sub(rest[k+1])}
 const si=[],sw=[];G.tt.forEach(t=>{const f=t*(nb-1),i=Math.min(nb-2,Math.floor(f)),w=f-i;si.push(i,i+1,0,0);sw.push(1-w,w,0,0)});
 G.geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));G.geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));
 const sm=new THREE.SkinnedMesh(G.geo,o.mat);sm.add(bones[root]);sm.updateMatrixWorld(true);sm.bind(new THREE.Skeleton(bones));sm.frustumCulled=false;sm.castShadow=true;sm.receiveShadow=true;
 return{mesh:sm,bones,rest,cv:G.cv,R:G.R,nb}}
/* prende um objeto a um osso, dado o ponto no espaço da criatura */
function bxAt(B,k,obj,p){B.bones[k].add(obj);obj.position.set(p[0]-B.rest[k].x,p[1]-B.rest[k].y,p[2]-B.rest[k].z);return obj}
const bxBone=(B,t)=>Math.round(clamp(t,0,1)*(B.nb-1));
/* coloca um objeto sobre a pele (t ao longo do corpo, a = ângulo: PI/2 é o dorso), apontando para fora */
function bxOn(B,t,a,obj,lift=0){const F=bxFrame(B.cv,t),[rw,rh]=B.R(t);const n=F.sd.clone().multiplyScalar(Math.cos(a)).add(F.up.clone().multiplyScalar(Math.sin(a))).normalize();
 const r=Math.hypot(Math.cos(a)*rw,Math.sin(a)*rh)*.92+lift;const p=F.p.clone().add(n.clone().multiplyScalar(r));obj.quaternion.setFromUnitVectors(V(0,1,0),n);bxAt(B,bxBone(B,t),obj,[p.x,p.y,p.z]);return obj}

/* ---------- peças ---------- */
function bxEye(par,p,r,col,o={}){const s=Math.sign(p[2])||1;const e=mesh(new THREE.SphereGeometry(r,14,10),glowM(col,o.i??2.2),p,false);e.userData.eye=1;par.add(e);
 if(!o.blind){const pu=mesh(new THREE.SphereGeometry(r*.5,8,6),basicM('#050505'),[p[0]+r*.25,p[1],p[2]+s*r*.62],false);pu.scale.set(o.slit?.35:1,o.slit?1.5:1,.5);pu.userData.eye=1;par.add(pu)}
 if(o.lid!==false){const lid=mesh(new THREE.SphereGeometry(r*1.25,12,8,0,TAU,0,PI*.42),o.lidM||basicM('#1b1612'),[p[0],p[1]+r*.08,p[2]],false);lid.rotation.z=-.25;par.add(lid)}return e}
function bxTeeth(par,n,x0,x1,y,z,h,mat,down=1){for(let k=0;k<n;k++){const u=k/(n-1||1);[1,-1].forEach(s=>{const c=cone(h*.28,h*(1-u*.4),mat,[lerp(x0,x1,u),y,s*z*(1-u*.35)],5);c.rotation.x=down>0?PI:0;par.add(c)})}}
function bxClaws(par,n,len,mat,spread=.12){for(let k=0;k<n;k++){const c=cone(len*.22,len,mat,[len*.45,-len*.05,(k-(n-1)/2)*spread],5);c.rotation.z=-PI/2-.35;par.add(c)}}
/* perna com três articulações (quadril, joelho, tornozelo) */
function bxLeg(par,at,o){const r=o.r||.2,L=o.L||[.8,.7,.3],k=o.k??1,mat=o.mat,top=o.top,bel=o.belly||top;
 const hip=group(par,at);hip.add(bxTube([[0,r*.4,0,r*1.7,r*1.9],[k*L[0]*.22,-L[0]*.45,0,r*1.3,r*1.35],[k*L[0]*.1,-L[0],0,r*.85,r*.85]],mat,{top,belly:bel,m:12,n:10}));
 const kn=group(hip,[k*L[0]*.1,-L[0],0]);kn.add(bxTube([[0,0,0,r*.85,r*.85],[-k*L[1]*.18,-L[1]*.55,0,r*.62,r*.62],[-k*L[1]*.06,-L[1],0,r*.52,r*.5]],mat,{top,belly:bel,m:10,n:9}));
 const an=group(kn,[-k*L[1]*.06,-L[1],0]);an.add(bxTube([[-r*.3,0,0,r*.55,r*.5],[L[2]*.55,-r*.15,0,r*.62,r*.38],[L[2],-r*.25,0,r*.42,r*.25]],mat,{top,belly:bel,m:10,n:8}));
 if(o.claw){const cl=group(an,[L[2]*.9,-r*.2,0]);bxClaws(cl,o.toes||3,o.clawL||r*1.3,o.claw,r*.5)}
 if(o.hoof)an.add(mesh(new THREE.CylinderGeometry(r*.5,r*.62,r*.55,10),o.hoof,[L[2]*.55,-r*.35,0]));
 return{hip,kn,an}}
/* trote: pares diagonais */
function bxGait4(legs,t,walk,f=5,a=.42){legs.forEach((l,i)=>{if(!walk){l.hip.rotation.z*=.9;l.kn.rotation.z*=.9;l.an.rotation.z*=.9;return}const ph=t*f+(i===0||i===3?0:PI),s=i<2?1:-1;
 l.hip.rotation.z=Math.sin(ph)*a;l.kn.rotation.z=(i<2?-1:1)*Math.max(0,Math.sin(ph+1.2))*a*1.5;l.an.rotation.z=-Math.sin(ph+.5)*a*.6})}
/* asa de membrana; tex: chave e opções da textura (manchas-olho, rasgos) */
function bxWingTex(key,o){if(BX.wt[key])return BX.wt[key];const t=canvasTex(256,256,(g,W,H)=>{const U=x=>(x+5)/8*W,Z=z=>z/9.2*H;
  const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,o.c0);gr.addColorStop(1,o.c1);g.fillStyle=gr;g.fillRect(0,0,W,H);
  for(let i=0;i<900;i++){g.fillStyle=`rgba(0,0,0,${Math.random()*.08})`;g.fillRect(Math.random()*W,Math.random()*H,3,3)}
  g.strokeStyle=o.vein;[[2.3,8.2],[-.6,8.9],[-3,7.4],[-4.4,4.4],[-2.8,.8]].forEach(tp=>{for(let k=0;k<4;k++){g.lineWidth=k?1:2.2;g.beginPath();g.moveTo(U(.3),Z(4.6));const mx=lerp(.3,tp[0],.5)+bxR(-.7,.7),mz=lerp(4.6,tp[1],.5)+bxR(-.7,.7);g.quadraticCurveTo(U(mx),Z(mz),U(tp[0]+bxR(-1,1)),Z(tp[1]+bxR(-1,1)));g.stroke()}});
  if(o.eyes)o.eyes.forEach(([x,z,r])=>{[[1,o.e0||'#1a120c'],[.78,o.e1||'#f2d27a'],[.5,o.e2||'#2a1a10'],[.22,'#fff6d8']].forEach(([k,c])=>{g.fillStyle=c;g.beginPath();g.ellipse(U(x),Z(z),r*k*W/8,r*k*H/9.2,0,0,TAU);g.fill()})});
  if(o.stripes){g.fillStyle=o.stripes;for(let k=0;k<6;k++){g.beginPath();g.ellipse(U(-1+k*.2),Z(5+k*.6),30,4,.6,0,TAU);g.fill()}}
  if(o.tatter){g.globalCompositeOperation='destination-out';for(let i=0;i<34;i++){g.beginPath();g.arc(U(bxR(-4.8,2.6)),Z(bxR(5.2,9.2)),bxR(4,15),0,TAU);g.fill()}
   for(let i=0;i<9;i++){const x=bxR(-4,2),z=bxR(6.5,9.2);g.beginPath();g.moveTo(U(x),Z(9.3));g.lineTo(U(x+bxR(-.4,.4)),Z(z-1.6));g.lineTo(U(x+.35),Z(9.3));g.fill()}g.globalCompositeOperation='source-over'}
 });BX.wt[key]=t;return t}
function bxWing(par,s,o){const S=o.span||1,root=group(par,o.at||[0,0,0]);const P={sh:[0,0,0],el:[-.6,.5,2.4],wr:[.3,.8,4.6],t:[[2.3,.2,8.2],[-.6,-.1,8.9],[-3,-.3,7.4],[-4.4,-.4,4.4]],bk:[-2.8,-.2,.8]};
 const z=p=>[p[0]*S,p[1]*S,p[2]*S*s];const v=[],uv=[];const tri=(a,b,c)=>[a,b,c].forEach(p=>{v.push(...z(p));uv.push((p[0]+5)/8,p[2]/9.2)});
 const T=P.t;tri(P.wr,T[0],T[1]);tri(P.wr,T[1],T[2]);tri(P.wr,T[2],T[3]);tri(P.wr,T[3],P.bk);tri(P.wr,P.bk,P.el);tri(P.el,P.bk,P.sh);tri(P.sh,P.el,P.wr);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();
 const mm=new THREE.MeshStandardMaterial({map:bxWingTex(o.key,o.tex),side:THREE.DoubleSide,alphaTest:.4,roughness:.75,emissive:o.glow||'#000000',emissiveIntensity:o.glow?.35:0,emissiveMap:o.glow?bxWingTex(o.key,o.tex):null});mm.userData.tx=0;mm.userData.noTx=1;root.add(mesh(g,mm,null));
 const bm=o.bone,bc={top:o.top,belly:o.top,m:8,n:8};const zz=(p,k=1)=>{const q=z(p);return[q[0],q[1],q[2],.17*S*k,.17*S*k]};
 root.add(bxTube([zz(P.sh,1.6),zz(P.el,1.1),zz(P.wr,.8)],bm,bc));T.forEach((tp,i)=>root.add(bxTube([zz(P.wr,.6),zz([lerp(P.wr[0],tp[0],.5),lerp(P.wr[1],tp[1],.5)+.15,lerp(P.wr[2],tp[2],.5)],.38),zz(tp,.12)],bm,bc)));
 const cl=cone(.08*S,.55*S,o.claw||bxHorn('#e8e0d0'),z([P.wr[0]+.35,P.wr[1]+.15,P.wr[2]]),5);cl.rotation.z=-PI/2;root.add(cl);
 if(o.feather){const fm=bxM(o.feather,'pena',{side:THREE.DoubleSide,rough:.9});for(let k=0;k<11;k++){const u=k/10,a=k<6?T[0]:T[2],b=k<6?T[2]:T[3],uu=k<6?u/.5:(u-.5)/.5;const f=mesh(new THREE.PlaneGeometry(.55*S,2.4*S),fm,null,false);
  f.position.set(lerp(a[0],b[0],Math.min(1,uu))*S-.6*S,0,s*lerp(a[2],b[2],Math.min(1,uu))*S);f.rotation.set(PI/2,0,s*lerp(.25,-.7,u));root.add(f)}}
 return root}
/* anel de som que se expande (rugido, canto) */
function bxRing(par,col,p,r=1){const m=addM(col,.0,{side:THREE.DoubleSide});const o=new THREE.Mesh(new THREE.TorusGeometry(r,.05*r,6,40),m);o.position.set(...p);o.rotation.y=PI/2;par.add(o);return{o,set(k){o.scale.setScalar(.4+k*3.2);m.opacity=k>0&&k<1?(1-k)*.75:0}}}
/* nuvem de partículas presa à criatura (esporos, brasas, geada) */
function bxCloud(par,n,box,col,size,o={}){const P=pts(n,()=>[rr(box[0],box[1]),rr(box[2],box[3]),rr(box[4],box[5]),col],size,{opacity:o.op??.8});par.add(P);const a=P.geometry.attributes.position;
 let last=null;return(t,vy=.6)=>{const dt=last==null?.016:clamp(t-last,0,.05);last=t;for(let i=0;i<a.count;i++){let y=a.getY(i)+dt*vy;if(y>box[3])y=box[2];if(y<box[2])y=box[3];a.setY(i,y);a.setX(i,a.getX(i)+Math.sin(y*2+i)*dt*.2)}a.needsUpdate=true}}

/* ---------- moldes de corpo ---------- */
/* quadrúpede: o.len (tronco), o.girth, o.hip (altura do quadril), o.neck, o.nup (inclinação), o.tail */
function bxQuad(o){const g=new THREE.Group(),Lb=o.len||3.4,G=o.girth||1,H=o.hip||1.5,NL=o.neck||1,NU=o.nup??.45,TL=o.tail??1.6,nk=o.nk||1,dp=o.deep||1;const hy=H+G*.42,x0=-Lb/2,x1=Lb/2;
 const P=[[x0-TL,hy+(o.tup??.15),0,.03,.03],[x0-TL*.55,hy+.08,0,.13*G+.06,.13*G+.06],[x0,hy,0,.62*G,.6*G],[x0+Lb*.28,hy+.04,0,.95*G,.88*G*dp],[x0+Lb*.66,hy+.1,0,1.02*G*(o.chest||1),.95*G*dp*(o.chest||1)],[x1,hy+.16,0,.78*G,.8*G],[x1+NL*.55,hy+.2+NU*NL*.55,0,.5*G*nk,.55*G*nk],[x1+NL,hy+.24+NU*NL,0,.4*G*nk,.44*G*nk]];
 const mB=bxM('#fff',o.kind||'couro',{vc:1,skin:1,bump:o.bump,rough:o.rough}),mL=bxM('#fff',o.kind||'couro',{vc:1,bump:o.bump,rough:o.rough});
 const B=bxBody(P,{nb:10,root:4,mat:mB,top:o.top,belly:o.belly,pat:o.pat,prof:o.prof,m:20,tex:o.tex||.9,tv:o.tv||3});g.add(B.mesh);
 const fx=x0+Lb*.8,bx=x0+Lb*.14,lz=.5*G*(o.wide||1),ly=hy-.15*G,r=o.legR||.2*G,LL=ly-r*.5,L=[LL*.52,LL*.48,o.foot||r*2.2];
 const legs=[[fx,lz,1],[fx,-lz,1],[bx,lz,-1],[bx,-lz,-1]].map(([x,z,k])=>bxLeg(B.mesh,[x,ly,z],{r:r*(k<0?1.1:1),L,k:k*(o.knee??1),mat:mL,top:o.legTop||o.top,belly:o.belly,claw:o.claw,toes:o.toes,hoof:o.hoof,clawL:o.clawL}));
 const hd=group(null);bxAt(B,9,hd,[P[7][0],P[7][1],0]);let jaw=null;if(o.head)jaw=o.head(hd,mL,mB);
 return{g,B,legs,hd,jaw,mL,mB,hy,P}}
/* cabeça esculpida: crânio + focinho + mandíbula articulada */
function bxSkull(hd,mat,o){const L=o.L||1.1,w=o.w||.42,h=o.h||.42,sn=o.sn||.6,dn=o.dn??.25;
 hd.add(bxTube([[-.15,.02,0,w*.9,h*.95],[L*.3,0,0,w,h],[L*.7,-dn*.6,0,w*sn,h*.65],[L,-dn,0,w*sn*.55,h*.4],[L*1.04,-dn*1.02,0,.02,.02]],mat,{top:o.top,belly:o.belly||o.top,m:16,n:16,tex:.6}));
 const jaw=group(hd,[L*.12,-h*.45,0]);jaw.add(bxTube([[-.05,0,0,w*.72,h*.32],[L*.5,-.04,0,w*sn*.85,h*.26],[L*.82,-dn*.4,0,w*sn*.5,h*.16],[L*.86,-dn*.42,0,.02,.02]],mat,{top:o.belly||o.top,belly:o.belly||o.top,m:12,n:12}));
 if(o.teeth){bxTeeth(hd,o.teeth,L*.25,L*.82,-h*.38-dn*.2,w*sn*.55,o.th||.12,o.toothM);bxTeeth(jaw,Math.max(2,o.teeth-1),L*.15,L*.7,h*.1,w*sn*.5,(o.th||.12)*.8,o.toothM,-1)}
 if(o.eye!==false)[1,-1].forEach(s=>bxEye(hd,[L*.32,h*.42,s*w*.78],o.er||.075,o.eye||'#ffd36b',{slit:o.slit}));return jaw}

/* ================= CAMADA I · O LIMIAR ================= */
const BEAST={};
BEAST['Muscapelo']=col=>{const g=new THREE.Group();const one=(sz,bird)=>{const Q=bxQuad({len:3.2,girth:1.12,hip:1.25,neck:.8,nup:.05,tail:.7,kind:'pelo',bump:.06,rough:.95,top:shade(col,.85),belly:'#8b7a58',legTop:'#4a3c2a',chest:1.08,hoof:bxHorn('#2a2018'),
  head:(hd,m)=>{const j=bxSkull(hd,m,{L:1.05,w:.5,h:.45,sn:.8,dn:.35,top:shade(col,.8),belly:'#9a8a68',eye:'#ffe6a6',er:.07});
   const ears=[1,-1].map(s=>{const e=group(hd,[.05,.25,s*.42]);e.add(ell(.16,[.9,2.4,.45],bxM('#6f5a3a','pelo',{rough:1}),[0,-.3,s*.05]));e.rotation.x=s*.9;return e});
   [1,-1].forEach(s=>{const h=bxTube([[0,.3,s*.25,.09,.09],[.05,.55,s*.42,.06,.06],[.25,.62,s*.5,.03,.03]],bxHorn('#d8c9a8',{vc:1}),{top:'#d8c9a8',m:8,n:8});hd.add(h)});hd.userData.ears=ears;return j}});
  // musgo pendurado, flores e cogumelos que crescem no dorso
  const mm=bxM('#5f8f3a','pelo',{rough:1}),fl=[glowM('#fff6c8',1.1),glowM('#ffd0f0',.9)],cap=bxM('#c8643a',null,{rough:.6});const strands=[];
  for(let i=0;i<54;i++){const t=rr(.28,.78),a=(rnd()<.5?1:-1)*rr(.15,1.25)-(rnd()<.2?PI/2:0);const st=group(null);const len=rr(.45,1);const c=cone(.09,len,mm,[0,-len*.5,0],5);c.rotation.x=PI;st.add(c);bxOn(Q.B,t,a,st,-.05);st.quaternion.identity();st.rotation.z=rr(-.15,.15);strands.push(st)}
  for(let i=0;i<14;i++){const t=rr(.3,.75),a=PI/2+rr(-.9,.9);const f=group(null);if(i%3===2){f.add(mesh(new THREE.CylinderGeometry(.03,.04,.18,6),bxM('#eee0c8'),[0,.09,0]));f.add(mesh(new THREE.SphereGeometry(.11,10,6,0,TAU,0,PI/2),cap,[0,.17,0]))}else{f.add(mesh(new THREE.SphereGeometry(.06,6,5),fl[i%2],[0,.05,0],false))}bxOn(Q.B,t,a,f,0)}
  for(let i=0;i<26;i++){const t=rr(.25,.8),a=PI/2+rr(-1.2,1.2);bxOn(Q.B,t,a,mesh(new THREE.IcosahedronGeometry(rr(.14,.26),0),mm,null),-.08)}
  if(bird){const b=group(null);b.add(ell(.12,[1.3,.9,.9],bxM('#3a6ea8','pena'),[0,.12,0]),cone(.03,.12,bxHorn('#ffb347'),[.17,.14,0],4).rotateZ(-PI/2),ell(.05,[2.4,.3,1],bxM('#22446a'),[-.18,.14,0]));bxOn(Q.B,.62,PI/2,b,0);b.quaternion.identity();Q.bird=b}
  Q.g.scale.setScalar(sz);return Q};
 const herd=[[0,0,0,1,1],[-1.6,0,3.6,.6,0],[2.2,0,-3.8,.88,0]].map(([x,y,z,s,b])=>{const Q=one(s,b);Q.g.position.set(x,y,z);Q.g.rotation.y=x?rr(-.6,.6):0;g.add(Q.g);Q.ph=rnd()*9;return Q});
 return{g,anim:(t,walk)=>herd.forEach(Q=>{const T=t+Q.ph,B=Q.B.bones;bxGait4(Q.legs,T,walk,4.2,.36);const c=T%10,gz=walk?0:sstep(1,2,c)*(1-sstep(6,7,c));
  [6,7,8].forEach(k=>{B[k].rotation.z=-gz*.42+Math.sin(T*.7)*.03;B[k].rotation.y=Math.sin(T*.4)*.12*(1-gz)});if(Q.jaw)Q.jaw.rotation.z=-gz*Math.max(0,Math.sin(T*7))*.15;
  [0,1,2].forEach(k=>B[k].rotation.y=Math.sin(T*3-k)*.25);B[4].position.y=Q.B.rest[4].y+Math.sin(T*1.6)*.03+(walk?Math.abs(Math.sin(T*4.2))*.05:0);
  const ears=Q.hd.userData.ears;if(ears)ears.forEach((e,k)=>e.rotation.z=Math.sin(T*2.3+k)*.15+(c%4<.2?.5:0));if(Q.bird)Q.bird.rotation.y=Math.sin(T*1.3)*.8})}};

BEAST['Bico-Lâmina']=col=>{const g=new THREE.Group();const one=sz=>{const q=new THREE.Group();const top=shade(col,.9),bel='#e2d2aa';
  const mB=bxM('#fff','pena',{vc:1,skin:1,bump:.05,rough:.85}),mL=bxM('#fff','escama',{vc:1}),steel=new THREE.MeshStandardMaterial({color:'#dfe6ee',metalness:.55,roughness:.22});steel.userData.noTx=1;
  const B=bxBody([[-3.6,2.25,0,.04,.04],[-2.7,2.15,0,.16,.2],[-1.6,2.1,0,.34,.36],[-.6,2.15,0,.62,.66],[.3,2.3,0,.58,.68],[.85,2.75,0,.3,.32],[1.2,3.25,0,.24,.26],[1.45,3.55,0,.22,.24]],{nb:10,root:4,mat:mB,top,belly:bel,m:16,tex:.6,pat:(c,t,a)=>{if(t<.4&&Math.sin(t*60)>.55)c.multiplyScalar(.45)}});q.add(B.mesh);
  const hd=group(null);bxAt(B,9,hd,[1.45,3.55,0]);hd.add(bxTube([[-.2,0,0,.26,.27],[.2,.02,0,.27,.26],[.45,-.04,0,.16,.15]],mL,{top,belly:bel,m:12,n:10}));
  const bl=bxTube([[.35,-.02,0,.13,.15],[1,-.1,0,.07,.12],[1.7,-.2,0,.025,.07],[1.95,-.26,0,.005,.01]],steel,{m:6,n:14});bl.scale.z=.55;hd.add(bl);
  const jaw=group(hd,[.3,-.12,0]);const jb=bxTube([[0,0,0,.09,.06],[.8,-.08,0,.04,.04],[1.15,-.1,0,.01,.01]],steel,{m:6,n:10});jb.scale.z=.6;jaw.add(jb);
  [1,-1].forEach(s=>bxEye(hd,[.12,.1,s*.2],.06,'#ffcf5a',{slit:1}));
  const cm=bxM(shade(col,.55),'pena',{side:THREE.DoubleSide,rough:.9});const crest=group(hd,[-.15,.2,0]);for(let k=0;k<6;k++){const f=mesh(new THREE.PlaneGeometry(.18,.9-k*.08),cm,[-.12*k,.35,0],false);f.rotation.set(0,PI/2,.7+k*.12);crest.add(f)}
  const fan=group(null);for(let k=0;k<9;k++){const f=mesh(new THREE.PlaneGeometry(.22,1.4),cm,[0,.6,0],false);const p=group(fan);p.rotation.x=(k-4)*.22;p.add(f)}fan.rotation.z=PI/2+.3;bxAt(B,0,fan,[-3.55,2.25,0]);
  const legs=[1,-1].map(s=>bxLeg(B.mesh,[-.3,2.05,s*.32],{r:.17,L:[1.05,1.05,.55],k:-1.25,mat:mL,top:shade(col,.6),belly:bel,claw:bxHorn('#efe6d0'),toes:3,clawL:.32}));
  const arms=[1,-1].map(s=>{const a=group(null);bxAt(B,6,a,[.75,2.35,s*.42]);a.add(bxTube([[0,0,0,.08,.08],[.2,-.35,0,.06,.06],[.45,-.45,0,.04,.04]],mL,{top,m:8,n:8}));const w=mesh(new THREE.PlaneGeometry(.5,.3),cm,[.15,-.3,s*.03],false);w.rotation.y=PI/2;a.add(w);return a});
  q.scale.setScalar(sz);return{q,B,legs,jaw,hd,crest,arms}};
 const pack=[[0,0,1],[-2.8,3.2,.82],[-2.4,-3.6,.86]].map(([x,z,s])=>{const P=one(s);P.q.position.set(x,0,z);g.add(P.q);P.ph=rnd()*8;return P});
 return{g,anim:(t,walk)=>pack.forEach(P=>{const T=t+P.ph,B=P.B.bones;P.legs.forEach((l,i)=>{const ph=T*(walk?8:0)+i*PI;l.hip.rotation.z=walk?Math.sin(ph)*.55:0;l.kn.rotation.z=walk?-Math.max(0,Math.sin(ph-.6))*.7:0;l.an.rotation.z=walk?Math.sin(ph+.4)*.4:0});
  const c=T%7,tilt=!walk&&c>2&&c<3.5?Math.sin((c-2)/1.5*PI):0,peck=!walk&&c>5&&c<5.8?Math.sin((c-5)/.8*PI):0;
  B[7].rotation.z=peck*-.6;B[8].rotation.z=peck*-.5+Math.sin(T*2)*.03;B[9].rotation.x=tilt*.5;B[9].rotation.y=Math.sin(T*1.1)*.25;P.jaw.rotation.z=-(c>6.2&&c<6.6?.35:0);
  P.crest.rotation.z=(walk?-.2:0)+tilt*.2;[0,1,2,3].forEach(k=>{B[k].rotation.y=Math.sin(T*(walk?6:2)-k*.6)*.12;B[k].rotation.z=walk?.03:0});B[4].position.y=P.B.rest[4].y+(walk?Math.abs(Math.sin(T*8))*.09:Math.sin(T*2)*.02);P.arms.forEach((a,k)=>a.rotation.z=Math.sin(T*3+k)*.2)})}};

BEAST['Rei-Casca']=col=>{const bark=shade(col,.95);const Q=bxQuad({len:4.4,girth:.95,hip:.8,neck:.8,nup:-.05,tail:2.6,tup:-.2,kind:'casca',bump:.09,rough:1,top:bark,belly:'#6a5640',deep:.7,wide:1.35,knee:.6,legR:.24,claw:bxHorn('#2a221a'),toes:4,
  pat:(c,t,a)=>{if(Math.sin(a)>.2&&fbm(t*20,a*3,2)>.55)c.lerp(C('#4f6a2f'),.7)},
  head:(hd,m)=>{const j=bxSkull(hd,m,{L:1.7,w:.55,h:.32,sn:.75,dn:.05,top:bark,belly:'#7a6448',teeth:7,th:.13,toothM:bxHorn('#d9cdb0'),eye:'#ffb347',er:.07,slit:1});
   const br=bxM('#4a3a2a','casca',{rough:1});[1,-1].forEach(s=>{hd.add(tube([[0,.25,s*.3],[-.3,.6,s*.5],[-.8,.75,s*.65],[-1.1,1.1,s*.6]],.07,br,12));hd.add(tube([[-.5,.68,s*.58],[-.45,1.05,s*.85]],.045,br,8))});return j}});
 const g=Q.g,B=Q.B;// placas de casca, fungos-orelha, musgo e uma muda crescendo nas costas
 const pm=bxM(shade(col,.7),'casca',{rough:1,bump:.12}),moss=bxM('#5a7a32','pelo',{rough:1}),fung=bxM('#e8c48a',null,{rough:.5,em:'#ffb347',ei:.25});
 for(let i=0;i<16;i++){const t=.28+i*.033,s=i%2?1:-1;const p=mesh(new THREE.BoxGeometry(.7,.14,.5),pm,null);p.rotation.set(0,rr(-.2,.2),s*.25);const w=group(null);w.add(p);bxOn(B,t,PI/2+s*.45,w,.02)}
 for(let i=0;i<9;i++){const t=rr(.3,.75),s=rnd()<.5?1:-1;const f=group(null);for(let k=0;k<3;k++){const d=mesh(new THREE.CylinderGeometry(.22-k*.05,.22-k*.05,.04,14,1,false,0,PI),fung,[0,k*.12,0]);f.add(d)}bxOn(B,t,s*rr(.2,.6),f,.02)}
 for(let i=0;i<30;i++)bxOn(B,rr(.2,.85),PI/2+rr(-1,1),mesh(new THREE.IcosahedronGeometry(rr(.1,.22),0),moss,null),-.05);
 const sap=group(null);sap.add(mesh(new THREE.CylinderGeometry(.03,.05,.8,6),bxM('#5a4030'),[0,.4,0]));[0,1,2].forEach(k=>{const l=mesh(new THREE.SphereGeometry(.18,8,6),bxM('#6fae4a',null,{rough:.8}),[Math.cos(k*2)*.15,.8+k*.08,Math.sin(k*2)*.15]);l.scale.y=.4;sap.add(l)});bxOn(B,.55,PI/2,sap,0);
 return{g,anim:(t,walk)=>{const b=B.bones;bxGait4(Q.legs,t,walk,2.4,.3);const c=t%11,open=!walk?sstep(5,6,c)*(1-sstep(9,9.6,c)):1,snap=!walk&&c>8&&c<8.5?Math.sin((c-8)/.5*PI):0;
  b[4].position.y=B.rest[4].y-(walk?0:.25)+Math.sin(t*.8)*.02;Q.jaw.rotation.z=-snap*.8;b[9].rotation.z=snap*.3;[0,1,2,3].forEach(k=>b[k].rotation.y=Math.sin(t*(walk?2.5:.5)-k*.7)*(walk?.22:.05));[6,7,8].forEach(k=>b[k].rotation.y=walk?Math.sin(t*2.4)*.06:0);Q.hd.scale.y=lerp(.92,1,open)}}};

BEAST['Estrondo-de-Juba']=col=>{const g=new THREE.Group();const one=()=>{const Q=bxQuad({len:3.6,girth:.78,hip:1.65,neck:1,nup:.55,tail:2.4,tup:.6,kind:'pelo',bump:.05,rough:.9,top:col,belly:'#e8cfa0',chest:1.15,legR:.17,claw:bxHorn('#f0e6d0'),toes:4,clawL:.22,
   pat:(c,t,a)=>{if(t<.75&&Math.sin(a)>-.3&&Math.sin(t*46+Math.sin(a)*2)>.62)c.multiplyScalar(.4)},
   head:(hd,m)=>{const j=bxSkull(hd,m,{L:1,w:.42,h:.4,sn:.72,dn:.15,top:col,belly:'#f0dcb0',teeth:4,th:.2,toothM:bxHorn('#fff8e8'),eye:'#ffd36b',er:.07,slit:1});
    [1,-1].forEach(s=>{const e=cone(.13,.32,m,[.05,.42,s*.26],5);e.rotation.x=s*-.4;hd.add(e)});return j}});
  // juba de tranças pesadas e a câmara de ressonância na garganta
  const mm=bxM('#4a2410','pelo',{rough:1}),locks=[];const B=Q.B;
  for(let i=0;i<46;i++){const a=i/46*TAU,t=rr(.84,.94);const lk=group(null);const L=rr(.7,1.5);lk.add(bxTube([[0,0,0,.09,.09],[0,-L*.5,0,.08,.08],[0,-L,0,.03,.03]],bxM('#fff','pelo',{vc:1,rough:1}),{top:'#5a2e14',belly:'#2a1408',m:6,n:6}));bxOn(B,t,a,lk,-.05);lk.quaternion.setFromEuler(new THREE.Euler(-Math.cos(a)*.7,0,.25+Math.max(0,Math.sin(a))*.3));locks.push({lk,q:lk.quaternion.clone(),a})}
  const res=[];for(let k=0;k<4;k++){const sl=mesh(new THREE.BoxGeometry(.05,.28,.06),glowM('#ff9a4a',1.6),null,false);const w=group(null);w.add(sl);bxOn(B,.86+k*.02,-PI/2+(k-1.5)*.35,w,.02);res.push(sl)}
  const ring=bxRing(Q.hd,'#ffcf8a',[1.1,-.1,0],.5);return Object.assign(Q,{locks,res,ring})};
 const duo=[[0,0,0],[-3.4,0,3.4]].map(([x,y,z],k)=>{const Q=one();Q.g.position.set(x,y,z);Q.g.rotation.y=k*.5;g.add(Q.g);Q.ph=k*5.5;return Q});
 return{g,anim:(t,walk)=>duo.forEach(Q=>{const T=t+Q.ph,b=Q.B.bones;bxGait4(Q.legs,T,walk,5.5,.5);const c=T%10,roar=!walk&&c>6.4&&c<8.4?Math.sin((c-6.4)/2*PI):0;
  b[7].rotation.z=roar*.35;b[8].rotation.z=roar*.25;b[9].rotation.z=-roar*.15;Q.jaw.rotation.z=-roar*.95;[0,1,2,3].forEach(k=>{b[k].rotation.y=Math.sin(T*1.6-k*.8)*.25;b[k].rotation.z=.05+Math.sin(T*1.1-k)*.06});
  b[4].position.y=Q.B.rest[4].y+(walk?Math.abs(Math.sin(T*5.5))*.08:Math.sin(T*1.8)*.025)-roar*.1;[6,7].forEach(k=>b[k].rotation.y=walk?0:Math.sin(T*.5)*.25*(1-roar));
  Q.locks.forEach((L,i)=>{L.lk.quaternion.copy(L.q);L.lk.rotateX(Math.sin(T*3+i)*.08+roar*.5*Math.sin(L.a));L.lk.rotateZ(roar*.35)});Q.res.forEach(r=>r.material.emissiveIntensity=1+roar*3.5);Q.ring.set(roar>0?((c-6.4)/2*2.2)%1:0)})}};

BEAST['Escavador-Pálido']=col=>{const g=new THREE.Group();const top=col,bel='#f4ead0';const n=12;
 const P=[];for(let k=0;k<n;k++){const u=k/(n-1);P.push([-u*9,0,0,lerp(.85,.15,u)*(k?1:.9),lerp(.78,.14,u)])}P[0][3]=.7;P.unshift([.9,0,0,.3,.28]);P.unshift([1.4,-.02,0,.02,.02]);
 const B=bxBody(P,{nb:14,root:1,mat:bxM('#fff','quitina',{vc:1,skin:1,bump:.05,rough:.5}),top,belly:bel,m:18,tex:.7,prof:(t,a)=>1+Math.max(0,Math.sin(t*90))*.06});g.add(B.mesh);
 const fm=bxM(shade(col,.7),null,{side:THREE.DoubleSide,rough:.5});const fins=[];for(let k=0;k<9;k++){const t=.12+k*.085;const f=mesh(new THREE.ConeGeometry(.35*(1-k*.07),1.2*(1-k*.05),3),fm,null);f.scale.z=.2;const w=group(null);w.add(f);f.position.y=.4;f.rotation.z=.5;bxOn(B,t,PI/2,w,0);fins.push(w)}
 const hd=group(null);bxAt(B,0,hd,[1.4,0,0]);const frill=[];const frM=bxM('#ff9a5a',null,{side:THREE.DoubleSide,rough:.5,em:'#ff6a2a',ei:.25});
 for(let k=0;k<10;k++){const a=-PI*.85+k/9*PI*1.7;const f=group(hd,[-.55,0,0]);const s=mesh(new THREE.ConeGeometry(.22,1.3,3),frM,[0,.75,0]);s.scale.z=.15;f.add(s);f.rotation.x=a;frill.push(f)}
 const mouth=[];for(let k=0;k<4;k++){const a=k/4*TAU+PI/4;const m=group(hd,[1.05,0,0]);const c=cone(.12,.6,bxHorn('#efe0c0'),[.25,0,0],5);c.rotation.z=-PI/2;m.add(c);m.rotation.x=a;m.rotation.z=.3;mouth.push(m)}
 [1,-1].forEach(s=>bxEye(hd,[.65,.32,s*.42],.06,'#ff9a5a',{lid:false}));
 const dust=bxCloud(g,90,[-9,2,-.3,1.6,-1.6,1.6],'#e8d8b0',.9,{op:.45});
 return{g,anim:(t,walk)=>{const b=B.bones,c=t%12,br=sstep(7,8,c)*(1-sstep(9.5,10.6,c));B.mesh.position.y=-.55+br*.2;
  for(let k=2;k<14;k++){b[k].rotation.z=Math.sin(t*2.2-k*.55)*.1*(1-br*.5)+(k<5?br*.08:0);b[k].rotation.y=Math.sin(t*1.4-k*.4)*.07}
  b[1].rotation.z=br*.45;b[0].rotation.z=br*.35;frill.forEach((f,k)=>f.scale.setScalar(lerp(.25,1.1,br)));mouth.forEach(m=>m.rotation.z=lerp(.05,.8,br)*(1+.2*Math.sin(t*8)));
  fins.forEach((f,k)=>f.scale.y=1+Math.sin(t*3-k)*.1);dust(t,.5)}}};

BEAST['Grande Vigia da Estepe']=col=>{const g=new THREE.Group(),top=col,bel='#f0dcae';
 const B=bxBody([[-6.2,2.9,0,.05,.05],[-5,2.75,0,.25,.22],[-3.2,2.7,0,.45,.42],[-1.6,2.6,0,.85,.78],[0,2.65,0,1.05,.98],[1.4,2.8,0,.82,.85],[2.3,3.3,0,.48,.5],[3.1,3.75,0,.4,.4],[3.7,3.95,0,.36,.36]],{nb:12,root:5,mat:bxM('#fff','escama',{vc:1,skin:1,bump:.05}),top,belly:bel,m:20,tex:.8,pat:(c,t,a)=>{if(Math.sin(a)>.55&&Math.sin(t*70)>.3)c.multiplyScalar(.7)}});g.add(B.mesh);
 const mL=bxM('#fff','escama',{vc:1});const hd=group(null);bxAt(B,11,hd,[3.7,3.95,0]);const jaw=bxSkull(hd,mL,{L:1.5,w:.42,h:.4,sn:.6,dn:.2,top,belly:bel,teeth:6,th:.13,toothM:bxHorn('#fff6e0'),eye:'#ffe08a',er:.08,slit:1});
 const hm=bxHorn('#5a3e20',{vc:1});for(let k=0;k<7;k++){const a=(k-3)*.32;hd.add(bxTube([[-.1,.3,Math.sin(a)*.3,.09,.09],[-.6,.55+Math.cos(a)*.3,Math.sin(a)*.6,.06,.06],[-1.15-Math.cos(a)*.2,.75+Math.cos(a)*.45,Math.sin(a)*.9,.01,.01]],hm,{top:'#6a4a22',belly:'#e8d0a0',m:6,n:8}))}
 const feather=shade(col,.75);const wings=[1,-1].map(s=>bxWing(B.mesh,s,{at:[.8,3.2,s*.6],span:1.25,key:'vigia',tex:{c0:shade(col,.7),c1:mixc(col,'#fff2d0',.35),vein:'rgba(70,45,20,.6)',eyes:[[-1.6,6.4,.9],[-3,5.2,.6]],e1:'#ffe08a'},bone:mL,top,feather,claw:bxHorn('#2a2018')}));
 const tf=group(null);const fm=bxM(feather,'pena',{side:THREE.DoubleSide,rough:.9});for(let k=0;k<11;k++){const p=group(tf);p.rotation.x=(k-5)*.2;const f=mesh(new THREE.PlaneGeometry(.45,2.2),fm,[0,1.1,0],false);p.add(f)}tf.rotation.z=PI/2;bxAt(B,0,tf,[-6.2,2.9,0]);
 const legs=[1,-1].map(s=>bxLeg(B.mesh,[-.8,2.3,s*.6],{r:.22,L:[1,.9,.5],k:-1,mat:mL,top:shade(col,.6),belly:bel,claw:bxHorn('#2a2018'),toes:3,clawL:.4}));
 return{g,air:true,anim:(t,fly)=>{const b=B.bones,gl=(t%14)>9?1:0,f=gl?Math.sin(t*.8)*.08:Math.sin(t*2.2)*.7;wings.forEach((w,k)=>{const s=k?-1:1;w.rotation.x=-s*(f+.05);w.rotation.y=s*.05});B.mesh.position.y=Math.sin(t*2.2+1)*.25*(1-gl);
  legs.forEach(l=>{l.hip.rotation.z=1.1;l.kn.rotation.z=-.9;l.an.rotation.z=.6});for(let k=0;k<5;k++)b[k].rotation.y=Math.sin(t*1.1-k*.5)*.06;[6,7,8,9,10].forEach((k,i)=>{b[k].rotation.z=Math.sin(t*1.1-i*.4)*.04;b[k].rotation.y=Math.sin(t*.6-i*.3)*.06});
  const c=t%9;jaw.rotation.z=-(c>7.6&&c<8.6?Math.sin((c-7.6)*PI):.05)*.8;tf.rotation.x=Math.sin(t*.9)*.15}}};

/* ================= CAMADA II · TERRAS ÚMIDAS ================= */
BEAST['Sapo-Sino']=col=>{const g=new THREE.Group(),top=col,bel='#f0e6b8';
 const body=bxTube([[-1.2,.9,0,.6,.45],[-.6,1.05,0,1.05,.8],[.3,1.1,0,1.1,.82],[.9,1.15,0,.85,.6],[1.35,1.15,0,.4,.3],[1.5,1.15,0,.05,.05]],bxM('#fff','couro',{vc:1,bump:.08,rough:.35}),{top,belly:bel,m:20,pat:(c,t,a)=>{if(fbm(t*12,a*2,2)>.6)c.multiplyScalar(.55)}});g.add(body);
 const wm=bxM(shade(col,.7),'couro',{rough:.4}),dots=glowM('#9dffb0',1.4);for(let i=0;i<26;i++){const a=rr(.2,PI-.2),x=rr(-.9,.9);const w=mesh(new THREE.SphereGeometry(rr(.06,.13),8,6),i%4?wm:dots,[x,1.1+Math.sin(a)*.78,Math.cos(a)*.95],i%4!==0);g.add(w)}
 [1,-1].forEach(s=>{const e=group(g,[.95,1.6,s*.45]);e.add(ell(.25,[1,1,1],bxM(top,'couro',{rough:.4}),[0,0,0]));bxEye(e,[.08,.08,s*.12],.15,'#ffe08a',{slit:1,lid:false});
  g.add(bxTube([[-.9,.9,s*.7,.42,.3],[-1.2,.5,s*1.2,.3,.2],[-.7,.2,s*1.25,.2,.12],[.1,.1,s*1.3,.12,.06]],bxM('#fff','couro',{vc:1}),{top,belly:bel,m:10,n:10}));g.add(bxTube([[.7,.75,s*.55,.2,.18],[1,.3,s*.85,.14,.12],[1.3,.08,s*.95,.08,.04]],bxM('#fff','couro',{vc:1}),{top,belly:bel,m:8,n:8}))});
 const sac=new THREE.Mesh(new THREE.SphereGeometry(.6,24,16),bxGlass('#ffe08a','#ffb347',{opacity:.72,emissiveIntensity:.8}));sac.position.set(1.05,.72,0);g.add(sac);
 const clap=mesh(new THREE.SphereGeometry(.12,10,8),glowM('#fff2c0',2.4),[1.1,.6,0],false);g.add(clap);const ring=bxRing(g,'#ffe08a',[1.3,.8,0],.6);
 const pad=new THREE.Mesh(new THREE.CircleGeometry(2.4,36,.3,TAU-.6),bxM('#3f7a3a','couro',{side:THREE.DoubleSide,rough:.6}));pad.rotation.x=-PI/2;pad.position.y=.05;g.add(pad);g.add(mesh(new THREE.SphereGeometry(.28,10,8,0,TAU,0,PI/2),bxM('#ffd0e8',null,{em:'#ff9ad0',ei:.3}),[-1.6,.08,1.2],false));
 return{g,anim:(t,walk)=>{const c=(t*.8)%3.2,k=c<1.4?Math.sin(c/1.4*PI):0;sac.scale.setScalar(.45+k*1.05);sac.material.emissiveIntensity=.5+k*2;clap.position.y=.6+Math.sin(t*14)*.08*k;ring.set(c<1.4?c/1.4:0);g.children[0].scale.y=1-k*.06;
  body.position.y=walk?Math.max(0,Math.sin(t*3))*.6:0}}};

BEAST['Serpe-Raiz']=col=>{const g=new THREE.Group(),top=col,bel='#7a8a6a';const n=13;const P=[[1.6,0,0,.02,.02],[1.2,0,0,.55,.45]];for(let k=0;k<n;k++){const u=k/(n-1);P.push([-u*13,0,0,lerp(1.05,.2,u),lerp(.95,.18,u)])}
 const B=bxBody(P,{nb:16,root:1,mat:bxM('#fff','casca',{vc:1,skin:1,bump:.08,rough:.95}),top,belly:bel,m:18,tex:1.1,pat:(c,t,a)=>{if(fbm(t*14,a*2.5,2)>.56)c.lerp(C('#2a3a1e'),.6)}});g.add(B.mesh);
 const rm=bxM('#fff','casca',{vc:1,rough:1}),moss=bxM('#4a6a2a','pelo',{rough:1}),drip=[];
 for(let i=0;i<34;i++){const t=rr(.1,.9),a=rr(0,TAU),r=group(null);const L=rr(.6,1.8);r.add(bxTube([[0,0,0,.08,.08],[rr(-.2,.2),L*.5,rr(-.2,.2),.05,.05],[rr(-.4,.4),L,rr(-.4,.4),.015,.015]],rm,{top:'#3a2a1a',belly:'#2a1e12',m:6,n:6}));bxOn(B,t,a,r,-.1)}
 for(let i=0;i<40;i++)bxOn(B,rr(.1,.9),PI/2+rr(-1.2,1.2),mesh(new THREE.IcosahedronGeometry(rr(.12,.3),0),moss,null),-.08);
 const hd=group(null);bxAt(B,0,hd,[1.6,0,0]);const jaw=bxSkull(hd,bxM('#fff','casca',{vc:1,rough:.95}),{L:1.9,w:.75,h:.5,sn:.7,dn:.05,top,belly:bel,teeth:7,th:.18,toothM:bxHorn('#d0c8a8'),eye:'#9dffb0',er:.09});hd.position.x-=.9;
 for(let k=0;k<9;k++){const a=-PI*.4+k/8*PI*.8;hd.add(bxTube([[.9,-.35,Math.sin(a)*.45,.05,.05],[.7,-.9,Math.sin(a)*.65,.035,.035],[.9,-1.4,Math.sin(a)*.8,.01,.01]],rm,{top:'#4a3422',m:5,n:6}))}
 const mud=bxCloud(g,50,[-12,1,-2,2,-1.4,1.4],'#6a5a3a',.7,{op:.5});
 return{g,anim:(t,walk)=>{const b=B.bones,c=t%9,lunge=sstep(6,6.6,c)*(1-sstep(7.4,8.4,c));B.mesh.position.y=.85;
  let pz=0,py=0;for(let k=2;k<16;k++){const tz=Math.sin(t*1.1-k*1.05)*(k>3?.5:.15),ty=Math.sin(t*.9-k*.7)*.32;b[k].rotation.z=tz-pz;b[k].rotation.y=ty-py;pz=tz;py=ty}b[1].rotation.set(0,0,.7+lunge*.3);b[2].rotation.z-=.7+lunge*.3;b[0].rotation.z=-.2+lunge*.2;jaw.rotation.z=-(.08+lunge*.7);mud(t,-.4)}}};

BEAST['Dama Escarlate']=col=>{const g=new THREE.Group(),top=col,bel='#ffd8c0';
 const B=bxBody([[-6.5,2.8,0,.02,.02],[-5.2,2.7,0,.14,.14],[-3.2,2.65,0,.3,.3],[-1.3,2.6,0,.62,.6],[0,2.65,0,.72,.68],[1.2,2.85,0,.5,.52],[2.2,3.35,0,.3,.3],[3.1,3.75,0,.26,.26],[3.8,3.9,0,.24,.25]],{nb:12,root:5,mat:bxM('#fff','escama',{vc:1,skin:1,bump:.035,rough:.45}),top,belly:bel,m:18,tex:.6});g.add(B.mesh);
 const mL=bxM('#fff','escama',{vc:1,rough:.45});const hd=group(null);bxAt(B,11,hd,[3.8,3.9,0]);const jaw=bxSkull(hd,mL,{L:1.25,w:.32,h:.3,sn:.55,dn:.1,top,belly:bel,teeth:5,th:.09,toothM:bxHorn('#fff'),eye:'#ffe2a8',er:.065,slit:1});
 // colar e cauda de pétalas
 const pet=bxM('#ff4a5a',null,{side:THREE.DoubleSide,rough:.55,em:'#ff2a3a',ei:.18}),pet2=bxM('#ffd0a0',null,{side:THREE.DoubleSide,rough:.5}),petals=[];
 const petal=(m,L,W)=>{const s=new THREE.Shape();s.moveTo(0,0);s.quadraticCurveTo(W,L*.4,0,L);s.quadraticCurveTo(-W,L*.4,0,0);const ge=new THREE.ShapeGeometry(s,8);return mesh(ge,m,null,false)};
 for(let r=0;r<2;r++)for(let k=0;k<12;k++){const a=k/12*TAU+r*.26;const p=group(null);const m=petal(r?pet2:pet,1.2-r*.35,.42);m.rotation.x=-.4-r*.3;p.add(m);bxOn(B,.79+r*.03,a,p,0);petals.push({p,q:p.quaternion.clone(),k})}
 const bloom=group(null);for(let r=0;r<3;r++)for(let k=0;k<7;k++){const p=group(bloom);p.rotation.set(0,k/7*TAU+r*.4,0);const m=petal(r==2?pet2:pet,1.1-r*.25,.5);m.rotation.x=-.9+r*.35;p.add(m)}bloom.add(mesh(new THREE.SphereGeometry(.22,10,8),glowM('#ffd36b',2),[0,.2,0],false));bloom.rotation.z=PI/2;bxAt(B,0,bloom,[-6.5,2.8,0]);
 const wings=[1,-1].map(s=>bxWing(B.mesh,s,{at:[.7,3.05,s*.45],span:1.05,key:'dama',tex:{c0:'#7a1018',c1:'#ff8a6a',vein:'rgba(255,220,180,.55)',stripes:'rgba(255,230,190,.35)'},bone:mL,top,glow:'#ff6a4a'}));
 const legs=[1,-1].map(s=>bxLeg(B.mesh,[-.5,2.3,s*.45],{r:.15,L:[.9,.8,.4],k:-1,mat:mL,top:shade(col,.6),belly:bel,claw:bxHorn('#fff0e0'),toes:3,clawL:.3}));
 const pol=bxCloud(g,140,[-5,4,0,4,-7,7],'#ffd36b',.4,{op:.85});
 return{g,air:true,anim:(t,fly)=>{const b=B.bones,f=Math.sin(t*2.6)*.75;wings.forEach((w,k)=>{const s=k?-1:1;w.rotation.x=-s*f});B.mesh.position.y=Math.sin(t*2.6+1)*.3;legs.forEach(l=>{l.hip.rotation.z=1.2;l.kn.rotation.z=-1;l.an.rotation.z=.6});
  for(let k=0;k<5;k++)b[k].rotation.y=Math.sin(t*1.5-k*.6)*.12;[6,7,8,9,10].forEach((k,i)=>b[k].rotation.y=Math.sin(t*.9-i*.35)*.08);petals.forEach(P=>{P.p.quaternion.copy(P.q);P.p.rotateX(Math.sin(t*2.6+P.k)*.12)});bloom.rotation.x=t*.4;jaw.rotation.z=-.08;pol(t,-.35)}}};

BEAST['Carneiro-Ferrugem']=col=>{const Q=bxQuad({len:2.9,girth:1,hip:1.45,neck:.75,nup:.6,tail:.4,kind:'pelo',bump:.08,rough:1,top:mixc(col,'#e8d0b0',.35),belly:'#d8c0a0',legTop:'#4a3020',chest:1.1,legR:.17,hoof:bxHorn('#201810'),
  head:(hd,m)=>{const j=bxSkull(hd,m,{L:.95,w:.36,h:.4,sn:.6,dn:.3,top:'#5a3a28',belly:'#7a5a40',eye:'#ffcf5a',er:.065,slit:1});
   const rust=new THREE.MeshStandardMaterial({color:col,map:bxTex('quitina'),bumpMap:bxTex('quitina'),bumpScale:.05,metalness:.55,roughness:.45});rust.userData.noTx=1;
   [1,-1].forEach(s=>{const p=[];for(let i=0;i<=40;i++){const a=i/40*PI*2.1,r=.62*(1-i/40*.55);p.push([-Math.sin(a)*r-.05,.42+Math.cos(a)*r,s*(.32+i/40*.42)])}hd.add(tube(p,.16,rust,80));const tip=cone(.06,.3,rust,p[40],6);hd.add(tip)});return j}});
 const B=Q.B,wm=bxM(mixc(col,'#f0e0c8',.55),'pelo',{rough:1});for(let i=0;i<70;i++){const t=rr(.25,.8),a=rr(-.3,PI+.3);const w=mesh(new THREE.SphereGeometry(rr(.22,.34),8,6),wm,null);w.scale.y=.75;bxOn(B,t,a,w,-.12)}
 return{g:Q.g,anim:(t,walk)=>{const b=B.bones;bxGait4(Q.legs,t,walk,5,.4);const c=t%8,rear=!walk&&c>5.4&&c<7.2?Math.sin((c-5.4)/1.8*PI):0;
  b[4].rotation.z=rear*.35;b[4].position.y=B.rest[4].y+rear*.35;Q.legs[0].hip.rotation.z=rear*.9;Q.legs[1].hip.rotation.z=rear*.9;Q.legs[0].kn.rotation.z=-rear*1.2;Q.legs[1].kn.rotation.z=-rear*1.2;
  [7,8].forEach(k=>b[k].rotation.z=-rear*.4+(c>7&&c<7.4?-.4:0));b[9].rotation.y=walk?0:Math.sin(t*.7)*.3;Q.jaw.rotation.z=walk?0:-Math.max(0,Math.sin(t*5))*.08}}};

BEAST['Abutre-de-Pedra']=col=>{const g=new THREE.Group(),top=col,bel='#a89a88';
 const B=bxBody([[-2.6,2,0,.02,.02],[-2,2,0,.35,.12],[-1,2,0,.72,.62],[.3,2.05,0,.82,.75],[1.1,2.2,0,.45,.48],[1.6,2.6,0,.18,.18],[2.1,2.8,0,.14,.14],[2.5,2.75,0,.12,.12]],{nb:9,root:3,mat:bxM('#fff','pena',{vc:1,skin:1,bump:.05,rough:.95}),top,belly:bel,m:16,tex:.5});g.add(B.mesh);
 const sk=bxM('#fff','couro',{vc:1,bump:.1,rough:.8}),hd=group(null);bxAt(B,8,hd,[2.5,2.75,0]);hd.add(bxTube([[-.15,0,0,.2,.22],[.15,.05,0,.22,.2],[.35,0,0,.13,.12]],sk,{top:'#c88a7a',belly:'#b07a6a',m:10,n:8}));
 const bk=bxTube([[.3,.02,0,.1,.12],[.65,-.02,0,.06,.09],[.82,-.14,0,.02,.03],[.78,-.24,0,.005,.01]],bxHorn('#e8dcc0',{vc:1}),{top:'#e8dcc0',m:8,n:10});bk.scale.z=.7;hd.add(bk);[1,-1].forEach(s=>bxEye(hd,[.15,.08,s*.17],.045,'#ff6a2a'));
 const ruff=bxM('#e8e0d0','pelo',{rough:1});for(let i=0;i<20;i++){const a=i/20*TAU;bxOn(B,.66,a,mesh(new THREE.SphereGeometry(.14,6,5),ruff,null),-.02)}
 const stone=bxM('#8a8070','pedra',{rough:1,bump:.1});for(let i=0;i<16;i++){const p=mesh(new THREE.DodecahedronGeometry(rr(.18,.32),0),stone,null);p.scale.y=.45;bxOn(B,rr(.25,.6),PI/2+rr(-.9,.9),p,-.05)}
 const wings=[1,-1].map(s=>{const w=bxWing(B.mesh,s,{at:[.4,2.35,s*.5],span:.9,key:'abutre',tex:{c0:shade(col,.6),c1:shade(col,1.1),vein:'rgba(40,30,20,.5)'},bone:bxM('#fff','pena',{vc:1}),top,feather:shade(col,.7)});
  for(let k=0;k<6;k++){const p=mesh(new THREE.DodecahedronGeometry(rr(.25,.4),0),stone,[rr(-1.5,.3),.12,s*rr(1,3.5)]);p.scale.y=.35;w.add(p)}return w});
 return{g,air:true,anim:(t,fly)=>{const b=B.bones,gl=(t%10)>4,f=gl?.08+Math.sin(t)*.05:Math.sin(t*2.3)*.6;wings.forEach((w,k)=>{const s=k?-1:1;w.rotation.x=-s*f;w.rotation.z=gl?.08:0});B.mesh.rotation.x=gl?Math.sin(t*.5)*.15:0;
  [5,6,7].forEach((k,i)=>{b[k].rotation.y=Math.sin(t*1.2-i*.3)*.25;b[k].rotation.z=Math.sin(t*.9)*.05});b[0].rotation.y=Math.sin(t*1.5)*.2}}};

BEAST['Chifre-Duplo']=col=>{const Q=bxQuad({len:4,girth:1.3,hip:1.25,neck:.7,nup:.1,tail:2,tup:.1,kind:'quitina',bump:.06,rough:.6,top:col,belly:'#a08a70',chest:1.15,legR:.32,deep:.95,claw:bxHorn('#2a1e14'),toes:3,clawL:.32,
  head:(hd,m)=>{const j=bxSkull(hd,m,{L:1.3,w:.62,h:.5,sn:.75,dn:.25,top:shade(col,.8),belly:'#9a8468',eye:'#ff7a45',er:.075,slit:1,teeth:4,th:.12,toothM:bxHorn('#f0e6d0')});
   const hm=bxHorn('#efe6d0',{vc:1});[1,-1].forEach(s=>hd.add(bxTube([[.2,.35,s*.35,.22,.22],[.7,.7,s*.8,.18,.17],[1.6,.85,s*1.05,.12,.11],[2.6,.6,s*.95,.05,.05],[3,.45,s*.85,.005,.005]],hm,{top:'#5a4632',belly:'#f2ead8',m:12,n:14})));
   const fr=new THREE.Mesh(new THREE.SphereGeometry(1.1,24,12,0,TAU,0,PI*.45),bxM('#fff','quitina',{vc:0,side:THREE.DoubleSide}));fr.material.color.set(shade(col,.75));fr.rotation.z=PI/2+.5;fr.scale.set(.25,1,1.3);fr.position.set(-.35,.35,0);hd.add(fr);return j}});
 const B=Q.B,pm=bxM(shade(col,.6),'quitina',{rough:.5,bump:.08});for(let i=0;i<9;i++){const t=.3+i*.06;[1,-1].forEach(s=>{const p=mesh(new THREE.CylinderGeometry(.55,.62,.16,6),pm,null);p.scale.z=.7;const w=group(null);w.add(p);bxOn(B,t,PI/2+s*.5,w,-.02)})}
 for(let i=0;i<8;i++){const c=cone(.12,.5,bxHorn('#efe6d0'),[0,.25,0],6);const w=group(null);w.add(c);bxOn(B,.12+i*.03,PI/2,w,-.02)}const tc=group(null);tc.add(mesh(new THREE.DodecahedronGeometry(.45,0),pm,null));bxAt(B,0,tc,[-3.95,1.9,0]);
 const dust=bxCloud(Q.g,60,[-3,3,0,1.4,-1.6,1.6],'#c8b08a',1.2,{op:.35});
 return{g:Q.g,anim:(t,walk)=>{const b=B.bones,c=t%9;const charge=walk&&c>5&&c<8;bxGait4(Q.legs,t,walk,charge?8:4,charge?.6:.35);const paw=!walk&&c>4&&c<6?Math.sin((c-4)*PI*2):0;
  Q.legs[0].hip.rotation.z+=paw*.3;b[8].rotation.z=charge?-.35:Math.sin(t*.5)*.05;b[9].rotation.z=charge?-.1:0;b[4].position.y=B.rest[4].y+(walk?Math.abs(Math.sin(t*(charge?8:4)))*.08:Math.sin(t*1.4)*.03);
  [0,1,2,3].forEach(k=>b[k].rotation.y=Math.sin(t*1.3-k*.6)*.15);Q.jaw.rotation.z=-(c>2&&c<2.6?.45:0);dust(t,charge?1.2:.15)}}};

/* ================= CAMADA III · TERRAS COLORIDAS ================= */
BEAST['Raia-de-Vento']=col=>{const g=new THREE.Group();const one=(sz,saddle)=>{const q=group(g);const geo=new THREE.PlaneGeometry(6,4.6,30,20);geo.rotateX(-PI/2);const p=geo.attributes.position,base=[],cols=[];const c1=C(col),c2=C('#7fd8ff'),c3=C('#ffffff'),cc=new THREE.Color();
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),u=x/3,span=(Math.pow(Math.max(0,1-u*u),.55)*(1+.25*u))*1.25;const zz=z*span,az=Math.abs(zz),th=(1-Math.min(1,az/2.9))*(1-u*u)*.5;base.push([x,th,zz]);p.setXYZ(i,x,th,zz);
   const edge=sstep(1.8,2.8,az);cc.copy(c1).multiplyScalar(.5+sstep(0,1.6,az)*.5).lerp(c2,edge*.85);if(Math.sin(x*3+az*2)>.85&&az<2)cc.lerp(c3,.55);if(fbm(x*1.6+9,zz*1.6,2)>.6&&az<2.2)cc.lerp(C('#3a2a5a'),.55);if(az<.5&&Math.abs(x)<2)cc.multiplyScalar(.75);cols.push(cc.r,cc.g,cc.b)}
  geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));const mm=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.4,emissive:'#7fd8ff',emissiveIntensity:.1});mm.userData.noTx=1;q.add(mesh(geo,mm,null));
  const tail=[];let pr=q;for(let k=0;k<9;k++){const j=group(pr,[k?-.55:-2.9,0,0]);j.add(mesh(new THREE.CylinderGeometry(.03,.06,.6,5).rotateZ(PI/2).translate(-.3,0,0),bxM('#e8f8ff'),null,false));tail.push(j);pr=j}
  const rib=[1,-1].map(s=>{const r=group(q,[-2.4,0,s*.6]);r.add(mesh(new THREE.PlaneGeometry(3,.25).translate(-1.5,0,0),new THREE.MeshBasicMaterial({color:'#bfefff',transparent:true,opacity:.6,side:THREE.DoubleSide}),null,false));return r});
  [1,-1].forEach(s=>{bxEye(q,[2.3,.35,s*.45],.08,'#ffffff',{lid:false});const h=cone(.1,.8,bxM(col),[2.95,.05,s*.38],6);h.rotation.z=-PI/2-.2;q.add(h)});
  if(saddle){const sd=group(q,[.3,.55,0]);sd.add(mesh(new THREE.BoxGeometry(1,.18,.8),bxM('#7a4a2a','couro'),null),mesh(new THREE.BoxGeometry(.2,.35,.7),bxM('#5a3420','couro'),[.45,.15,0]));[1,-1].forEach(s=>sd.add(mesh(new THREE.TorusGeometry(.3,.03,4,12),bxM('#c8a060',null,{metal:.5}),[0,-.2,s*.42])))}
  q.scale.setScalar(sz);return{q,geo,base,tail,rib}};
 const sch=[[0,0,0,1,1],[-4,1.5,4,.6,0],[-3,-1.2,-5,.7,0],[-7.5,.6,-1,.5,0]].map(([x,y,z,s,sd],k)=>{const R=one(s,sd);R.q.position.set(x,y,z);R.ph=k*1.3;return R});
 return{g,air:true,anim:t=>sch.forEach(R=>{const T=t+R.ph,p=R.geo.attributes.position;for(let i=0;i<p.count;i++){const b=R.base[i],az=Math.abs(b[2]);p.setY(i,b[1]+Math.sin(T*2.4-az*.8+b[0]*.2)*.34*az)}p.needsUpdate=true;R.geo.computeVertexNormals();
  R.tail.forEach((j,k)=>{j.rotation.y=Math.sin(T*2-k*.5)*.15;j.rotation.z=Math.sin(T*2.4-k*.6)*.1});R.rib.forEach((r,k)=>{r.rotation.x=Math.sin(T*3+k)*.4;r.rotation.y=Math.sin(T*2.2)*.2});R.q.position.y+=Math.sin(T*1.2)*.005})}};

BEAST['Coralino']=col=>{const Q=bxQuad({len:3.4,girth:1.08,hip:1.35,neck:.7,nup:.25,tail:1.6,kind:'couro',bump:.07,rough:.55,top:mixc(col,'#fff',.15),belly:'#f8d8e8',legR:.21,claw:bxHorn('#fff0f6'),toes:3,
  pat:(c,t,a)=>{if(fbm(t*10,a*3,3)>.58)c.lerp(C('#7fffd4'),.35)},head:(hd,m)=>bxSkull(hd,m,{L:1,w:.42,h:.38,sn:.7,dn:.2,top:mixc(col,'#fff',.1),belly:'#f8e0ec',eye:'#7fffd4',er:.07,teeth:3,th:.1,toothM:bxHorn('#fff')})});
 const B=Q.B,cm=bxM('#fff','couro',{vc:1,rough:.7}),tips=[];const tipM=glowM('#7fffd4',1.2);
 const branch=(par,p,d,len,r,lv)=>{const e=[p[0]+d[0]*len,p[1]+d[1]*len,p[2]+d[2]*len];par.add(bxTube([[...p,r,r],[(p[0]+e[0])/2,(p[1]+e[1])/2,(p[2]+e[2])/2,r*.8,r*.8],[...e,r*.6,r*.6]],cm,{top:lv?'#ffb0d0':'#ff7ab0',belly:'#ff8fc0',m:6,n:5}));
  if(lv<2){for(let k=0;k<2;k++){const nd=[d[0]+rr(-.6,.6),d[1],d[2]+rr(-.6,.6)];const L=Math.hypot(...nd);branch(par,e,nd.map(x=>x/L),len*.7,r*.7,lv+1)}}else{const tp=mesh(new THREE.SphereGeometry(r*1.6,8,6),tipM,e,false);par.add(tp);tips.push(tp)}};
 for(let i=0;i<11;i++){const t=rr(.3,.8),a=PI/2+rr(-.9,.9);const gr=group(null);branch(gr,[0,0,0],[0,1,0],rr(.5,.8),.08,0);bxOn(B,t,a,gr,-.05)}
 for(let i=0;i<16;i++){const fan=mesh(new THREE.CircleGeometry(.3,10,0,PI),bxM('#ff9ac8',null,{side:THREE.DoubleSide,rough:.7}),null,false);const w=group(null);w.add(fan);bxOn(B,rr(.25,.8),rr(-.2,PI+.2),w,0)}
 return{g:Q.g,anim:(t,walk)=>{const b=B.bones;bxGait4(Q.legs,t,walk,4.5,.38);const c=t%8,ang=!walk&&c>5&&c<7.4?Math.sin((c-5)/2.4*PI):0;tips.forEach((tp,k)=>{tp.material.emissiveIntensity=1+ang*3+Math.sin(t*2+k)*.3});
  b[4].position.y=B.rest[4].y+(walk?Math.abs(Math.sin(t*4.5))*.06:Math.sin(t*1.4)*.025)-ang*.15;[7,8].forEach(k=>b[k].rotation.z=-ang*.25);Q.jaw.rotation.z=-ang*.5;[0,1,2].forEach(k=>b[k].rotation.y=Math.sin(t*1.8-k)*.2+ang*.1*Math.sin(t*12))}}};

BEAST['Medusa-Celeste']=col=>{const g=new THREE.Group();const prof=[];for(let i=0;i<=24;i++){const a=i/24*PI*.56;prof.push(new THREE.Vector2(Math.sin(a)*2.4,Math.cos(a)*2.1))}
 const bg=new THREE.LatheGeometry(prof,48);const bp=bg.attributes.position,bb=[];for(let i=0;i<bp.count;i++){const x=bp.getX(i),y=bp.getY(i),z=bp.getZ(i),a=Math.atan2(z,x);const rim=sstep(.7,0,y);const k=1+rim*.12*Math.sin(a*16);bp.setXYZ(i,x*k,y-rim*.15*Math.abs(Math.sin(a*8)),z*k);bb.push([bp.getX(i),bp.getY(i),bp.getZ(i)])}bg.computeVertexNormals();
 const bell=new THREE.Mesh(bg,bxGlass(col,col,{opacity:.42,emissiveIntensity:.55,side:THREE.DoubleSide,depthWrite:false}));g.add(bell);
 const inner=new THREE.Mesh(new THREE.SphereGeometry(1.5,24,12,0,TAU,0,PI/2),bxGlass('#ffffff','#bfe8ff',{opacity:.25,emissiveIntensity:.8,depthWrite:false}));inner.position.y=.2;g.add(inner);
 const org=[];for(let k=0;k<4;k++){const o=new THREE.Mesh(new THREE.TorusGeometry(.45,.12,8,20,PI*1.4),glowM(k%2?'#ff9ad8':'#ffd36b',1.6));o.position.set(Math.cos(k*PI/2)*.6,.9,Math.sin(k*PI/2)*.6);o.rotation.set(PI/2,0,k*PI/2);g.add(o);org.push(o)}
 g.add(mesh(new THREE.SphereGeometry(.42,16,12),glowM('#ffffff',2.4),[0,1.2,0],false));
 const arms=[];const am=bxGlass('#ffe8f8','#ff9ad8',{opacity:.6,side:THREE.DoubleSide,depthWrite:false});for(let k=0;k<4;k++){const ge=new THREE.PlaneGeometry(.7,6,2,30);ge.translate(0,-3,0);const a=mesh(ge,am,[Math.cos(k*PI/2+.6)*.4,.2,Math.sin(k*PI/2+.6)*.4],false);a.rotation.y=k*PI/2+.6;g.add(a);arms.push({a,base:Float32Array.from(ge.attributes.position.array)})}
 const lines=[],nodes=[];const lm=new THREE.LineBasicMaterial({color:col,transparent:true,opacity:.8});const NN=28;for(let k=0;k<22;k++){const a=k/22*TAU,r=k%2?2.2:1.7;const pos=new Float32Array(NN*3);const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.BufferAttribute(pos,3));const l=new THREE.Line(ge,lm);g.add(l);lines.push({l,a,r,len:k%2?10:6.5})}
 const np=pts(22*5,()=>[0,0,0,'#9fe8ff'],.6,{opacity:.95});g.add(np);
 const zap=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(60*3),3)),new THREE.LineBasicMaterial({color:'#e8fbff',transparent:true,opacity:0}));g.add(zap);
 g.position.y=6;const g0=new THREE.Group();g0.add(g);
 return{g:g0,air:true,anim:t=>{const pu=Math.sin(t*1.5);bell.scale.set(1+pu*.08,1-pu*.12,1+pu*.08);org.forEach((o,k)=>o.rotation.z+=.01);
  arms.forEach((A,k)=>{const p=A.a.geometry.attributes.position;for(let i=0;i<p.count;i++){const y=A.base[i*3+1];p.setX(i,A.base[i*3]+Math.sin(t*1.4+y*.8+k)*(-y)*.12);p.setZ(i,Math.sin(t*1.1+y*.6+k*2)*(-y)*.15)}p.needsUpdate=true});
  const npa=np.geometry.attributes.position;let ni=0;lines.forEach(L=>{const p=L.l.geometry.attributes.position;for(let i=0;i<NN;i++){const u=i/(NN-1);const sw=Math.sin(t*1.3-u*4+L.a*2)*u*1.2;const x=Math.cos(L.a)*(L.r+sw*.6)+Math.sin(L.a)*sw*.4,y=-u*L.len,z=Math.sin(L.a)*(L.r+sw*.6)-Math.cos(L.a)*sw*.4;p.setXYZ(i,x,y,z);if(i%6===5&&ni<npa.count){npa.setXYZ(ni++,x,y,z)}}p.needsUpdate=true});npa.needsUpdate=true;
  const c=t%6,on=c>4.6&&c<5.3;zap.material.opacity=on?.6+Math.random()*.4:0;if(on){const zp=zap.geometry.attributes.position;for(let s=0;s<6;s++){let x=rr(-2,2),y=-rr(3,8),z=rr(-2,2);for(let k=0;k<5;k++){const i=(s*10+k*2)*3;zp.array[i]=x;zp.array[i+1]=y;zp.array[i+2]=z;x+=rr(-.6,.6);y-=rr(.4,1);z+=rr(-.6,.6);zp.array[i+3]=x;zp.array[i+4]=y;zp.array[i+5]=z}}zp.needsUpdate=true}}}};

BEAST['Formiga-Lanterna']=col=>{const g=new THREE.Group();const qm=bxM('#3a2a1a','quitina',{rough:.35,metal:.15,bump:.03});const mound=new THREE.Mesh(new THREE.SphereGeometry(1.8,24,12,0,TAU,0,PI/2),bxM('#6a5238','pedra',{rough:1}));mound.scale.y=.7;g.add(mound);
 const fung=[];for(let k=0;k<14;k++){const a=rnd()*TAU,r=rr(.4,1.6);const f=group(g,[Math.cos(a)*r,Math.sqrt(Math.max(0,1-(r/1.8)**2))*1.26-.05,Math.sin(a)*r]);f.add(mesh(new THREE.CylinderGeometry(.03,.04,.22,5),bxM('#f0e8d0'),[0,.11,0]));const cp=mesh(new THREE.SphereGeometry(.12,10,6,0,TAU,0,PI/2),glowM('#7dffb0',1.4),[0,.22,0],false);f.add(cp);fung.push(cp)}
 const ants=[];for(let i=0;i<6;i++){const A=group(g);const b=group(A,[0,.38,0]);b.add(ell(.2,[1.2,.9,.9],qm,[.45,.06,0]),ell(.17,[1.4,.75,.75],qm,[0,0,0]));const lamp=mesh(new THREE.SphereGeometry(.3,16,12),glowM(col,2),[-.5,.1,0],false);lamp.scale.set(1.35,1,1);b.add(lamp);
  for(let k=0;k<4;k++)b.add(mesh(new THREE.TorusGeometry(.29,.012,4,16),qm,[-.35-k*.12,.1,0],false).rotateY(PI/2));[1,-1].forEach(s=>b.add(tube([[.58,.15,s*.08],[.8,.45,s*.2],[1,.42,s*.32]],.015,qm,8)));
  const mand=[1,-1].map(s=>{const m=cone(.025,.18,qm,[.68,0,s*.06],4);m.rotation.z=-PI/2;m.rotation.y=s*.4;b.add(m);return m});const legs=[];for(let k=0;k<6;k++){const s=k%2?1:-1,x=.12-Math.floor(k/2)*.13;const l=group(b,[x,-.04,s*.1]);l.add(tube([[0,0,0],[.06,.12,s*.25],[.12,-.36,s*.4]],.018,qm,6));legs.push(l)}
  if(i<3){const c=mesh(new THREE.SphereGeometry(.1,8,6),glowM('#7dffb0',1.6),[.82,.06,0],false);b.add(c)}
  ants.push({A,b,legs,lamp,mand,r:rr(2.2,3.4),ph:i*1.05,sp:(i%2?1:-1)*rr(.25,.4)})}
 return{g,anim:(t,walk)=>{ants.forEach((a,i)=>{const ang=t*a.sp+a.ph;a.A.position.set(Math.cos(ang)*a.r,0,Math.sin(ang)*a.r);a.A.rotation.y=-ang+(a.sp>0?-PI/2:PI/2);a.legs.forEach((l,k)=>l.rotation.y=Math.sin(t*12+k*PI)*.3);a.b.position.y=.38+Math.sin(t*12+i)*.01;
  const talk=Math.sin(t*1.7-i*.9);a.lamp.material.emissiveIntensity=talk>.6?3.2:.9+talk*.3;a.mand.forEach((m,k)=>m.rotation.y=(k?-1:1)*(.4+Math.sin(t*6+i)*.15))});fung.forEach((f,k)=>f.material.emissiveIntensity=1.1+Math.sin(t*1.2+k)*.4)}}};

BEAST['Sombra-de-Esporo']=col=>{const g=new THREE.Group(),top=col,bel='#3a3a5a';const mB=bxM('#fff','couro',{vc:1,skin:1,bump:.05,rough:.7,em:'#7dffb0',ei:1.2,emk:'pintas'}),mL=bxM('#fff','couro',{vc:1,rough:.7});
 const B=bxBody([[-3.8,2.2,0,.03,.03],[-2.8,2.05,0,.14,.16],[-1.6,1.95,0,.32,.34],[-.5,2.05,0,.58,.62],[.4,2.25,0,.55,.62],[.95,2.65,0,.3,.32],[1.3,3,0,.25,.26],[1.6,3.15,0,.24,.24]],{nb:10,root:4,mat:mB,top,belly:bel,m:16,tex:.55});g.add(B.mesh);
 const hd=group(null);bxAt(B,9,hd,[1.6,3.15,0]);const jaw=bxSkull(hd,mL,{L:1,w:.3,h:.28,sn:.55,dn:.18,top,belly:bel,eye:false,teeth:6,th:.1,toothM:bxHorn('#dfffe8')});
 const em=bxM('#2a2a40',null,{side:THREE.DoubleSide,rough:.6}),ears=[1,-1].map(s=>{const e=group(hd,[-.1,.22,s*.25]);const sh=new THREE.Shape();sh.moveTo(0,0);sh.quadraticCurveTo(.9,.3,1.1,1.1);sh.quadraticCurveTo(.3,.9,0,0);const m=mesh(new THREE.ShapeGeometry(sh,10),em,null,false);m.rotation.y=s*-1.3;e.add(m);
  for(let k=0;k<3;k++){const v=mesh(new THREE.BoxGeometry(.02,.6-k*.15,.02),glowM('#7dffb0',1),[.25+k*.2,.35+k*.15,0],false);v.rotation.z=-.4;m.add(v)}return e});
 [[.55,.12],[.4,.2],[.7,.05]].forEach(([x,y])=>[1,-1].forEach(s=>hd.add(mesh(new THREE.SphereGeometry(.035,6,5),glowM('#7dffb0',2.6),[x,y,s*.24],false))));
 const legs=[1,-1].map(s=>bxLeg(B.mesh,[-.3,1.95,s*.3],{r:.16,L:[1,.95,.5],k:-1.2,mat:mL,top,belly:bel,claw:bxHorn('#cfe8d8'),toes:3,clawL:.3}));
 const spores=bxCloud(g,160,[-4,4,0,4.5,-3,3],'#7dffb0',.45,{op:.75});
 return{g,anim:(t,walk)=>{const b=B.bones;legs.forEach((l,i)=>{const ph=t*(walk?6:0)+i*PI;l.hip.rotation.z=walk?Math.sin(ph)*.5:0;l.kn.rotation.z=walk?-Math.max(0,Math.sin(ph-.6))*.6:0});
  const c=t%7,listen=!walk&&c>1&&c<4;ears.forEach((e,k)=>{e.rotation.x=(k?-1:1)*(listen?Math.sin(t*3)*.4:0);e.rotation.z=listen?.3:-.1});b[9].rotation.x=listen?Math.sin(t*1.5)*.3:0;
  [7,8].forEach(k=>b[k].rotation.z=listen?-.15:0);jaw.rotation.z=-(c>5.5&&c<6?.5:.05);[0,1,2,3].forEach(k=>b[k].rotation.y=Math.sin(t*2-k*.7)*.18);B.mesh.material.emissiveIntensity=.8+Math.sin(t*1.2)*.5;spores(t,.25)}}};

/* ================= CAMADA IV · MARES E GELOS ================= */
BEAST['Concha-Lua']=col=>{const g=new THREE.Group();const sh=bxM('#fff','quitina',{vc:0,rough:.3,bump:.04});sh.color.set(col);
 const valve=(up)=>{const ge=new THREE.SphereGeometry(1.6,40,14,0,TAU,up?0:PI/2,PI/2);const p=ge.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),a=Math.atan2(z,x);const k=1+.06*Math.abs(Math.sin(a*9));p.setXYZ(i,x*k,p.getY(i)*(up?.55:.42),z*k*.95)}ge.computeVertexNormals();return ge};
 const hinge=group(g,[-1.3,.6,0]);const lo=mesh(valve(false),sh,[1.3,0,0]);hinge.add(lo);const up=group(hinge);up.add(mesh(valve(true),sh,[1.3,0,0]));
 const mantle=[];for(let k=0;k<26;k++){const a=k/26*TAU;const m=mesh(new THREE.SphereGeometry(.12,8,6),glowM(k%2?'#bfefff':'#ffd0f8',1.2),[1.3+Math.cos(a)*1.45,.02,Math.sin(a)*1.4],false);hinge.add(m);mantle.push(m)}
 const pearl=mesh(new THREE.SphereGeometry(.42,24,16),new THREE.MeshStandardMaterial({color:'#ffffff',emissive:'#dff6ff',emissiveIntensity:2,roughness:.05,metalness:.2}),[1.3,.2,0],false);hinge.add(pearl);hinge.add(mesh(new THREE.CircleGeometry(1.35,32).rotateX(-PI/2),bxM('#ffe8f4',null,{rough:.2}),[1.3,.03,0],false));
 const bub=bxCloud(g,30,[-.5,1.5,.5,6,-.6,.6],'#dff6ff',.35,{op:.7});
 return{g,anim:t=>{const o=Math.max(0,Math.sin(t*.55))*.75;up.rotation.z=o;pearl.material.emissiveIntensity=1.2+o*2.4;mantle.forEach((m,k)=>m.position.y=.02+Math.sin(t*3+k)*.04*o);bub(t,o>.3?1.2:0)}}};

BEAST['Dentes-de-Abismo']=col=>{const g=new THREE.Group();const fish=[];const mF=bxM('#fff','escama',{vc:1,rough:.3,metal:.25});
 for(let k=0;k<8;k++){const f=group(g);const body=bxTube([[-1.1,0,0,.02,.02],[-.8,0,0,.12,.3],[-.1,0,0,.32,.52],[.45,.05,0,.34,.48],[.75,.02,0,.2,.25]],mF,{top:shade(col,.55),belly:'#bcd4e8',m:12,n:12});f.add(body);
  const jaw=group(f,[.55,-.12,0]);jaw.add(bxTube([[0,0,0,.2,.08],[.4,-.05,0,.16,.06],[.55,-.05,0,.02,.02]],mF,{top:'#2a3a4a',m:8,n:8}));bxTeeth(jaw,4,.08,.5,.08,.13,.18,bxHorn('#f4f1e8'),-1);bxTeeth(f,4,.5,.78,-.05,.15,.16,bxHorn('#f4f1e8'));
  [1,-1].forEach(s=>bxEye(f,[.55,.15,s*.25],.07,'#7fd8ff',{lid:false}));const lure=tube([[.3,.45,0],[.7,.9,0],[1.1,.8,0]],.015,bxM('#2a3a4a'),8);f.add(lure);f.add(mesh(new THREE.SphereGeometry(.07,8,6),glowM('#7fd8ff',2.6),[1.12,.78,0],false));
  const tl=group(f,[-1.05,0,0]);const fn=new THREE.Mesh(new THREE.CircleGeometry(.4,10,PI/2,PI),bxM(shade(col,.5),null,{side:THREE.DoubleSide}));tl.add(fn);
  fish.push({f,jaw,tl,o:[rr(-3,3),rr(-1.2,1.2),rr(-3,3)],ph:rnd()*TAU})}
 return{g,anim:t=>{const c=t%5,atk=c>3.6&&c<4.4;fish.forEach((F,k)=>{const a=t*.9+k*.8;F.f.position.set(F.o[0]+Math.cos(a)*1.6,1.6+F.o[1]+Math.sin(t*1.5+F.ph)*.3,F.o[2]+Math.sin(a)*1.6);F.f.rotation.y=-a;F.tl.rotation.y=Math.sin(t*10+F.ph)*.5;F.jaw.rotation.z=atk?-1.2:-Math.max(0,Math.sin(t*2+F.ph))*.2})}}};

BEAST['Leviatã-Coroa']=col=>{const g=new THREE.Group(),top=col,bel='#a8d8e8';const n=14;const P=[[2.8,0,0,.02,.02],[2.2,0,0,.9,.7]];for(let k=0;k<n;k++){const u=k/(n-1);P.push([-u*18,0,0,lerp(1.3,.2,u),lerp(1.2,.18,u)])}
 const B=bxBody(P,{nb:18,root:1,mat:bxM('#fff','escama',{vc:1,skin:1,bump:.04,rough:.35,metal:.1}),top,belly:bel,m:20,tex:1,pat:(c,t,a)=>{if(Math.sin(a)>.7&&Math.sin(t*40)>.5)c.lerp(C('#7fd8ff'),.35)}});g.add(B.mesh);
 const fm=bxGlass('#bfefff','#7fd8ff',{opacity:.55,side:THREE.DoubleSide,emissiveIntensity:.5,depthWrite:false});for(let k=0;k<14;k++){const t=.12+k*.055;const f=mesh(new THREE.PlaneGeometry(1.3,1.6*(1-k*.04)),fm,[0,.7,0],false);const w=group(null);w.add(f);bxOn(B,t,PI/2,w,-.1);f.rotation.y=PI/2}
 [1,-1].forEach(s=>{const f=mesh(new THREE.PlaneGeometry(2.4,1.2),fm,null,false);const w=group(null);w.add(f);f.position.y=.6;bxOn(B,.15,s*.2,w,0)});
 const hd=group(null);bxAt(B,0,hd,[2.8,0,0]);hd.position.x-=1.2;const jaw=bxSkull(hd,bxM('#fff','escama',{vc:1,rough:.35}),{L:2.4,w:.8,h:.65,sn:.6,dn:.2,top,belly:bel,teeth:8,th:.2,toothM:bxHorn('#f4f8ff'),eye:'#bfefff',er:.12,slit:1});
 const cm=glowM('#7fd8ff',1.8),crown=[];for(let k=0;k<9;k++){const a=-PI*.6+k/8*PI*1.2;const c=group(hd,[.2,.55,0]);c.rotation.x=a;c.add(bxTube([[0,0,0,.1,.1],[-.3,.9,0,.08,.08],[-.9,1.8,0,.05,.05],[-1.5,2.4+Math.abs(k-4)*.1,0,.01,.01]],cm,{m:6,n:8}));c.add(tube([[-.3,.9,0],[.1,1.5,0]],.04,cm,6));crown.push(c)}
 const barb=[1,-1].map(s=>{const pts0=[[2.1,-.35,s*.5],[2.6,-.9,s*1.1],[2.4,-1.8,s*1.6],[2.8,-2.6,s*2]];const m=tube(pts0,.05,bxM('#2a5a7a'),20);hd.add(m);return m});
 return{g,anim:t=>{const b=B.bones;B.mesh.position.y=0;let pz=0,py=0;for(let k=2;k<18;k++){const tz=Math.sin(t*.9-k*.75)*.6,ty=Math.sin(t*.6-k*.4)*.22;b[k].rotation.z=tz-pz;b[k].rotation.y=ty-py;pz=tz;py=ty}b[1].rotation.set(0,0,.75);b[2].rotation.z-=.75;b[0].rotation.z=.3+Math.sin(t*.5)*.1;
  const c=t%11;jaw.rotation.z=-(c>8&&c<9.5?Math.sin((c-8)/1.5*PI)*.6:.05);crown.forEach((cr,k)=>cr.children[0].material.emissiveIntensity=1.4+Math.sin(t*2-k*.5)*.8);barb.forEach((m,k)=>m.rotation.x=Math.sin(t*1.3+k)*.15)}}};

BEAST['Lebre-de-Geada']=col=>{const g=new THREE.Group(),top='#f8fbff',bel='#e8f0f8';const mF=bxM('#fff','pelo',{vc:1,bump:.05,rough:1});
 const body=group(g,[0,0,0]);body.add(bxTube([[-1,.95,0,.4,.4],[-.6,1.05,0,.78,.72],[.3,1.2,0,.62,.6],[.8,1.4,0,.38,.4],[1.05,1.5,0,.05,.05]],mF,{top,belly:bel,m:16,pat:(c,t,a)=>{if(Math.sin(a)>.3)c.lerp(C('#bfe0f8'),.15)}}));
 const hd=group(body,[1.05,1.65,0]);hd.add(bxTube([[-.25,0,0,.3,.32],[.1,0,0,.33,.3],[.4,-.08,0,.16,.15],[.48,-.1,0,.02,.02]],mF,{top,belly:bel,m:12,n:10}));hd.add(mesh(new THREE.SphereGeometry(.05,6,5),bxM('#ffc6d8'),[.47,-.06,0],false));
 [1,-1].forEach(s=>bxEye(hd,[.18,.08,s*.24],.065,'#7fd8ff',{lid:false}));const ears=[1,-1].map(s=>{const e=group(hd,[-.15,.25,s*.14]);e.add(bxTube([[0,0,0,.08,.05],[-.1,.5,0,.14,.04],[-.2,1,0,.1,.03],[-.25,1.25,0,.02,.02]],mF,{top,belly:'#ffd0e0',m:8,n:8}));e.add(mesh(new THREE.ConeGeometry(.06,.25,5),bxGlass('#dff6ff','#7fd8ff'),[-.24,1.3,0],false));e.rotation.x=s*-.2;return e});
 const ft=[1,-1].map(s=>{const l=group(body,[-.5,.65,s*.42]);l.add(bxTube([[0,.2,0,.3,.3],[.2,-.3,0,.18,.18],[.8,-.6,0,.24,.07],[1.1,-.62,0,.18,.04]],mF,{top,belly:bel,m:10,n:8}));return l});
 body.add(mesh(new THREE.SphereGeometry(.2,10,8),bxM('#ffffff','pelo'),[-1.1,1.05,0]));const frost=bxCloud(g,40,[-1,1,0,2.4,-.8,.8],'#dff6ff',.3,{op:.7});
 return{g,anim:(t,walk)=>{const h=walk?Math.max(0,Math.sin(t*6)):Math.max(0,Math.sin(t*2.4))*(t%6<2?1:0);body.position.y=h*(walk?1:.4);body.rotation.z=walk?Math.sin(t*6)*.18:0;ft.forEach(l=>l.rotation.z=-h*.7);ears.forEach((e,k)=>e.rotation.z=-.15-Math.sin(t*3+k)*.12-h*.35);hd.rotation.y=walk?0:Math.sin(t*.8)*.4;frost(t,.3)}}};

BEAST['Uivo-Branco']=col=>{const g=new THREE.Group();const one=(alpha)=>{const Q=bxQuad({len:3,girth:.68,hip:1.55,neck:.85,nup:.5,tail:1.8,tup:.3,kind:'pelo',bump:.06,rough:1,top:col,belly:'#ffffff',legTop:mixc(col,'#8aa0b8',.3),chest:1.15,legR:.14,claw:bxHorn('#cfe0ef'),toes:4,clawL:.18,
   pat:(c,t,a)=>{if(Math.sin(a)>.5)c.lerp(C('#9ab0c8'),.3*sstep(.5,1,Math.sin(a)))},
   head:(hd,m)=>{const j=bxSkull(hd,m,{L:1.05,w:.34,h:.34,sn:.55,dn:.12,top:col,belly:'#ffffff',teeth:4,th:.14,toothM:bxHorn('#fff'),eye:'#7fd8ff',er:.06,slit:1});
    [1,-1].forEach(s=>{const e=cone(.12,.4,m,[-.05,.38,s*.2],4);e.rotation.x=s*-.25;hd.add(e)});return j}});
  const B=Q.B,ice=bxGlass('#e8f8ff','#7fd8ff',{opacity:.85,emissiveIntensity:alpha?.9:.5});for(let i=0;i<(alpha?16:9);i++){const t=.62+i*.02,a=PI/2+rr(-.6,.6);const c=new THREE.Mesh(new THREE.OctahedronGeometry(.13,0),ice);c.scale.y=rr(2.5,alpha?6:4);const w=group(null);w.add(c);c.position.y=.25;c.rotation.z=-.5;bxOn(B,t,a,w,-.05)}
  const breath=bxCloud(Q.hd,20,[1,1.8,-.3,.3,-.3,.3],'#ffffff',.5,{op:.4});Q.g.scale.setScalar(alpha?1.2:.92);return Object.assign(Q,{breath})};
 const pack=[[0,0,0,1],[-3,0,2.6,0],[-2.6,0,-2.8,0]].map(([x,y,z,a],k)=>{const Q=one(a);Q.g.position.set(x,0,z);g.add(Q.g);Q.ph=k*2.3;return Q});
 return{g,anim:(t,walk)=>pack.forEach((Q,i)=>{const T=t+Q.ph,b=Q.B.bones;bxGait4(Q.legs,T,walk,6,.5);const c=t%12,howl=!walk&&c>8&&c<10.5?Math.sin((c-8)/2.5*PI):0;
  [7,8].forEach(k=>b[k].rotation.z=howl*.55);b[9].rotation.z=howl*.3;Q.jaw.rotation.z=-howl*.6-(walk?.1:0);[0,1,2,3].forEach(k=>{b[k].rotation.y=Math.sin(T*2-k*.7)*.2;b[k].rotation.z=-.1+Math.sin(T*1.2)*.05});b[4].position.y=Q.B.rest[4].y+(walk?Math.abs(Math.sin(T*6))*.08:Math.sin(T*1.5)*.02);Q.breath(t,.2)})}};

BEAST['Presa-Glacial']=col=>{const Q=bxQuad({len:4.4,girth:1.45,hip:1.9,neck:.5,nup:-.1,tail:.8,kind:'pelo',bump:.08,rough:1,top:col,belly:'#e8f4ff',legTop:shade(col,.8),chest:1.15,legR:.36,deep:1.05,hoof:bxHorn('#405060'),
  pat:(c,t,a)=>{if(Math.sin(a)<-.2)c.lerp(C('#6a8aa8'),.25)},head:(hd,m)=>{const j=bxSkull(hd,m,{L:1.2,w:.7,h:.7,sn:.7,dn:.55,top:shade(col,.85),belly:'#d8e8f4',eye:'#bfefff',er:.07});
   const tk=bxGlass('#f4fbff','#9fe0ff',{opacity:.92,emissiveIntensity:.35});[1,-1].forEach(s=>hd.add(bxTube([[.6,-.45,s*.35,.16,.16],[1.4,-1.2,s*.6,.14,.14],[2.4,-1,s*.75,.1,.1],[2.9,-.2,s*.6,.04,.04],[2.85,.2,s*.45,.005,.005]],tk,{m:10,n:16})));
   hd.add(bxTube([[.9,-.4,0,.18,.18],[1.1,-1.3,0,.13,.13],[1.3,-1.9,0,.07,.07],[1.6,-2,0,.03,.03]],m,{top:shade(col,.8),m:8,n:10}));return j}});
 const B=Q.B,ice=bxGlass('#e8f8ff','#5fb6ff',{opacity:.85,emissiveIntensity:.5});for(let i=0;i<24;i++){const t=rr(.3,.8),a=PI/2+rr(-.8,.8);const c=new THREE.Mesh(new THREE.ConeGeometry(.16,rr(.8,1.8),5),ice);c.position.y=.5;const w=group(null);w.add(c);bxOn(B,t,a,w,-.1)}
 const hm=bxM(mixc(col,'#ffffff',.3),'pelo',{rough:1});for(let i=0;i<40;i++){const t=rr(.25,.85),a=-rr(.2,PI-.2);const st=group(null);const L=rr(.4,.9);const c=cone(.12,L,hm,[0,-L/2,0],5);c.rotation.x=PI;st.add(c);bxOn(B,t,a,st,-.05);st.quaternion.identity()}
 const frost=bxCloud(Q.g,120,[-4,4,0,3.5,-3,3],'#dff6ff',.5,{op:.55});
 return{g:Q.g,anim:(t,walk)=>{const b=B.bones;bxGait4(Q.legs,t,walk,2.8,.3);b[4].position.y=B.rest[4].y+(walk?Math.abs(Math.sin(t*2.8))*.06:Math.sin(t*.9)*.03);const c=t%10,sw=!walk&&c>6&&c<8?Math.sin((c-6)/2*PI):0;
  b[8].rotation.y=sw*.4+Math.sin(t*.4)*.06;b[9].rotation.z=sw*.25;[0,1].forEach(k=>b[k].rotation.y=Math.sin(t*2.5-k)*.3);frost(t,-.2)}}};

/* ================= CAMADA V · O OSSUÁRIO ================= */
BEAST['Rói-Osso']=col=>{const g=new THREE.Group();const one=sz=>{const q=new THREE.Group(),top=col,bel='#b8b098';const mB=bxM('#fff','couro',{vc:1,skin:1,bump:.08,rough:.85}),mL=bxM('#fff','couro',{vc:1,rough:.85});
  const B=bxBody([[-2.4,1.2,0,.03,.03],[-1.8,1.35,0,.14,.14],[-1,1.65,0,.42,.4],[-.2,2.05,0,.58,.62],[.5,2.25,0,.48,.55],[.9,2.15,0,.26,.28],[1.25,1.95,0,.2,.22],[1.5,1.8,0,.18,.2]],{nb:9,root:3,mat:mB,top,belly:bel,m:14,tex:.5});q.add(B.mesh);
  const hd=group(null);bxAt(B,8,hd,[1.5,1.8,0]);const jaw=bxSkull(hd,mL,{L:.85,w:.26,h:.25,sn:.5,dn:.2,top:'#c8b8a0',belly:'#a89880',eye:'#d0ff7a',er:.05,teeth:5,th:.09,toothM:bxHorn('#f0ead0')});
  const bm=bxHorn('#e8e0cc');for(let i=0;i<9;i++){const c=cone(.07,rr(.25,.5),bm,[0,.18,0],5);const w=group(null);w.add(c);bxOn(B,.25+i*.06,PI/2,w,-.03)}
  const arms=[1,-1].map(s=>{const a=group(null);bxAt(B,5,a,[.75,1.95,s*.35]);a.add(bxTube([[0,0,0,.1,.1],[.25,-.6,s*.1,.07,.07],[.65,-1.2,s*.1,.05,.05]],mL,{top,m:8,n:8}));const h=group(a,[.65,-1.2,s*.1]);for(let k=0;k<3;k++){h.add(tube([[0,0,0],[.15,-.2,(k-1)*.08],[.3,-.18,(k-1)*.12]],.02,bm,6))}return a});
  const legs=[1,-1].map(s=>bxLeg(B.mesh,[-.7,1.55,s*.3],{r:.14,L:[.75,.7,.35],k:-1.3,mat:mL,top,belly:bel,claw:bm,toes:3,clawL:.2}));
  const bonePrey=mesh(new THREE.CylinderGeometry(.06,.06,.9,6),bm,[1.6,.05,0]);bonePrey.rotation.set(PI/2,0,.4);q.add(bonePrey);q.scale.setScalar(sz);return{q,B,arms,legs,jaw}};
 const grp=[[0,0,1],[-1.8,2.2,.8],[1.2,-2.4,.75]].map(([x,z,s],k)=>{const R=one(s);R.q.position.set(x,0,z);R.q.rotation.y=k*2.1;g.add(R.q);R.ph=k*1.7;return R});
 return{g,anim:(t,walk)=>grp.forEach(R=>{const T=t+R.ph,b=R.B.bones;R.legs.forEach((l,i)=>{const ph=T*(walk?8:0)+i*PI;l.hip.rotation.z=walk?Math.sin(ph)*.6:0;l.kn.rotation.z=walk?-Math.max(0,Math.sin(ph-.5))*.6:0});
  const pk=walk?0:Math.max(0,Math.sin(T*4));[6,7].forEach(k=>b[k].rotation.z=-pk*.35);R.jaw.rotation.z=-pk*.4;R.arms.forEach((a,k)=>a.rotation.z=walk?Math.sin(T*8+k*PI)*.4:-.2+Math.sin(T*4+k)*.25);b[8].rotation.y=Math.sin(T*1.7)*.4*(walk?0:1);[0,1].forEach(k=>b[k].rotation.y=Math.sin(T*3-k)*.2)})}};

BEAST['Fole-Ácido']=col=>{const g=new THREE.Group(),top=shade(col,.55),bel='#6a7a4a';const mB=bxM('#fff','couro',{vc:1,skin:1,bump:.1,rough:.6});
 const B=bxBody([[-1.8,1.7,0,.1,.1],[-1.4,1.75,0,.8,.75],[-.4,1.85,0,1.35,1.2],[.6,1.8,0,1.15,1.05],[1.3,1.6,0,.55,.5],[1.75,1.45,0,.35,.32],[1.95,1.4,0,.05,.05]],{nb:7,root:3,mat:mB,top,belly:bel,m:20,prof:(t,a)=>1+.08*Math.sin(t*30)*Math.sin(a*4)});g.add(B.mesh);
 const gl=bxGlass(col,col,{opacity:.78,emissiveIntensity:1.1}),sacs=[];for(let k=0;k<9;k++){const s=mesh(new THREE.SphereGeometry(rr(.3,.5),16,12),gl,null,false);const w=group(null);w.add(s);bxOn(B,rr(.2,.65),rr(-.2,PI+.2),w,-.15);sacs.push(s);
  const vm=bxM('#3a4a2a');for(let v=0;v<3;v++){const a=v*2.1;s.add(tube([[0,0,0],[Math.cos(a)*.3,.1,Math.sin(a)*.3],[Math.cos(a)*.5,-.1,Math.sin(a)*.5]],.02,vm,6))}}
 const hd=group(null);bxAt(B,6,hd,[1.95,1.4,0]);const mo=new THREE.Mesh(new THREE.CylinderGeometry(.22,.38,.7,12,1,true),bxM('#3a3a2a',null,{side:THREE.DoubleSide}));mo.rotation.z=-PI/2;mo.position.x=.15;hd.add(mo);hd.add(mesh(new THREE.CircleGeometry(.21,12),glowM(col,2),[.5,0,0],false).rotateY(PI/2));
 [[.0,.3],[-.1,.38],[.1,.2]].forEach(([x,y])=>[1,-1].forEach(s=>bxEye(hd,[x,y,s*.3],.045,'#d0ff7a',{lid:false})));
 const legs=[[.6,.75],[.6,-.75],[-.8,.8],[-.8,-.8]].map(([x,z],i)=>bxLeg(B.mesh,[x,1,z],{r:.13,L:[.55,.5,.2],k:i<2?1:-1,mat:bxM('#fff','couro',{vc:1}),top:'#3a3a28',belly:'#2a2a20',claw:bxHorn('#c8c8a0'),toes:3,clawL:.15}));
 const drip=bxCloud(g,50,[-1.2,1.5,0,2.4,-1.2,1.2],col,.3,{op:.9});const spit=bxCloud(hd,24,[.6,3,-.2,.2,-.2,.2],col,.5,{op:.95});
 return{g,anim:(t,walk)=>{const b=B.bones;bxGait4(legs,t,walk,5,.35);const k=Math.sin(t*2.2);b[3].scale.set(1+k*.04,1-k*.05,1+k*.04);sacs.forEach((s,i)=>s.scale.setScalar(.85+Math.max(0,Math.sin(t*2.2+i))*.35));
  const c=t%6,sp=!walk&&c>4.5&&c<5.3;b[5].rotation.z=sp?.35:0;drip(t,-.8);spit(t,0);hd.children.forEach(o=>{if(o.isPoints)o.visible=sp})}}};

BEAST['Carcaça-Que-Anda']=col=>{const Q=bxQuad({len:3.8,girth:1.05,hip:1.7,neck:.9,nup:.25,tail:2,kind:'couro',bump:.1,rough:.7,top:'#5a4a3e',belly:'#3a2e26',legR:.2,claw:bxHorn('#e8e0cc'),toes:3,clawL:.3,
  head:(hd,m)=>{const j=bxSkull(hd,m,{L:.9,w:.35,h:.32,sn:.6,dn:.15,top:'#4a3a30',eye:false,teeth:4,th:.1,toothM:bxHorn('#efe8d6')});return j}});
 const B=Q.B,bm=bxM('#efe8d6','osso',{rough:.5,bump:.04}),bmv=bxHorn('#efe8d6',{vc:1});
 // crânio emprestado de outra criatura, usado como máscara
 const sk=group(Q.hd,[.25,.05,0]);sk.add(bxTube([[-.4,.05,0,.55,.5],[.2,.08,0,.6,.48],[.8,-.05,0,.38,.3],[1.4,-.12,0,.22,.15],[1.5,-.14,0,.02,.02]],bmv,{top:'#f2ecdc',belly:'#d8d0bc',m:14,n:14}));
 [1,-1].forEach(s=>{sk.add(mesh(new THREE.SphereGeometry(.16,10,8),basicM('#050403'),[.25,.2,s*.42],false));sk.add(mesh(new THREE.SphereGeometry(.05,8,6),glowM('#9adf6a',2.6),[.3,.2,s*.44],false));
  sk.add(bxTube([[-.2,.4,s*.35,.12,.12],[-.7,.8,s*.6,.09,.09],[-1.3,.9,s*.5,.05,.05],[-1.6,.6,s*.35,.01,.01]],bmv,{top:'#e8e0cc',m:8,n:10}))});bxTeeth(sk,5,.6,1.3,-.25,.18,.2,bm);
 // costelas por cima do corpo como armadura
 for(let i=0;i<7;i++){const t=.3+i*.06;[1,-1].forEach(s=>{const r=new THREE.Mesh(new THREE.TorusGeometry(1.05,.07,6,18,PI*.75),bm);r.rotation.set(0,PI/2,s>0?.2:PI-.2);const w=group(null);w.add(r);bxOn(B,t,PI/2,w,-.6);w.quaternion.identity()})}
 for(let i=0;i<10;i++){const v=mesh(new THREE.CylinderGeometry(.13,.16,.22,8),bm,null);const w=group(null);w.add(v);bxOn(B,.2+i*.07,PI/2,w,-.02)}
 const shed=[];const sm=bxM('#8a7a62','couro',{side:THREE.DoubleSide,rough:.9,op:.85,tr:true});for(let i=0;i<5;i++){const p=mesh(new THREE.PlaneGeometry(.8,1.2,3,3),sm,null,false);const w=group(null);w.add(p);p.position.y=-.5;bxOn(B,rr(.3,.7),-rr(.4,1.2)*(i%2?1:-1)-PI/2+PI/2,w,0);shed.push(p)}
 return{g:Q.g,anim:(t,walk)=>{const b=B.bones;bxGait4(Q.legs,t,walk,3.4,.4);b[4].position.y=B.rest[4].y+(walk?Math.abs(Math.sin(t*3.4))*.07:0);const c=t%9,tw=!walk&&c>3&&c<4.2?Math.sin((c-3)*PI*3)*.25:0;
  b[9].rotation.x=tw+Math.sin(t*.6)*.1;b[8].rotation.z=Math.sin(t*.5)*.12;[0,1,2].forEach(k=>b[k].rotation.y=Math.sin(t*1.2-k)*.2);shed.forEach((p,k)=>p.rotation.x=Math.sin(t*1.5+k)*.2)}}};

BEAST['O Ceifador Pálido']=col=>{const g=new THREE.Group(),top=col,bel='#c8c4b8';
 const B=bxBody([[-6.5,2.9,0,.02,.02],[-5,2.8,0,.14,.14],[-3,2.7,0,.3,.28],[-1.4,2.65,0,.62,.6],[0,2.7,0,.78,.72],[1.3,2.9,0,.55,.58],[2.3,3.4,0,.32,.32],[3.2,3.8,0,.28,.28],[3.8,3.9,0,.26,.26]],{nb:12,root:5,mat:bxM('#fff','couro',{vc:1,skin:1,bump:.06,rough:.8}),top,belly:bel,m:18,tex:.7});g.add(B.mesh);
 const bm=bxHorn('#f4f2ea',{vc:1}),hd=group(null);bxAt(B,11,hd,[3.8,3.9,0]);const jaw=bxSkull(hd,bxM('#fff','osso',{vc:1,rough:.45}),{L:1.5,w:.4,h:.38,sn:.55,dn:.15,top:'#f6f2e6',belly:'#d8d2c2',eye:false,teeth:7,th:.14,toothM:bxHorn('#ffffff')});
 [1,-1].forEach(s=>{hd.add(mesh(new THREE.SphereGeometry(.13,10,8),basicM('#020203'),[.45,.18,s*.32],false));hd.add(mesh(new THREE.SphereGeometry(.05,8,6),glowM('#dff6ff',3),[.5,.18,s*.34],false));hd.add(bxTube([[0,.3,s*.25,.08,.08],[-.6,.5,s*.4,.06,.06],[-1.3,.35,s*.45,.01,.01]],bm,{top:'#f4f2ea',m:6,n:8}))});
 const wings=[1,-1].map(s=>bxWing(B.mesh,s,{at:[.8,3.15,s*.5],span:1.2,key:'ceifador',tex:{c0:'#3a3834',c1:'#a8a090',vein:'rgba(230,230,220,.45)',tatter:1},bone:bm,top:'#e8e4da'}));
 const sm=new THREE.MeshStandardMaterial({color:'#e8e4da',metalness:.45,roughness:.25});sm.userData.noTx=1;const scy=group(null);scy.add(bxTube([[0,0,0,.12,.12],[-.4,.9,0,.1,.12],[-.2,2.1,0,.06,.1],[.7,2.9,0,.03,.06],[1.3,3,0,.005,.01]],sm,{m:6,n:16}));scy.rotation.z=-.3;bxAt(B,0,scy,[-6.5,2.9,0]);
 const legs=[1,-1].map(s=>bxLeg(B.mesh,[-.5,2.3,s*.5],{r:.16,L:[.9,.85,.4],k:-1,mat:bxM('#fff','couro',{vc:1}),top,belly:bel,claw:bxHorn('#fff'),toes:3,clawL:.35}));
 const mist=bxCloud(g,120,[-6,4,0,4,-6,6],'#dff6ff',1.2,{op:.22});
 return{g,air:true,anim:(t,fly)=>{const b=B.bones,f=Math.sin(t*1.7)*.62;wings.forEach((w,k)=>{const s=k?-1:1;w.rotation.x=-s*f});B.mesh.position.y=Math.sin(t*1.7+1)*.35;legs.forEach(l=>{l.hip.rotation.z=1.2;l.kn.rotation.z=-1.1});
  for(let k=0;k<5;k++){b[k].rotation.z=Math.sin(t*1.2-k*.5)*.08;b[k].rotation.y=Math.sin(t*.8-k*.4)*.1}[6,7,8,9,10].forEach((k,i)=>b[k].rotation.y=Math.sin(t*.5-i*.3)*.06);const c=t%8;jaw.rotation.z=-(c>6&&c<7.2?Math.sin((c-6)/1.2*PI)*.9:.05);scy.rotation.x=Math.sin(t*1.2)*.25;mist(t,.15)}}};

/* ================= CAMADA VI · A FORNALHA ================= */
BEAST['Lagarto-Brasa']=col=>{const g=new THREE.Group(),top='#2a1a16',bel='#3a2420';const mB=bxM('#fff','escama',{vc:1,skin:1,bump:.08,rough:.8,em:col,ei:2.2,emk:'fenda'}),mL=bxM('#fff','escama',{vc:1,rough:.8,em:col,ei:1.6,emk:'fenda'});
 const B=bxBody([[-4.4,.9,0,.03,.03],[-3.4,.95,0,.18,.15],[-2,1,0,.42,.35],[-.8,1.05,0,.72,.55],[.4,1.1,0,.75,.56],[1.3,1.15,0,.48,.4],[1.9,1.2,0,.36,.3],[2.3,1.2,0,.3,.26]],{nb:11,root:4,mat:mB,top,belly:bel,m:18,tex:.6});g.add(B.mesh);
 const hd=group(null);bxAt(B,10,hd,[2.3,1.2,0]);const jaw=bxSkull(hd,mL,{L:1.2,w:.42,h:.28,sn:.7,dn:.05,top,belly:bel,teeth:6,th:.11,toothM:bxHorn('#ffd8a8'),eye:'#ffd36b',er:.06,slit:1});
 const mouthG=mesh(new THREE.SphereGeometry(.25,10,8),glowM('#ffb347',2.4),[.6,-.22,0],false);mouthG.scale.set(2,.3,.8);hd.add(mouthG);
 const pl=bxM('#2a1a14','pedra',{rough:1,bump:.1});for(let i=0;i<14;i++){const s=mesh(new THREE.DodecahedronGeometry(rr(.12,.22),0),pl,null);bxOn(B,.25+i*.04,PI/2+rr(-.3,.3),s,-.04)}
 const legs=[[.9,.6,1],[.9,-.6,1],[-1.3,.65,-1],[-1.3,-.65,-1]].map(([x,z,k])=>bxLeg(B.mesh,[x,.95,z],{r:.16,L:[.5,.45,.3],k:k*.5,mat:mL,top,belly:bel,claw:bxHorn('#1a1008'),toes:4,clawL:.2}));legs.forEach((l,i)=>l.hip.rotation.x=(i%2?-1:1)*.5);
 const emb=bxCloud(g,70,[-4,2.5,.5,4,-1.2,1.2],'#ffb347',.45,{op:.95});const rock=mesh(new THREE.DodecahedronGeometry(.25,0),glowM('#ff7a2a',2.2),[0,0,0],false);g.add(rock);
 return{g,anim:(t,walk)=>{const b=B.bones;legs.forEach((l,i)=>{const ph=t*(walk?6:0)+(i===0||i===3?0:PI);l.hip.rotation.y=walk?Math.sin(ph)*.5:0;l.kn.rotation.z=walk?Math.max(0,Math.sin(ph+1))*.4:0});
  for(let k=0;k<11;k++)b[k].rotation.y=Math.sin(t*(walk?6:1.2)-k*.5)*(walk?.12:.04);const hun=.5+.5*Math.sin(t*.7);B.mesh.material.emissiveIntensity=1.4+hun*2;const c=t%7,sp=!walk&&c>5&&c<5.6;jaw.rotation.z=sp?-.7:-.04;
  const u=(c-5)/2;rock.visible=c>5.3&&c<7;if(rock.visible)rock.position.set(3+u*9,1.4+Math.sin(u*PI)*3,0);emb(t,.9)}}};

BEAST['Comedor-de-Cristal']=col=>{const Q=bxQuad({len:3.6,girth:1.1,hip:1.2,neck:.8,nup:-.15,tail:1.8,kind:'quitina',bump:.06,rough:.45,top:'#4a3a5a',belly:'#8a7a9a',legR:.24,claw:bxHorn('#2a2030'),toes:3,clawL:.4,
  head:(hd,m)=>{const j=bxSkull(hd,m,{L:1.8,w:.34,h:.3,sn:.45,dn:.4,top:'#5a4a6a',belly:'#9a8aaa',eye:'#ff9aff',er:.05});const tg=tube([[1.75,-.42,0],[2.1,-.6,0],[2.4,-.5,0]],.035,glowM('#ff9aff',1.6),10);hd.add(tg);hd.userData.tg=tg;return j}});
 const B=Q.B,cr=new THREE.MeshStandardMaterial({color:'#ffe9ff',emissive:col,emissiveIntensity:1.2,roughness:.08,metalness:.1});cr.userData.noTx=1;const tips=[];
 for(let i=0;i<22;i++){const t=rr(.25,.78),a=PI/2+rr(-1,1);const cl=group(null);for(let k=0;k<3;k++){const c=new THREE.Mesh(new THREE.OctahedronGeometry(rr(.12,.22),0),cr);c.scale.y=rr(2.5,5);c.position.set(rr(-.12,.12),c.scale.y*.12,rr(-.12,.12));c.rotation.set(rr(-.4,.4),rnd(),rr(-.4,.4));cl.add(c)}bxOn(B,t,a,cl,-.05);tips.push(cl)}
 for(let i=0;i<8;i++){const t=.3+i*.06;[1,-1].forEach(s=>{const p=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,.12,12,1,true,0,PI*.8),bxM('#3a2a4a','quitina',{side:THREE.DoubleSide}));p.rotation.set(PI/2,0,0);const w=group(null);w.add(p);bxOn(B,t,PI/2+s*.9,w,-.8);w.quaternion.identity();w.rotation.x=s*.2})}
 const arcs=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(48*3),3)),new THREE.LineBasicMaterial({color:'#ffd0ff',transparent:true,opacity:0}));Q.g.add(arcs);
 return{g:Q.g,anim:(t,walk)=>{const b=B.bones;bxGait4(Q.legs,t,walk,3.6,.32);const c=t%5,on=c>3.8&&c<4.6;cr.emissiveIntensity=on?2.8+Math.random():1+Math.sin(t*1.5)*.3;
  [7,8].forEach(k=>b[k].rotation.z=walk?0:-.25+Math.sin(t*1.2)*.1);const tg=Q.hd.userData.tg;tg.scale.x=1+Math.max(0,Math.sin(t*3))*.6;[0,1,2].forEach(k=>b[k].rotation.y=Math.sin(t*1.5-k)*.18);
  arcs.material.opacity=on?.9:0;if(on){const p=arcs.geometry.attributes.position,w=V();Q.g.updateMatrixWorld();const inv=Q.g.matrixWorld.clone().invert();for(let s=0;s<6;s++){const A=tips[Math.floor(Math.random()*tips.length)],Bt=tips[Math.floor(Math.random()*tips.length)];const a=A.getWorldPosition(V()).applyMatrix4(inv),bb=Bt.getWorldPosition(V()).applyMatrix4(inv);a.y+=.4;bb.y+=.4;
   let x=a.clone();for(let k=0;k<4;k++){const nx=a.clone().lerp(bb,(k+1)/4).add(V(rr(-.25,.25),rr(-.15,.35),rr(-.25,.25)));const i=(s*8+k*2)*3;p.array.set([x.x,x.y,x.z,nx.x,nx.y,nx.z],i);x=nx}}p.needsUpdate=true}}}};

BEAST['Dragão-Prisma']=col=>{const g=new THREE.Group(),top='#f3e6ff',bel='#ffffff';const mB=bxM('#fff','escama',{vc:1,skin:1,bump:.03,rough:.15,metal:.2,em:'#c9a7ff',ei:.35});
 const B=bxBody([[-6,2.9,0,.03,.03],[-4.6,2.8,0,.2,.2],[-2.8,2.7,0,.42,.4],[-1.2,2.65,0,.78,.72],[.2,2.75,0,.9,.82],[1.4,2.95,0,.62,.64],[2.4,3.5,0,.36,.36],[3.3,3.9,0,.3,.3],[3.9,4.05,0,.28,.28]],{nb:12,root:5,mat:mB,top,belly:bel,m:20,tex:.6});g.add(B.mesh);
 const mL=bxM('#fff','escama',{vc:1,rough:.15,metal:.2}),hd=group(null);bxAt(B,11,hd,[3.9,4.05,0]);const jaw=bxSkull(hd,mL,{L:1.5,w:.38,h:.36,sn:.55,dn:.12,top,belly:bel,teeth:6,th:.12,toothM:bxHorn('#fff'),eye:'#ffffff',er:.08,slit:1});
 const cr=new THREE.MeshStandardMaterial({color:'#ffffff',emissive:'#ff9aff',emissiveIntensity:1.1,roughness:.05,metalness:.1,transparent:true,opacity:.85});cr.userData.noTx=1;const prisms=[];
 for(let i=0;i<26;i++){const t=rr(.2,.85),a=PI/2+rr(-.8,.8);const c=new THREE.Mesh(new THREE.OctahedronGeometry(.2,0),cr);c.scale.y=rr(2.5,5)*(1-Math.abs(t-.55));c.position.y=c.scale.y*.15;const w=group(null);w.add(c);bxOn(B,t,a,w,-.05);prisms.push(c)}
 for(let k=0;k<5;k++){const c=new THREE.Mesh(new THREE.OctahedronGeometry(.16,0),cr);c.scale.y=4-k*.5;c.position.set(-.3-k*.25,.5+k*.05,0);c.rotation.z=1+k*.1;hd.add(c)}
 const wings=[1,-1].map(s=>bxWing(B.mesh,s,{at:[.8,3.2,s*.55],span:1.2,key:'prisma',tex:{c0:'#a8d8ff',c1:'#ffd0ff',vein:'rgba(255,255,255,.7)'},bone:mL,top,glow:'#c9a7ff'}));wings.forEach(w=>w.children[0].material.transparent=true);
 const beams=[];for(let k=0;k<6;k++){const bm=new THREE.Mesh(new THREE.CylinderGeometry(.04,.14,8,8,1,true),addM(['#ff6a9a','#ffd36b','#7dffb0','#7fd8ff','#a78bfa','#ffffff'][k],.22,{side:THREE.DoubleSide}));bm.geometry.translate(0,4,0);const p=group(g,[.2,2.9,0]);p.add(bm);beams.push(p)}
 const legs=[1,-1].map(s=>bxLeg(B.mesh,[-.6,2.35,s*.55],{r:.18,L:[.95,.85,.45],k:-1,mat:mL,top,belly:bel,claw:bxHorn('#fff'),toes:3,clawL:.38}));
 return{g,air:true,anim:(t,fly)=>{const b=B.bones,f=Math.sin(t*2)*.66;wings.forEach((w,k)=>{const s=k?-1:1;w.rotation.x=-s*f});B.mesh.position.y=Math.sin(t*2+1)*.28;legs.forEach(l=>{l.hip.rotation.z=1.1;l.kn.rotation.z=-1});
  for(let k=0;k<5;k++)b[k].rotation.y=Math.sin(t*1.1-k*.5)*.08;[6,7,8,9,10].forEach((k,i)=>b[k].rotation.y=Math.sin(t*.7-i*.3)*.07);jaw.rotation.z=-.06;
  const c=t%10,on=c>6&&c<9,k2=on?Math.sin((c-6)/3*PI):0;beams.forEach((p,k)=>{p.rotation.set(Math.sin(t*.7+k)*1.2,t*.5+k*1.05,PI/2+Math.cos(t*.5+k)*.8);p.scale.set(1,.2+k2,1);p.visible=k2>.02});prisms.forEach((c2,k)=>c2.material.emissiveIntensity=1+k2*2+Math.sin(t*3+k)*.2)}}};

/* pedra viva: as estátuas do templo recebem musgo, runas e rachaduras */
function bxGolemDeco(r,kneel){const moss=bxM('#4a6a32','pelo',{rough:1}),rn=glowM('#ffb347',2.2);r.g.traverse(o=>{if(o.isMesh&&o.geometry.type==='BoxGeometry'&&o.material.color&&o.material.color.getHex()!==0&&!o.userData.deco){const p=o.geometry.parameters;if(p.width<.3)return;
  for(let k=0;k<3;k++){const m=mesh(new THREE.IcosahedronGeometry(rr(.12,.22),0),moss,[rr(-p.width/2,p.width/2),p.height/2,rr(-p.depth/2,p.depth/2)]);m.scale.y=.5;m.userData.deco=1;o.add(m)}
  if(rnd()<.4){const c=mesh(new THREE.BoxGeometry(.04,p.height*.6,.04),rn,[p.width/2+.01,0,rr(-p.depth/3,p.depth/3)],false);c.userData.deco=1;c.rotation.x=rr(-.3,.3);o.add(c)}}});return r}
BEAST['Vigias de Pedra']=col=>{const r=buildGolem({t:'golem',spear:true},col);return bxGolemDeco(r)};
BEAST['O Ajoelhado']=col=>{const r=buildGolem({t:'golem',kneel:true},col);bxGolemDeco(r,1);const fl=glowM('#bfefff',1.4);for(let i=0;i<9;i++){const a=rnd()*TAU,d=rr(1,2.4);const f=group(r.g,[Math.cos(a)*d,0,Math.sin(a)*d]);f.add(mesh(new THREE.CylinderGeometry(.015,.015,.3,4),bxM('#6a8a5a'),[0,.15,0]));f.add(mesh(new THREE.SphereGeometry(.07,6,5),fl,[0,.32,0],false))}return r};
