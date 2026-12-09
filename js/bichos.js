/* ================= BICHOS DA ILHA (js/bichos.js) =================
   Modelos do Blender (tools/blender/build_fauna.py -> models/fauna.glb): baleia, golfinho, tartaruga, raia,
   gaivota, cervo, ovelha e pato. Cada bicho tem um comportamento simples; o laço principal chama a.up(dt,now)
   para todos os bichos da cena atual (w.fa). */
let FA_P=null;
function faGLB(){if(!FA_P)FA_P=(THREE.GLTFLoader?fetch('models/fauna.glb?b=99',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}):Promise.reject(new Error('sem GLTFLoader')))
  .then(buf=>new Promise((ok,no)=>new THREE.GLTFLoader().parse(buf,'',ok,no))).then(gl=>{const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72});mat.userData.noTx=1;const T={};
   gl.scene.traverse(o=>{if(o.isMesh){o.material=mat;o.castShadow=true}});gl.scene.children.forEach(o=>T[o.name]=o);return T});return FA_P}
// cria um bicho vazio na hora e põe o modelo quando o arquivo chega
function faMake(w,par,kind,o={}){const g=new THREE.Group();g.rotation.order='YXZ';par.add(g);const A={g,kind,P:{},o,ph:rnd()*100};
 faGLB().then(T=>{const src=T[kind];if(!src)return;const m=src.clone(true);m.scale.setScalar(o.sc||1);
  if(o.tint)m.traverse(x=>{if(x.isMesh){x.material=x.material.clone();x.material.color.set(o.tint)}});
  m.traverse(x=>{const k=x.name.split('_')[1];if(k)A.P[k]=x});g.add(m)}).catch(e=>console.warn('fauna:',e.message));
 (w.fa=w.fa||[]).push(A);return A}
const faHead=(g,vx,vz,k)=>{const a=Math.atan2(vx,vz);let d=a-g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));g.rotation.y+=d*k};

/* caminhos fechados: devolve pos(u) e tangente; u em [0,1) */
function faLoop(P){const cv=new THREE.CatmullRomCurve3(P.map(([x,z])=>V(x,0,z)),true);const L=cv.getLength();return{L,at:u=>cv.getPointAt(((u%1)+1)%1),tan:u=>cv.getTangentAt(((u%1)+1)%1)}}
const faCirc=(c,r,n=24)=>[...Array(n)].map((_,k)=>[c[0]+Math.cos(k/n*TAU)*r,c[1]+Math.sin(k/n*TAU)*r]);

/* nadadores e voadores que seguem um caminho */
// baleia: nada devagar, sobe para respirar (borrifo), mergulha mostrando a cauda
function faBaleia(w,par,loop,o){const A=faMake(w,par,'baleia',o),sc=o.sc||1,sp=(o.sp||4)/loop.L;let u=o.u||0;
 const sp0=new THREE.Mesh(new THREE.SphereGeometry(1,10,8),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0,depthWrite:false}));sp0.position.set(0,2.2*sc,3.6*sc);A.g.add(sp0);
 A.up=(dt,now)=>{u+=dt*sp;const p=loop.at(u),t=loop.tan(u),f=((now+A.ph)/30)%1,s=f<.34?Math.sin(f/.34*PI):0;
  A.g.position.set(p.x,(o.y||0)-2.6*sc+2.55*sc*s,p.z);faHead(A.g,t.x,t.z,.05);A.g.rotation.x=f<.34?-Math.cos(f/.34*PI)*.22:0;
  if(A.P.cauda)A.P.cauda.rotation.x=Math.sin(now*1.1+A.ph)*.28+(f>.28&&f<.36?.5:0);
  const b=f>.12&&f<.22?(f-.12)/.1:0;sp0.material.opacity=b?(1-b)*.75:0;sp0.scale.set(.5+b*1.2,.8+b*3.5,.5+b*1.2).multiplyScalar(sc);sp0.position.y=(2+b*2.5)*sc};return A}
// golfinho: em grupo, salta em arcos
function faGolfinho(w,par,loop,o){const A=faMake(w,par,'golfinho',o),sc=o.sc||1,sp=(o.sp||7)/loop.L;let u=o.u||0;const lat=o.lat||0,jp=o.jp||0;
 A.up=(dt,now)=>{u+=dt*sp;const p=loop.at(u),t=loop.tan(u),f=((now*.42+jp)%1),air=f<.45,q=air?f/.45:0;
  A.g.position.set(p.x-t.z*lat,(o.y||0)+(air?Math.sin(q*PI)*1.5*sc-.25*sc:-.7*sc),p.z+t.x*lat);faHead(A.g,t.x,t.z,.2);A.g.rotation.x=air?-Math.cos(q*PI)*.8:0;
  if(A.P.cauda)A.P.cauda.rotation.x=Math.sin(now*7+A.ph)*.35};return A}
// tartaruga: logo abaixo da superfície, remando
function faTartaruga(w,par,loop,o){const A=faMake(w,par,'tartaruga',o),sc=o.sc||1,sp=(o.sp||1.2)/loop.L;let u=o.u||0;const lat=o.lat||0;
 A.up=(dt,now)=>{u+=dt*sp;const p=loop.at(u),t=loop.tan(u),k=Math.sin(now*1.6+A.ph);A.g.position.set(p.x-t.z*lat,(o.y||0)-.32*sc+Math.sin(now*.7+A.ph)*.06,p.z+t.x*lat);faHead(A.g,t.x,t.z,.1);
  const P=A.P;if(P.nadE){P.nadE.rotation.y=k*.55;P.nadE.rotation.z=k*.25;P.nadD.rotation.y=-k*.55;P.nadD.rotation.z=-k*.25}if(P.patE){P.patE.rotation.y=-k*.3;P.patD.rotation.y=k*.3}};return A}
// raia: plana baixo sobre o mar, batendo as asas devagar
function faRaia(w,par,loop,o){const A=faMake(w,par,'raia',o),sp=(o.sp||6)/loop.L;let u=o.u||0;
 A.up=(dt,now)=>{u+=dt*sp;const p=loop.at(u),t=loop.tan(u),k=Math.sin(now*1.5+A.ph);A.g.position.set(p.x,(o.y||6)+Math.sin(now*.6+A.ph)*1.2,p.z);faHead(A.g,t.x,t.z,.08);A.g.rotation.z=-k*.08;A.g.rotation.x=-Math.cos(now*1.5+A.ph)*.06;
  if(A.P.asaE){A.P.asaE.rotation.z=k*.45;A.P.asaD.rotation.z=-k*.45}};return A}
// gaivota: voa em roda, bate as asas e plana
function faGaivota(w,par,c,o){const A=faMake(w,par,'gaivota',o),r=o.r||12,sp=(o.sp||5)/r*(o.dir||1);let a=o.a||rnd()*TAU;const h=o.h||12;
 A.up=(dt,now)=>{a+=dt*sp;const rr2=r+Math.sin(now*.3+A.ph)*r*.25,x=c[0]+Math.cos(a)*rr2,z=c[1]+Math.sin(a)*rr2;A.g.position.set(x,h+Math.sin(now*.5+A.ph)*2,z);
  faHead(A.g,-Math.sin(a)*sp,Math.cos(a)*sp,.3);A.g.rotation.z=-.35*Math.sign(sp);const fl=(Math.sin(now*.35+A.ph)>-.2)?Math.sin(now*9+A.ph)*.55:.08;if(A.P.asaE){A.P.asaE.rotation.z=fl;A.P.asaD.rotation.z=-fl}};return A}
// pato: nada para lá e para cá num trecho do rio, balançando
function faPato(w,par,pts,o){const A=faMake(w,par,'pato',o),cv=new THREE.CatmullRomCurve3(pts.map(([x,z])=>V(x,0,z))),L=cv.getLength(),sp=(o.sp||.6)/L;let u=o.u||rnd(),d=1;
 A.up=(dt,now)=>{u+=dt*sp*d;if(u>1){u=1;d=-1}if(u<0){u=0;d=1}const p=cv.getPointAt(u),t=cv.getTangentAt(u).multiplyScalar(d),lat=o.lat||0;
  A.g.position.set(p.x-t.z*lat+Math.sin(now*.4+A.ph)*.4,(o.y||0)+Math.sin(now*2.2+A.ph)*.03,p.z+t.x*lat);faHead(A.g,t.x,t.z,.06);A.g.rotation.z=Math.sin(now*1.7+A.ph)*.05};return A}

/* bichos de terra: andam até um ponto, param, pastam */
function faPasto(w,par,kind,c,R,h,o){const A=faMake(w,par,kind,o),sc=o.sc||1,sp=(o.sp||.9)*sc;let tx=c[0],tz=c[1],wait=rr(0,4),graze=0,walk=0;
 const pick=()=>{const a=rnd()*TAU,d=Math.sqrt(rnd())*R;tx=c[0]+Math.cos(a)*d;tz=c[1]+Math.sin(a)*d};A.g.position.set(c[0]+rr(-R,R)*.5,0,c[1]+rr(-R,R)*.5);pick();
 A.up=(dt,now)=>{const g=A.g,dx=tx-g.position.x,dz=tz-g.position.z,dd=Math.hypot(dx,dz);
  if(wait>0){wait-=dt;walk=Math.max(0,walk-dt*3);graze+=((wait>1?1:0)-graze)*Math.min(1,dt*2);if(wait<=0)pick()}
  else if(dd<.3){wait=rr(3,9)}else{const s=Math.min(dd,sp*dt);g.position.x+=dx/dd*s;g.position.z+=dz/dd*s;faHead(g,dx,dz,.08);walk=Math.min(1,walk+dt*3);graze+=(0-graze)*Math.min(1,dt*4)}
  g.position.y=h(g.position.x,g.position.z);const P=A.P,k=Math.sin(now*7*(o.step||1)+A.ph)*.5*walk;
  if(P.PE){P.PE.rotation.x=k;P.TD.rotation.x=k;P.PD.rotation.x=-k;P.TE.rotation.x=-k}if(P.cabeca)P.cabeca.rotation.x=graze*(o.dip||.95)+Math.sin(now*.8+A.ph)*.05};return A}

/* ---------- a ilha (mapa) ---------- */
function faIlha(w,s){const I=EL.island,c=[0,-6],N=I.WALL.length;
 const wallR=a=>{const k=Math.round(((a%TAU+TAU)%TAU)/TAU*N)%N,p=I.WALL[k];return Math.hypot(p[0]-c[0],p[1]-c[1])};
 // laguna: entre a praia e a muralha, sem encostar em terra
 const LAG=[];for(let k=0;k<96;k++){const a=k/96*TAU,cs=Math.cos(a),sn=Math.sin(a);let r=0;while(r<300&&I.landSdf(c[0]+cs*r,c[1]+sn*r)<0)r+=1.5;const W=wallR(a);let m=r+(W-r)*.4;
  while(m<W-6&&I.landSdf(c[0]+cs*m,c[1]+sn*m)<5)m+=1.5;LAG.push([c[0]+cs*m,c[1]+sn*m])}
 const lag=faLoop(LAG);
 // fora da muralha
 let RW=0;I.WALL.forEach(p=>RW=Math.max(RW,Math.hypot(p[0]-c[0],p[1]-c[1])));const fora=faLoop(faCirc(c,RW+38,36));
 [0,.5].forEach(u=>faBaleia(w,s,fora,{u,sc:.75,sp:3.2}));
 [0,.45].forEach(u0=>[0,1,2].forEach(j=>faGolfinho(w,s,lag,{u:u0+j*.004,lat:(j-1)*1.6,jp:j*.13,sc:.75,sp:6})));
 [.2,.35,.7,.85].forEach((u,j)=>faTartaruga(w,s,lag,{u,lat:j%2?3:-3,sc:.9,sp:.9}));
 {const[kx,kz]=I.PAW.toes[2],L=faLoop(faCirc([kx+6,kz-4],30,20));[0,.33,.66].forEach(u=>faRaia(w,s,L,{u,y:rr(6,10),sc:.55,sp:7}))}
 [[58,72,14,12],[-74,-58,20,14],[-66,34,16,11],[0,-92,22,16]].forEach(([x,z,r,h],k)=>{for(let j=0;j<4;j++)faGaivota(w,s,[x,z],{r:r*rr(.8,1.2),h:h+rr(-2,3),sc:1.5,sp:rr(5,7),dir:k%2?1:-1})});
 const H=(x,z)=>Math.max(I.landSdf(x,z)<0?0:-9,islandH(x,z));
 {const[sx,sz]=I.PAW.toes[1];for(let j=0;j<3;j++)faPasto(w,s,'cervo',[sx+2,sz+6],7,H,{sc:.55,tint:'#f4f1ea',sp:.7})}
 for(let j=0;j<3;j++)faPasto(w,s,'cervo',[-44,-22],9,H,{sc:.55,sp:.7});
 for(let j=0;j<5;j++)faPasto(w,s,'ovelha',[-6,62],6,H,{sc:.5,sp:.4,step:1.4})}

/* ---------- a Vila da Raiz e o Templo (mesmo mapa) ---------- */
function faVila(w,s){const P=RIV.P,seg=(a,b)=>P.slice(a,b).map(q=>[q.x,q.z]);
 [[40,58,2.5],[60,78,-3],[95,118,3]].forEach(([a,b,lat],k)=>{for(let j=0;j<3;j++)faPato(w,s,seg(a,b),{u:rnd(),lat:lat+rr(-1.2,1.2),y:-.28,sc:1,sp:rr(.5,.8)})});
 for(let j=0;j<6;j++)faPasto(w,s,'ovelha',[-178,62],8.5,stH,{sc:1,sp:.45,step:1.4});
 for(let j=0;j<3;j++)faPasto(w,s,'cervo',[34,-140],9,stH,{sc:1,sp:.8});
 for(let j=0;j<4;j++)faGaivota(w,s,[-236,100],{r:rr(14,22),h:rr(14,20),sc:1.1,sp:rr(5,7),dir:-1})}
