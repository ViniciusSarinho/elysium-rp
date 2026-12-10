/* Lugares da superfície: capital, Conclave, Academia, Vila da Raiz, casa-tronco e Templo do Ciclo. */

// tronos acesos hoje: Raiz (Harold), Centelha (Richard) e Povo (Illumi). A chave mudou para a escolha antiga não voltar.
EL.occ=[false,true,false,true,true,false,false];try{const s=JSON.parse(localStorage.getItem('elysium-occ2'));if(Array.isArray(s)&&s.length===7)EL.occ=s}catch(e){}
EL.saveOcc=()=>{try{localStorage.setItem('elysium-occ2',JSON.stringify(EL.occ))}catch(e){}};
const SEATS=[['Maré','#5fd0ff'],['Raiz','#79d49b'],['Véu','#c9a7ff'],['Centelha','#ffd36b'],['Povo','#ff9e7a'],['Profundezas','#ff7a45'],['Âmago','#ffffff']];
const ART=['da','da','do','da','do','das','do'];
const SKIN=['#f0d3b8','#d9a67e','#a8714d','#7a4a30','#f5dcc6'],CLOTH=['#2f5f9a','#a8323e','#e2c07a','#4f6f3f','#6a4aa8','#efe8d8','#3a3a48','#d0567e'];

/* pessoas caminhando em órbitas: corpo articulado (tronco, quadril, pernas, braços, cabeça e cabelo) que balança ao andar.
   o.pal: paleta de roupa {top:[...],low:[...]} (ex.: uniforme da Academia); cada pessoa pode ter sit:1 (sentada) */
const HAIR=['#1f1612','#3a2618','#6b4a2a','#c9a070','#2a2a30','#8a2f2a','#e8e0d0'],PANTS=['#2a2f3f','#3b3046','#4a3f33','#23262e','#5a4a3a'];
const WG={};function wGeo(){if(WG.t)return WG;const T=new THREE.CylinderGeometry(.2,.15,.6,7);T.scale(1,1,.68);WG.t=T;
 const H=new THREE.CylinderGeometry(.17,.19,.2,7);H.scale(1,1,.7);WG.h=H;const L=new THREE.CylinderGeometry(.08,.062,.84,6);L.translate(0,-.42,0);WG.l=L;
 const A=new THREE.CylinderGeometry(.06,.048,.62,6);A.translate(0,-.31,0);WG.a=A;WG.hd=new THREE.SphereGeometry(.15,12,9);const HR=new THREE.SphereGeometry(.165,12,8,0,TAU,0,PI*.55);HR.rotateX(-.35);WG.hr=HR;return WG}
function walkers(par,n,f,o={}){const G=wGeo(),wm=std('#ffffff'),mk=(g,k)=>{const m=new THREE.InstancedMesh(g,wm,n*k);m.castShadow=true;m.frustumCulled=false;par.add(m);return m};
 const torso=mk(G.t,1),hip=mk(G.h,1),legs=mk(G.l,2),arms=mk(G.a,2),head=mk(G.hd,1),hair=mk(G.hr,1);
 const top=(o.pal&&o.pal.top)||CLOTH,low=(o.pal&&o.pal.low)||PANTS,d=[];
 for(let i=0;i<n;i++){const p=f(i);d.push(p);const ct=C(any(top)),cl=C(any(low)),sk=C(any(SKIN));torso.setColorAt(i,ct);hip.setColorAt(i,cl);legs.setColorAt(i*2,cl);legs.setColorAt(i*2+1,cl);arms.setColorAt(i*2,ct);arms.setColorAt(i*2+1,ct);head.setColorAt(i,sk);hair.setColorAt(i,C(any(HAIR)));
  p.sz=rr(.92,1.06);p.ph=rnd()*TAU;const v=Math.abs(p.s||0)*(p.r||0);p.mv=v>.05;p.fq=clamp(v*3.2,3,9)}
 const M=new THREE.Matrix4(),L=new THREE.Matrix4(),R=new THREE.Matrix4(),o3=new THREE.Object3D();
 const put=(im,k,x,y,z,rx)=>{R.makeRotationX(rx);R.setPosition(x,y,z);L.multiplyMatrices(M,R);im.setMatrixAt(k,L)};
 return{update(t){d.forEach((p,i)=>{const a=p.a+t*p.s,x=p.c[0]+Math.cos(a)*p.r,z=p.c[1]+Math.sin(a)*p.r*(p.e||1);
   const w=p.mv?Math.sin(t*p.fq+p.ph):Math.sin(t*1.3+p.ph)*.05,b=p.mv?Math.abs(Math.cos(t*p.fq+p.ph))*.05:0,sit=p.sit?1:0;
   o3.position.set(x,(p.y||0)+b-sit*.38,z);o3.rotation.set(0,-a+(p.s>=0?0:PI)+(p.yaw||0),0);o3.scale.setScalar(p.sz);o3.updateMatrix();M.copy(o3.matrix);
   const lw=sit?0:w*.55,aw=sit?.0:w*.45;
   put(hip,i,0,.9,0,0);put(torso,i,0,1.28,0,p.mv?.06:0);put(head,i,0,1.75,p.mv?.03:0,0);put(hair,i,0,1.79,p.mv?.01:-.02,0);
   put(legs,i*2,.1,.88,0,sit?-1.45:lw);put(legs,i*2+1,-.1,.88,0,sit?-1.45:-lw);
   put(arms,i*2,.24,1.53,0,sit?-.5:-aw);put(arms,i*2+1,-.24,1.53,0,sit?-.5:aw)});
  [torso,hip,legs,arms,head,hair].forEach(m=>m.instanceMatrix.needsUpdate=true)}}}
/* moldura distante: montanhas e floresta */
function backdrop(s,r,o={}){s.add(inst(new THREE.ConeGeometry(1,1,6),std('#ffffff',{flatShading:true}),o.n||46,(m,i)=>{const a=i/(o.n||46)*TAU+rr(-.05,.05),d=r+rr(0,r*.25),h=rr(o.h0||25,o.h1||60);m.position.set(Math.cos(a)*d,h/2-2,Math.sin(a)*d);m.scale.set(rr(18,32),h,rr(18,32));return any(o.cols||['#4f6f5a','#5d7c66','#6a8a70'])},false))}
function forestRing(s,r0,r1,n,cols){s.add(inst(new THREE.ConeGeometry(1,1,7),std('#ffffff',{flatShading:true}),n,(m,i)=>{const a=rnd()*TAU,d=rr(r0,r1),sz=rr(1.6,3.2);m.position.set(Math.cos(a)*d,sz*1.8,Math.sin(a)*d);m.scale.set(sz,sz*3.6,sz);return any(cols||['#2e6b3f','#25593a','#3c7d45'])}))}
function lampPosts(par,list){const pm=std('#2f3442',{metalness:.5,roughness:.4}),lm=winMat('#fff4d8','#ffd27f',2.2);list.forEach(([x,z])=>{par.add(mesh(new THREE.CylinderGeometry(.08,.12,3.4,6),pm,[x,1.7,z]));par.add(mesh(new THREE.SphereGeometry(.28,10,8),lm,[x,3.5,z],false))});return lm}
function spiralGlyph(r,mat,w=.12){const g=new THREE.Group();for(let k=0;k<3;k++){const p=[];for(let j=0;j<=40;j++){const a=k*TAU/3+j/40*TAU*1.1,q=.1*r+j/40*r;p.push([Math.cos(a)*q,Math.sin(a)*q,0])}g.add(tube(p,w,mat,80))}return g}

/* ================= NOVA ARCÁDIA ================= */
/* a Academia Amaranto vista da capital: o campus em miniatura, como ele é por dentro
   (Portão-botão e Estação no anel maglev, Alameda dos Graus com espelhos d'água, Amaranteira e os sete pilares,
   blocos em terraço com telhado verde, Biblioteca, Jardim Solar e a Torre do Amaranto, cuja coroa de pétalas
   segue o sol, abre de dia e fecha à noite) */
function amaMini(a,w){const st=std('#f1ece6',{roughness:.7}),pk=std('#e8d4dc',{roughness:.8}),gr=std('#6faa52',{roughness:1}),gold=std('#d8b46a',{metalness:.6,roughness:.3});[st,pk,gr].forEach(m=>m.userData.noTx=1);
 const gw=winMat('#cfe6f0','#ffd9e8',1.4,{metalness:.3,roughness:.15});w.win.push(gw);
 // terreno: plataforma oval, gramado e mureta
 a.add(mesh(new THREE.CylinderGeometry(1,1.04,.6,64).scale(13,1,10.6),st,[0,.3,0]),mesh(new THREE.CylinderGeometry(1,1,.06,64).scale(12.4,1,10),gr,[0,.63,0],false),
  mesh(new THREE.CylinderGeometry(1,1,.8,64,1,true).scale(12.9,1,10.5),std('#e8d4dc',{side:THREE.DoubleSide}),[0,1,0]));
 // Portão-botão e Estação Amaranto, encostada no trilho
 [-1,1].forEach(s=>a.add(twTube([[s*1.9,.6,9.6],[s*2.4,3.2,9.6],[s*1.5,5.8,9.6],[0,7,9.6]],.24,st,24,false,8)));const bud=mesh(new THREE.IcosahedronGeometry(.55,1),glowM('#ff6fae',2),[0,7.2,9.6],false);bud.scale.y=1.4;a.add(bud);
 a.add(mesh(new THREE.BoxGeometry(8,.4,2.2),st,[0,6.1,11.3]),mesh(new THREE.CylinderGeometry(1.5,1.5,7.6,24,1,true,-PI/2,PI).rotateZ(PI/2).scale(1,.45,1),new THREE.MeshStandardMaterial({color:'#e6f4ff',transparent:true,opacity:.35,roughness:.05,metalness:.2,side:THREE.DoubleSide,depthWrite:false}),[0,8.3,11.3],false),mesh(new THREE.BoxGeometry(.3,2.8,.3),gold,[-3.6,7.5,11.3]),mesh(new THREE.BoxGeometry(.3,2.8,.3),gold,[3.6,7.5,11.3]),
  mesh(new THREE.BoxGeometry(.5,6,.5),st,[-3.2,3,10.6]),mesh(new THREE.BoxGeometry(.5,6,.5),st,[3.2,3,10.6]),mesh(new THREE.BoxGeometry(8,.08,.25),glowM('#ff9cc0',1.6),[0,6.32,10.25],false));
 // Alameda dos Graus com os espelhos d'água
 a.add(mesh(new THREE.BoxGeometry(2.4,.06,6.4),std('#e7e1d3'),[0,.68,5.6],false));[-2.6,2.6].forEach(x=>{const wm=waterMat('#4aa8d8',{opacity:.9});w.water.push(wm);a.add(mesh(new THREE.BoxGeometry(2.2,.05,6),wm,[x,.68,5.6],false))});
 for(let k=0;k<4;k++)[-1.45,1.45].forEach(x=>a.add(mesh(new THREE.SphereGeometry(.18,8,6),glowM('#ffd9e8',1.2),[x,.85,3.2+k*1.6],false)));
 // pátio, Amaranteira e os sete pilares
 a.add(mesh(new THREE.CylinderGeometry(3.8,3.8,.08,40),std('#e7e1d3'),[0,.68,.8],false));
 const tree=group(a,[0,.7,.8]);tree.add(mesh(new THREE.CylinderGeometry(.22,.4,3,8),std('#5a3a32'),[0,1.5,0]));[0,2.1,4.2].forEach(r=>{const b=mesh(new THREE.CylinderGeometry(.08,.16,1.8,6),std('#5a3a32'),[Math.cos(r)*.5,3,Math.sin(r)*.5]);b.rotation.set(Math.sin(r)*.6,0,-Math.cos(r)*.6);tree.add(b)});
 [[0,4.2,0,1.6],[1,3.6,.4,1.1],[-1,3.7,-.3,1.15],[.3,3.5,-1,1],[-.4,3.4,1,1],[0,4.9,.2,.9]].forEach(([x,y,z,r],k)=>{const c=mesh(new THREE.IcosahedronGeometry(r,1),std(['#e889ac','#ff9cc0','#d86a9a'][k%3],{flatShading:true,roughness:.8}),[x,y,z]);tree.add(c)});
 const pil=[];for(let k=0;k<7;k++){const ang=PI/2+.62+k*(TAU-1.24)/6;const x=Math.cos(ang)*3.2,z=.8+Math.sin(ang)*3.2;a.add(mesh(new THREE.CylinderGeometry(.13,.17,1.5,8),st,[x,1.4,z]));const tp=mesh(new THREE.SphereGeometry(.17,10,8),glowM('#ff6fae',1.6),[x,2.25,z],false);a.add(tp);pil.push(tp)}
 // blocos em terraço com telhado verde e vidro solar
 for(let L=0;L<3;L++){const W=17-L*3.4,D=4.6-L*1.1,z=-5.4-L*.9,y=.6+L*2.4;a.add(mesh(new THREE.BoxGeometry(W,2.4,D),st,[0,y+1.2,z]),mesh(new THREE.BoxGeometry(W*.9,1.1,.08),gw,[0,y+1.3,z+D/2+.03],false),mesh(new THREE.BoxGeometry(W*.8,.8,.08),gw,[0,y+1.3,z-D/2-.03],false),mesh(new THREE.BoxGeometry(W*.96,.3,.9),gr,[0,y+2.5,z+D/2-.45]))}
 [-1,1].forEach(s=>{const g2=group(a,[s*9.6,0,-1.2],s*.42);g2.add(mesh(new THREE.BoxGeometry(3.8,2.6,7.4),st,[0,1.9,0]),mesh(new THREE.BoxGeometry(.08,1.1,6.4),gw,[-s*1.93,2,0],false),mesh(new THREE.BoxGeometry(3.4,.3,7),gr,[0,3.35,0]),mesh(new THREE.BoxGeometry(3.9,.5,7.5),std('#c9557c'),[0,3.1,0]))});
 // Biblioteca (cúpula de vidro) e Jardim Solar
 a.add(mesh(new THREE.CylinderGeometry(2.1,2.3,1.4,32),st,[-8.4,1.3,4.4]),mesh(new THREE.SphereGeometry(2.1,32,16,0,TAU,0,PI/2),new THREE.MeshStandardMaterial({color:'#cfe6f0',transparent:true,opacity:.45,roughness:.05,metalness:.3,depthWrite:false}),[-8.4,2,4.4],false),mesh(new THREE.SphereGeometry(.5,12,8),glowM('#ffd9a0',1.4),[-8.4,2.4,4.4],false));
 for(let k=0;k<6;k++){const p=mesh(new THREE.BoxGeometry(1.4,.08,.9),std('#1f2f5a',{metalness:.5,roughness:.3}),[6.8+(k%3)*1.6,1.1,3.4+Math.floor(k/3)*1.4],false);p.rotation.x=-.4;a.add(p)}
 const tur=[[10.6,5.6],[6.4,6.4]].map(([x,z])=>{a.add(mesh(new THREE.CylinderGeometry(.06,.08,2.2,6),st,[x,1.7,z]));const h=group(a,[x,3.2,z]);for(let k=0;k<3;k++){const b=mesh(new THREE.BoxGeometry(.08,1.8,.5),st);b.rotation.y=k*TAU/3;b.rotation.z=.25;h.add(b)}return h});
 // Torre do Amaranto: trepadeira em espiral e coroa de pétalas solares
 a.add(mesh(new THREE.CylinderGeometry(.75,1.05,20,20),st,[0,10,-6.6]));{const P=[];for(let i=0;i<=60;i++){const u=i/60,an=u*TAU*3.2;P.push([Math.cos(an)*1,4+u*14,-6.6+Math.sin(an)*1])}a.add(twTube(P,.12,std('#4f8f45',{roughness:1}),140,false,5))}
 for(let k=0;k<5;k++)a.add(mesh(new THREE.BoxGeometry(.3,.9,.08),gw,[0,6+k*3,-6.6+1.02],false));
 const crown=group(a,[0,20.4,-6.6]);const ring=new THREE.Mesh(new THREE.TorusGeometry(1.5,.2,8,40),glowM('#ff6fae',2.2));ring.rotation.x=PI/2;crown.add(ring);w.amaRing=ring;
 const pm=std('#e889ac',{metalness:.45,roughness:.3,emissive:'#ff4f9a',emissiveIntensity:0,side:THREE.DoubleSide});pm.userData.noTx=1;const pg=new THREE.ShapeGeometry(twLeaf(0,3.4,1.3));pg.rotateX(-PI/2);
 const petals=[...Array(8)].map((_,k)=>{const h=group(crown);h.rotation.y=k/8*TAU;const p=group(h,[1.2,0,0]);p.add(mesh(pg,pm,null,false));return p});crown.add(mesh(new THREE.SphereGeometry(.7,16,10),glowM('#ffd9e8',1.4),[0,.3,0],false));
 // pétalas caindo da Amaranteira
 const fall=pts(60,()=>[rr(-3,3),rr(1,6),rr(-2.2,3.8),any(['#ff9cc0','#ffd0e4','#e889ac'])],.35,{opacity:.9});a.add(fall);
 // alunos de uniforme e drones
 const kids=walkers(a,22,i=>i<14?{c:[0,.8],r:rr(4.2,5.6),a:rnd()*TAU,s:rr(.06,.12)*(rnd()<.5?-1:1)}:{c:[rr(-6,6),rr(-2,4)],r:0,a:rnd()*TAU,s:0},{pal:{top:['#1f2a4a','#26305a','#f4eef0','#7a2a4f'],low:['#1f2a4a','#2a2f3f','#3b3046']}});kids.update(0);
 const dr=[0,1].map(k=>{const d=group(a);d.add(mesh(new THREE.BoxGeometry(.6,.15,.6),st),mesh(new THREE.TorusGeometry(.3,.04,4,12).rotateX(PI/2),glowM('#ff9cc0',2),[0,0,0],false));return d});
 const sd=V(),tq=new THREE.Quaternion(),up=V(0,1,0);
 w.amaUp=(dt,now)=>{const h=EL.hour,an=(h-6)/12*PI,alt=Math.sin(an),day=sstep(-.05,.25,alt);
  ring.rotation.z+=dt*.6;sd.set(Math.cos(an),Math.max(.15,alt),.35).normalize();a.updateMatrixWorld();const inv=new THREE.Quaternion();a.getWorldQuaternion(inv).invert();sd.applyQuaternion(inv);
  tq.setFromUnitVectors(up,V(sd.x*.5,1,sd.z*.5).normalize());crown.quaternion.slerp(day>.3?tq:new THREE.Quaternion(),Math.min(1,dt*1.5));
  const open=.12+day*1.05;petals.forEach((p,k)=>{p.rotation.z+=(open-.0-p.rotation.z)*Math.min(1,dt*2)});pm.emissiveIntensity=(1-day)*.9;
  pil.forEach((p,k)=>p.material.emissiveIntensity=1.2+(1-day)*1.4+Math.sin(now*2+k)*.4);bud.material.emissiveIntensity=1.6+Math.sin(now*1.5)*.6;
  kids.update(now);tur.forEach((t,k)=>t.rotation.y+=dt*(2+k));const p=fall.geometry.attributes.position;for(let i=0;i<p.count;i++){let y=p.getY(i)-dt*.6;if(y<.7)y=6;p.setY(i,y);p.setX(i,p.getX(i)+Math.sin(now+i)*dt*.3)}p.needsUpdate=true;
  dr.forEach((d,k)=>{const q=now*.4+k*PI;d.position.set(Math.cos(q)*7,8+Math.sin(now*.9+k)*1.2,-1+Math.sin(q)*5)})}}
EL.def('arcadia',{title:'Nova Arcádia',parent:'ilha',kana:'ノヴァ・アルカディア',sub:'A capital solarpunk',desc:'O coração da ilha, no planalto central. Jardins em cada andar, trens levitando sobre trilhos cobertos de musgo, a grande cúpula do Conclave e, em volta do anel, os bairros. Varandas, Rua das Lanternas, Vieux-Quartier, Seixos e Terraços Verdes. Daqui saem as portas para o Conclave, a Academia Amaranto, a Arena dos Giros, a Torre de Pesquisa e o Poço Central.',lore:'arcadia',seed:21,
build(w){const s=w.scene;s.fog=new THREE.Fog('#cfe8f6',300,1050);w.min=18;w.max=220;w.home={p:[0,82,132],t:[0,4,0]};w.polar=[.25,PI*.45];w.bound=[0,0,70];w.pan=true;w.water=[];w.bloom=.5;
 const rig=skyRig(w,{R:1400,shadow:70,D:200});
 // o chão da capital e o planalto em volta (js/arredores.js)
 arcEnv(w);
 // praça
 const plaza=new THREE.Mesh(new THREE.CircleGeometry(20,64).rotateX(-PI/2),std('#ebe4d4',{roughness:.85,map:arcTex('arc_pedra',4)}));plaza.position.y=.05;plaza.receiveShadow=true;s.add(plaza);
 [6,11,16].forEach(r=>{const m=new THREE.Mesh(new THREE.RingGeometry(r,r+.25,64).rotateX(-PI/2),std('#c8bfa8'));m.position.y=.07;s.add(m)});
 const sg=spiralGlyph(4.5,glowM('#7fd8ff',1.4),.16);sg.rotation.x=-PI/2;sg.position.y=.12;s.add(sg);w.sg=sg;
 // Conclave: cúpula, moldura hexagonal e cascata
 {const c=group(s,[0,0,-20]);c.add(mesh(new THREE.CylinderGeometry(12,12.5,3,48),std('#e9e4d8'),[0,1.5,0]));c.add(mesh(new THREE.SphereGeometry(11,48,24,0,TAU,0,PI/2),std('#3c4a62',{metalness:.55,roughness:.3}),[0,3,0]));
  const hex=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(11.1,2)),new THREE.LineBasicMaterial({color:'#9fe6ff',transparent:true,opacity:.45}));hex.position.y=3;c.add(hex);
  c.add(mesh(new THREE.BoxGeometry(5,6,2),std('#e9e4d8'),[0,3,11.6]));const doorM=winMat('#2a3550','#ffd9a0',1.6);w.win.push(doorM);c.add(mesh(new THREE.BoxGeometry(2.4,4,.3),doorM,[0,2,12.7]));
  const wt=canvasTex(64,256,(g,W,H)=>{for(let y=0;y<H;y+=4){g.fillStyle=`rgba(220,245,255,${.35+Math.random()*.5})`;g.fillRect(Math.random()*W,y,Math.random()*W*.6,3)}});wt.wrapS=wt.wrapT=THREE.RepeatWrapping;
  const fall=new THREE.Mesh(new THREE.PlaneGeometry(3,9),new THREE.MeshBasicMaterial({map:wt,transparent:true,opacity:.85,side:THREE.DoubleSide}));fall.position.set(-8,7,8.7);fall.rotation.y=-.55;c.add(fall);w.fallT=wt;
  const pool=new THREE.Mesh(new THREE.CircleGeometry(4,32).rotateX(-PI/2),waterMat('#3fa6c8'));pool.position.set(-8.6,.2,10.5);c.add(pool);w.water.push(pool.material);
  for(let k=0;k<5;k++){const a=-PI*.15+k*PI*.3/4*1;c.add(mesh(new THREE.CylinderGeometry(.08,.08,8,6),std('#d9d4c7'),[Math.cos(a+PI/2)*14,4,Math.sin(a+PI/2)*14]))}
  pick(w,c,'go-conclave');door(w,'conclave',anchor(c,0,17,8),{cam:[0,10,30]})}
 // Torres-Jardim de seixos
 const glass=winMat('#d3edf2','#8fe3ff',1.1,{metalness:.35,roughness:.12});w.win.push(glass);const leaf=std('#4f9b4d',{flatShading:true});
 const pebble=(x,z,n)=>{const g=group(s,[x,0,z]);let y=0;for(let j=0;j<n;j++){const r=rr(3.2,4.8);const p=mesh(new THREE.SphereGeometry(r,24,14),glass,[rr(-.8,.8),y+r*.36,rr(-.8,.8)]);p.scale.y=.4;g.add(p);for(let t=0;t<3;t++)g.add(mesh(new THREE.IcosahedronGeometry(rr(.7,1.3),0),leaf,[p.position.x+Math.cos(t*2.1)*r*.8,y+r*.75,p.position.z+Math.sin(t*2.1)*r*.8]));y+=r*.66}
  g.add(mesh(new THREE.IcosahedronGeometry(2.2,1),leaf,[0,y+1.2,0]));const tb=group(g,[3,y+1,0]);tb.add(mesh(new THREE.CylinderGeometry(.08,.1,4,6),std('#f2f2f2'),[0,2,0]));const hub=group(tb,[0,4,.2]);for(let b=0;b<3;b++){const p2=group(hub);p2.rotation.z=b*TAU/3;p2.add(mesh(new THREE.BoxGeometry(.18,1.8,.05),std('#fafafa'),[0,.9,0]))}(w.hubs=w.hubs||[]).push(hub);pick(w,g,'torres');return g};
 const tA=pebble(-30,-24,7);pebble(30,-26,8);pebble(-50,-8,5);pebble(48,-12,5);
 // Torres-Folha
 {const prof=[];for(let i=0;i<=30;i++){const t=i/30;prof.push(new THREE.Vector2(1+3.6*Math.pow(Math.sin(PI*Math.min(1,t*1.05)),.7),t*48))}const lg=new THREE.LatheGeometry(prof,24);const fm=winMat('#6fb08a','#7fe3c0',.9,{roughness:.4,metalness:.2});w.win.push(fm);
  [[-16,-44],[16,-46],[0,-56]].forEach(([x,z],k)=>{const sc=.8+k*.15,m=mesh(lg,fm,[x,0,z]);m.scale.setScalar(sc);s.add(m);
   // varandas com jardim a cada andar e a copa de folhas no alto
   const rad=t=>(1+3.6*Math.pow(Math.sin(PI*Math.min(1,t*1.05)),.7))*sc;for(let t=.16;t<.9;t+=.12){const r=rad(t)+.35*sc;const bal=new THREE.Mesh(new THREE.TorusGeometry(r,.28*sc,6,32),std('#e9e6dc'));bal.rotation.x=PI/2;bal.position.set(x,t*48*sc,z);s.add(bal);
    const mo=new THREE.Mesh(new THREE.TorusGeometry(r,.22*sc,5,32),std('#5f9c4b',{roughness:1}));mo.rotation.x=PI/2;mo.position.set(x,t*48*sc+.3*sc,z);mo.scale.z=.5;s.add(mo)}
   for(let j=0;j<5;j++){const a=j/5*TAU;s.add(mesh(new THREE.IcosahedronGeometry(2.2*sc,1),leaf,[x+Math.cos(a)*1.6*sc,48*sc+1.2*sc,z+Math.sin(a)*1.6*sc]))}s.add(mesh(new THREE.IcosahedronGeometry(2.6*sc,1),leaf,[x,48*sc+2.6*sc,z]))})}
 // anel maglev
 {const R=32;const tr=new THREE.Mesh(new THREE.TorusGeometry(R,.5,8,120),std('#e9e6dc'));tr.rotation.x=PI/2;tr.position.y=7;s.add(tr);const moss=new THREE.Mesh(new THREE.TorusGeometry(R,.55,6,120,TAU),std('#5f9c4b',{roughness:1}));moss.rotation.x=PI/2;moss.position.y=7.35;moss.scale.z=.4;s.add(moss);
  s.add(inst(new THREE.CylinderGeometry(.35,.45,7,8),std('#d9d4c7'),36,(o,i)=>{const a=i/36*TAU;o.position.set(Math.cos(a)*R,3.5,Math.sin(a)*R)}));
  const tm=winMat('#f4f6f8','#ffe7a8',1.6);w.win.push(tm);w.cars=[0,1,2].map(k=>{const c=mesh(new THREE.BoxGeometry(5,1.3,1.6),tm,null);s.add(c);return c});
  pick(w,tr,'maglev');w.trainA=anchor(s,R,10,0)}
 // Academia Amaranto: o campus em miniatura, voltado para o anel maglev
 {const a=group(s,[40,0,17]);a.lookAt(0,0,0);amaMini(a,w);pick(w,a,'go-academia');door(w,'academia',anchor(a,0,24,-6.6),{cam:[-27,14,-2]})}
 // Arena dos Giros: o estádio como é por dentro (bacia de aço, arquibancada cheia, torres de luz e telão)
 {const g=group(s,[-32.3,0,30]);g.scale.setScalar(.76);const aE=Math.atan2(-30,32.3);
  const prof=[[5.7,.5],[6,1.1],[7.4,1.1],[7.4,2],[8.8,2],[8.8,2.9],[10.2,2.9],[10.2,3.8],[11.6,3.8],[11.6,4.8],[12.7,5.2],[12.9,5.2],[12.9,0],[5.7,0]].map(([r,y])=>new THREE.Vector2(r,y));
  g.add(mesh(new THREE.LatheGeometry(prof,64),std('#2a3050',{roughness:.7,side:THREE.DoubleSide})));
  // fachada branca com pilares e o anel de luz no alto
  g.add(inst(new THREE.BoxGeometry(.7,5.6,.7),std('#eef0f4',{roughness:.5}),40,(o,i)=>{const a=i/40*TAU;o.position.set(Math.cos(a)*13.1,2.8,Math.sin(a)*13.1);o.rotation.y=-a}));
  {const t=new THREE.Mesh(new THREE.TorusGeometry(13.05,.22,8,96),glowM('#7fd8ff',1.8));t.rotation.x=PI/2;t.position.y=5.5;g.add(t);w.arRim=t}
  // público nos degraus (com um vão na entrada que olha para a praça)
  const seats=[];[[6.6,1.1],[8,2],[9.4,2.9],[10.8,3.8]].forEach(([r,y])=>{const n=Math.floor(r*TAU*1.25);for(let j=0;j<n;j++){const a=j/n*TAU;if(Math.abs(Math.atan2(Math.sin(a-aE),Math.cos(a-aE)))<.32)continue;seats.push([Math.cos(a)*r,y,Math.sin(a)*r,rnd()*TAU])}});
  const crB=inst(new THREE.BoxGeometry(.42,.62,.34),std('#ffffff'),seats.length,(o,i)=>{const[x,y,z]=seats[i];o.position.set(x,y+.31,z);o.rotation.y=Math.atan2(x,z);return any(CLOTH)},false);g.add(crB);
  const crH=inst(new THREE.SphereGeometry(.17,8,6),std('#ffffff'),seats.length,(o,i)=>{const[x,y,z]=seats[i];o.position.set(x,y+.8,z);return any(SKIN)},false);g.add(crH);w.arCrowd={crB,crH,seats};
  // bacia texturizada (a mesma da Arena por dentro) e dois Giros rodando
  const btx=new THREE.TextureLoader().load('textures/arena_bacia.jpg?v=1');
  g.add(mesh(new THREE.CircleGeometry(5.8,48).rotateX(-PI/2),std('#8a94b8',{map:btx,metalness:.3,roughness:.5}),[0,.52,0],false));
  {const t=new THREE.Mesh(new THREE.TorusGeometry(5.75,.09,6,64),glowM('#7fd8ff',2));t.rotation.x=PI/2;t.position.y=.6;g.add(t)}
  w.arTops=[['#3fd0ff',0],['#ff5fa8',PI]].map(([c,ph])=>{const tp=group(g,[0,.6,0]);tp.add(mesh(new THREE.CylinderGeometry(.75,.2,.35,16),std('#c9d0e0',{metalness:.5,roughness:.3}),[0,.3,0]));const ri=new THREE.Mesh(new THREE.TorusGeometry(.78,.07,6,24),glowM(c,2.2));ri.rotation.x=PI/2;ri.position.y=.4;tp.add(ri);tp.userData.ph=ph;return tp});
  // torres de luz e telão
  for(let k=0;k<4;k++){const a2=k/4*TAU+.4;g.add(mesh(new THREE.CylinderGeometry(.2,.28,13,6),std('#2f3442'),[Math.cos(a2)*14.4,6.5,Math.sin(a2)*14.4]));g.add(mesh(new THREE.BoxGeometry(1.6,.8,.6),winMat('#fff','#ffffff',2),[Math.cos(a2)*14.4,13,Math.sin(a2)*14.4],false))}
  {const sc=canvasTex(256,96,(c,W,H)=>{c.fillStyle='#050816';c.fillRect(0,0,W,H);c.strokeStyle='#e2c07a';c.lineWidth=4;c.strokeRect(3,3,W-6,H-6);c.textAlign='center';c.fillStyle='#e2c07a';c.font='700 15px Figtree';c.fillText('SENKAI-GOMA',W/2,30);c.font='400 40px Marcellus';c.fillStyle='#7fd8ff';c.fillText('2',W/2-50,78);c.fillStyle='#ff7ab6';c.fillText('1',W/2+50,78);c.fillStyle='#fff';c.fillText('×',W/2,74)});
   const sb=mesh(new THREE.PlaneGeometry(7,2.6),new THREE.MeshBasicMaterial({map:sc,side:THREE.DoubleSide}),[-Math.cos(aE)*11.4,8.4,-Math.sin(aE)*11.4],false);sb.rotation.y=Math.atan2(Math.cos(aE),Math.sin(aE));g.add(sb);
   g.add(mesh(new THREE.BoxGeometry(.3,4,.3),std('#2f3442'),[-Math.cos(aE)*11.6,5.4,-Math.sin(aE)*11.6]))}
  // portão de entrada com estandartes, virado para a praça
  {const gp=group(g,[Math.cos(aE)*13.4,0,Math.sin(aE)*13.4]);gp.rotation.y=-aE+PI/2;gp.add(mesh(new THREE.BoxGeometry(.7,6.4,.7),std('#e2c07a',{metalness:.4,roughness:.35}),[-2.4,3.2,0]));gp.add(mesh(new THREE.BoxGeometry(.7,6.4,.7),std('#e2c07a',{metalness:.4,roughness:.35}),[2.4,3.2,0]));gp.add(mesh(new THREE.BoxGeometry(6.2,.8,.9),std('#2a3050'),[0,6.2,0]));
   [-1.2,1.2].forEach((x,k)=>gp.add(mesh(new THREE.PlaneGeometry(1,3.2),std(k?'#ff5fa8':'#3fd0ff',{side:THREE.DoubleSide,emissive:k?'#ff5fa8':'#3fd0ff',emissiveIntensity:.25}),[x,4.2,.5],false)))}
  pick(w,g,'go-giros');door(w,'giros',anchor(g,0,14,0),{name:'Arena dos Giros'})}
 // Poço Central
 {const g=group(s,[24,0,-4]);const fr=std('#d7dbe2',{metalness:.4,roughness:.4});for(let k=0;k<4;k++){const a=k/4*TAU+PI/4;g.add(mesh(new THREE.BoxGeometry(.6,30,.6),fr,[Math.cos(a)*3.4,15,Math.sin(a)*3.4]))}
  for(let y=4;y<30;y+=4.5)g.add(mesh(new THREE.TorusGeometry(4.8,.18,6,4),fr,[0,y,0]).rotateX(PI/2));const rim=new THREE.Mesh(new THREE.TorusGeometry(4.6,.5,10,40),glowM('#ff9a5a',1.8));rim.rotation.x=PI/2;rim.position.y=.4;g.add(rim);
  const cab=mesh(new THREE.BoxGeometry(2.6,3.2,2.6),winMat('#e9f6ff','#7fd8ff',2),[0,5,0],false);w.win.push(cab.material);g.add(cab);w.cab=cab;pick(w,g,'go-elevador');door(w,'elevador',anchor(g,0,33,0),{name:'Poço Central',verb:'Descer pelo'})}
 // Torre de Pesquisa: a árvore de cerâmica, com o feixe de Elisita
 {const g=group(s,[-46,0,12]);w.cr=torreMini(g,w);pick(w,g,'go-elisita');door(w,'elisita',anchor(g,0,52,0),{name:'Torre de Pesquisa'})}
 // Vieux-Quartier e Pilar dos Giros
 {const g=group(s,[18,0,44]);const vm=winMat('#e6dccb','#ffb75e',1.4);w.win.push(vm);for(let k=0;k<10;k++){const x=rr(-9,9),z=rr(-5,5),h=rr(3,6);const b=group(g,[x,0,z],rr(0,PI));b.add(mesh(new THREE.BoxGeometry(3,h,3),vm,[0,h/2,0]));b.add(mesh(new THREE.ConeGeometry(2.4,1.8,4),std('#39404c'),[0,h+.9,0]).rotateY(PI/4))}
  g.add(mesh(new THREE.CylinderGeometry(.5,.65,7,12),std('#cfc6b4'),[0,3.5,-9]));const gt=mesh(new THREE.ConeGeometry(1.1,1.2,16),std('#d7b35a',{metalness:.55,roughness:.3}),[0,7.6,-9]);gt.rotation.x=PI;g.add(gt);w.pilar=gt;pick(w,g,'vieux');w.vA=anchor(g,0,10,-9)}
 // bairros em volta do anel: cada estilo conta quem chegou à ilha
 {const HERO={estacao:[-43.7,52.1],cura:[-75.4,52.8],mercado:[-11.8,67],parque:[16,90.6]};
  const EX=[[0,-20,16],[-30,-24,8],[30,-26,8],[-50,-8,8],[48,-12,8],[-16,-44,8],[16,-46,8],[0,-56,8],[40,17,15],[-32.3,30,12],[24,-4,8],[-46,12,9],[18,44,14],[...HERO.estacao,15],[...HERO.cura,13],[...HERO.mercado,12],[...HERO.parque,16]];
  const AV=[0,1,2,3,4,5,6,7].map(k=>k*PI/4);
  const onAv=(x,z,pad)=>{const r=Math.hypot(x,z),a=Math.atan2(z,x);return AV.some(v=>Math.cos(a-v)>0&&Math.abs(Math.sin(a-v))*r<pad)};
  const free=(x,z,pad)=>!EX.some(([ex,ez,er])=>Math.hypot(x-ex,z-ez)<er+pad)&&!onAv(x,z,3.4+pad*.4);
  const deg=a=>((a*180/PI)+540)%360-180;const D={lanternas:[],vieux:[],varandas:[],seixos:[],terracos:[]},trees=[];
  for(let r=64;r<=112;r+=8)for(let a=-PI;a<PI;a+=8.6/r){const q=r+rr(-.8,.8),x=Math.cos(a)*q,z=Math.sin(a)*q,d=deg(a);
   const k=d>=-35&&d<20?'lanternas':d>=20&&d<62?'vieux':(d>=158||d<-145)?'varandas':d>=-145&&d<-95?'seixos':d>=-95&&d<-35?'terracos':null;
   if(!free(x,z,3)){if(free(x,z,0)&&rnd()<.5)trees.push([x,z]);continue}if(!k||rnd()<.1){trees.push([x,z]);continue}D[k].push({x,z,ry:-a-PI/2})}
  // monta peças instanciadas no referencial de cada casa (+z olha para a praça)
  const part=(list,geo,mat,fn,shadow=true)=>{if(!list.length)return;s.add(inst(geo,mat,list.length,(o,i)=>{const b=list[i],r=fn(b,i);const[lx,ly,lz]=r.p;const c=Math.cos(b.ry),sn=Math.sin(b.ry);o.position.set(b.x+lx*c+lz*sn,ly,b.z-lx*sn+lz*c);o.rotation.y=b.ry+(r.ry||0);if(r.s)o.scale.set(...r.s);return r.c},shadow))};
  const BX=new THREE.BoxGeometry(1,1,1),stone=std('#ffffff',{roughness:1,flatShading:true,map:arcTex('arc_reboco')}),wood=std('#ffffff',{roughness:.8,map:arcTex('arc_madeira')}),plain=std('#ffffff',{roughness:.85,map:arcTex('arc_reboco')}),green=std('#5f9c4b',{roughness:1,map:arcTex('arc_grama',.5)}),tile=arcTex('arc_telha',2,1);
  const gw=winMat('#bfe2ee','#ffd9a0',1.2,{metalness:.3,roughness:.15});w.win.push(gw);
  // Bairro das Varandas: madeira, pedra e vidro
  D.varandas.forEach(b=>{b.w=rr(6.5,8.5);b.d=rr(5,6.2);b.h=rr(2.6,3.4)});const V=D.varandas;
  part(V,BX,stone,b=>({p:[0,.95,0],s:[b.w,1.9,b.d],c:any(['#8f8a84','#9a948a','#7f7a74'])}));
  part(V,BX,wood,b=>({p:[b.w*.1,1.9+b.h/2,-.3],s:[b.w*.82,b.h,b.d*.85],c:any(['#a0683a','#b07a48','#8a5a32'])}));
  part(V,BX,gw,b=>({p:[b.w*.1,1.9+b.h*.5,b.d*.425-.24],s:[b.w*.72,b.h*.72,.1]}),false);part(V,BX,gw,b=>({p:[-b.w*.12,.95,b.d/2+.02],s:[b.w*.5,1.2,.1]}),false);
  part(V,BX,plain,b=>({p:[b.w*.08,1.9+b.h+.16,.2],s:[b.w*1.18,.32,b.d*1.22],c:'#3a3430'}));part(V,BX,green,b=>({p:[b.w*.08,1.9+b.h+.4,.1],s:[b.w*.92,.22,b.d*.9]}));
  part(V,BX,stone,b=>({p:[-b.w*.36,2.8,-.8],s:[.8,5.6,.8],c:'#8a857e'}));part(V,BX,plain,b=>({p:[-b.w*.15,.08,b.d/2+1.5],s:[b.w*.55,.16,1.8],c:'#3fa6c8'}),false);
  // Rua das Lanternas: sobrados machiya
  D.lanternas.forEach(b=>{b.w=rr(4,5.2);b.d=rr(4.6,6);b.h=rr(3,4.4)});const M=D.lanternas;
  part(M,BX,wood,b=>({p:[0,b.h/2,0],s:[b.w,b.h,b.d],c:any(['#5a3a28','#4a3022','#6b4a32'])}));part(M,BX,plain,b=>({p:[0,b.h*.58,b.d/2+.03],s:[b.w*.86,b.h*.32,.08],c:'#efe8dc'}),false);
  part(M,new THREE.ConeGeometry(.71,1,4).rotateY(PI/4),std('#ffffff',{flatShading:true,map:tile}),b=>({p:[0,b.h+.7,0],s:[b.w*1.3,1.4,b.d*1.25],c:any(['#2f3440','#3a3a48'])}));
  part(M,new THREE.SphereGeometry(.34,10,8),glowM('#ff6a4a',1.6),b=>({p:[b.w*.3,b.h*.5,b.d/2+.45]}),false);part(M,new THREE.SphereGeometry(.34,10,8),glowM('#ff6a4a',1.6),b=>({p:[-b.w*.3,b.h*.5,b.d/2+.45]}),false);
  // casas de enxaimel do Vieux-Quartier
  const tim=canvasTex(128,128,(g,W,H)=>{g.fillStyle='#efe4cc';g.fillRect(0,0,W,H);g.fillStyle='#4a3022';[0,42,84,124].forEach(x=>g.fillRect(x,0,5,H));[0,62,123].forEach(y=>g.fillRect(0,y,W,5));g.lineWidth=5;g.strokeStyle='#4a3022';g.beginPath();g.moveTo(0,62);g.lineTo(42,0);g.moveTo(84,0);g.lineTo(126,62);g.stroke();g.fillStyle='#ffd27f';g.fillRect(52,74,22,30)});
  D.vieux.forEach(b=>{b.w=rr(4.2,5.4);b.d=rr(4,5.2);b.h=rr(5,7)});const F=D.vieux;
  part(F,BX,new THREE.MeshStandardMaterial({map:tim,roughness:.85}),b=>({p:[0,b.h/2,0],s:[b.w,b.h,b.d]}));
  part(F,ROOF.gable(),std('#ffffff',{flatShading:true,map:tile}),b=>({p:[0,b.h+1.3,0],s:[b.w*1.12,2.6,b.d*1.15],c:any(['#6a3a2a','#3a3f4a','#7a4a3a'])}));
  // Seixos: casas-bolha de vidro com horta
  D.seixos.forEach(b=>{b.r=rr(2.6,3.6)});const S=D.seixos;const SPH=new THREE.SphereGeometry(1,20,12);
  part(S,SPH,gw,b=>({p:[0,b.r*.5,0],s:[b.r,b.r*.55,b.r]}));part(S,SPH,gw,b=>({p:[b.r*.95,b.r*.36,.4],s:[b.r*.6,b.r*.36,b.r*.6]}));
  part(S,new THREE.IcosahedronGeometry(1,0),std('#ffffff',{flatShading:true}),b=>({p:[0,b.r*1.05,0],s:[b.r*.55,b.r*.35,b.r*.55],c:any(['#5f9c4b','#6faa52','#4f8f45'])}));
  // Terraços Verdes: prédios em degraus com jardim em cada andar
  const T=[],TG=[];D.terracos.forEach(b=>{b.w=rr(8,10.5);b.d=rr(7,9);const n=3+Math.floor(rnd()*3);for(let L=0;L<n;L++){const dd=b.d-L*1.5;T.push({x:b.x,z:b.z,ry:b.ry,w:b.w,L,dd});TG.push({x:b.x,z:b.z,ry:b.ry,w:b.w,L,dd})}});
  part(T,BX,plain,b=>({p:[0,b.L*3.2+1.6,-b.L*.75],s:[b.w,3.2,b.dd],c:any(['#e9e4d8','#f2ede2','#dcd6c8'])}));part(T,BX,gw,b=>({p:[0,b.L*3.2+1.7,-b.L*.75+b.dd/2+.02],s:[b.w*.86,1.6,.1]}),false);
  part(TG,BX,green,b=>({p:[0,(b.L+1)*3.2+.2,-b.L*.75+b.dd/2-.45],s:[b.w*.96,.45,.9]}));
  // árvores nos vãos
  s.add(inst(new THREE.IcosahedronGeometry(1,1),std('#ffffff',{flatShading:true}),trees.length,(o,i)=>{const[x,z]=trees[i],q=rr(1.6,2.6);o.position.set(x,q*1.2,z);o.scale.set(q,q*1.1,q);return any(['#6faa52','#5f9c4b','#e7a6c2','#4f8f45'])}));
  // avenidas e o anel viário
  const road=std('#e2dccd',{roughness:.9,map:arcTex('arc_pedra',16,1)});AV.forEach(a=>{const m=mesh(new THREE.BoxGeometry(80,.08,5),road,[Math.cos(a)*76,.06,Math.sin(a)*76],false);m.rotation.y=-a;m.receiveShadow=true;s.add(m)});
  {const rr2=new THREE.Mesh(new THREE.RingGeometry(54.5,57.5,128).rotateX(-PI/2),std('#e2dccd',{roughness:.9,map:arcTex('arc_pedra',12)}));rr2.position.y=.06;rr2.receiveShadow=true;s.add(rr2)}
  const lm2=lampPosts(s,Array.from({length:24},(_,i)=>{const a=i/24*TAU+.13;return[Math.cos(a)*59,Math.sin(a)*59]}));w.win.push(lm2);
  // Estação Central
  {const g=group(s,[HERO.estacao[0],0,HERO.estacao[1]]);g.lookAt(0,0,0);g.rotateY(PI/2);
   g.add(mesh(new THREE.BoxGeometry(26,3,10),std('#e9e4d8'),[0,1.5,0]));g.add(mesh(new THREE.CylinderGeometry(5.6,5.6,27,24,1,true,-PI/2,PI).rotateX(-PI/2).rotateY(PI/2),new THREE.MeshStandardMaterial({color:'#bfe2ee',transparent:true,opacity:.5,metalness:.3,roughness:.1,side:THREE.DoubleSide,depthWrite:false}),[0,3,0],false));
   g.add(mesh(new THREE.CylinderGeometry(5.65,5.65,27,12,6,true,-PI/2,PI).rotateX(-PI/2).rotateY(PI/2),new THREE.MeshBasicMaterial({color:'#f4f1ea',wireframe:true}),[0,3,0],false));
   const tr=mesh(new THREE.BoxGeometry(11,1.3,1.6),winMat('#f4f6f8','#ffe7a8',1.6),[2,3.8,0],false);w.win.push(tr.material);g.add(tr);w.stTrain=tr;pick(w,g,'estacao');
   hot(w,{id:'estacao',name:'Estação Central',at:anchor(g,0,11,0),cam:[-14,14,22],info:{t:'Estação Central',sub:'O coração do maglev',cat:'Lugares',body:'<p>Uma nave de vidro com costelas brancas, onde se cruzam o anel maglev da capital e as linhas que levam às vilas, aos Poços e ao porto da Ponte-Selo. Nos horários de pico passa um trem a cada dois minutos, e nenhum deles faz barulho.</p>',rel:['maglev','bairros']}})}
  // Casa de Cura
  {const g=group(s,[HERO.cura[0],0,HERO.cura[1]]);g.lookAt(0,0,0);const wh=std('#f4f6f8');for(let L=0;L<3;L++){g.add(mesh(new THREE.BoxGeometry(18-L*3,4,12-L*2.5),wh,[0,2+L*4,-L*1.2]));g.add(mesh(new THREE.BoxGeometry(17-L*3,.5,1.2),green,[0,4.3+L*4,6-L*2.5]));g.add(mesh(new THREE.BoxGeometry(16-L*3,1.6,.1),gw,[0,2.2+L*4,6.1-L*2.45],false))}
   const lf=new THREE.Mesh(new THREE.CircleGeometry(1.8,5),glowM('#5fe0b0',1.8));lf.position.set(0,10.6,3.3);g.add(lf);pick(w,g,'cura');
   hot(w,{id:'cura',name:'Casa de Cura',at:anchor(g,0,16,0),cam:[-10,14,24],info:{t:'Casa de Cura',sub:'O maior hospital da ilha',cat:'Lugares',body:'<p>Três andares em degraus, cada um com um jardim de ervas que os próprios médicos usam. Recebe os feridos de Érebo que sobem pelos Poços, tem a maior ala de enxertos da ilha (ligada à Ala Médica da Torre de Pesquisa) e um pátio onde os Ouvintes conversam com quem vai passar por cirurgia.</p>',rel:['lab-med','enxertos','bairros']}})}
  // Mercado das Flores
  {const g=group(s,[HERO.mercado[0],0,HERO.mercado[1]]);g.lookAt(0,0,0);w.awn=[];for(let k=0;k<16;k++){const x=(k%4-1.5)*4.2,z=(Math.floor(k/4)-1.5)*4.2;g.add(mesh(new THREE.BoxGeometry(2.6,1.4,2.2),std('#c9b08a'),[x,.7,z]));const aw=mesh(new THREE.BoxGeometry(3.4,.18,3),std(any(['#e86a5a','#f2c14e','#5fb0d8','#7fc97f','#ff8ac9','#c9a7ff'])),[x,2.5,z]);aw.rotation.x=.16;g.add(aw);[-1,1].forEach(sx=>g.add(mesh(new THREE.CylinderGeometry(.06,.06,2.5,5),std('#6b4a32'),[x+sx*1.5,1.25,z+1.3])))}
   g.add(inst(new THREE.SphereGeometry(.32,8,6),std('#ffffff'),80,(o,i)=>{o.position.set(rr(-8,8),1.6,rr(-8,8));return any(['#ff8ac9','#ffd36b','#c9a7ff','#ff6a4a','#ffffff','#9fe6ff'])},false));pick(w,g,'mercado');
   hot(w,{id:'mercado',name:'Mercado das Flores',at:anchor(g,0,8,0),cam:[10,12,20],info:{t:'Mercado das Flores',sub:'Barracas, comida de rua e peças de Giro',cat:'Lugares',body:'<p>Dezesseis barracas de toldo colorido em volta de uma fonte. De manhã vendem flores, mudas e frutas das fazendas verticais; à tarde, comida de rua de todos os bairros; à noite, vira o mercado de peças de Giro, onde as crianças trocam coroas e pontas e os mais velhos discutem qual disco gira mais.</p>',rel:['giros','bairros']}})}
  // Parque do Lago
  {const g=group(s,[HERO.parque[0],0,HERO.parque[1]]);const lk=new THREE.Mesh(new THREE.CircleGeometry(11,48),waterMat('#3fa6c8'));lk.rotation.x=-PI/2;lk.position.y=.12;lk.scale.set(1.3,1,1);g.add(lk);w.water.push(lk.material);
   g.add(inst(new THREE.IcosahedronGeometry(1,1),std('#ffffff',{flatShading:true}),26,(o,i)=>{const a=i/26*TAU,d=rr(15.5,18);o.position.set(Math.cos(a)*d*1.2,2.6,Math.sin(a)*d);o.scale.setScalar(rr(1.8,2.6));return any(['#e7a6c2','#f2c4d6','#6faa52','#5f9c4b'])}));
   const br=tube([[-4,.4,-2],[0,1.6,-1],[4,.4,0]],.5,std('#c0392b'),20);g.add(br);const pv=group(g,[6,0,6]);[[-1.4,-1.4],[1.4,-1.4],[-1.4,1.4],[1.4,1.4]].forEach(([x,z])=>pv.add(mesh(new THREE.CylinderGeometry(.15,.15,3,6),std('#6b4a32'),[x,1.5,z])));pv.add(mesh(new THREE.ConeGeometry(2.8,1.6,6),std('#3a3a48'),[0,3.6,0]));
   pick(w,g,'parque');hot(w,{id:'parque',name:'Parque do Lago',at:anchor(g,0,7,0),cam:[0,18,26],info:{t:'Parque do Lago',sub:'Onde a capital descansa',cat:'Lugares',body:'<p>Um lago raso com uma ponte vermelha e um pavilhão de chá, cercado de amaranteiras. Nas noites de Lua Azul, as famílias soltam aqui os barcos de papel com os nomes dos mortos do ano antes de levá-los ao mar.</p>',rel:['festival','bairros']}})}
  // os bairros no mapa
  [['varandas','Bairro das Varandas',186,'Casas grandes de madeira, pedra e vidro, com varandas, piscinas e telhados cobertos de jardim. É onde moram muitas famílias de Capitães e Comandantes, e o estilo que mais se espalhou pelas vilas.'],
   ['lanternas','Rua das Lanternas',-8,'Sobrados de madeira escura no estilo machiya, com lanternas vermelhas, casas de chá, oficinas de Giro e a melhor comida de rua da capital. Foi construída pelos primeiros japoneses que vieram com a guarda.'],
   ['vieux2','Vieux-Quartier, as casas de enxaimel',41,'O primeiro assentamento cresceu para fora do anel, casas de estrutura de madeira aparente e telhados íngremes, como no norte da França, onde moram as famílias mais antigas da capital.'],
   ['seixos','Seixos',-120,'Casas-bolha de vidro com horta no telhado e um "seixo" menor para o quarto das crianças. É o estilo mais novo da capital, pensado para ocupar pouco chão e devolver o resto para o jardim.'],
   ['terracos','Terraços Verdes',-65,'Prédios de moradia em degraus, cada andar com um jardim que escorre para o de baixo. Moram aqui estudantes, pesquisadores da Torre e famílias que chegaram pela Acolhida.']].forEach(([id,n,dg,txt])=>{const a=dg*PI/180;hot(w,{id,name:n,at:[Math.cos(a)*86,12,Math.sin(a)*86],cam:[Math.cos(a)*24,22,Math.sin(a)*24+18],info:{t:n,sub:'Bairro de Nova Arcádia',cat:'Lugares',body:'<p>'+txt+'</p>',rel:['bairros','casas']}})});
  w.cityPeople=walkers(s,70,i=>rnd()<.5?{c:[0,0],r:56+rr(-1,1),a:rnd()*TAU,s:rr(.01,.025)*(rnd()<.5?-1:1)}:{c:[0,0],r:rr(64,108),a:rnd()*TAU,s:rr(.006,.015)*(rnd()<.5?-1:1)})}
 // Praça dos Sete Assentos: um pedestal para cada assento de Guardião; a chama só arde enquanto o assento tem dono
 {const stoneP=std('#cfc6b4',{roughness:.85}),darkP=std('#5a5650',{roughness:1});w.flames=[];
  for(let k=0;k<7;k++){const a=PI*.12+k/6*PI*.76,x=Math.cos(a)*13.6,z=Math.sin(a)*13.6,on=k===1||k===3||k===5,broken=k===6;const p=group(s,[x,0,z]);p.rotation.y=-a-PI/2;
   const ped=mesh(new THREE.CylinderGeometry(.75,.95,1.6,8),broken?darkP:stoneP,[0,.8,0]);if(broken){ped.rotation.z=.07;ped.position.y=.74}p.add(ped);
   p.add(mesh(new THREE.BoxGeometry(.9,.42,.08),broken?std('#3a3632'):std('#d7b35a',{metalness:.5,roughness:.3}),[0,.95,.78]));
   p.add(mesh(new THREE.CylinderGeometry(.55,.35,.35,10),std('#3a3a44',{metalness:.5,roughness:.4}),[0,1.78,0]));
   if(on){const f=mesh(new THREE.ConeGeometry(.32,1.1,8),glowM('#ffcf6a',2.4),[0,2.45,0],false);p.add(f);w.flames.push(f)}
   if(broken)for(let c=0;c<3;c++)p.add(mesh(new THREE.BoxGeometry(.05,rr(.5,1),.02),std('#1a1816'),[rr(-.3,.3),rr(.5,1.1),.8],false))}
  hot(w,{id:'assentos',name:'Praça dos Sete Assentos',at:[0,5,13.6],cam:[0,9,28],info:{t:'Praça dos Sete Assentos',sub:'Três chamas acesas',cat:'Lugares',body:'<p>Sete pedestais em arco diante do Conclave, um para cada assento de Guardião. A chama só fica acesa enquanto o assento tem dono. Hoje ardem três.</p><p>O sétimo pedestal está rachado e a placa foi raspada a cinzel. Os adultos da capital mudam de assunto quando alguém pergunta. As crianças sabem a resposta de cor. É o assento do Guardião Amargo.</p>',acts:[{top:1,l:'Ver o conto',s:'O Guardião Amargo',k:'苦',c:'#b07aff',f:()=>EL.conto('amargo')}]}})}
 // bancos e canteiros em volta da praça
 s.add(inst(new THREE.BoxGeometry(2.2,.45,.6),std('#8a6a4a',{roughness:.8}),20,(o,i)=>{const a=i/20*TAU+.16;o.position.set(Math.cos(a)*18.2,.3,Math.sin(a)*18.2);o.rotation.y=-a+PI/2}));
 s.add(inst(new THREE.SphereGeometry(.28,8,6),std('#ffffff'),160,(o,i)=>{const a=i/160*TAU+rr(-.02,.02),r=rr(19.2,20.2);o.position.set(Math.cos(a)*r,.25,Math.sin(a)*r);return any(['#ff8ac9','#ffd36b','#c9a7ff','#ff6a4a','#ffffff','#7fd8ff'])},false));
 // estandartes das escolas no anel maglev
 if(EL.SCHOOLS)EL.SCHOOLS.forEach((sc,k)=>{const a=k/EL.SCHOOLS.length*TAU+.2,x=Math.cos(a)*30.6,z=Math.sin(a)*30.6;const b=mesh(new THREE.PlaneGeometry(1.3,3.4),std(sc.color,{side:THREE.DoubleSide,emissive:sc.color,emissiveIntensity:.15}),[x,4.6,z],false);b.lookAt(0,4.6,0);s.add(b)});
 // canais de espelho d'água com cerejeiras na avenida sul (como na Academia)
 {const wm=waterMat('#3fa6c8');w.water.push(wm);[-3.2,3.2].forEach(x=>{const c=mesh(new THREE.PlaneGeometry(1.6,30).rotateX(-PI/2),wm,[x,.1,37],false);s.add(c);s.add(mesh(new THREE.BoxGeometry(2,.22,30.4),std('#d9d3c4'),[x,.04,37],false))});
  s.add(inst(new THREE.CylinderGeometry(.14,.2,1.6,6),std('#6b4a32'),14,(o,i)=>{const sd=i%2?1:-1,z=24+Math.floor(i/2)*4.4;o.position.set(sd*6.2,.8,z)}));
  s.add(inst(new THREE.IcosahedronGeometry(1,1),std('#ffffff',{flatShading:true}),14,(o,i)=>{const sd=i%2?1:-1,z=24+Math.floor(i/2)*4.4;o.position.set(sd*6.2,2.3,z);o.scale.setScalar(rr(1.1,1.4));return any(['#e7a6c2','#f2c4d6','#f7d4e2'])}))}
 // árvores, postes e dirigível
 s.add(inst(new THREE.IcosahedronGeometry(1,1),std('#ffffff',{flatShading:true}),40,(o,i)=>{const a=i/40*TAU,d=rr(21,26);o.position.set(Math.cos(a)*d,2.6,Math.sin(a)*d);o.scale.setScalar(rr(1.6,2.4));return any(['#e7a6c2','#f2c4d6','#6faa52','#5f9c4b'])}));
 s.add(inst(new THREE.CylinderGeometry(.18,.25,2.2,6),std('#6b4a32'),40,(o,i)=>{const a=i/40*TAU,d=23.5;o.position.set(Math.cos(a)*d,1.1,Math.sin(a)*d)}));
 const lm=lampPosts(s,Array.from({length:14},(_,i)=>{const a=i/14*TAU;return[Math.cos(a)*19,Math.sin(a)*19]}));w.win.push(lm);
 {const ship=group(s,[0,38,0]);const env=mesh(new THREE.SphereGeometry(5,24,14),std('#f2efe6'),null);env.scale.set(2.2,.8,.8);ship.add(env);ship.add(mesh(new THREE.BoxGeometry(3,1,1.4),std('#3a4a6a'),[0,-4.4,0]));
  ship.add(mesh(new THREE.BoxGeometry(6,.08,3),std('#24345a',{metalness:.5,emissive:'#0d2a5a',emissiveIntensity:.4}),[0,3.9,0]));w.ship=ship;pick(w,ship,'dirig')}
 w.people=walkers(s,46,i=>({c:[0,0],r:rr(7,18),a:rnd()*TAU,s:rr(.05,.12)*(rnd()<.5?-1:1)}));
 hot(w,{id:'torres',name:'Torres-Jardim',at:anchor(tA,0,32,0),cam:[-14,8,30],lore:'torres-jardim'});
 hot(w,{id:'maglev',name:'Anel Maglev',at:w.trainA,cam:[18,8,26],lore:'maglev'});
 hot(w,{id:'vieux',name:'Vieux-Quartier',at:w.vA,cam:[0,10,26],lore:'vieux'});
 hot(w,{id:'dirig',name:'Dirigível solar',at:anchor(w.ship,0,6,0),cam:[0,8,30],lore:'solarpunk'});
 w.acts=[{l:'Vista geral',icon:'map',f:goHome},{l:'Voltar à ilha',icon:'up',f:()=>go('ilha')}];
 w.update=(dt,now)=>{w.people.update(now);w.cityPeople.update(now);w.stTrain.position.x=((now*6)%40)-20;w.stTrain.visible=Math.abs(w.stTrain.position.x)<12;w.fallT.offset.y-=dt*1.4;w.sg.rotation.z+=dt*.15;w.hubs.forEach((h,k)=>h.rotation.z=now*(2+k*.3));w.amaUp(dt,now);w.cr.rotation.y+=dt*.6;w.pilar.rotation.y+=dt*.8;
  if(w.arTops)w.arTops.forEach((t,k)=>{const a=now*1.3+t.userData.ph,r=2.4+Math.sin(now*.7+k)*1.1;t.position.set(Math.cos(a)*r,.6,Math.sin(a)*r);t.rotation.y+=dt*30});if(w.flames)w.flames.forEach((f,k)=>{f.scale.set(1,.85+.25*Math.sin(now*9+k*2.3),1)});if(w.arRim)w.arRim.material.emissiveIntensity=1.5+.5*Math.sin(now*3);
  w.cars.forEach((c,k)=>{const a=now*.18-k*.17;c.position.set(Math.cos(a)*32,8.3,Math.sin(a)*32);c.rotation.y=-a});w.cab.position.y=3+(Math.sin(now*.4)*.5+.5)*22;
  const a=now*.04;w.ship.position.set(Math.cos(a)*30,38+Math.sin(now*.5),Math.sin(a)*20);w.ship.rotation.y=-a-PI/2;w.env.update(dt,now)};
}});

/* ================= CONCLAVE (interior) ================= */
/* setor de anel extrudado (degraus, mesas curvas). a0/a1 em radianos; PI/2 aponta para -z */
function annSector(r0,r1,a0,a1,h,mat,y=0){const sh=new THREE.Shape();sh.absarc(0,0,r1,a0,a1,false);sh.absarc(0,0,r0,a1,a0,true);const g=new THREE.ExtrudeGeometry(sh,{depth:h,bevelEnabled:false,curveSegments:48});g.rotateX(-PI/2);g.translate(0,y,0);return mesh(g,mat)}
const polar=(a,r,y=0)=>[Math.cos(a)*r,y,-Math.sin(a)*r];
function hallBanner(title,sub,col){return canvasTex(160,512,(g,W,H)=>{g.fillStyle=col;g.fillRect(0,0,W,H);const gr=g.createLinearGradient(0,0,W,0);gr.addColorStop(0,'rgba(0,0,0,.25)');gr.addColorStop(.5,'rgba(255,255,255,.08)');gr.addColorStop(1,'rgba(0,0,0,.25)');g.fillStyle=gr;g.fillRect(0,0,W,H);
 g.strokeStyle='rgba(255,240,200,.85)';g.lineWidth=5;g.strokeRect(10,10,W-20,H-60);g.beginPath();g.moveTo(0,H-50);g.lineTo(W/2,H);g.lineTo(W,H-50);g.fillStyle='rgba(0,0,0,0)';g.globalCompositeOperation='destination-out';g.fill();g.globalCompositeOperation='source-over';
 g.save();g.translate(W/2,H*.45);g.rotate(-PI/2);g.fillStyle='#fff8e6';g.font='600 40px Marcellus';g.textAlign='center';g.textBaseline='middle';g.fillText(title.toUpperCase(),0,0);g.restore();
 g.fillStyle='rgba(255,248,230,.85)';g.beginPath();g.arc(W/2,72,22,0,TAU);g.fill();g.fillStyle=col;g.beginPath();g.arc(W/2,72,13,0,TAU);g.fill();if(sub){g.fillStyle='#fff8e6';g.font='700 16px Figtree';g.textAlign='center';g.fillText(sub,W/2,H-78)}})}
EL.def('conclave',{title:'O Conclave',parent:'arcadia',kana:'コンクラーヴェ',sub:'Sob a grande cúpula',desc:'O salão de decisões da ilha. No alto do estrado, os sete tronos dos Guardiões, e só três acendem. Em volta da mesa-holograma ficam os Generais, e diante do estrado, os Comandantes e Capitães. O público assiste da galeria.',lore:'conclave',seed:31,
build(w){const s=w.scene;s.background=C('#121a33');s.fog=new THREE.Fog('#121a33',70,160);w.min=2;w.max=34;w.home={p:[0,13,22],t:[0,3.5,-8]};w.polar=[.2,PI*.48];w.bloom=.45;w.bound=[0,0,23];
 s.add(new THREE.HemisphereLight(0xfff3dc,0x3a3040,.75));const sun=new THREE.DirectionalLight(0xffe2b0,.9);sun.position.set(30,40,10);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-30,right:30,top:30,bottom:-30});s.add(sun);
 const sp=new THREE.SpotLight(0xdff6ff,1.1,80,.35,.6,1);sp.position.set(0,46,0);sp.target.position.set(0,0,0);s.add(sp,sp.target);const warm=new THREE.PointLight(0xffc27a,.8,50,2);warm.position.set(0,6,0);s.add(warm);
 const R=26,gold=std('#d7b35a',{metalness:.6,roughness:.3}),marble=std('#efe9dd',{roughness:.55}),stone=std('#d9d0be',{roughness:.7});
 // piso de mármore com a rosa dos sete assentos
 const ft=canvasTex(1024,1024,(g,W)=>{const c=W/2;const gr=g.createRadialGradient(c,c,0,c,c,c);gr.addColorStop(0,'#f4efe4');gr.addColorStop(1,'#d8cfbd');g.fillStyle=gr;g.fillRect(0,0,W,W);
  for(let i=0;i<260;i++){g.strokeStyle=`rgba(120,110,95,${Math.random()*.08})`;g.lineWidth=Math.random()*2;g.beginPath();let x=Math.random()*W,y=Math.random()*W;g.moveTo(x,y);for(let k=0;k<6;k++){x+=rr(-60,60);y+=rr(-60,60);g.lineTo(x,y)}g.stroke()}
  [.2,.34,.5,.92].forEach(r=>{g.strokeStyle='#b8953f';g.lineWidth=r>.9?10:5;g.beginPath();g.arc(c,c,c*r,0,TAU);g.stroke()});
  SEATS.forEach(([n,col],k)=>{const a0=-PI/2+k/7*TAU+.04,a1=-PI/2+(k+1)/7*TAU-.04;g.strokeStyle=col;g.lineWidth=c*.1;g.beginPath();g.arc(c,c,c*.42,a0,a1);g.stroke()});
  for(let k=0;k<16;k++){const a=k/16*TAU;g.strokeStyle='rgba(184,149,63,.55)';g.lineWidth=3;g.beginPath();g.moveTo(c+Math.cos(a)*c*.5,c+Math.sin(a)*c*.5);g.lineTo(c+Math.cos(a)*c*.92,c+Math.sin(a)*c*.92);g.stroke()}});
 const floor=new THREE.Mesh(new THREE.CircleGeometry(R,96).rotateX(-PI/2),new THREE.MeshStandardMaterial({map:ft,roughness:.35,metalness:.05}));floor.receiveShadow=true;s.add(floor);
 // paredes claras, pilastras e janelas em arco
 s.add(mesh(new THREE.CylinderGeometry(R,R,22,96,1,true),std('#eee6d6',{side:THREE.BackSide,roughness:.8}),[0,11,0],false));
 const winT=canvasTex(128,256,(g,W,H)=>{const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#fff6dc');gr.addColorStop(1,'#bfe6ff');g.fillStyle=gr;g.beginPath();g.moveTo(8,H);g.lineTo(8,W/2);g.arc(W/2,W/2,W/2-8,PI,0);g.lineTo(W-8,H);g.fill();g.strokeStyle='#8a6a2a';g.lineWidth=5;g.beginPath();g.moveTo(W/2,10);g.lineTo(W/2,H);g.moveTo(8,H*.55);g.lineTo(W-8,H*.55);g.stroke()});
 const shafts=[];for(let k=0;k<16;k++){const a=(k+.5)/16*TAU;const p=polar(a,R-.25,0);s.add(mesh(new THREE.BoxGeometry(1.3,22,1.3),marble,polar(k/16*TAU,R-.6,11)));
  const wd=mesh(new THREE.PlaneGeometry(3.6,7.2),new THREE.MeshBasicMaterial({map:winT,transparent:true,side:THREE.DoubleSide}),[p[0],14.4,p[2]],false);wd.lookAt(0,14.4,0);s.add(wd);
  if(k>=2&&k<=5){const sh=new THREE.Mesh(new THREE.PlaneGeometry(3.4,30),addM('#fff1cc',.07,{side:THREE.DoubleSide,depthWrite:false}));sh.position.set(p[0]*.55,9,p[2]*.55);sh.lookAt(0,9,0);sh.rotateX(-.75);s.add(sh);shafts.push(sh)}}
 const cornice=new THREE.Mesh(new THREE.TorusGeometry(R-.5,.45,8,120),gold);cornice.rotation.x=PI/2;cornice.position.y=21.6;s.add(cornice);
 // cúpula azul com nervuras douradas e óculo
 s.add(mesh(new THREE.SphereGeometry(R,64,24,0,TAU,0,PI/2),std('#2b3d6e',{side:THREE.BackSide,roughness:.6}),[0,22,0],false));
 for(let k=0;k<16;k++){const rib=new THREE.Mesh(new THREE.TorusGeometry(R-.3,.22,6,48,PI/2-.12),gold);rib.position.y=22;rib.rotation.y=k/16*TAU;s.add(rib)}
 const stars=pts(260,()=>{const u=rnd()*TAU,v=rr(.15,1.35);return[Math.cos(u)*Math.cos(v)*(R-.6),22+Math.sin(v)*(R-.6),Math.sin(u)*Math.cos(v)*(R-.6),rnd()<.3?'#ffe7a8':'#cfe6ff']},.6,{opacity:.85});s.add(stars);
 const ocul=new THREE.Mesh(new THREE.TorusGeometry(3.4,.5,8,40),gold);ocul.rotation.x=PI/2;ocul.position.y=R+21.2;s.add(ocul);
 const oc=new THREE.Mesh(new THREE.CylinderGeometry(3,4.2,46,32,1,true),addM('#dff6ff',.022,{side:THREE.DoubleSide,depthWrite:false}));oc.position.y=23;s.add(oc);
 // galeria do público, a meia altura
 s.add(annSector(R-3.6,R-.2,0,TAU,.5,stone,7));const rail=new THREE.Mesh(new THREE.TorusGeometry(R-3.6,.12,6,120),gold);rail.rotation.x=PI/2;rail.position.y=8.6;s.add(rail);
 s.add(inst(new THREE.CylinderGeometry(.08,.08,1.1,5),gold,96,(o,i)=>{const a=i/96*TAU;o.position.set(...polar(a,R-3.6,8))},false));
 w.gal=walkers(s,34,i=>({c:[0,0],r:R-1.8+rr(-.6,.6),a:rnd()*TAU,s:rr(.004,.012)*(rnd()<.5?-1:1),y:7.5}));
 hot(w,{id:'galeria',name:'Galeria do Povo',at:polar(-PI/2+.6,R-2,10.5),cam:[6,4,-10],info:{t:'Galeria do Povo',sub:'As sessões são abertas',cat:'Organização',body:'<p>Qualquer elisiano pode subir à galeria e assistir às sessões. Não se aplaude nem se vaia. Quem quer se manifestar deixa uma fita da cor do assento que apoia no parapeito. No fim do dia, as fitas são contadas e registradas no Micélio.</p>',rel:['conclave','hierarquia']}});
 // estrado dos Guardiões: três degraus no fundo do salão
 const A0=PI/2-.62,A1=PI/2+.62;[[14.5,1.1],[17,2.2],[19.4,3.3]].forEach(([r0,h],k)=>{s.add(annSector(r0,R-.3,A0-k*.02,A1+k*.02,h,k===2?std('#e6dcc8',{roughness:.5}):stone));const ed=new THREE.Mesh(new THREE.TorusGeometry(r0,.1,6,60,A1-A0),gold);ed.rotation.x=-PI/2;ed.rotation.z=A0-k*.02;ed.position.y=h+.02;s.add(ed)});
 w.thr=[];SEATS.forEach(([n,c],k)=>{const a=PI/2+(3-k)*.155,p=polar(a,21.6,3.3);const g=group(s,p);g.lookAt(0,3.3,0);
  g.add(mesh(new THREE.BoxGeometry(2.4,1.1,2.2),std('#f2ead8',{roughness:.5}),[0,.55,0]));
  const bs=new THREE.Shape();bs.moveTo(-1.3,0);bs.lineTo(-1.3,5.2);bs.quadraticCurveTo(-1.3,7.2,0,8.4);bs.quadraticCurveTo(1.3,7.2,1.3,5.2);bs.lineTo(1.3,0);const bk=mesh(new THREE.ExtrudeGeometry(bs,{depth:.5,bevelEnabled:true,bevelSize:.08,bevelThickness:.08,bevelSegments:2}),std('#f2ead8',{roughness:.5}),[0,0,-1.3]);g.add(bk);
  [-1.2,1.2].forEach(x=>g.add(mesh(new THREE.BoxGeometry(.3,1.6,2),gold,[x,1.3,-.1])));
  g.add(mesh(new THREE.BoxGeometry(2.1,.3,1.9),std(c,{roughness:.8}),[0,1.25,.05]));const em=new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:0,metalness:.3,roughness:.4});g.add(mesh(new THREE.CircleGeometry(.75,40),em,[0,5.6,-.72],false));
  const rim=new THREE.Mesh(new THREE.TorusGeometry(.82,.08,6,40),gold);rim.position.set(0,5.6,-.7);g.add(rim);
  const veil=mesh(new THREE.PlaneGeometry(2.7,5.2,6,10),std('#f7f3ea',{side:THREE.DoubleSide,transparent:true,opacity:.82,roughness:1}),[0,3.2,.15],false);{const vp=veil.geometry.attributes.position;for(let i=0;i<vp.count;i++){vp.setZ(i,Math.sin(vp.getX(i)*4)*.08+(1-(vp.getY(i)+2.6)/5.2)*.5)}veil.geometry.computeVertexNormals()}g.add(veil);
  const ban=mesh(new THREE.PlaneGeometry(2.1,6.7),new THREE.MeshStandardMaterial({map:hallBanner(n,'',c),transparent:true,side:THREE.DoubleSide,roughness:.9}),[0,13.2,-2.6],false);g.add(ban);
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.7,1.6,20,20,1,true),addM(c,0,{side:THREE.DoubleSide,depthWrite:false}));beam.position.y=10;g.add(beam);
  w.thr.push({em,beam,veil,g});pick(w,g,'tronos')});
 hot(w,{id:'tronos',name:'Tronos dos Guardiões',at:[0,13,-20],cam:[0,1,18],lore:'guardioes'});
 // Círculo do Desafio, aos pés do estrado
 {const ring=new THREE.Mesh(new THREE.RingGeometry(2.4,2.8,64).rotateX(-PI/2),glowM('#e2c07a',1.6));ring.position.set(0,.04,-10.5);s.add(ring);w.dring=ring;hot(w,{id:'ascensao',name:'Círculo do Desafio',at:[0,1.2,-10.5],cam:[0,9,10],lore:'ascensao'})}
 // mesa-holograma com a ilha em pontos de luz
 {const t=group(s);t.add(mesh(new THREE.CylinderGeometry(4.6,5.2,1.1,64),std('#2c3552',{metalness:.6,roughness:.3}),[0,.55,0]));const tr=new THREE.Mesh(new THREE.TorusGeometry(4.6,.1,6,80),glowM('#7fd8ff',2));tr.rotation.x=PI/2;tr.position.y=1.12;t.add(tr);
  t.add(mesh(new THREE.CylinderGeometry(4.4,4.4,.06,64),glowM('#0e3a5a',.6),[0,1.12,0],false));
  const sdf=EL.island.landSdf,P=[];for(let x=-130;x<=130;x+=3)for(let z=-130;z<=130;z+=3){const d=sdf(x,z);if(d<0)P.push([x*.03,1.4+Math.min(1.4,-d*.02),z*.03,d<-25?'#bff3ff':'#5fd0ff'])}
  const holo=pts(P.length,i=>P[i],.16,{opacity:.95});t.add(holo);w.holo=holo;
  const cone=new THREE.Mesh(new THREE.CylinderGeometry(4.3,4.3,3.2,48,1,true),addM('#7fd8ff',.06,{side:THREE.DoubleSide,depthWrite:false}));cone.position.y=2.7;t.add(cone);
  w.hrings=[0,1].map(k=>{const r=new THREE.Mesh(new THREE.TorusGeometry(4.2-k*.5,.04,4,80),glowM('#7fd8ff',1.6));r.rotation.x=PI/2;r.position.y=1.6+k;t.add(r);return r});
  pick(w,t,'mesa');hot(w,{id:'mesa',name:'Mesa do Conclave',at:[0,5,0],cam:[6,7,11],lore:'conclave'})}
 // bancadas curvas: Generais nos lados, Sumo-Ouvinte e Delegado de frente para os tronos
 const gen=[['Defesa','#c0392b'],['Descida','#ff7a45'],['Marés','#2f6fa8'],['Saúde','#7ed6a5'],['Formação','#e2c07a'],['Ciência e Engenharia','#8fe3ff'],['Comércio e Relações','#d0567e'],['Inteligência','#6a4aa8'],['Terra e Colheita','#6faa52'],['Assento em aberto','#8a8f9a']];
 const desk=std('#7a5a3e',{roughness:.5}),top=std('#3a2a1e',{roughness:.4});const step=(TAU-2.1)/12;let gi=0;
 for(let j=0;j<13;j++){const a=PI/2+1.05+j*step;if(j===6)continue;const kind=j===5?'ouvinte':j===7?'delegado':'gen';const[n,c]=kind==='gen'?gen[gi++]:kind==='ouvinte'?['Sumo-Ouvinte','#7fd8ff']:['Delegado do Japão','#bc002d'];
  const g=group(s);g.add(annSector(11.6,13,a-.15,a+.15,1.25,desk));g.add(annSector(11.5,13.1,a-.155,a+.155,.12,top,1.25));
  const strip=annSector(11.55,11.62,a-.13,a+.13,.25,glowM(c,kind==='gen'&&gi===10?.2:1.4),.8);g.add(strip);
  const ch=group(g,polar(a,14.3,0));ch.lookAt(0,0,0);ch.add(mesh(new THREE.BoxGeometry(1.3,.9,1.2),std('#5a2f3a'),[0,.45,0]),mesh(new THREE.BoxGeometry(1.3,2.2,.25),std('#5a2f3a'),[0,1.6,-.55]));
  if(kind==='ouvinte'){const gl=spiralGlyph(.55,glowM('#7fd8ff',2),.06);gl.position.set(...polar(a,12.3,2.4));gl.lookAt(0,2.4,0);g.add(gl);w.ogl=gl}
  if(kind==='delegado'){const fp=polar(a+.1,13.4,0);g.add(mesh(new THREE.CylinderGeometry(.04,.04,3.4,6),std('#888'),[fp[0],1.7,fp[2]]));const fl=mesh(new THREE.PlaneGeometry(1.5,1),new THREE.MeshStandardMaterial({map:canvasTex(96,64,(x,W,H)=>{x.fillStyle='#fff';x.fillRect(0,0,W,H);x.fillStyle='#bc002d';x.beginPath();x.arc(W/2,H/2,H*.3,0,TAU);x.fill()}),side:THREE.DoubleSide}),[fp[0]+.78,3,fp[2]],false);g.add(fl);w.jflag=fl}
  if(kind==='gen'){const bp=polar(a,R-.4,15.5);const b=mesh(new THREE.PlaneGeometry(1.7,5.4),new THREE.MeshStandardMaterial({map:hallBanner(n==='Assento em aberto'?'Em aberto':n.split(' ')[0],'',c),transparent:true,side:THREE.DoubleSide,roughness:.9}),[bp[0]*.985,15.5,bp[2]*.985],false);b.lookAt(0,15.5,0);s.add(b)}
  const id=kind==='gen'?'generais':kind;pick(w,g,id)}
 hot(w,{id:'generais',name:'Bancadas dos Generais',at:polar(PI/2+1.05+2*step,12.4,3.6),cam:[4,6,12],lore:'generalatos'});
 hot(w,{id:'ouvinte',name:'Sumo-Ouvinte',at:polar(PI/2+1.05+5*step,12.4,3.8),cam:[-3,5,9],lore:'clero'});
 hot(w,{id:'delegado',name:'Delegado do Japão',at:polar(PI/2+1.05+7*step,12.4,4.2),cam:[3,5,9],info:{t:'O Delegado do Japão',sub:'Voz sem voto',cat:'Organização',body:'<p>Elysium é um <b>Território Especial Autônomo</b>. O Japão compartilha a diplomacia e a defesa externa e mantém um Delegado no Conclave, que fala em nome de Tóquio mas não vota.</p><p>Desde o ataque da Liga, a relação ficou mais tensa. Tóquio pressiona por mais presença de heróis profissionais, e a ilha só os aceita na superfície, nunca em Érebo sem a Licença de Descida.</p>',rel:['conclave','ascensao']}});
 // porta de entrada
 {const p=polar(-PI/2,R-.3,0);const g=group(s,p);g.lookAt(0,0,0);const ds=new THREE.Shape();ds.moveTo(-2.2,0);ds.lineTo(-2.2,5);ds.absarc(0,5,2.2,PI,0,true);ds.lineTo(2.2,0);g.add(mesh(new THREE.ShapeGeometry(ds),std('#5a3a22',{side:THREE.DoubleSide}),[0,0,.15],false));const fr=new THREE.Mesh(new THREE.TorusGeometry(2.4,.25,6,30,PI),gold);fr.position.set(0,5,.2);g.add(fr)}
 /* quem está na sessão: Guardiões nos tronos, Generais nas bancadas, Comandantes e Capitães diante do estrado */
 const E=EL.ELENCO,K=1.3,fx=EL.domFx(w);w.people=[];
 const person=(c,par,pos,ry,scale,o={})=>{const A=TOON.make(par,'conclave',c.id,Object.assign({onReady:A=>pick(w,A.m,'c-'+c.id)},o));A.g.position.set(...pos);A.g.rotation.y=ry;A.g.scale.setScalar(scale);A.c=c;w.people.push(A);return A};
 const pin=(c,par,head,camD,camUp,near)=>{const a=anchor(par,head[0],head[1]+.75,head[2]),lk=anchor(par,head[0],head[1],head[2]);
  hot(w,{id:'c-'+c.id,name:c.nome.split(' ')[0],at:a,look:lk,near,cam:[0,0,0],info:EL.fichaElenco(c,'O Conclave'),f:()=>fx.show(lk,c,2.6,par===s?0:3.3)});
  const h=w.hots[w.hots.length-1];s.updateMatrixWorld(true);const wp=new THREE.Vector3();lk.getWorldPosition(wp);const d=V(-wp.x,0,-wp.z).normalize();h.cam=V(d.x*camD,camUp,d.z*camD)};
 E.conclave.forEach(c=>{
  if(c.lugar==='trono'){const T=w.thr[c.seat];if(!T)return;
   if(c.fantasma){const A=person(c,T.g,[0,0,1.75],0,1.5,{ghost:'#9fd8ff'});A.pz0={bracoE:[0,0,.1],bracoD:[0,0,-.1]};pin(c,T.g,[0,2.6,1.75],5,.4,16)}
   else{const A=person(c,T.g,[0,.72,.55],0,1.5);A.sit=c.id==='richard'?{bracoE:[-.25,0,.32],antebracoE:[-.7],bracoD:[-.25,0,-.32],antebracoD:[-.7],cabeca:[.06,0,0]}:{bracoE:[-.3,0,.3],antebracoE:[-.9],bracoD:[-.7,0,-.15],antebracoD:[-1.7],cabeca:[.05,.2,.08],coxaE:[-1.35,0,.25],coxaD:[-1.6,0,-.05]};pin(c,T.g,[0,2.55,.6],4.6,.5,16)}}
  else if(c.lugar==='gen'){const a=PI/2+1.05+c.gi*step,p=polar(a,14.05,.3),A=person(c,s,p,0,K);A.g.lookAt(0,.3,0);A.sit={bracoE:[-.85,0,.12],antebracoE:[-.55],bracoD:[-.85,0,-.12],antebracoD:[-.55],cabeca:[.05,0,0]};pin(c,s,[p[0],1.95,p[2]],4,1.1,14)}
  else{const list=E.conclave.filter(x=>x.lugar==='of'&&x.lado===c.lado),k=list.indexOf(c),a=PI/2+c.lado*(.3+k*.15),p=polar(a,13.3,0),A=person(c,s,p,0,K);A.g.lookAt(0,0,0);
   A.pz0=[{},{bracoE:[-.55,0,.55],antebracoE:[-1.9],bracoD:[-.55,0,-.55],antebracoD:[-1.9]},{bracoD:[0,0,-.12],antebracoD:[-1.2],bracoE:[0,.3,.1]},{bracoE:[-.15,0,.25],bracoD:[-.15,0,-.25],antebracoE:[-.5],antebracoD:[-.5]}][k%4];pin(c,s,[p[0],2.25,p[2]],4.2,.7,23)}});
 hot(w,{id:'oficiais',name:'Comandantes e Capitães',at:[0,3.6,-10.6],cam:[0,4.2,18.5],lore:'hierarquia'});
 const lista=()=>{const b=c=>`<button type="button" data-hot="c-${c.id}" style="--ec:${c.cor}"><i></i>${c.nome}</button>`,G=t=>E.conclave.filter(t).map(b).join('');
  showInfo({t:'Quem está na sessão',sub:'O Conclave reunido',cat:'O Conclave',body:`<p>Toque num nome para ir até a pessoa.</p><div class="elf-lista"><h4>Guardiões</h4>${G(c=>c.lugar==='trono')}<h4>Generais</h4>${G(c=>c.lugar==='gen')}<h4>Comandantes</h4>${G(c=>/^Comandante/.test(c.papel))}<h4>Capitães</h4>${G(c=>/^Capit/.test(c.papel))}</div>`})};
 w.acts=[{l:'Vista geral',icon:'map',f:goHome},{l:'Quem está na sessão',cls:'gold',f:lista},{l:'Tronos dos Guardiões',f:()=>selectHot('tronos')},{l:'Generais',f:()=>selectHot('generais')},{l:'Comandantes e Capitães',f:()=>selectHot('oficiais')},{l:'Mesa-holograma',f:()=>selectHot('mesa')},{l:'Sair para a praça',icon:'up',f:()=>go('arcadia')}];
 w.update=(dt,now)=>{w.gal.update(now);w.holo.rotation.y+=dt*.12;
  w.people.forEach(A=>{A.pose(A.sit?TOON.sit(A.sit):Object.assign({},A.pz0||{}));A.update(dt);EL.extraSway(A,now);if(A.ghostM&&A.m){if(!A.gm){A.gm=[];A.m.traverse(x=>{if(x.isMesh&&!A.gm.includes(x.material)){x.material.blending=THREE.NormalBlending;x.material.color.set('#7aa8f0');x.material.needsUpdate=true;A.gm.push(x.material)}})}A.gm.forEach(m=>m.opacity=.42+.12*Math.sin(now*1.7))}});if(!selId||!/^c-/.test(selId))fx.hide();fx.update(now);w.hrings.forEach((r,k)=>{r.position.y=1.5+((now*.35+k*.5)%1)*2.6;r.material.opacity=1});if(w.ogl)w.ogl.rotation.z+=dt*.4;if(w.jflag)w.jflag.rotation.y=Math.sin(now*1.6)*.2;w.dring.material.emissiveIntensity=1.2+.6*Math.sin(now*2);shafts.forEach((sh,k)=>sh.material.opacity=.05+.025*Math.sin(now*.4+k));
  w.thr.forEach((t,k)=>{const on=EL.occ[k];t.em.emissiveIntensity+=((on?.9+.25*Math.sin(now*2+k):0)-t.em.emissiveIntensity)*.1;t.beam.material.opacity+=((on?.045:0)-t.beam.material.opacity)*.1;t.veil.visible=!on})};
}});

/* ================= ACADEMIA AMARANTO ================= */
/* campus solarpunk: Alameda dos Graus do Portão-Estação até a Amaranteira, prédios em terraço com telhado verde e vidro solar,
   Torre do Amaranto com a coroa de pétalas solares, árvores solares, Torre-Horta, Jardim Solar, drones e o Portal da Via Marcial */
EL.def('academia',{title:'Academia Amaranto',parent:'arcadia',kana:'アマラント学院',sub:'Grau não se espera, grau se arranca',desc:'O campus solarpunk da Academia Amaranto. Do Portão e da Estação, a Alameda dos Graus sobe entre espelhos d\'água até o pátio da Amaranteira e os sete pilares. Em volta, a Torre do Amaranto, a Grande Biblioteca, os Campos de Individualidade, o Ginásio de Força, as Quadras, o Anfiteatro, o Portal da Via Marcial, o Pavilhão da Escuta, a Torre-Horta, o Jardim Solar e, ao longe, o Monte do Silêncio. Use "Passeio pela Academia" para conhecer tudo em sequência.',lore:'academia',seed:41,
build(w){const s=w.scene;s.fog=new THREE.Fog('#cfe8f6',170,660);w.min=12;w.max=210;w.home={p:[0,86,142],t:[0,0,-4]};w.polar=[.18,PI*.46];w.bound=[0,0,84];w.water=[];w.pan=true;w.bloom=.55;
 skyRig(w,{R:720,shadow:125,D:260});backdrop(s,310,{h0:30,h1:80});groundDisc(s,165,'#8cbd66','#6aa552',{f:.04});
 // floresta em volta, sem cobrir o trilho do maglev
 {const L=[];while(L.length<200){const a=rnd()*TAU,d=rr(108,155),x=Math.cos(a)*d,z=Math.sin(a)*d;if(Math.abs(z-92)<9)continue;L.push([x,z,rr(1.6,3.2)])}
  s.add(inst(new THREE.ConeGeometry(1,1,7),std('#ffffff',{flatShading:true}),L.length,(m,i)=>{const [x,z,sz]=L[i];m.position.set(x,sz*1.8,z);m.scale.set(sz,sz*3.6,sz);return any(['#2e6b3f','#25593a','#3c7d45'])}))}
 /* ---------- materiais ---------- */
 const pave=std('#e3dccb',{roughness:.85}),plaster=std('#f4eef0'),stone=std('#d9d0be',{roughness:.8}),wood=std('#6b4a32'),roofM=std('#c9557c');
 const white=std('#f7f4ef',{roughness:.55}),steel=std('#b8c2cf',{metalness:.6,roughness:.3}),grassR=std('#6fae55'),planter=std('#e6dfd2'),leafM=std('#4f8f45',{flatShading:true});
 const pv=std('#1c2c52',{metalness:.5,roughness:.22}),pvP=std('#a8406e',{metalness:.45,roughness:.28});
 const glassW=std('#a9cfdf',{metalness:.45,roughness:.1,emissive:'#ffe0b8',emissiveIntensity:0});glassW.userData.k=1.1;w.win.push(glassW);
 const glow=winMat('#e8fff8','#7fe8d0',1.4);w.win.push(glow);const pinkGlow=winMat('#ffe3ee','#ff7fb0',1.8);w.win.push(pinkGlow);
 const clearG=new THREE.MeshStandardMaterial({color:'#d6f2ff',transparent:true,opacity:.3,metalness:.4,roughness:.05,side:THREE.DoubleSide,depthWrite:false});
 const TX=(t,o={})=>{const m=new THREE.MeshStandardMaterial(Object.assign({map:t,roughness:.7},o));m.userData.noTx=1;return m};
 const signT=(t1,t2,col='#e2c07a',bg='#16151a',fs=92)=>canvasTex(1024,256,(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.strokeStyle=col;g.lineWidth=6;g.strokeRect(14,14,W-28,H-28);g.fillStyle='#f3ede0';g.textAlign='center';g.font='400 '+fs+'px Marcellus, serif';g.fillText(t1,W/2,130);g.fillStyle=col;g.font='800 54px "Shippori Mincho B1", serif';g.fillText(t2,W/2,205)});
 /* coletores instanciados no fim: arbustos, flores, árvores-amaranto, árvores verdes, árvores solares, bancos */
 const BU=[],FL=[],AM=[],GT=[],ST=[],BE=[];
 // áreas ocupadas: nada de arbusto, flor ou árvore em cima de prédio, pista ou campo ([x,z,raio] ou elipse [x,z,rx,rz])
 const EX=[[0,0,24],[0,-26,22],[-22,-11,9],[22,-11,9],[0,-66,27],[74,-12,40,31],[-64,-14,25,36],[44,48,23],[-44,48,23],[-74,-70,34],[60,-62,34],[-34,12,11],[34,12,11],[-90,26,10],[90,26,17],[0,50,17]];
 const free=(x,z,p=0)=>!EX.some(e=>{const rx=e[2]+p,rz=(e[3]||e[2])+p;return ((x-e[0])/rx)**2+((z-e[1])/rz)**2<1});
 const W2=(mx,mz,ry,x,z)=>[mx+x*Math.cos(ry)+z*Math.sin(ry),mz-x*Math.sin(ry)+z*Math.cos(ry)];
 /* ---------- caminhos com borda que brilha à noite e canteiros ---------- */
 const path=(x1,z1,x2,z2,wd=4,o={})=>{const L=Math.hypot(x2-x1,z2-z1),ry=-Math.atan2(z2-z1,x2-x1),mx=(x1+x2)/2,mz=(z1+z2)/2;const g=group(s,[mx,0,mz],ry);
  const m=mesh(new THREE.PlaneGeometry(L,wd).rotateX(-PI/2),pave,[0,.06,0],false);g.add(m);
  [-1,1].forEach(sd=>g.add(mesh(new THREE.PlaneGeometry(L,.2).rotateX(-PI/2),glow,[0,.07,sd*(wd/2+.12)],false)));
  const r0=o.r0||19;for(let x=-L/2;x<L/2;x+=2.2){const d=Math.hypot(...W2(mx,mz,ry,x,0));if(d<r0||x>L/2-(o.end||13))continue;[-1,1].forEach(sd=>{if(rnd()<.25)return;const [px,pz]=W2(mx,mz,ry,x+rr(-.5,.5),sd*(wd/2+1.1));if(free(px,pz,1.2))(rnd()<.55?FL:BU).push([px,pz])});
   if(o.trees&&Math.abs(x%14)<1.1){const [px,pz]=W2(mx,mz,ry,x,(rnd()<.5?-1:1)*(wd/2+3));if(free(px,pz,2))(rnd()<.5?AM:ST).push([px,pz,rnd()*TAU])}}};
 const pav=new THREE.Mesh(new THREE.CircleGeometry(17,64).rotateX(-PI/2),pave);pav.position.y=.07;pav.receiveShadow=true;s.add(pav);
 [16.6,10].forEach(r=>{const m=new THREE.Mesh(new THREE.RingGeometry(r,r+.22,80).rotateX(-PI/2),glow);m.position.y=.08;s.add(m)});
 [[0,-46],[42,-44],[46,-10],[-62,-14],[44,48],[-44,48],[-70,-64],[34,12],[-34,12]].forEach(([x,z])=>path(0,0,x,z,4,{trees:1}));
 // bancos em volta da Amaranteira
 for(let k=0;k<10;k++){const a=k/10*TAU+.15;BE.push([Math.cos(a)*14.4,Math.sin(a)*14.4,-a+PI/2])}
 /* ---------- prédios em terraço: vidro solar, brises, floreiras e telhado verde ---------- */
 const terr=(x,z,ry,len,dep,fl,o={})=>{const g=group(s,[x,0,z],ry);g.add(mesh(new THREE.BoxGeometry(len+1.6,.5,dep+1.6),stone,[0,.25,0]));let y=.5;
  const fins=[],bus=[],pvs=[];
  for(let f=0;f<fl;f++){const L=len-f*2,D=dep-f*2.2,zc=-f*1.1,h=3.6;
   g.add(mesh(new THREE.BoxGeometry(L,h-.35,D),glassW,[0,y+(h-.35)/2,zc]));
   g.add(mesh(new THREE.BoxGeometry(L+.8,.35,D+.8),white,[0,y+h-.17,zc]));
   const nf=Math.max(4,Math.round(L/1.5));for(let i=0;i<nf;i++){const fx=-L/2+(i+.5)*L/nf;fins.push([fx,y+(h-.35)/2,zc+D/2+.2],[fx,y+(h-.35)/2,zc-D/2-.2])}
   y+=h;
   if(f<fl-1){// floreira na borda do terraço
    g.add(mesh(new THREE.BoxGeometry(L+.6,.55,.6),planter,[0,y+.27,zc+D/2+.05]));for(let i=0;i<L/1.1;i++)bus.push([-L/2+.5+i*1.1,y+.6,zc+D/2+.05,rr(.45,.7)]);
    // vela rosa de sombra sobre o terraço
    if(o.sail!==false){const sh=new THREE.Shape();sh.moveTo(-3,0);sh.lineTo(3,0);sh.lineTo(0,1.9);sh.closePath();const sl=mesh(new THREE.ShapeGeometry(sh),std('#ff9cc0',{side:THREE.DoubleSide,roughness:.9}),[(f%2?-1:1)*L*.22,y+2.2,zc+D/2-.9],false);sl.rotation.x=-PI/2+.25;g.add(sl)}}
   else{// telhado verde com painéis solares
    const Lt=L-.6,Dt=D-.6;g.add(mesh(new THREE.BoxGeometry(Lt,.3,Dt),grassR,[0,y+.15,zc]));
    for(let i=0;i<Lt/2.1-1;i++)for(let j=0;j<2;j++)pvs.push([-Lt/2+1.6+i*2.1,y+.75,zc-Dt/2+1.2+j*1.9]);
    for(let i=0;i<Lt/1.6;i++)if(rnd()<.6)bus.push([-Lt/2+.8+i*1.6,y+.55,zc+Dt/2-.8,rr(.5,.9)])}}
  g.add(inst(new THREE.BoxGeometry(.16,3.2,.38),white,fins.length,(m,i)=>{m.position.set(...fins[i])}));
  g.add(inst(new THREE.IcosahedronGeometry(1,0),leafM,bus.length,(m,i)=>{const b=bus[i];m.position.set(b[0],b[1],b[2]);m.scale.set(b[3]*1.2,b[3],b[3]);return any(['#4f8f45','#5fa04f','#3f7f3f','#e888ad'])},false));
  g.add(inst(new THREE.BoxGeometry(1.9,.06,1.6),pv,pvs.length,(m,i)=>{m.position.set(...pvs[i]);m.rotation.x=-.42},false));
  // entrada: marquise rosa e portas de vidro
  if(o.door!==false){g.add(mesh(new THREE.BoxGeometry(7,.25,3.2),roofM,[0,3.7,dep/2+1.4]));[-3.2,3.2].forEach(x=>g.add(mesh(new THREE.CylinderGeometry(.14,.14,3.5,8),white,[x,1.9,dep/2+2.8])))}
  return{g,top:y}};
 const main=terr(0,-28,0,34,9,3);door(w,'colegio',anchor(main.g,-12,3.2,6.6),{name:'Salão da Academia',verb:'Entrar no',cam:[12,6,18]});terr(-22,-11,PI/2,20,8,2);terr(22,-11,-PI/2,20,8,2);
 // pontes de vidro entre as alas e o bloco principal
 [-1,1].forEach(sd=>{const b=group(s,[sd*18.5,6.2,-21.5],0);b.add(mesh(new THREE.BoxGeometry(4.6,2.4,2.6),clearG,[0,0,0],false));b.add(mesh(new THREE.BoxGeometry(4.8,.25,2.8),white,[0,-1.25,0]))});
 /* ---------- Torre do Amaranto: coroa de pétalas solares que acompanha o sol ---------- */
 {const t=group(s,[0,0,-30]);t.add(mesh(new THREE.CylinderGeometry(2,2.9,36,18),white,[0,18,0]));
  for(let k=0;k<7;k++){const r=new THREE.Mesh(new THREE.TorusGeometry(2.25-k*.03+(6-k)*.04,.14,6,32),pinkGlow);r.rotation.x=PI/2;r.position.y=13+k*3.2;t.add(r)}
  const vine=[];for(let j=0;j<=80;j++){const a=j/80*TAU*4,y=11+j/80*24,r=2.5-j/80*.45;vine.push([Math.cos(a)*r,y,Math.sin(a)*r])}t.add(tube(vine,.22,std('#3f8f4f'),240));
  const crown=group(t,[0,36,0]);w.crown=crown;crown.add(mesh(new THREE.CylinderGeometry(2.6,2,1.2,18),white,[0,0,0]));
  for(let k=0;k<9;k++){const a=k/9*TAU,p=group(crown,[Math.cos(a)*2.4,.4,Math.sin(a)*2.4]);p.rotation.y=-a;const pe=mesh(new THREE.SphereGeometry(1,14,8),pvP,[1.9,0,0]);pe.scale.set(2.2,.12,1.05);pe.rotation.z=.55;p.add(pe)}
  crown.add(mesh(new THREE.SphereGeometry(1.1,16,10),pinkGlow,[0,1.4,0],false));
  const ring=new THREE.Mesh(new THREE.TorusGeometry(6.2,.28,8,64),glowM('#ff6fae',2.4));ring.position.y=38.5;t.add(ring);w.ring=ring;
  pick(w,t,'torre');hot(w,{id:'torre',name:'Torre do Amaranto',at:anchor(t,0,42,0),cam:[22,14,34],info:{t:'Torre do Amaranto',sub:'Reitoria e coração de energia do campus',cat:'Academia',body:'<p>A torre branca sobe do meio do bloco principal, com uma trepadeira em espiral do terceiro andar até o topo. Lá em cima abre a <b>flor de pétalas solares</b>: nove lâminas de vidro fotovoltaico rosado que giram devagar acompanhando o sol e alimentam metade do campus.</p><p>Os sete anéis de luz do tronco correspondem aos sete Graus e acendem à noite. O anel que flutua sobre a coroa muda de ritmo quando a Lua Azul se aproxima.</p><p>Nos andares de cima ficam a Reitoria, a sala dos Orientadores e o arquivo das provas de Grau.</p>'}})}
 /* ---------- Amaranteira central e os sete pilares ---------- */
 {const t=group(s,[0,0,0]);t.add(mesh(new THREE.CylinderGeometry(.8,1.4,8,8),std('#6b4a3a'),[0,4,0]));[[0,9,0,4.5],[3,8,1,3],[-3,8.5,-1,3.2],[1,11,-2,2.8],[-2,10.6,2.4,2.4]].forEach(([x,y,z,r])=>t.add(mesh(new THREE.IcosahedronGeometry(r,1),std('#e05a8a',{flatShading:true}),[x,y,z])));
  t.add(mesh(new THREE.CylinderGeometry(3.4,3.6,.6,24),stone,[0,.3,0]));for(let k=0;k<26;k++){const a=k/26*TAU;FL.push([Math.cos(a)*4.1,Math.sin(a)*4.1])}
  const pet=pts(180,()=>[rr(-9,9),rr(0,12),rr(-9,9),'#ff9cc0'],.7,{opacity:.8,blending:THREE.NormalBlending});t.add(pet);w.pet=pet;pick(w,t,'academia');hot(w,{id:'academia',name:'A Amaranteira',at:[0,15,0],cam:[8,4,16],lore:'academia'})}
 const GR=[['I · Semente','#f4f4f4'],['II · Raiz','#8a5a3a'],['III · Caule','#5faa5a'],['IV · Ramo','#3f7fd8'],['V · Copa','#c9d0da'],['VI · Flor','#ff8fc6'],['VII · Fruto','#e2b33a']];
 w.cords=[];GR.forEach(([n,c],k)=>{const a=PI*.15+k*(PI*.7)/6,r=13.5,x=Math.cos(a)*r,z=Math.sin(a)*r;const g=group(s,[x,0,z]);g.add(mesh(new THREE.CylinderGeometry(.6,.75,7+k*.6,10),std('#e9e4d8'),[0,(7+k*.6)/2,0]));
  const cm=std(c,{emissive:c,emissiveIntensity:.2});const cord=tube([[0,7+k*.6,.7],[.5,5,.9],[-.4,3.4,.85],[.3,1.6,.9]],.14,cm,24);g.add(cord);w.cords.push(cm);pick(w,g,'grau'+k);
  hot(w,{id:'grau'+k,name:n,at:anchor(g,0,8.6+k*.6,0),cam:[x*.2,4,z*.2+10],lore:'graus',hint:'Cordão '+n,near:70})});
 // pilares de orientação holográficos na borda do pátio
 w.holoR=[];[[0,-46],[42,-44],[62,-14],[-62,-14],[44,48],[-44,48],[-70,-64],[34,12],[-34,12],[0,80]].forEach(([x,z])=>{const a=Math.atan2(z,x),px=Math.cos(a)*18.6+Math.sin(a)*2.6,pz=Math.sin(a)*18.6-Math.cos(a)*2.6;const g=group(s,[px,0,pz]);g.add(mesh(new THREE.CylinderGeometry(.12,.18,2.6,8),steel,[0,1.3,0]),mesh(new THREE.CylinderGeometry(.06,.06,.9,8),glowM('#7fe8d8',2.2),[0,3,0],false));const r=new THREE.Mesh(new THREE.TorusGeometry(.42,.04,6,24),glowM('#7fe8d8',2));r.position.y=3.2;g.add(r);w.holoR.push(r)});
 /* ---------- Alameda dos Graus: espelhos d'água do Portão até o pátio ---------- */
 {const g=group(s,[0,0,0]);g.add(mesh(new THREE.PlaneGeometry(7,64).rotateX(-PI/2),pave,[0,.06,49],false));[-1,1].forEach(sd=>g.add(mesh(new THREE.PlaneGeometry(.22,64).rotateX(-PI/2),glow,[sd*3.62,.07,49],false)));
  w.jets=[];const lily=[];[-1,1].forEach(sd=>{const x=sd*8.6;g.add(mesh(new THREE.BoxGeometry(5.4,.5,44),stone,[x,.25,46]));const wt=mesh(new THREE.PlaneGeometry(4.6,43.2).rotateX(-PI/2),waterMat('#3fa6c8'),[x,.52,46],false);g.add(wt);w.water.push(wt.material);
   for(let k=0;k<5;k++){const j=mesh(new THREE.ConeGeometry(.18,1,8,1,true),new THREE.MeshStandardMaterial({color:'#e6faff',transparent:true,opacity:.55,depthWrite:false}),[x,1,28+k*9],false);g.add(j);w.jets.push(j)}
   for(let k=0;k<22;k++)lily.push([x+rr(-1.8,1.8),.56,rr(26,66)]);
   for(let z=26;z<=68;z+=7){AM.push([sd*14,z,rnd()*TAU]);BE.push([sd*11.4,z+3.5,sd>0?-PI/2:PI/2])}});
  g.add(inst(new THREE.CylinderGeometry(.42,.42,.03,10),std('#3f8f4f'),lily.length,(m,i)=>{m.position.set(...lily[i]);m.scale.setScalar(rr(.7,1.3))},false));
  g.add(pts(40,i=>[lily[i][0],.75,lily[i][2],'#ffb3d0'],1.1,{opacity:.95}));
  hot(w,{id:'alameda',name:'Alameda dos Graus',at:anchor(g,0,4,40),cam:[16,10,24],info:{t:'Alameda dos Graus',sub:'O caminho de quem chega',cat:'Academia',body:'<p>Do Portão até a Amaranteira, a avenida corre entre dois espelhos d\'água com lírios e chafarizes baixos. Os amarantos das margens foram plantados pelas turmas que se formaram no Grau Fruto, um por turma.</p><p>Os calouros fazem a primeira caminhada por aqui no dia da Semente, em silêncio, com o cordão branco na mão. Quem sobe de Grau volta pela mesma alameda e é recebido no pátio pelos colegas.</p><p>À noite, as bordas de pedra acendem com um verde-água vindo de musgo luminoso cultivado no Micélio.</p>'}})}
 /* ---------- Portão e Estação Amaranto (maglev) ---------- */
 {const g=group(s,[0,0,77]);[-1,1].forEach(sd=>{g.add(tube([[sd*6.4,0,0],[sd*6.6,5,0],[sd*5,10.5,0],[sd*1.4,14.2,0],[0,14.8,0]],.42,white,40));g.add(tube([[sd*6.9,0,-.6],[sd*7.2,4.6,-.6],[sd*6,9,-.6]],.22,pvP,30))});
  g.add(mesh(new THREE.SphereGeometry(.8,16,10),pinkGlow,[0,15.2,0],false));
  const sg=mesh(new THREE.PlaneGeometry(9,2.25),TX(signT('Academia Amaranto','アマラント学院','#ff9cc0','#1a1530',84)),[0,8,.3],false);g.add(sg);const sg2=sg.clone();sg2.rotation.y=PI;sg2.position.z=-.3;g.add(sg2);
  pick(w,g,'portao');
  // trilho elevado e estação
  const T=group(s,[0,0,92]);T.add(mesh(new THREE.BoxGeometry(340,.9,3.2),white,[0,7,0]));[-1,1].forEach(sd=>T.add(mesh(new THREE.BoxGeometry(340,.12,.2),glow,[0,7.5,sd*1.1],false)));
  for(let x=-160;x<=160;x+=20){if(Math.abs(x)<14)continue;T.add(mesh(new THREE.CylinderGeometry(.7,1,6.6,10),white,[x,3.3,0]))}
  const st=group(T,[0,0,-4.2]);st.add(mesh(new THREE.BoxGeometry(30,.5,4.6),stone,[0,6.85,0]));[-13,-6.5,0,6.5,13].forEach(x=>st.add(mesh(new THREE.CylinderGeometry(.3,.4,6.6,10),white,[x,3.3,0])));
  st.add(mesh(new THREE.BoxGeometry(32,.2,9),clearG,[0,11.4,2],false));st.add(inst(new THREE.BoxGeometry(1.9,.06,1.5),pv,24,(m,i)=>{m.position.set(-14+(i%12)*2.55,11.6,(i<12?-.8:1.4)+2);m.rotation.x=-.2},false));
  [-1,1].forEach(sd=>{st.add(mesh(new THREE.BoxGeometry(3,7,3),clearG,[sd*17,3.5,-.4],false));st.add(mesh(new THREE.BoxGeometry(3.2,.3,3.2),white,[sd*17,7.1,-.4]))});
  const ss=mesh(new THREE.PlaneGeometry(7,1.75),TX(signT('Estação Amaranto','アマラント駅','#7fe8d8','#13202a',80)),[0,9.6,-2.36],false);ss.rotation.y=PI;st.add(ss);const ss2=ss.clone();ss2.rotation.y=0;ss2.position.z=-2.2;st.add(ss2);
  // o trem: quatro carros brancos com faixa rosa
  const tr=group(T,[0,0,0]);w.train=tr;const car=new THREE.BoxGeometry(10.4,2.3,2.7),winB=winMat('#26324a','#ffe7a8',1.4);w.win.push(winB);
  for(let k=0;k<4;k++){const c=group(tr,[(k-1.5)*11,8.9,0]);c.add(mesh(car,white,[0,0,0]));c.add(mesh(new THREE.BoxGeometry(10.5,.7,2.75),winB,[0,.35,0],false));c.add(mesh(new THREE.BoxGeometry(10.5,.18,2.76),roofM,[0,-.55,0],false));
   if(k===0||k===3){const n=mesh(new THREE.SphereGeometry(1.35,16,10),white,[(k?1:-1)*5.2,0,0]);n.scale.set(1.9,.85,1);c.add(n)}}
  pick(w,T,'portao');
  hot(w,{id:'portao',name:'Portão e Estação Amaranto',at:anchor(g,0,18,0),cam:[30,18,-36],info:{t:'Portão e Estação Amaranto',sub:'Onde o maglev para',cat:'Academia',body:'<p>O portão são duas costelas brancas que se encontram no alto como um botão de amaranto prestes a abrir. Logo atrás passa o trilho elevado do <b>maglev</b>, que liga a Academia ao anel da capital em poucos minutos.</p><p>A Estação Amaranto tem cobertura de vidro solar e dois elevadores de vidro. Nos dias de prova de Grau, o trem chega lotado de famílias.</p><p>Regra do portão. Daqui para dentro, ninguém usa dom em público sem um orientador por perto, exceto nos Campos de Individualidade.</p>'}})}
 /* ---------- Grande Biblioteca (exterior) ---------- */
 {const B=group(s,[0,0,-66]);B.add(mesh(new THREE.CylinderGeometry(21,22,8,72),stone,[0,4,0]));
  for(let k=0;k<24;k++){const a=k/24*TAU;B.add(mesh(new THREE.BoxGeometry(1.2,8,1.2),plaster,[Math.cos(a)*21.6,4,Math.sin(a)*21.6]))}
  // jardins verticais entre os pilares
  B.add(inst(new THREE.BoxGeometry(1.5,6.6,.35),leafM,22,(m,i)=>{const a=(i+.5)/24*TAU;if(i>=11)return;m.position.set(Math.cos(a)*22.05,4.2,Math.sin(a)*22.05);m.rotation.y=-a+PI/2;return any(['#4f8f45','#3f7f3f','#5f9e4f'])},false));
  const gl=new THREE.MeshStandardMaterial({color:'#d6f2ff',transparent:true,opacity:.26,metalness:.4,roughness:.05,side:THREE.DoubleSide,depthWrite:false});B.add(mesh(new THREE.SphereGeometry(20.6,64,24,0,TAU,0,PI/2),gl,[0,8,0],false));
  const met=std('#9aa7b8',{metalness:.6,roughness:.3});for(let k=0;k<14;k++){const rib=new THREE.Mesh(new THREE.TorusGeometry(20.7,.18,5,40,PI/2),met);rib.position.y=8;rib.rotation.y=k/14*TAU;B.add(rib)}
  [6,12].forEach(h=>{const r=Math.sqrt(20.7*20.7-h*h);const t=new THREE.Mesh(new THREE.TorusGeometry(r,.18,5,80),met);t.rotation.x=PI/2;t.position.y=8+h;B.add(t)});
  B.add(mesh(new THREE.CylinderGeometry(1.8,3.4,30,12),std('#6b4a3a'),[0,15,0]));[[0,31,0,7],[5,28,3,5],[-5,29,-2,5.5],[2,34,-4,4.5],[-3,33,4,4.2]].forEach(([x,y,z,r])=>B.add(mesh(new THREE.IcosahedronGeometry(r,1),std('#4f9b4d',{flatShading:true}),[x,y,z])));
  const shelves=group(B);w.shelves=shelves;[[9,1.2],[13,4.6],[17,1.2]].forEach(([r,y],j)=>{const n=Math.round(r*2.2);shelves.add(inst(new THREE.BoxGeometry(2.2,3,.25),std('#ffffff',{emissive:'#7fd8ff',emissiveIntensity:.5,transparent:true,opacity:.75}),n,(o,i)=>{const a=i/n*TAU;o.position.set(Math.cos(a)*r,y+1.5,Math.sin(a)*r);o.rotation.y=-a+PI/2;return['#bfe8ff','#ffd6e6','#fff1c4'][j]},false))});
  w.drones=[];for(let k=0;k<10;k++){const d=mesh(new THREE.OctahedronGeometry(.45,0),glowM('#7fd8ff',2.4),null,false);B.add(d);w.drones.push({d,r:rr(6,16),y:rr(10,20),s:rr(.3,.7)*(k%2?1:-1),p:rnd()*TAU})}
  // pórtico de entrada voltado para a torre
  const P=group(B,[0,0,21.8]);P.add(mesh(new THREE.BoxGeometry(10,.5,5),stone,[0,.25,1.8]));[-3.6,-1.2,1.2,3.6].forEach(x=>P.add(mesh(new THREE.CylinderGeometry(.35,.4,6,12),white,[x,3.3,3.6])));
  P.add(mesh(new THREE.BoxGeometry(10.6,.5,5.4),white,[0,6.5,1.8]));P.add(mesh(new THREE.BoxGeometry(10.8,.18,5.6),roofM,[0,6.85,1.8]));P.add(mesh(new THREE.BoxGeometry(4.2,4.6,.2),glassW,[0,2.8,.4]));
  const ps=mesh(new THREE.PlaneGeometry(7,1.75),TX(signT('Grande Biblioteca','大図書館','#e2c07a','#14202a',84)),[0,5.4,4.35],false);P.add(ps);
  pick(w,B,'biblioteca');hot(w,{id:'biblioteca',name:'Grande Biblioteca',at:[0,40,-66],cam:[18,16,40],lore:'biblioteca',acts:[{l:'Entrar na Biblioteca',f:()=>go('biblioteca')}]});
  door(w,'biblioteca',anchor(P,0,9,2),{name:'Grande Biblioteca',verb:'Entrar na'})}
 /* ---------- Campos de Individualidade: um campo adaptativo, com áreas cobertas para quase qualquer dom ---------- */
 {const F=group(s,[74,0,-12]);const FW=56,FD=44;w.cp={};
  const hexT=canvasTex(1024,800,(g,Wd,H)=>{g.fillStyle='#d3dae2';g.fillRect(0,0,Wd,H);g.strokeStyle='rgba(40,140,165,.32)';g.lineWidth=2;const r=20,h=r*Math.sqrt(3);for(let y=-1;y<H/h+1;y++)for(let x=-1;x<Wd/(r*1.5)+1;x++){const cx=x*r*1.5,cy=y*h+(x%2?h/2:0);g.beginPath();for(let k=0;k<6;k++){const a=k/6*TAU;g.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r)}g.closePath();g.stroke()}});
  F.add(mesh(new THREE.BoxGeometry(FW,.5,FD),TX(hexT,{roughness:.6}),[0,.25,0]));
  // pista de velocidade em volta de tudo
  const trk=new THREE.Mesh(new THREE.RingGeometry(24.4,26.6,120).rotateX(-PI/2),std('#2b3550',{roughness:.5}));trk.scale.z=.74;trk.position.y=.52;F.add(trk);
  const tl=new THREE.Mesh(new THREE.RingGeometry(25.42,25.58,160).rotateX(-PI/2),glowM('#7fe8ff',1.6));tl.scale.z=.74;tl.position.y=.53;F.add(tl);
  w.cp.run=walkers(F,2,i=>({c:[0,0],r:25.5,e:.74,a:i*PI,s:.9*(i?1:-1),y:.5}));w.cp.trail=pts(60,()=>[0,-9,0,'#9ff0ff'],.9,{opacity:.85});F.add(w.cp.trail);
  /* terreno vivo: placas de Elisita que sobem e descem formando morros, muros, crateras e escadas */
  {const T=group(F,[-8.5,.5,1.5]);const N=11,sp=1.25;w.cp.grid=inst(new THREE.BoxGeometry(1.15,1,1.15),std('#ffffff',{roughness:.55}),N*N,(o,i)=>{o.position.set(((i%N)-(N-1)/2)*sp,.5,((i/N|0)-(N-1)/2)*sp);return any(['#8fa3b8','#9db0c4','#7f95ab'])});T.add(w.cp.grid);w.cp.gN=N;w.cp.gs=sp;
   const edge=new THREE.Mesh(new THREE.RingGeometry(9.6,9.9,4,1).rotateX(-PI/2).rotateY(PI/4),glowM('#7fe8d8',1.6));edge.position.y=.05;T.add(edge);
   // cobertura retrátil sobre o terreno vivo
   for(let k=0;k<4;k++){const a=new THREE.Mesh(new THREE.TorusGeometry(8.6,.16,6,36,PI),white);a.position.set(0,0,-6.6+k*4.4);T.add(a)}
   const cov=new THREE.Mesh(new THREE.CylinderGeometry(8.6,8.6,13.6,36,1,true,0,PI*.55),new THREE.MeshStandardMaterial({color:'#eaf6ff',transparent:true,opacity:.42,metalness:.3,roughness:.15,side:THREE.DoubleSide,depthWrite:false}));cov.rotation.x=PI/2;T.add(cov);w.cp.cov=cov;
   hot(w,{id:'cp-terreno',name:'Terreno Vivo',at:anchor(T,0,10,0),cam:[-10,12,20],near:70,info:{t:'Terreno Vivo',sub:'O chão que muda a cada aula',cat:'Campos de Individualidade',body:'<p>Cento e vinte e uma placas de Elisita, cada uma num pistão ligado ao Micélio. O Orientador desenha o terreno numa tela e o chão obedece, morros para quem luta de cima, muros para quem atravessa paredes, crateras para quem voa, escadas para quem precisa de altura.</p><p>A cobertura de vidro corre sobre os arcos e fecha o campo em dias de chuva ou quando um dom precisa de sombra.</p>'}})}
  /* domo climático: chuva, neve e calor das Camadas de Érebo */
  {const g=group(F,[-16,.5,-12]);g.add(mesh(new THREE.SphereGeometry(5.6,40,16,0,TAU,0,PI/2),new THREE.MeshStandardMaterial({color:'#cfefff',transparent:true,opacity:.25,metalness:.3,roughness:.08,side:THREE.DoubleSide,depthWrite:false}),[0,0,0],false));
   for(let k=0;k<6;k++){const r=new THREE.Mesh(new THREE.TorusGeometry(5.62,.07,4,30,PI),steel);r.rotation.y=k/6*PI;g.add(r)}
   const cl=group(g,[0,3.9,0]);[[0,0,0,1.3],[1.2,.1,.4,1],[-1.1,0,-.3,1.1]].forEach(([x,y,z,r])=>cl.add(mesh(new THREE.IcosahedronGeometry(r,1),std('#eef2f6',{flatShading:true}),[x,y,z],false)));w.cp.cloud=cl;
   w.cp.wx=pts(260,()=>{const a=rnd()*TAU,r=Math.sqrt(rnd())*4.4;return[Math.cos(a)*r,rnd()*3.6,Math.sin(a)*r,'#ffffff']},.35,{opacity:.85,blending:THREE.NormalBlending});g.add(w.cp.wx);
   w.cp.wxGround=mesh(new THREE.CircleGeometry(5.4,40).rotateX(-PI/2),std('#ffffff',{roughness:.6}),[0,.03,0],false);g.add(w.cp.wxGround);
   hot(w,{id:'cp-clima',name:'Domo Climático',at:anchor(g,0,7.5,0),cam:[8,7,12],near:70,info:{t:'Domo Climático',sub:'O tempo que o aluno escolhe',cat:'Campos de Individualidade',body:'<p>Uma cúpula que reproduz o clima de qualquer lugar da ilha e das Camadas de Érebo, tempestade, neve, calor seco, neblina. Serve para dons que mudam com o tempo e para quem vai descer e precisa saber lutar molhado, com frio ou sem enxergar.</p><p>A nuvem de dentro é de verdade. Os alunos de dons de clima fazem a prova do Grau Ramo segurando ela parada.</p>'}})}
  /* câmara de gravidade */
  {const g=group(F,[-3,.5,-12]);g.add(mesh(new THREE.SphereGeometry(5,40,16,0,TAU,0,PI/2),new THREE.MeshStandardMaterial({color:'#d9c9ff',transparent:true,opacity:.22,metalness:.3,roughness:.08,side:THREE.DoubleSide,depthWrite:false}),[0,0,0],false));
   const rg=new THREE.Mesh(new THREE.TorusGeometry(5.05,.12,6,48),glowM('#b48cff',1.8));rg.rotation.x=PI/2;rg.position.y=.1;g.add(rg);
   w.cp.blocks=[];for(let k=0;k<8;k++){const b=mesh(new THREE.BoxGeometry(.9,.9,.9),std(any(['#c9a7ff','#e9e3f2','#8fe3ff']),{flatShading:true}),[rr(-3,3),rr(1,4),rr(-3,3)]);g.add(b);w.cp.blocks.push(b)}
   const fl=group(g,[0,1.5,0]);w.cp.floater=fl;w.cp.fw=walkers(fl,1,()=>({c:[0,0],r:.001,a:0,s:0}));
   hot(w,{id:'cp-grav',name:'Câmara de Gravidade',at:anchor(g,0,6.6,0),cam:[6,5,10],near:70,info:{t:'Câmara de Gravidade',sub:'Mais peso, menos peso, peso nenhum',cat:'Campos de Individualidade',body:'<p>Um anel de Elisita em ressonância muda o peso de tudo o que está dentro do domo. Os alunos de dons de força treinam com o corpo três vezes mais pesado; os de telecinese, com blocos que já flutuam e só precisam de direção; os que voam aprendem a cair sem se machucar.</p>'}})}
  /* torre de vento: túnel vertical para quem voa, plana ou salta */
  {const g=group(F,[13,.5,-10]);for(let k=0;k<8;k++){const a=k/8*TAU;g.add(mesh(new THREE.CylinderGeometry(.14,.18,20,8),white,[Math.cos(a)*3.8,10,Math.sin(a)*3.8]))}
   for(let k=1;k<=5;k++){const r=new THREE.Mesh(new THREE.TorusGeometry(3.8,.12,6,40),k===5?pinkGlow:white);r.rotation.x=PI/2;r.position.y=k*4;g.add(r)}
   g.add(mesh(new THREE.CylinderGeometry(3.2,3.2,.4,30),std('#2f3a4c',{metalness:.5}),[0,.2,0]));const fan=group(g,[0,.5,0]);for(let b=0;b<5;b++){const bl=mesh(new THREE.BoxGeometry(2.8,.06,.5),steel,[1.4,0,0]);const p=group(fan);p.rotation.y=b/5*TAU;p.add(bl)}w.cp.fan=fan;
   w.cp.sw=pts(200,()=>[0,0,0,'#e8fbff'],.6,{opacity:.75});g.add(w.cp.sw);
   const fl=group(g,[0,6,0]);w.cp.flyG=fl;w.cp.fly=walkers(fl,2,i=>({c:[0,0],r:1.6,a:i*PI,s:1.2}));
   hot(w,{id:'cp-vento',name:'Torre de Vento',at:anchor(g,0,22,0),cam:[12,6,16],near:80,info:{t:'Torre de Vento',sub:'Vinte metros de ar para subir',cat:'Campos de Individualidade',body:'<p>Uma turbina no chão sopra uma coluna de ar dentro de uma torre aberta. Quem voa aprende a parar no ar, quem plana aprende a subir, quem salta aprende a cair. Os anéis marcam a altura. Só alunos do Grau Ramo para cima podem passar do quarto.</p><p>Dons de som e de vento também usam a torre, para treinar contra uma corrente que não para.</p>'}})}
  /* tanque abissal: água funda e corrente para dons aquáticos e resgate */
  {const g=group(F,[14,.5,6.5]);g.add(mesh(new THREE.CylinderGeometry(5.4,5.6,.6,40),stone,[0,.3,0]));
   const wt=mesh(new THREE.CylinderGeometry(4.9,4.9,5.4,40),waterMat('#2f8fc0',{opacity:.55,depthWrite:false}),[0,3.3,0],false);g.add(wt);w.water.push(wt.material);
   g.add(mesh(new THREE.CylinderGeometry(5.05,5.05,6,40,1,true),clearG,[0,3.6,0],false));const rim=new THREE.Mesh(new THREE.TorusGeometry(5.05,.14,6,48),white);rim.rotation.x=PI/2;rim.position.y=6.6;g.add(rim);
   const sw=group(g,[0,2.4,0]);w.cp.swimG=sw;w.cp.swim=walkers(sw,2,i=>({c:[0,0],r:2.4,a:i*PI,s:.5}));
   w.cp.bub=pts(80,()=>[rr(-3.5,3.5),rr(.6,6),rr(-3.5,3.5),'#e6faff'],.25,{opacity:.8});g.add(w.cp.bub);
   hot(w,{id:'cp-abissal',name:'Tanque Abissal',at:anchor(g,0,8.2,0),cam:[10,6,12],near:70,info:{t:'Tanque Abissal',sub:'Água funda, corrente e escuro',cat:'Campos de Individualidade',body:'<p>Um cilindro de vidro com seis metros de água salgada trazida de Talassa. As bombas criam correntes, e as luzes de baixo podem apagar para simular o fundo do mar. Dons de água, de respiração e de pressão treinam aqui; todo aluno faz pelo menos um treino de resgate antes do Grau Caule.</p>'}})}
  /* forja dos elementos: fogo, raio e calor */
  {const g=group(F,[2,.5,10]);g.add(mesh(new THREE.CylinderGeometry(4.2,4.2,.12,40),std('#1d1b22',{metalness:.4,roughness:.25}),[0,.06,0]));
   const cr=new THREE.Mesh(new THREE.RingGeometry(3.4,3.9,48).rotateX(-PI/2),glowM('#ff6a2a',2));cr.position.y=.14;g.add(cr);
   w.cp.flames=[];for(let k=0;k<5;k++){const a=k/5*TAU;const f=mesh(new THREE.ConeGeometry(.45,1.8,10),glowM('#ffb347',2.6),[Math.cos(a)*2.2,.9,Math.sin(a)*2.2],false);g.add(f);w.cp.flames.push(f)}
   [-1,1].forEach(sd=>{g.add(mesh(new THREE.CylinderGeometry(.16,.24,5,8),steel,[sd*5.4,2.5,-1]));g.add(mesh(new THREE.SphereGeometry(.42,14,10),glowM('#9fd8ff',2.2),[sd*5.4,5.2,-1],false))});
   const ag=new THREE.BufferGeometry();ag.setAttribute('position',new THREE.BufferAttribute(new Float32Array(16*3),3));const arc=new THREE.Line(ag,new THREE.LineBasicMaterial({color:'#dff4ff'}));g.add(arc);w.cp.arc=arc;
   hot(w,{id:'cp-forja',name:'Forja dos Elementos',at:anchor(g,0,6.6,0),cam:[4,6,12],near:70,info:{t:'Forja dos Elementos',sub:'Fogo, raio e calor sem incendiar nada',cat:'Campos de Individualidade',body:'<p>Um piso de vidro negro que não queima, um anel de contenção e dois para-raios que descarregam no chão. Dons de fogo, eletricidade, calor e explosão treinam aqui. Tudo o que é gasto volta para as baterias do Jardim Solar. Um aluno de raio carrega o campus por uma tarde.</p>'}})}
  /* bosque vivo: plantas que o Micélio faz crescer de novo depois de cada treino */
  {const g=group(F,[-9,.5,13]);const P=[];for(let k=0;k<26;k++)P.push([rr(-6.5,6.5),rr(-1.8,1.8),rr(.6,1.4),rnd()*TAU]);
   w.cp.grow=inst(new THREE.IcosahedronGeometry(1,1),std('#ffffff',{flatShading:true,emissive:'#3fbf8f',emissiveIntensity:.25}),P.length,(o,i)=>{o.position.set(P[i][0],P[i][2],P[i][1]);o.scale.setScalar(P[i][2]);return any(['#4f9b4d','#5fb55a','#3f8f6f','#7fd8a8'])},false);g.add(w.cp.grow);w.cp.gP=P;
   g.add(pts(40,()=>[rr(-6.5,6.5),rr(.2,2.5),rr(-2,2),any(['#bfffe8','#7fe8d8'])],.35,{opacity:.9}));
   hot(w,{id:'cp-bosque',name:'Bosque Vivo',at:anchor(g,0,4,0),cam:[-4,5,10],near:60,info:{t:'Bosque Vivo',sub:'Um bosque que cresce de novo toda noite',cat:'Campos de Individualidade',body:'<p>Um canteiro ligado direto ao Micélio. Os alunos de dons de planta, terra e vida podem arrancar, dobrar e queimar o quanto quiserem. De madrugada, o Micélio faz tudo crescer de novo. Dons de cura treinam aqui também, recuperando plantas antes de recuperar gente.</p>'}})}
  /* caixa do silêncio: som, mente e sentidos */
  {const g=group(F,[-20,.5,-1]);g.add(mesh(new THREE.BoxGeometry(4,3.6,4),std('#1a1c24',{roughness:.9}),[0,1.8,0]),mesh(new THREE.BoxGeometry(1.2,2.4,.08),glowM('#c9a7ff',.8),[2.02,1.2,0],false).rotateY(PI/2));
   w.cp.waves=[];for(let k=0;k<3;k++){const r=new THREE.Mesh(new THREE.TorusGeometry(1,.04,4,40),glowM('#c9a7ff',1.4,{transparent:true}));r.rotation.x=PI/2;r.position.y=.1;g.add(r);w.cp.waves.push(r)}
   hot(w,{id:'cp-silencio',name:'Caixa do Silêncio',at:anchor(g,0,5,0),cam:[8,4,8],near:60,info:{t:'Caixa do Silêncio',sub:'Onde o som e a mente treinam',cat:'Campos de Individualidade',body:'<p>Uma sala sem eco, sem luz e sem nada para ver. Dons de som treinam sem machucar ninguém de fora; dons de mente, de sentidos e de ilusão treinam sem distrações. Os Ouvintes do Pavilhão da Escuta acompanham as sessões e decidem quando o aluno está pronto para sair.</p>'}})}
  /* torre de controle e galeria coberta dos Orientadores */
  {const tw=group(F,[24,0,18]);tw.add(mesh(new THREE.CylinderGeometry(1.2,1.6,11,10),white,[0,5.5,0]),mesh(new THREE.CylinderGeometry(3.2,2.4,2.6,10),winMat('#d6f2ff','#8fe3ff',1.2),[0,12.2,0]),mesh(new THREE.CylinderGeometry(3.5,3.5,.3,10),white,[0,13.6,0]));
   const gal=group(F,[-6,0,20.6]);gal.add(mesh(new THREE.BoxGeometry(30,.2,2.6),clearG,[0,3.6,0],false));gal.add(inst(new THREE.BoxGeometry(1.8,.06,1.4),pv,14,(o,i)=>{o.position.set(-13+i*2,3.78,0);o.rotation.x=-.18},false));[-14,-7,0,7,14].forEach(x=>gal.add(mesh(new THREE.CylinderGeometry(.12,.16,3.6,8),white,[x,1.8,1])));
   for(let k=0;k<6;k++)gal.add(mesh(new THREE.BoxGeometry(2.2,.18,.6),wood,[-12.5+k*5,.55,-.4]))}
  w.trainees=walkers(F,16,i=>{const Z=[[-8.5,1.5,4],[-16,-12,2.6],[-3,-12,2],[13,-10,2],[2,10,2.4],[-9,13,3],[14,6.5,6.4],[-6,20.6,6]][i%8];return{c:[Z[0],Z[1]],r:Z[2],a:rnd()*TAU,s:rr(.06,.14)*(i%2?1:-1),y:.5}},{pal:{top:['#1f2a4a','#26305a','#f4eef0','#7a2a4f'],low:['#1f2a4a','#2a2f3f','#3b3046']}});
  pick(w,F,'campos-dom');hot(w,{id:'campos-dom',name:'Campos de Individualidade',at:anchor(F,0,16,0),cam:[28,40,58],lore:'campos-dom',acts:[{l:'Terreno Vivo',f:()=>selectHot('cp-terreno')},{l:'Domo Climático',f:()=>selectHot('cp-clima')},{l:'Câmara de Gravidade',f:()=>selectHot('cp-grav')},{l:'Torre de Vento',f:()=>selectHot('cp-vento')},{l:'Tanque Abissal',f:()=>selectHot('cp-abissal')},{l:'Forja dos Elementos',f:()=>selectHot('cp-forja')},{l:'Bosque Vivo',f:()=>selectHot('cp-bosque')},{l:'Caixa do Silêncio',f:()=>selectHot('cp-silencio')}]})}
 /* ---------- Ginásio de Força e pista ---------- */
 {const G=group(s,[-64,0,-14]);const tr=new THREE.Mesh(new THREE.RingGeometry(19,23,72).rotateX(-PI/2),std('#c0583e',{roughness:.9}));tr.scale.z=1.45;tr.position.y=.06;G.add(tr);
  [20.3,21.7].forEach(r=>{const l=new THREE.Mesh(new THREE.RingGeometry(r,r+.12,96).rotateX(-PI/2),std('#ffffff'));l.scale.z=1.45;l.position.y=.08;G.add(l)});
  G.add(mesh(new THREE.BoxGeometry(22,.6,30),stone,[0,.3,0]));const roof=new THREE.Mesh(new THREE.CylinderGeometry(10.5,10.5,30,40,1,true,-PI/2,PI),new THREE.MeshStandardMaterial({color:'#d6f2ff',transparent:true,opacity:.35,metalness:.4,roughness:.08,side:THREE.DoubleSide,depthWrite:false}));roof.rotation.x=PI/2;roof.position.y=.6;G.add(roof);
  for(let k=0;k<7;k++){const a=new THREE.Mesh(new THREE.TorusGeometry(10.5,.25,6,30,PI),std('#9aa7b8',{metalness:.6}));a.position.set(0,.6,-15+k*5);G.add(a)}
  // faixa de painéis solares no topo do arco
  G.add(inst(new THREE.BoxGeometry(1.6,.06,1.4),pv,24,(m,i)=>{const sd=i<12?1:-1,k=i%12;m.position.set(sd*1.5,10.95,-13.5+k*2.45);m.rotation.z=-sd*.14},false));
  const end=new THREE.Mesh(new THREE.CircleGeometry(10.5,40,0,PI),plaster);end.position.set(0,.6,-15);G.add(end);
  const iron=std('#2f3442',{metalness:.6,roughness:.4});for(let k=0;k<4;k++){const r=group(G,[-6,.6,-10+k*5]);r.add(mesh(new THREE.BoxGeometry(.2,2.4,.2),iron,[-1.2,1.2,0]),mesh(new THREE.BoxGeometry(.2,2.4,.2),iron,[1.2,1.2,0]),mesh(new THREE.CylinderGeometry(.06,.06,4,6).rotateZ(PI/2),iron,[0,2.2,0]));[-1.8,1.8].forEach(x=>r.add(mesh(new THREE.CylinderGeometry(.7,.7,.25,16).rotateZ(PI/2),std('#c0392b'),[x,2.2,0])))}
  const wall=group(G,[7,.6,-6]);wall.add(mesh(new THREE.BoxGeometry(.6,8,10),std('#8a7f72',{flatShading:true}),[0,4,0]));wall.add(pts(60,()=>[-.4,rr(.5,7.6),rr(-4.6,4.6),any(['#ff7aa2','#7fd8ff','#ffd36b','#7ed6a5'])],1.1,{opacity:1}));
  for(let k=0;k<3;k++){const p=group(G,[5,.6,6+k*3.4]);p.add(mesh(new THREE.CylinderGeometry(.5,.55,3,12),std('#d8c9a8'),[0,1.5,0]))}
  w.gym=walkers(G,12,i=>({c:[0,0],r:i<6?rr(2,5):0,a:rnd()*TAU,s:i<6?rr(.1,.2):0,y:.6}));w.runners=walkers(G,10,i=>({c:[0,0],r:21,e:1.45,a:i/10*TAU,s:.35}));
  pick(w,G,'ginasio');hot(w,{id:'ginasio',name:'Ginásio de Força',at:[-64,15,-14],cam:[-18,14,32],lore:'ginasio'})}
 /* ---------- Quadras ---------- */
 {const Q=group(s,[44,0,48],-.5);const ct=(col)=>canvasTex(256,416,(g,W,H)=>{g.fillStyle=col;g.fillRect(0,0,W,H);g.strokeStyle='#fff';g.lineWidth=5;g.strokeRect(10,10,W-20,H-20);g.beginPath();g.moveTo(10,H/2);g.lineTo(W-10,H/2);g.stroke();g.beginPath();g.arc(W/2,H/2,38,0,TAU);g.stroke();g.strokeRect(W/2-60,10,120,60);g.strokeRect(W/2-60,H-70,120,60)});
  [[-8.5,'#3f7f5f'],[8.5,'#2f5f9a']].forEach(([x,c])=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(15,24).rotateX(-PI/2),new THREE.MeshStandardMaterial({map:ct(c),roughness:.8}));m.position.set(x,.1,0);m.receiveShadow=true;Q.add(m);
   [-11,11].forEach(z=>Q.add(mesh(new THREE.BoxGeometry(4,2.4,.15),std('#f4f4f4'),[x,1.2,z])))});
  for(let k=0;k<4;k++)Q.add(mesh(new THREE.BoxGeometry(2,1+k*.5,30),stone,[19+k*2,.5+k*.25,0]));
  // cobertura solar sobre a arquibancada
  Q.add(mesh(new THREE.BoxGeometry(9,.2,31),clearG,[22,6.2,0],false));Q.add(inst(new THREE.BoxGeometry(1.9,.06,1.6),pv,32,(m,i)=>{m.position.set(19+(i%4)*2,6.4,-13.5+Math.floor(i/4)*3.8);m.rotation.z=.15},false));[-14,0,14].forEach(z=>Q.add(mesh(new THREE.CylinderGeometry(.2,.25,6.2,8),white,[26.2,3.1,z])));
  w.drill=walkers(Q,20,i=>({c:[i<10?-8.5:8.5,0],r:rr(2,7),e:1.6,a:rnd()*TAU,s:rr(.25,.5)*(i%2?1:-1),y:.1}));
  w.fans=walkers(Q,16,i=>({c:[19+(i%4)*2,-12+Math.floor(i/4)*7],r:.001,a:0,s:.00001,yaw:-PI/2,y:.5+(i%4)*.5,sit:1}));
  pick(w,Q,'quadras');hot(w,{id:'quadras',name:'Quadras das Matilhas',at:[44,8,48],cam:[10,16,28],lore:'quadras'})}
 /* ---------- Anfiteatro ---------- */
 {const P=group(s,[-44,0,48]);for(let k=0;k<6;k++)P.add(annSector(9+k*1.7,9+(k+1)*1.7,PI+.2,TAU-.2,.55+k*.55,k%2?stone:std('#e6dcc8')));
  P.add(mesh(new THREE.BoxGeometry(14,1.2,7),std('#7a5a3e'),[0,.6,-1.5]));const shell=new THREE.Mesh(new THREE.SphereGeometry(8,40,16,0,PI,0,PI/2),std('#d9cbb6',{side:THREE.DoubleSide,roughness:.7}));shell.rotation.y=PI;shell.position.set(0,1.2,-2);P.add(shell);
  const scr=mesh(new THREE.PlaneGeometry(9,4.2),new THREE.MeshBasicMaterial({map:canvasTex(512,240,(g,W,H)=>{const gr=g.createLinearGradient(0,0,W,H);gr.addColorStop(0,'#1d2a63');gr.addColorStop(1,'#6a1d48');g.fillStyle=gr;g.fillRect(0,0,W,H);g.fillStyle='#ffd6e6';g.font='600 34px Marcellus';g.textAlign='center';g.fillText('PALESTRA DO MÊS',W/2,80);g.fillStyle='#fff';g.font='400 26px Figtree';g.fillText('“O que Érebo ensina a quem volta”',W/2,140);g.fillStyle='#7fd8ff';g.font='700 18px Figtree';g.fillText('GRAU COPA · PALCO DAS VOZES',W/2,196)}),transparent:true,opacity:.92,side:THREE.DoubleSide}),[0,6.4,-2.6],false);P.add(scr);w.scr=scr;
  w.audience=walkers(P,40,i=>{const k=i%5,a=.35+rnd()*(PI-.7);return{c:[0,0],r:9.85+k*1.7,a,s:.00001,y:.55+k*.55-.05,sit:1,yaw:-PI/2}});
  const sp=new THREE.SpotLight(0xffe2b0,1.4,40,.5,.5,1);sp.position.set(0,14,10);sp.target.position.set(0,1,-2);P.add(sp,sp.target);
  pick(w,P,'palco');hot(w,{id:'palco',name:'Anfiteatro · Palco das Vozes',at:[-44,11,44],cam:[0,10,26],lore:'palco'})}
 /* ---------- Monte do Silêncio ---------- */
 {const M=group(s,[-74,0,-70]);const geo=new THREE.ConeGeometry(30,30,64,12);const p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const n=fbm(x*.08+3,z*.08+1,3);const k=1+(n-.5)*.35;if(y<14.9){p.setX(i,x*k);p.setZ(i,z*k)}p.setY(i,y+(y>13?-2.5:0))}geo.computeVertexNormals();
  const hill=mesh(geo,std('#6f9a52',{flatShading:true}),[0,13,0]);M.add(hill);M.add(inst(new THREE.DodecahedronGeometry(1,0),std('#8a8f84',{flatShading:true}),30,o=>{const a=rnd()*TAU,h=rr(2,22),r=(30-h)*.97;o.position.set(Math.cos(a)*r,h,Math.sin(a)*r);o.scale.setScalar(rr(1,2.6))}));
  const sp=[];for(let j=0;j<=60;j++){const t=j/60,h=1+t*24,r=(30-h)*1.0+.6,a=t*TAU*2.2;sp.push([Math.cos(a)*r,h+.2,Math.sin(a)*r])}M.add(tube(sp,.7,pave,200));
  const top=group(M,[0,25.5,0]);top.add(mesh(new THREE.CylinderGeometry(3.4,3.4,.5,6),std('#d9cdb5'),[0,.25,0]));for(let k=0;k<6;k++){const a=k/6*TAU;top.add(mesh(new THREE.CylinderGeometry(.16,.16,3.4,6),wood,[Math.cos(a)*3,2,Math.sin(a)*3]))}top.add(mesh(new THREE.ConeGeometry(4.4,2,6),std('#3b4a5a'),[0,4.6,0]));
  const tr=group(M,[4.5,25,2]);tr.add(mesh(new THREE.CylinderGeometry(.3,.5,4,6),std('#6b4a3a'),[0,2,0]),mesh(new THREE.IcosahedronGeometry(2,1),std('#c0392b',{flatShading:true}),[0,4.6,0]));
  [[10,11,14],[-12,8,9],[2,14,-12]].forEach(([x,y,z])=>{const c=group(M,[x*1.05,y,z*1.05]);c.lookAt(0,y,0);c.add(mesh(new THREE.BoxGeometry(3,2.6,3),std('#a49b8c',{flatShading:true}),[0,1.3,0]),mesh(new THREE.BoxGeometry(.9,1.6,.1),std('#2a2622'),[0,.8,1.52]))});
  const fl=[];for(let k=0;k<9;k++){const t=k/8;fl.push([-3+t*6,26.6+Math.sin(t*PI)*-.6,-3+t*2])}M.add(tube(fl,.03,std('#555'),20));w.flagsM=[];for(let k=1;k<8;k++){const f=mesh(new THREE.PlaneGeometry(.6,.8),std(['#c0392b','#2f6fa8','#e2c07a','#4f6f3f','#f4f4f4'][k%5],{side:THREE.DoubleSide}),[-3+k/8*6,26.1+Math.sin(k/8*PI)*-.6,-3+k/8*2],false);M.add(f);w.flagsM.push(f)}
  w.hermit=walkers(top,1,()=>({c:[0,0],r:.0001,a:0,s:0,y:.5,sit:1}));
  pick(w,M,'monte');hot(w,{id:'monte',name:'Monte do Silêncio',at:[-74,34,-70],cam:[30,12,46],lore:'monte'})}
 /* ---------- Portal da Via Marcial: a mesma rua, vista da Academia ---------- */
 {const VG=group(s,[42,0,-44],-PI/4);const dark=std('#2a2622'),red=std('#8a2a2a'),road=std('#bbb3a6',{roughness:.85}),tile=std('#2f3138');
  VG.add(mesh(new THREE.PlaneGeometry(9.2,66).rotateX(-PI/2),road,[0,.075,-31],false));[-1,1].forEach(sd=>VG.add(mesh(new THREE.BoxGeometry(2.2,.2,66),std('#a39a8c'),[sd*5.7,.1,-31],false)));
  // o portal igual ao da rua: postes escuros, viga vermelha e a placa
  [-6.5,6.5].forEach(x=>VG.add(mesh(new THREE.BoxGeometry(1.2,9,1.2),dark,[x,4.5,0])));VG.add(mesh(new THREE.BoxGeometry(15.5,1,1.4),dark,[0,9.3,0]),mesh(new THREE.BoxGeometry(17,.5,1.8),red,[0,10,0]));
  VG.add(mesh(new THREE.PlaneGeometry(9,2.25),TX(signT('Via Marcial','武の道')),[0,7.6,.72],false));
  const cols=EL.SCHOOLS.concat(EL.ARTS||[]).map(x=>x.color);const fl=[];for(let i=0;i<14;i++)fl.push([-5.6+i*11.2/13,7-Math.sin(i/13*PI)*.9,1.6,cols[i%cols.length]]);
  const fg=new THREE.ConeGeometry(.28,.6,3);fg.rotateX(PI);const fi=inst(fg,std('#ffffff',{side:THREE.DoubleSide}),fl.length,(m,i)=>{m.position.set(fl[i][0],fl[i][1],fl[i][2]);m.scale.set(1,1,.2);return fl[i][3]},false);VG.add(fi);VG.add(tube([[-5.6,7.3,1.6],[0,6.2,1.6],[5.6,7.3,1.6]],.02,dark,16));
  // lotes: cinco escolas de espada a oeste, as artes e o quartel a leste, a Forja no fim
  const STY={shiokaze:['#efe9dc','#2f3138','gable','#d7cdb6'],salle:['#e8e0cf','#4a5a6e','mansard','#cfc6b4'],destreza:['#e6c99a','#b5532e','hip','#d9c29a'],montante:['#b9b2a6','#3e4652','steep','#9a9384'],kazekiri:['#dfe6ea','#2b3440','flat','#c9d2d8']};
  w.vflags=[];const lot=(sc,x,z,ry,sty)=>{const g=group(VG,[x,0,z],ry);g.add(mesh(new THREE.PlaneGeometry(9,9).rotateX(-PI/2),std(sty[3]),[0,.08,0],false));
   const wl=std(sty[0]),rf=std(sty[1]);g.add(mesh(new THREE.BoxGeometry(7,3.2,4.4),wl,[0,1.6,-1.8]));
   if(sty[2]==='gable'||sty[2]==='steep'){const pr=mesh(new THREE.CylinderGeometry(sty[2]==='steep'?3.2:3,sty[2]==='steep'?3.2:3,7.8,3),rf,[0,sty[2]==='steep'?4.4:3.9,-1.8]);pr.rotation.z=PI/2;pr.rotation.y=PI/2;pr.scale.set(1,1,sty[2]==='steep'?.75:.55);pr.rotation.set(0,0,PI/2);g.add(pr)}
   else if(sty[2]==='hip'){const c=mesh(new THREE.ConeGeometry(4.6,1.8,4),rf,[0,4.1,-1.8]);c.rotation.y=PI/4;c.scale.set(1.08,1,.7);g.add(c)}
   else if(sty[2]==='mansard'){const c=mesh(new THREE.CylinderGeometry(2.6,4.4,1.8,4),rf,[0,4.1,-1.8]);c.rotation.y=PI/4;c.scale.set(1.1,1,.7);g.add(c)}
   else{g.add(mesh(new THREE.BoxGeometry(7.6,.3,5),rf,[0,3.35,-1.8]),mesh(new THREE.BoxGeometry(6.6,1,.1),glassW,[0,1.9,.43]))}
   const p=group(g,[3.4,0,3.6]);p.add(mesh(new THREE.CylinderGeometry(.08,.1,5.2,6),dark,[0,2.6,0]));const nb=mesh(new THREE.PlaneGeometry(1,3.2),std(sc.color,{side:THREE.DoubleSide,roughness:.85}),[.55,3.3,0],false);p.add(nb);w.vflags.push(nb);return g};
  EL.SCHOOLS.forEach((sc,k)=>lot(sc,-12.5,-9-k*10.5,PI/2,STY[sc.id]||STY.kazekiri));
  const nd=group(VG,[12.5,0,-12],-PI/2);nd.add(mesh(new THREE.CircleGeometry(4.8,32).rotateX(-PI/2),std('#dccb9c'),[0,.08,-.5],false));nd.add(mesh(new THREE.BoxGeometry(8,.6,5),wood,[0,.3,-2.4]));[-3.6,-1.2,1.2,3.6].forEach(x=>nd.add(mesh(new THREE.CylinderGeometry(.18,.18,3.2,8),red,[x,2.2,-.2])));const nr=mesh(new THREE.CylinderGeometry(3.4,3.4,8.8,3),tile,[0,4.3,-2.4]);nr.rotation.set(0,0,PI/2);nr.scale.set(1,1,.55);nd.add(nr);
  const pt=group(VG,[12.5,0,-26],-PI/2);pt.add(mesh(new THREE.PlaneGeometry(9,9).rotateX(-PI/2),std('#cdbf9f'),[0,.08,0],false));pt.add(mesh(new THREE.BoxGeometry(3.2,.6,3.2),std('#2c2d36'),[-2,.3,-1]),mesh(new THREE.CircleGeometry(1.8,24).rotateX(-PI/2),std('#e2d2a8'),[2,.1,1],false));
  const cq=group(VG,[12.5,0,-42],-PI/2);cq.add(mesh(new THREE.PlaneGeometry(9,13).rotateX(-PI/2),std('#bdb6a6'),[0,.08,0],false));cq.add(mesh(new THREE.BoxGeometry(8,3.4,5),std('#8f9a8a'),[0,1.7,-3.6]),mesh(new THREE.BoxGeometry(8.4,.3,5.4),std('#4a5240'),[0,3.55,-3.6]));const fp=group(cq,[2.8,0,2.6]);fp.add(mesh(new THREE.CylinderGeometry(.07,.09,7,6),steel,[0,3.5,0]));const cf=mesh(new THREE.PlaneGeometry(1.6,1),std((EL.ARTS||[]).find(a=>a.id==='cadetes')?.color||'#3f6f8f',{side:THREE.DoubleSide}),[.8,6.3,0],false);fp.add(cf);w.vflags.push(cf);
  const fo=group(VG,[0,0,-62]);fo.add(mesh(new THREE.CylinderGeometry(4.2,4.6,4,16),std('#8a8274',{flatShading:true}),[0,2,0]),mesh(new THREE.ConeGeometry(5,2.6,16),dark,[0,5.3,0]),mesh(new THREE.CylinderGeometry(.6,.8,5,10),std('#6a6258'),[2,6.6,0]));
  fo.add(mesh(new THREE.BoxGeometry(2,1.6,.2),glowM('#ff7a2a',2.2),[0,1.2,4.45],false));const smk=pts(40,i=>[2,9+i*.2,0,'#cfc8c0'],2.2,{opacity:.35,blending:THREE.NormalBlending});fo.add(smk);w.smoke=smk;
  w.via=walkers(VG,18,i=>i<10?{c:[0,-6-i*5.2],r:.6,a:i,s:i%2?.5:-.5}:{c:[(i%2?-1:1)*12.5,-9-((i-10)>>1)*10.5],r:1,a:i*PI,s:.9});
  w.win.push(lampPosts(VG,[[-5.4,-6],[5.4,-6],[-5.4,-20],[5.4,-20],[-5.4,-34],[5.4,-34],[-5.4,-48],[5.4,-48]]));
  pick(w,VG,'go-laminas');door(w,'laminas',anchor(VG,0,13,0),{name:'Via Marcial',verb:'Entrar na'});
  hot(w,{id:'via-portal',name:'Portal da Via Marcial',at:anchor(VG,0,6,-34),cam:[-14,30,34],near:90,info:{t:'Portal da Via Marcial',sub:'A ala de combate da Academia',cat:'Academia',body:'<p>Atrás do portal escuro de viga vermelha começa a <b>Via Marcial</b>, a mesma rua que se percorre por dentro, as cinco escolas de espada à esquerda (Shiokaze, Salle Elisíos, Círculo da Destreza, Ordem do Montante e Kazekiri Mista), à direita o dojo do Neidō, o Pátio das Artes e o quartel do Corpo de Cadetes, e no fim a Forja, com a chaminé sempre acesa.</p><p>Cada lote ergue o seu estandarte na cor da escola. Do pátio central dá para ouvir as lâminas de manhã cedo.</p>',acts:[{l:'Entrar na Via Marcial',f:()=>go('laminas')}]}})}
 /* ---------- Campo das Matilhas ---------- */
 {const g=group(s,[-34,0,12]);g.add(mesh(new THREE.CylinderGeometry(9,9,.3,40),std('#c9a873'),[0,.15,0]));const ring=new THREE.Mesh(new THREE.TorusGeometry(5,.15,6,40),std('#f4f4f4'));ring.rotation.x=PI/2;ring.position.y=.35;g.add(ring);
  for(let k=0;k<5;k++){const a=k/5*TAU;const d=group(g,[Math.cos(a)*7.5,0,Math.sin(a)*7.5]);d.add(mesh(new THREE.CylinderGeometry(.12,.12,3,6),std('#6b4a3a'),[0,1.5,0]),mesh(new THREE.CylinderGeometry(.5,.45,1.6,10),std('#d8c9a8'),[0,2.4,0]),mesh(new THREE.BoxGeometry(2,.2,.2),std('#6b4a3a'),[0,2.6,0]))}
  w.spar=walkers(g,8,i=>({c:[0,0],r:i%2?2.2:2.6,a:i*PI/4,s:i%2?.6:-.6,y:.3}));pick(w,g,'matilhas');hot(w,{id:'matilhas',name:'Campo das Matilhas',at:[-34,6,12],cam:[-6,10,18],lore:'matilhas'})}
 /* ---------- Pavilhão da Escuta ---------- */
 {const g=group(s,[34,0,12]);const pool=new THREE.Mesh(new THREE.CircleGeometry(9,40).rotateX(-PI/2),waterMat('#3fa6c8'));pool.position.y=.1;g.add(pool);w.water.push(pool.material);
  g.add(mesh(new THREE.CylinderGeometry(4,4,.5,6),std('#d9cdb5'),[0,.6,0]));for(let k=0;k<6;k++){const a=k/6*TAU;g.add(mesh(new THREE.CylinderGeometry(.2,.2,4,6),wood,[Math.cos(a)*3.6,2.8,Math.sin(a)*3.6]))}g.add(mesh(new THREE.ConeGeometry(5.4,2.4,6),std('#3b4a5a'),[0,6,0]));
  w.monks=walkers(g,4,i=>({c:[0,0],r:1.6,a:i*PI/2,s:.0001,y:.85,sit:1,yaw:PI/2}));const lot=pts(30,()=>{const a=rnd()*TAU,d=rr(5,8.5);return[Math.cos(a)*d,.3,Math.sin(a)*d,'#ffc6e0']},1.2,{opacity:.9});g.add(lot);
  pick(w,g,'escuta');hot(w,{id:'escuta',name:'Pavilhão da Escuta',at:[34,8,12],cam:[6,8,16],lore:'escuta'})}
 /* ---------- Torre-Horta (fazenda vertical) ---------- */
 {const g=group(s,[-90,0,26]);g.add(mesh(new THREE.CylinderGeometry(6.4,6.8,.6,24),stone,[0,.3,0]));
  for(let f=0;f<7;f++){const y=.6+f*3.3;g.add(mesh(new THREE.CylinderGeometry(5.6,5.6,.3,24),white,[0,y,0]));g.add(inst(new THREE.CylinderGeometry(.45,.5,.8,6),leafM,14,(m,i)=>{const a=i/14*TAU+f*.2;m.position.set(Math.cos(a)*4.2,y+.55,Math.sin(a)*4.2);return any(['#5fa04f','#7fbf5f','#3f8f3f','#d9c04a','#e07a5a'])},false));
   g.add(mesh(new THREE.TorusGeometry(5.65,.08,6,40),pinkGlow,[0,y+.2,0],false).rotateX(PI/2))}
  g.add(mesh(new THREE.CylinderGeometry(5.9,5.9,23,24,1,true),clearG,[0,12.1,0],false));const sp=[];for(let j=0;j<=90;j++){const a=j/90*TAU*3,y=.6+j/90*22.5;sp.push([Math.cos(a)*6.6,y,Math.sin(a)*6.6])}g.add(tube(sp,.32,white,260));
  g.add(mesh(new THREE.CylinderGeometry(2.6,2.6,2.4,20),std('#9fc6d8',{metalness:.4,roughness:.2}),[0,24.4,0]));const vt=group(g,[0,25.6,0]);w.vawt=[vt];vt.add(mesh(new THREE.CylinderGeometry(.12,.12,5,8),steel,[0,2.5,0]));for(let b=0;b<3;b++){const a=b/3*TAU,pts2=[];for(let j=0;j<=12;j++){const t=j/12,aa=a+t*1.6;pts2.push([Math.cos(aa)*1.3,.4+t*4.2,Math.sin(aa)*1.3])}vt.add(tube(pts2,.09,white,24))}
  w.farm=walkers(g,6,i=>({c:[0,0],r:3,a:i,s:.15*(i%2?1:-1),y:.9+(i%3)*3.3*2}));
  pick(w,g,'horta');hot(w,{id:'horta',name:'Torre-Horta',at:anchor(g,0,32,0),cam:[26,14,30],info:{t:'Torre-Horta',sub:'O refeitório cresce aqui',cat:'Academia',body:'<p>Sete andares de canteiros circulares dentro de uma casca de vidro, com uma rampa em espiral por fora. Cada Grau cuida de um andar, os Sementes, do primeiro; os Frutos, do topo, onde ficam as mudas raras trazidas de Érebo e mantidas em quarentena.</p><p>A água da chuva desce do tanque do topo por gravidade e a turbina helicoidal ajuda a girar as bombas. Quase tudo o que se come no refeitório sai daqui ou da Vila da Raiz.</p>'}})}
 /* ---------- Jardim Solar ---------- */
 {const g=group(s,[90,0,26]);g.add(mesh(new THREE.CircleGeometry(15,40).rotateX(-PI/2),std('#7fb35f'),[0,.07,0],false));
  const P=[];for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){if(Math.hypot(i,j)>3.4||(Math.abs(i)<1&&Math.abs(j)<1))continue;P.push([i*3.6,j*3])}g.add(inst(new THREE.BoxGeometry(3.1,.08,2),pv,P.length,(m,i)=>{m.position.set(P[i][0],1.6,P[i][1]);m.rotation.x=-.38},false));g.add(inst(new THREE.CylinderGeometry(.08,.08,1.6,6),steel,P.length,(m,i)=>{m.position.set(P[i][0],.8,P[i][1])},false));
  const tb=[];[[-12,-8],[12,-6],[0,13]].forEach(([x,z])=>{const t=group(g,[x,0,z]);t.add(mesh(new THREE.CylinderGeometry(.25,.35,12,10),white,[0,6,0]));const r=group(t,[0,8,0]);for(let b=0;b<3;b++){const a=b/3*TAU,pp=[];for(let j=0;j<=14;j++){const u=j/14,aa=a+u*1.8;pp.push([Math.cos(aa)*1.8,-3+u*7,Math.sin(aa)*1.8])}r.add(tube(pp,.12,white,28))}w.vawt.push(r)});
  [[-3,0],[3,0]].forEach(([x,z])=>g.add(mesh(new THREE.BoxGeometry(2.4,1.8,1.6),std('#e9edf2'),[x,.9,z]),mesh(new THREE.BoxGeometry(2.5,.2,1.7),glow,[x,1.5,z],false)));
  pick(w,g,'jardim-solar');hot(w,{id:'jardim-solar',name:'Jardim Solar',at:anchor(g,0,16,0),cam:[-20,16,30],info:{t:'Jardim Solar',sub:'A energia do campus',cat:'Academia',body:'<p>Painéis solares em círculo entre o capim, três turbinas helicoidais e dois blocos de baterias que acendem de verde-água quando estão cheios. Com a coroa da Torre do Amaranto, o Jardim mantém o campus sem nenhuma máquina que polua.</p><p>Os alunos do Grau Ramo fazem aqui o estágio de manutenção, e as aulas de Engenharia da Ala das Máquinas usam o Jardim como laboratório.</p>'}})}
 /* ---------- árvores solares, amarantos, árvores verdes, canteiros e bancos ---------- */
 // espalha árvores verdes no gramado, longe dos prédios
 for(let k=0;k<420&&GT.length<70;k++){const x=rr(-102,102),z=rr(-100,80);if(Math.hypot(x,z)>104)continue;if(!free(x,z))continue;if(Math.abs(z-92)<10)continue;(rnd()<.25?AM:GT).push([x,z,rnd()*TAU])}
 for(let k=0;k<10;k++){const a=k/10*TAU+.3;ST.push([Math.cos(a)*24,Math.sin(a)*24,a])}
 s.add(inst(new THREE.CylinderGeometry(.22,.34,3.6,7),std('#6b4a3a'),AM.length+GT.length,(m,i)=>{const t=i<AM.length?AM[i]:GT[i-AM.length];m.position.set(t[0],1.8,t[1])}));
 s.add(inst(new THREE.IcosahedronGeometry(1,1),std('#ffffff',{flatShading:true}),AM.length*2,(m,i)=>{const t=AM[i>>1];m.position.set(t[0]+(i%2?.6:-.4),4.2+(i%2)*.8,t[1]+(i%2?-.3:.4));m.scale.setScalar(i%2?1.4:1.9);return any(['#e05a8a','#ff8fb6','#e8789e'])}));
 s.add(inst(new THREE.IcosahedronGeometry(1,1),std('#ffffff',{flatShading:true}),GT.length,(m,i)=>{const t=GT[i];const r=rr(1.8,2.6);m.position.set(t[0],3.6+r*.5,t[1]);m.scale.set(r,r*1.15,r);return any(['#4f9b4d','#5fa851','#3f8a45','#6aa84f'])}));
 // árvore solar: tronco branco e três copas hexagonais de vidro fotovoltaico
 s.add(inst(new THREE.CylinderGeometry(.22,.38,6.4,8),white,ST.length,(m,i)=>{m.position.set(ST[i][0],3.2,ST[i][1])}));
 s.add(inst(new THREE.CylinderGeometry(1.9,1.9,.12,6),pv,ST.length*3,(m,i)=>{const t=ST[i/3|0],k=i%3,a=t[2]+k*TAU/3;m.position.set(t[0]+Math.cos(a)*1.3,6+k*.7,t[1]+Math.sin(a)*1.3);m.rotation.set(Math.sin(a)*.25,0,-Math.cos(a)*.25)},false));
 s.add(inst(new THREE.SphereGeometry(.22,8,6),pinkGlow,ST.length,(m,i)=>{m.position.set(ST[i][0],5.6,ST[i][1])},false));
 s.add(inst(new THREE.IcosahedronGeometry(1,0),leafM,BU.length,(m,i)=>{m.position.set(BU[i][0],.45,BU[i][1]);m.scale.set(rr(.6,.9),rr(.45,.7),rr(.6,.9));return any(['#4f8f45','#5fa04f','#3f7f3f'])},false));
 s.add(inst(new THREE.IcosahedronGeometry(1,0),std('#ffffff',{flatShading:true}),FL.length,(m,i)=>{m.position.set(FL[i][0],.35,FL[i][1]);m.scale.set(.55,.32,.55);return any(['#ff8fb6','#e05a8a','#ffd36b','#f4f4f4','#c9a7ff'])},false));
 s.add(inst(new THREE.BoxGeometry(2.2,.18,.7),wood,BE.length,(m,i)=>{m.position.set(BE[i][0],.55,BE[i][1]);m.rotation.y=BE[i][2]}));s.add(inst(new THREE.BoxGeometry(2.2,.5,.12),wood,BE.length,(m,i)=>{const b=BE[i];m.position.set(b[0]-Math.sin(b[2])*.32,.85,b[1]-Math.cos(b[2])*.32);m.rotation.y=b[2]},false));
 /* ---------- drones de entrega ---------- */
 w.dlv=[];for(let k=0;k<9;k++){const d=group(s);d.add(mesh(new THREE.BoxGeometry(.9,.22,.9),white,[0,0,0],false),mesh(new THREE.BoxGeometry(.5,.4,.5),roofM,[0,-.36,0],false));[[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([a,b])=>{const r=new THREE.Mesh(new THREE.TorusGeometry(.26,.04,4,16),glowM('#7fe8d8',2));r.rotation.x=PI/2;r.position.set(a*.55,.12,b*.55);d.add(r)});
  w.dlv.push({d,c:[rr(-50,50),rr(-50,40)],r:rr(18,48),y:rr(20,32),s:rr(.08,.16)*(k%2?1:-1),p:rnd()*TAU})}
 /* ---------- postes e pessoas ---------- */
 w.win.push(lampPosts(s,[[-10,12],[10,12],[-14,-2],[14,-2],[0,-40],[30,-30],[-30,-30],[40,20],[-40,20],[-4.6,24],[4.6,24],[-4.6,38],[4.6,38],[-4.6,52],[4.6,52],[-4.6,66],[4.6,66]]));
 const UNI={top:['#1f2a4a','#26305a','#f4eef0','#1f2a4a','#7a2a4f','#f4eef0'],low:['#1f2a4a','#2a2f3f','#3b3046','#23262e']};
 w.people=walkers(s,48,i=>({c:[0,0],r:rr(19,42),a:rnd()*TAU,s:rr(.03,.07)*(rnd()<.5?-1:1)}),{pal:UNI});
 {const ag=group(s,[0,0,50],PI/2);w.strollers=walkers(ag,22,i=>({c:[0,0],r:rr(24,30),e:rr(.04,.11),a:rnd()*TAU,s:rr(.02,.04)*(rnd()<.5?-1:1)}),{pal:UNI})}
 w.plaza=walkers(s,14,i=>({c:[0,0],r:rr(8,12),a:rnd()*TAU,s:rr(.04,.08)*(rnd()<.5?-1:1),y:.07}),{pal:UNI});
 /* ---------- passeio e ações ---------- */
 const HI=id=>w.hots.find(h=>h.id===id).info;const tour=()=>{closePanel();flyPath([{p:[30,24,40],t:[0,8,84],d:2.6,f:()=>showInfo(HI('portao')),wait:3200},{p:[22,18,62],t:[0,2,40],d:2.2,f:()=>showInfo(HI('alameda')),wait:3000},{p:[26,30,0],t:[0,30,-30],d:2.4,f:()=>showInfo(HI('torre')),wait:3200},{p:[30,40,-20],t:[0,14,-66],d:2.6,f:()=>showInfo('biblioteca'),wait:3200},{p:[90,30,16],t:[64,2,-14],d:2.6,f:()=>showInfo('campos-dom'),wait:3200},{p:[74,30,-20],t:[50,4,-60],d:2.4,f:()=>showInfo(HI('via-portal')),wait:3200},{p:[-30,28,20],t:[-64,4,-14],d:2.6,f:()=>showInfo('ginasio'),wait:3200},{p:[-60,26,56],t:[-90,12,26],d:2.4,f:()=>showInfo(HI('horta')),wait:3000},{p:[60,24,70],t:[90,4,26],d:2.4,f:()=>showInfo(HI('jardim-solar')),wait:3000},{p:[60,24,84],t:[44,0,48],d:2.4,f:()=>showInfo('quadras'),wait:3000},{p:[-44,20,82],t:[-44,3,44],d:2.4,f:()=>showInfo('palco'),wait:3000},{p:[-30,40,-30],t:[-74,18,-70],d:2.6,f:()=>showInfo('monte'),wait:3000},{p:[0,86,142],t:[0,0,-4],d:2.6}])};
 w.acts=[{l:'Passeio pela Academia',icon:'play',cls:'gold',f:tour},{l:'Vista geral',icon:'map',f:goHome},{l:'Salão da Academia',f:()=>go('colegio')},{l:'Grande Biblioteca',f:()=>go('biblioteca')},{l:'Via Marcial',f:()=>selectHot('via-portal')},{l:'Campos de Individualidade',f:()=>selectHot('campos-dom')},{l:'Os sete Graus',f:()=>selectHot('grau3')},{l:'Voltar à capital',icon:'up',f:()=>go('arcadia')}];
 const O3=new THREE.Object3D();
 w.update=(dt,now)=>{[w.people,w.strollers,w.plaza,w.spar,w.trainees,w.gym,w.runners,w.drill,w.fans,w.audience,w.hermit,w.monks,w.via,w.farm].forEach(p=>p.update(now));
  w.ring.rotation.z+=dt*.3;w.ring.position.y=38.5+Math.sin(now*.8)*.5;w.crown.rotation.y=Math.sin(now*.05)*.6;w.pet.rotation.y+=dt*.1;const p=w.pet.geometry.attributes.position;for(let i=0;i<p.count;i++){let y=p.getY(i)-dt*.8;if(y<0)y=12;p.setY(i,y)}p.needsUpdate=true;
  w.cords.forEach((m,k)=>m.emissiveIntensity=.2+.25*Math.sin(now*2+k));w.shelves.rotation.y+=dt*.04;w.drones.forEach(D=>{const a=now*D.s+D.p;D.d.position.set(Math.cos(a)*D.r,D.y+Math.sin(now+D.p),Math.sin(a)*D.r);D.d.rotation.y+=dt*2});
  w.holoR.forEach((r,k)=>{r.position.y=3.2+Math.sin(now*1.5+k)*.25;r.rotation.x=PI/2+Math.sin(now+k)*.3});
  w.jets.forEach((j,k)=>{const h=.6+.9*Math.abs(Math.sin(now*1.3+k*.7));j.scale.set(1,h,1);j.position.y=.52+h*.5});
  // o trem chega, para na estação e segue
  {const T=now%40;let x;if(T<12){const u=T/12;x=-230*(1-u)*(1-u)}else if(T<19)x=0;else if(T<31){const u=(T-19)/12;x=230*u*u}else x=999;w.train.position.x=x;w.train.visible=x<500}
  w.dlv.forEach(D=>{const a=now*D.s+D.p;D.d.position.set(D.c[0]+Math.cos(a)*D.r,D.y+Math.sin(now*.7+D.p)*1.2,D.c[1]+Math.sin(a)*D.r);D.d.rotation.y=-a});
  w.vawt.forEach((v,k)=>v.rotation.y+=dt*(1.2+k*.2));
  const sm=w.smoke.geometry.attributes.position;for(let i=0;i<sm.count;i++){const y=(i*.2+now*.8)%8;sm.setXYZ(i,2+Math.sin(i*1.7+now*.5)*y*.15,9+y,Math.cos(i*2.3)*y*.12)}sm.needsUpdate=true;
  {const C=w.cp;C.run.update(now);C.fw.update(now);C.fly.update(now);C.swim.update(now);
   const tp=C.trail.geometry.attributes.position;for(let i=0;i<tp.count;i++){const r=i<30?0:1,j=i%30,sv=r?.9:-.9,a=(r?PI:0)+(now-j*.02)*sv;tp.setXYZ(i,Math.cos(a)*25.5,1.2+Math.sin(j*1.3)*.15,Math.sin(a)*25.5*.74)}tp.needsUpdate=true;
   const md=Math.floor(now/9)%4,N=C.gN,H=C.gH||(C.gH=new Float32Array(N*N).fill(.3)),k2=Math.min(1,dt*2.2);
   for(let i=0;i<N*N;i++){const gx=(i%N)-(N-1)/2,gz=(i/N|0)-(N-1)/2;let h;
    if(md===0)h=.3+2.6*(Math.sin(gx*.7+now*1.4)*.5+.5)*(Math.cos(gz*.6-now)*.5+.5);
    else if(md===1)h=Math.abs(gx)<1?3.4:(Math.abs(gz)>3.5&&Math.abs(gx)>3.5?1.2:.3);
    else if(md===2){const d=Math.hypot(gx,gz);h=d<2?.12:Math.min(3,.3+(d-2)*.7)}
    else h=.3+(gx+5)*.32;
    H[i]+=(h-H[i])*k2;O3.position.set(gx*C.gs,H[i]/2,gz*C.gs);O3.rotation.set(0,0,0);O3.scale.set(1,H[i],1);O3.updateMatrix();C.grid.setMatrixAt(i,O3.matrix)}C.grid.instanceMatrix.needsUpdate=true;
   C.cov.rotation.y=PI*.725+PI*.22*Math.sin(now*.12);
   const wm=Math.floor(now/10)%3,WX=[['#9fd8ff',-7,'#8aa7ba'],['#ffffff',-.9,'#f4f8fb'],['#ffb066',1.2,'#d9a066']][wm];C.wx.material.color.set(WX[0]);C.wx.material.size=wm===1?.5:.32;C.wxGround.material.color.set(WX[2]);
   const wp=C.wx.geometry.attributes.position;for(let i=0;i<wp.count;i++){let y=wp.getY(i)+WX[1]*dt;if(y<0)y+=3.6;if(y>3.6)y-=3.6;wp.setY(i,y)}wp.needsUpdate=true;C.cloud.rotation.y+=dt*.2;C.cloud.visible=wm!==2;
   C.blocks.forEach((b,k)=>{b.position.y=2.4+Math.sin(now*.9+k)*1.5;b.rotation.x+=dt*.3;b.rotation.y+=dt*.2});C.floater.position.y=1.5+Math.sin(now*.8)*1.2;C.floater.rotation.y+=dt*.3;
   C.fan.rotation.y+=dt*6;C.flyG.position.y=6+Math.sin(now*.45)*5;C.flyG.rotation.y+=dt*.2;
   const sw=C.sw.geometry.attributes.position;for(let i=0;i<sw.count;i++){const a=now*2.4+i*.5,r=.5+(i%18)*.17,y=(i*.1+now*3)%19.5;sw.setXYZ(i,Math.cos(a)*r,y+.5,Math.sin(a)*r)}sw.needsUpdate=true;
   C.swimG.rotation.y+=dt*.3;C.swimG.position.y=2.4+Math.sin(now*.7)*.6;const bb=C.bub.geometry.attributes.position;for(let i=0;i<bb.count;i++){let y=bb.getY(i)+dt*1.2;if(y>5.8)y=.6;bb.setY(i,y)}bb.needsUpdate=true;
   C.flames.forEach((f,k)=>f.scale.set(1+.2*Math.sin(now*9+k),1+.5*Math.abs(Math.sin(now*5+k*2)),1));
   const ap=C.arc.geometry.attributes.position;for(let i=0;i<16;i++){const u=i/15;ap.setXYZ(i,-5.4+u*10.8,5.2-Math.sin(u*PI)*1.6+(i&&i<15?rr(-.35,.35):0),-1+(i&&i<15?rr(-.3,.3):0))}ap.needsUpdate=true;C.arc.visible=(now*2.7%1)<.55;
   C.gP.forEach((P,i)=>{const sc=P[2]*(.55+.45*(Math.sin(now*.35+i*1.7)*.5+.5));O3.position.set(P[0],sc,P[1]);O3.rotation.set(0,P[3],0);O3.scale.setScalar(sc);O3.updateMatrix();C.grow.setMatrixAt(i,O3.matrix)});C.grow.instanceMatrix.needsUpdate=true;
   C.waves.forEach((r,k)=>{const f=(now*.5+k/3)%1;r.scale.setScalar(2.6+f*5);r.material.opacity=1-f})}
  w.flagsM.forEach((f,k)=>f.rotation.y=Math.sin(now*2+k)*.4);w.vflags.forEach((b,k)=>b.rotation.y=Math.sin(now*1.2+k)*.18)};
}});
/* ================= VILA DA RAIZ ================= */
EL.def('vila',{title:'Vila da Raiz',parent:'ilha',kana:'ねっこの村',sub:'Casas dentro das árvores antigas',desc:'Uma vila na floresta, a oeste da capital. No centro fica o pátio do Templo do Ciclo, aos pés da Árvore-Avó, cercado pelas casas-tronco. Em volta, a praça da feira, a Encosta das Lanternas, o rio com o moinho e as palafitas, os campos e as casas na árvore. A estrada para a capital começa no Portal da Espiral.',lore:'vila-raiz',seed:51,
build(w){const s=w.scene;s.fog=new THREE.Fog('#bcd8c8',180,1250);w.min=14;w.max=420;w.home={p:[-112,64,176],t:[-22,4,50]};w.polar=[.12,PI*.47];w.bound=[-30,50,140];w.water=[];w.bloom=.6;
 skyRig(w,{R:2200,shadow:140,D:320,ground:'#2f4a2a'});
 // o mesmo mapa do Templo do Ciclo: mesmas casas, mesma estrada, mesmo rio, mesmo pátio
 stEnv(w,s,{vila:true});stTemplo(w,s,{lite:true});
 // a entrada do templo é o Portal da Espiral, no começo da estrada (é por ali que se chega na outra cena)
 door(w,'santuario',[0,17,42],{name:'Templo do Ciclo',opt:{portal:1},near:420});
 hot(w,{id:'ouvintes',name:'Casa dos Ouvintes',at:[24,9,14],cam:[-16,7,14],lore:'clero',near:200});
 hot(w,{id:'vila',name:'A Vila',at:[-86,16,12],cam:[-30,26,56],lore:'vila-raiz',near:420});
 hot(w,{id:'costumes',name:'Costumes',at:[-30,8,92],cam:[14,10,18],lore:'costumes',near:160});
 const ff=pts(300,()=>[rr(-110,10),rr(1,10),rr(40,130),'#d6ff8a'],1.2,{opacity:0});s.add(ff);
 w.onSky=(d,nt,L)=>{ff.material.opacity=Math.max(nt*.5,L)*.9};
 w.crew=vlCrew(w,s);
 w.acts=[{l:'Vista geral',icon:'map',f:goHome},{l:'Casa dos Fuujin',icon:'door',f:()=>go('casa')},{l:'Templo do Ciclo',icon:'spiral',f:()=>go('santuario',{portal:1})},{l:'Voltar à ilha',icon:'up',cls:'gold',f:()=>go('ilha')}];
 // vindo do Templo, a câmera sai pelo Portal e sobe até a vista da vila
 w.enter=(o={})=>{if(o.portal){camera.position.set(0,8,36);controls.target.set(0,6,70);controls.update();flyTo(homeP(),V(...w.home.t),3.2)}};
 w.update=(dt,now)=>{w.crew.update(dt,now);if(w.smk)w.smk(dt,now);w.wheel.rotation.z-=dt*.8;w.tplUp(dt,now);if(w.envUp)w.envUp(dt,now);ff.rotation.y+=dt*.002};
}});
/* ================= CASA DA FAMÍLIA FUUJIN (interior) ================= */
const PAPEIS=[
 {t:'Uma promessa de casamento',b:'Prometi ficar. Não porque é fácil, mas porque, quando a casa fica em silêncio, é a sua respiração que eu procuro no escuro. Tenho medo de ser menos do que você merece. Se um dia eu falhar, que esta pedra pese no seu bolso e não no seu peito. Se eu for devolvido primeiro, saiba que fiquei até o fim por escolha, todos os dias.'},
 {t:'Uma promessa de matilha',b:'Entrei na matilha com as mãos tremendo. Prometi descer quando chamarem e subir carregando quem cair. Não sei se sou corajoso; sei que não quero ser contado sozinho. Se eu voltar primeiro, volto para buscar. Se não voltar, que quem ler isto saiba que eu desci por vontade, e que estava com medo, e fui assim mesmo.'},
 {t:'Uma promessa de criar',b:'Prometi cuidar de uma criança que não é minha de sangue. Achei que a ilha já tinha me dado tudo e que eu não tinha mais nada para prometer. Estava errado. Cada pião que talhei foi um pedaço desta promessa. Quando me devolverem, quero que saibam. Não fiz por dever. Fiz porque ela riu na primeira vez que o pião girou.'},
 {t:'Uma promessa de dívida',b:'Devo mais do que dinheiro. Na noite da enchente, alguém me tirou da água e nunca pediu nada em troca. Prometi pagar do único jeito que sei, estar lá quando a água subir de novo, para quem for. Se eu quebrar esta promessa, quero a pedra de volta em praça pública. Vou merecer.'}];
function gableGeo(W,H,D){const sh=new THREE.Shape();sh.moveTo(-W/2,0);sh.lineTo(W/2,0);sh.lineTo(0,H);sh.closePath();const g=new THREE.ExtrudeGeometry(sh,{depth:D,bevelEnabled:false});g.translate(0,0,-D/2);return g}
function plankTex(base,n=14,dark=.35){return canvasTex(512,512,(g,W,H)=>{g.fillStyle=base;g.fillRect(0,0,W,H);const h=H/n;for(let i=0;i<n;i++){g.fillStyle=`rgba(0,0,0,${Math.random()*.12})`;g.fillRect(0,i*h,W,h);g.fillStyle=`rgba(30,15,5,${dark})`;g.fillRect(0,i*h,W,2);for(let k=0;k<6;k++){g.strokeStyle=`rgba(60,30,10,${.15+Math.random()*.15})`;g.lineWidth=1;g.beginPath();const y=i*h+Math.random()*h;g.moveTo(0,y);for(let x=0;x<=W;x+=40)g.lineTo(x,y+Math.sin(x*.02+k)*2);g.stroke()}const x0=Math.random()*W;g.fillStyle=`rgba(30,15,5,${dark})`;g.fillRect(x0,i*h,2,h)}})}
function stoneTex(){return canvasTex(512,512,(g,W,H)=>{g.fillStyle='#5f5a54';g.fillRect(0,0,W,H);let y=0;while(y<H){const h=rr(34,60);let x=-rr(0,40);while(x<W){const w=rr(50,110);g.fillStyle=any(['#9a948a','#8a847b','#a8a296','#7d776f','#b3ab9e']);g.beginPath();g.roundRect?g.roundRect(x+3,y+3,w-6,h-6,10):g.rect(x+3,y+3,w-6,h-6);g.fill();x+=w}y+=h}})}
EL.def('casa',{title:'Casa da família Fuujin',short:'Casa Fuujin',parent:'vila',kana:'ふうじんけ',sub:'Hyoga, Setsuko, Yuno e a tia Satsuki',desc:'A casa dos Fuujin, na Vila da Raiz. A cozinha do Hyoga, a poltrona da Setsuko perto do vidro, a escrivaninha do Yuno e as raposas de muitas caudas. Clique em cada pessoa para conhecê-la e na mesa para ouvir o jantar.',lore:'casa-tronco',seed:61,
build(w){const s=w.scene;s.background=C('#1b2540');s.fog=new THREE.Fog('#1b2540',60,160);w.min=6;w.max=46;w.home={p:[5,11,31],t:[0,4.6,-1]};w.polar=[.25,PI*.5];w.bloom=.5;w.bound=[1,0,15];
 s.add(new THREE.HemisphereLight(0xffe2c0,0x3a2818,.55));const moon=new THREE.DirectionalLight(0xaecbff,.5);moon.position.set(40,30,10);s.add(moon);
 const fire=new THREE.PointLight(0xff9a4a,2.4,34,1.6);fire.position.set(0,1.8,-9);fire.castShadow=true;s.add(fire);w.fire=fire;
 const chand=new THREE.PointLight(0xffd8a0,1.6,30,1.4);chand.position.set(0,7,2);chand.castShadow=true;chand.shadow.mapSize.set(1024,1024);s.add(chand);
 const lowL=new THREE.PointLight(0xffc88a,.9,14,1.6);lowL.position.set(-11,4.6,-7.5);s.add(lowL);
 // chão, floresta e deque lá fora
 groundDisc(s,130,'#1f3324','#2a4430',{f:.1});forestRing(s,30,95,380,['#1b3a28','#21422c','#284a32','#183022']);
 s.add(inst(new THREE.ConeGeometry(1,1,7),std('#ffffff',{flatShading:true}),36,(o,i)=>{const z=rr(-30,30),x=rr(24,34);o.position.set(x,6,z);o.scale.set(rr(2,3),rr(10,16),rr(2,3));return any(['#1f4a30','#25593a','#1b3a28'])}));
 const ffl=pts(160,()=>[rr(18,40),rr(.5,8),rr(-24,24),'#d6ff8a'],1,{opacity:.85});s.add(ffl);w.ffl=ffl;
 s.add(mesh(new THREE.SphereGeometry(3,20,14),new THREE.MeshBasicMaterial({color:'#dfeaff',fog:false}),[120,46,-30],false));
 const W=32,D=22,HW=9,HR=17,ft=plankTex('#9a6a42',16,.3);ft.wrapS=ft.wrapT=THREE.RepeatWrapping;ft.repeat.set(2,1.4);
 s.add(mesh(new THREE.PlaneGeometry(W,D).rotateX(-PI/2),new THREE.MeshStandardMaterial({map:ft,roughness:.7}),[0,.02,0],false));s.children[s.children.length-1].receiveShadow=true;
 s.add(mesh(new THREE.BoxGeometry(W+.6,.6,D+.6),std('#6f6a62',{roughness:.95}),[0,-.29,0]));
 {const dk=new THREE.MeshStandardMaterial({map:plankTex('#7a5232',10,.4),roughness:.85});s.add(mesh(new THREE.BoxGeometry(8,.3,D),dk,[20,.0,0]));for(let z=-10;z<=10;z+=4)s.add(mesh(new THREE.CylinderGeometry(.12,.12,1.2,6),std('#5a3a24'),[23.8,.7,z]));s.add(mesh(new THREE.BoxGeometry(.18,.18,D),std('#5a3a24'),[23.8,1.3,0]))}
 // paredes (viradas para dentro: somem quando a câmera passa por fora)
 const wallT=plankTex('#b07a4e',22,.28);wallT.wrapS=wallT.wrapT=THREE.RepeatWrapping;wallT.repeat.set(2,1);const wallM=new THREE.MeshStandardMaterial({map:wallT,roughness:.85});
 {const sh=new THREE.Shape();sh.moveTo(-W/2,0);sh.lineTo(W/2,0);sh.lineTo(W/2,HW);sh.lineTo(0,HR);sh.lineTo(-W/2,HW);sh.closePath();const g=new THREE.ShapeGeometry(sh);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)+16)/32,uv.getY(i)/17);s.add(mesh(g,wallM,[0,0,-D/2],false))}
 {const g=new THREE.PlaneGeometry(D,HW);g.rotateY(PI/2);s.add(mesh(g,wallM,[-W/2,HW/2,0],false))}
 const roofT=plankTex('#8a5a36',26,.25);roofT.wrapS=roofT.wrapT=THREE.RepeatWrapping;roofT.repeat.set(1,2);const roofM=new THREE.MeshStandardMaterial({map:roofT,roughness:.9});const al=Math.atan2(HR-HW,W/2),RL=Math.hypot(W/2,HR-HW);
 s.add(mesh(new THREE.PlaneGeometry(RL,D+1).rotateX(PI/2).rotateZ(al),roofM,[-W/4,(HW+HR)/2,0],false),mesh(new THREE.PlaneGeometry(RL,D+1).rotateX(PI/2).rotateZ(-al),roofM,[W/4,(HW+HR)/2,0],false));
 // treliças de cedro
 const beamM=std('#4a2e1c',{roughness:.8});[-10.4,-4,2.4,8.8].forEach(z=>{s.add(mesh(new THREE.BoxGeometry(W,.7,.6),beamM,[0,HW,z]),mesh(new THREE.BoxGeometry(.6,HR-HW,.6),beamM,[0,(HW+HR)/2,z]));[-1,1].forEach(sd=>{const r=mesh(new THREE.BoxGeometry(RL,.6,.6),beamM,[sd*W/4,(HW+HR)/2+.2,z]);r.rotation.z=sd<0?al:-al;s.add(r);s.add(mesh(new THREE.BoxGeometry(.4,(HR-HW)/2,.4),beamM,[sd*W/4,HW+(HR-HW)/4,z]))})});
 s.add(mesh(new THREE.BoxGeometry(.7,.7,D+1),beamM,[0,HR-.2,0]));[[-W/2,D/2],[W/2,D/2],[-W/2,-D/2],[W/2,-D/2]].forEach(([x,z])=>s.add(mesh(new THREE.BoxGeometry(.8,HW,.8),beamM,[x,HW/2,z])));
 // parede de vidro para a floresta
 {const glass=new THREE.MeshStandardMaterial({color:'#bfe4ff',transparent:true,opacity:.12,roughness:.05,metalness:.3,depthWrite:false});const g=new THREE.PlaneGeometry(D,HW);g.rotateY(-PI/2);const gm=mesh(g,glass,[W/2,HW/2,0],false);s.add(gm);
  for(let k=0;k<=6;k++)s.add(mesh(new THREE.BoxGeometry(.3,HW,.3),beamM,[W/2,HW/2,-D/2+k*D/6]));s.add(mesh(new THREE.BoxGeometry(.3,.3,D),beamM,[W/2,5.2,0]));
}
 // lareira de pedra até a cumeeira
 {const stM=new THREE.MeshStandardMaterial({map:stoneTex(),roughness:.95});const g=group(s,[0,0,-D/2+.9]);g.add(mesh(new THREE.BoxGeometry(9,4.2,1.8),stM,[0,2.1,0]),mesh(new THREE.BoxGeometry(6.4,HR-4.2,1.4),stM,[0,4.2+(HR-4.2)/2,-.2]),mesh(new THREE.BoxGeometry(10,.5,2.4),std('#4a2e1c'),[0,4.45,.2]));
  g.add(mesh(new THREE.BoxGeometry(4.4,2.8,1),std('#120a06'),[0,1.4,.45],false));g.add(mesh(new THREE.BoxGeometry(10,.35,4),std('#6f6a62',{roughness:.9}),[0,.17,1.6]));
  for(let k=0;k<5;k++){const l=mesh(new THREE.CylinderGeometry(.16,.18,2.2,7),std('#3a2416'),[rr(-.8,.8),.5+k%2*.25,1]);l.rotation.set(PI/2.3,rr(-.6,.6),PI/2);g.add(l)}
  const fl=mesh(new THREE.ConeGeometry(.9,2,10),glowM('#ffb347',3),[0,1.4,1],false);g.add(fl);w.fl=fl;const fl2=mesh(new THREE.ConeGeometry(.5,1.4,8),glowM('#ffe08a',3),[.5,1.2,1.1],false);g.add(fl2);w.fl2=fl2;
  g.add(inst(new THREE.CylinderGeometry(.22,.22,1.6,8),std('#6a4428'),18,(o,i)=>{o.position.set(5.6+(i%3)*.5,.35+Math.floor(i/3)*.42,.4);o.rotation.z=PI/2;return any(['#6a4428','#7a5232','#5a3a24'])}));
  // cabeça de Chifre-Duplo sobre a lareira
  const hd=group(g,[0,7.2,.8]);hd.add(mesh(new THREE.BoxGeometry(1.8,1.2,.4),std('#4a2e1c'),[0,0,-.1]),mesh(new THREE.SphereGeometry(.7,12,8),std('#d9cdb4'),[0,-.1,.35]));[-1,1].forEach(sd=>{hd.add(tube([[sd*.4,.3,.4],[sd*1.4,.9,.5],[sd*2,2,.3],[sd*1.7,2.9,.2]],.16,std('#efe4c8'),14))});
  pick(w,g,'lareira');hot(w,{id:'lareira',name:'Lareira',at:anchor(g,0,5.6,1),cam:[4,1,10],info:{t:'A lareira',sub:'O centro de toda casa elisiana',cat:'Cultura',body:'<p>Toda casa da ilha é construída em volta do fogo. A lareira dos Fuujin é de pedra de rio, levantada pelo bisavô e refeita a cada geração, até a cumeeira. Sobre ela fica o crânio do primeiro Chifre-Duplo que a família caçou em matilha.</p><p>É perto do fogo que ficam as Pedras de Promessa, e é aqui que se conta, no inverno, a história de cada caçada.</p>',rel:['costumes','promessa','marcas']}})}
 // nicho das Pedras de Promessa, na pedra ao lado do fogo
 {const g=group(s,[7.2,0,-D/2+.5]);g.add(mesh(new THREE.BoxGeometry(4,6.2,1),std('#4a2e1c'),[0,3.6,0]),mesh(new THREE.BoxGeometry(3.4,5.4,.6),std('#1e130b'),[0,3.6,.25],false));
  for(let k=0;k<4;k++)g.add(mesh(new THREE.BoxGeometry(3.4,.12,.8),std('#6a4428'),[0,1.4+k*1.35,.35]));
  const paper=canvasTex(128,128,(x,W2,H2)=>{x.fillStyle='#efe4c8';x.fillRect(0,0,W2,H2);x.strokeStyle='rgba(90,70,40,.35)';for(let i=0;i<10;i++){x.beginPath();x.moveTo(0,i*13);x.lineTo(W2,i*13+rr(-4,4));x.stroke()}});const pM=new THREE.MeshStandardMaterial({map:paper,roughness:1});const cords=['#79d49b','#c9a7ff','#ffd36b'];
  for(let k=0;k<14;k++){const row=k%4,col=Math.floor(k/4);const st=group(g,[-1.2+col*.8+rr(-.08,.08),1.62+row*1.35,.4]);st.add(mesh(new THREE.DodecahedronGeometry(.24,0),pM));st.children[0].scale.set(1.2,.8,1);st.add(mesh(new THREE.TorusGeometry(.2,.035,6,16),std(any(cords)),[0,0,0]));st.children[1].rotation.y=PI/2;st.rotation.y=rr(-.4,.4)}
  const lit=mesh(new THREE.BoxGeometry(3.2,.1,.6),glowM('#ffd27f',1.2),[0,6.45,.4],false);g.add(lit);
  // uma pedra aberta (exemplo) sobre a bandeja
  const tray=group(g,[0,.8,1.6]);tray.add(mesh(new THREE.CylinderGeometry(.9,.9,.12,20),std('#4a2e1c'),[0,0,0]));tray.add(mesh(new THREE.DodecahedronGeometry(.3,0),std('#8aa2c9'),[-.3,.25,0]));
  const ptx=canvasTex(256,192,(x,W2,H2)=>{x.fillStyle='#efe4c8';x.fillRect(0,0,W2,H2);x.fillStyle='#2a2420';for(let i=0;i<9;i++)x.fillRect(16,18+i*18,rr(140,220),3);});tray.add(mesh(new THREE.PlaneGeometry(1,.75).rotateX(-PI/2),new THREE.MeshStandardMaterial({map:ptx,roughness:1}),[.35,.08,0],false));
  g.add(mesh(new THREE.BoxGeometry(1.2,.8,1.2),std('#6a4428'),[0,.4,1.6]));
  pick(w,g,'pedras');let pi=0;const readP=()=>{const p=PAPEIS[pi%PAPEIS.length];pi++;showInfo({t:p.t,sub:'Um papel de promessa, lido depois da Devolução',cat:'Pedras de Promessa',body:`<blockquote class="paper">${p.b}</blockquote><p class="mute">O papel não cita nenhum nome, nem de quem promete, nem de quem recebe. Só a pedra tem o nome de quem prometeu.</p>`,rel:['promessa','devolucao'],acts:[{l:'Ler outro papel',f:readP},{l:'Como funciona',f:()=>selectHot('pedras')}]})};
  hot(w,{id:'pedras',name:'Nicho das Pedras de Promessa',at:anchor(g,0,7.4,0),cam:[-3,-1.5,8],lore:'promessa',acts:[{l:'Ler um papel de promessa',f:readP}]})}
 // mezanino com escada em caracol, biblioteca e a mesa da língua
 {const g=group(s,[-11,0,-7.5]);const mzY=6.2;g.add(mesh(new THREE.BoxGeometry(10,.5,7),std('#6a4428'),[0,mzY,0]));for(let x=-4.8;x<=5;x+=1.2)g.add(mesh(new THREE.BoxGeometry(.25,1.4,.25),beamM,[x,mzY+.9,3.4]));g.add(mesh(new THREE.BoxGeometry(10,.22,.3),beamM,[0,mzY+1.6,3.4]));
  for(let z=-3.2;z<=3.4;z+=1.1)g.add(mesh(new THREE.BoxGeometry(.25,1.4,.25),beamM,[5,mzY+.9,z]));g.add(mesh(new THREE.BoxGeometry(.3,.22,7),beamM,[5,mzY+1.6,0]));[[4.6,3.2],[-4.6,3.2]].forEach(([x,z])=>g.add(mesh(new THREE.BoxGeometry(.5,mzY,.5),beamM,[x,mzY/2,z])));
  g.add(inst(new THREE.BoxGeometry(.22,1,.7),std('#ffffff'),70,(o,i)=>{o.position.set(-4.6+(i%23)*.4,mzY+1+Math.floor(i/23)*1.2,-3.1);o.scale.y=rr(.7,1);return any(['#7a2a1a','#2f5f9a','#4f6f3f','#e2c07a','#6a4aa8','#3a3a48'])}));g.add(mesh(new THREE.BoxGeometry(9.6,3.8,.5),std('#4a2e1c'),[0,mzY+2.1,-3.35]));
  const desk=group(g,[1.2,mzY,0]);desk.add(mesh(new THREE.BoxGeometry(3,.15,1.4),std('#6a4428'),[0,1.1,0]),mesh(new THREE.BoxGeometry(.15,1.1,1.2),std('#4a2e1c'),[-1.4,.55,0]),mesh(new THREE.BoxGeometry(.15,1.1,1.2),std('#4a2e1c'),[1.4,.55,0]));
  const ctx=canvasTex(512,256,(x,W2,H2)=>{x.fillStyle='#f3ead4';x.fillRect(0,0,W2,H2);x.fillStyle='#2a2420';x.font='700 34px Marcellus, serif';x.fillText('Ilha te ouça.',24,52);x.font='500 24px Figtree, Arial';['Kaze ga kawatta, o vento mudou','À la racine! À raiz (brinde)','Mãe-Ilha, Reflexo, Face','Girou, caiu, levanta.'].forEach((t,i)=>x.fillText(t,24,100+i*38))});
  desk.add(mesh(new THREE.PlaneGeometry(1.8,.9).rotateX(-PI/2),new THREE.MeshStandardMaterial({map:ctx,roughness:1}),[0,1.19,0],false));desk.add(mesh(new THREE.CylinderGeometry(.08,.1,.3,8),std('#1a1410'),[1.1,1.32,.3]));const lamp=mesh(new THREE.SphereGeometry(.22,10,8),glowM('#ffd27f',2),[-1.1,1.6,-.4],false);desk.add(lamp);
  // escada em caracol
  const sp=group(s,[-5.2,0,-1.4]);sp.add(mesh(new THREE.CylinderGeometry(.22,.22,mzY+1.6,10),beamM,[0,(mzY+1.6)/2,0]));for(let k=0;k<14;k++){const st=group(sp,[0,(k+1)*mzY/14-.1,0]);st.rotation.y=k*.36+1.8;st.add(mesh(new THREE.BoxGeometry(1.8,.18,.75),std('#8a5a36'),[.95,0,0]))}
  pick(w,desk,'elisiano');hot(w,{id:'elisiano',name:'A mesa da língua',at:anchor(desk,0,2.6,0),cam:[5,2,6],lore:'elisiano',acts:[{l:'Saudações',f:()=>showInfo('saudacoes')},{l:'Gíria',f:()=>showInfo('giria')}]})}
 // ditados pintados, embaixo do mezanino
 {const lines=[['Girou, caiu,','levanta.'],['Tudo volta','pra raiz.'],['A ilha','lembra.'],['Quem desce sozinho','sobe contado.'],['Cada um tem sua Face,','mas o mesmo chão.']];
  lines.forEach((L,k)=>{const tx=canvasTex(200,520,(x,W2,H2)=>{x.fillStyle='#efe4c8';x.fillRect(0,0,W2,H2);x.fillStyle='#7a2a1a';x.fillRect(0,0,W2,16);x.fillRect(0,H2-16,W2,16);x.strokeStyle='#1a1410';x.lineWidth=6;x.beginPath();for(let j=0;j<=60;j++){const a=j/60*TAU*1.6,r=8+j*.9;x.lineTo(W2/2+Math.cos(a)*r,150+Math.sin(a)*r)}x.stroke();x.fillStyle='#1a1410';x.font='600 22px Marcellus, serif';x.textAlign='center';L.forEach((t,i)=>x.fillText(t,W2/2,290+i*34))});
   const sc=mesh(new THREE.PlaneGeometry(1.3,3.4),new THREE.MeshStandardMaterial({map:tx,roughness:.9}),[-15+k*1.75,3.1,-D/2+.05],false);s.add(sc);s.add(mesh(new THREE.CylinderGeometry(.06,.06,1.5,6).rotateZ(PI/2),std('#3a2416'),[-15+k*1.75,4.85,-D/2+.1]))});
  const bench=mesh(new THREE.BoxGeometry(8,.5,1.2),std('#6a4428'),[-11.4,.5,-9.6]);s.add(bench);pick(w,bench,'ditados');
  hot(w,{id:'ditados',name:'Os ditados da família',at:[-11.5,5.3,-10.4],cam:[3,0,9],lore:'ditados'})}
 // parede das caçadas
 {const g=group(s,[-W/2+.15,0,4.5]);g.rotation.y=PI/2;
  const mk=canvasTex(1024,512,(x,W2,H2)=>{x.fillStyle='#c9a77a';x.fillRect(0,0,W2,H2);x.fillStyle='rgba(80,50,20,.15)';for(let i=0;i<200;i++)x.fillRect(Math.random()*W2,Math.random()*H2,6,2);
   x.strokeStyle='#3a1a10';x.fillStyle='#3a1a10';x.lineWidth=12;x.lineCap='round';x.font='700 30px Marcellus, serif';x.textAlign='center';
   const cx=[128,384,640,896];['GARRA','ONDA','ESPIRAL','CHIFRE'].forEach((t,i)=>x.fillText(t,cx[i],470));x.font='500 20px Figtree, Arial';['predadores','mar','criaturas do Véu','grandes herbívoros'].forEach((t,i)=>x.fillText(t,cx[i],500));
   for(let k=0;k<3;k++){x.beginPath();x.moveTo(78+k*36,110);x.quadraticCurveTo(110+k*36,200,90+k*36,290);x.stroke()}
   for(let k=0;k<3;k++){x.beginPath();for(let j=0;j<=40;j++){const xx=300+j*4.2,yy=150+k*60+Math.sin(j*.45)*18;j?x.lineTo(xx,yy):x.moveTo(xx,yy)}x.stroke()}
   x.beginPath();for(let j=0;j<=80;j++){const a=j/80*TAU*2.2,r=8+j*1.3;x.lineTo(640+Math.cos(a)*r,210+Math.sin(a)*r)}x.stroke();
   [-1,1].forEach(sd=>{x.beginPath();x.moveTo(896+sd*20,300);x.quadraticCurveTo(896+sd*90,220,896+sd*60,110);x.stroke()});
   x.lineWidth=8;[0,1,2,3].forEach(i=>{for(let t=0;t<i+1;t++){x.beginPath();x.moveTo(cx[i]-40+t*22,360);x.lineTo(cx[i]-40+t*22,400);x.stroke()}});
   x.font='italic 500 18px Figtree, Arial';x.fillText('traços embaixo = camada de Érebo da caçada',512,435)});
  g.add(mesh(new THREE.PlaneGeometry(9,4.5),new THREE.MeshStandardMaterial({map:mk,roughness:1}),[0,3.6,.05],false));g.add(mesh(new THREE.BoxGeometry(9.4,.25,.25),beamM,[0,5.95,.1]),mesh(new THREE.BoxGeometry(9.4,.25,.25),beamM,[0,1.25,.1]));
  // troféus no alto
  [[-3,7.6,'#efe4c8'],[0,8.1,'#d9cdb4'],[3,7.6,'#c9b48a']].forEach(([x,y,c],k)=>{const t=group(g,[x,y,.2]);t.add(mesh(new THREE.CylinderGeometry(.8,.8,.2,8).rotateX(PI/2),std('#4a2e1c')));t.add(mesh(new THREE.SphereGeometry(.45,10,8),std(c),[0,0,.35]));[-1,1].forEach(sd=>t.add(tube(k===1?[[sd*.3,.2,.4],[sd*1.2,.6,.5],[sd*1.6,1.5,.3]]:[[sd*.25,.3,.4],[sd*.5,1,.5],[sd*.3,1.6,.4]],.1,std('#efe4c8'),10)))});
  [-1,1].forEach(sd=>{const sp=mesh(new THREE.CylinderGeometry(.06,.06,5.5,6),std('#6a4428'),[sd*1.1+0,7.3,.3]);sp.rotation.z=sd*.9;g.add(sp);const tip=mesh(new THREE.ConeGeometry(.14,.5,6),std('#c9d2dc',{metalness:.8}),[0,2.9,0]);sp.add(tip)});
  // mesa dos pigmentos
  const tb=group(s,[-13.2,0,4.5]);tb.add(mesh(new THREE.BoxGeometry(1.6,.12,4),std('#6a4428'),[0,1.05,0]),mesh(new THREE.BoxGeometry(1.4,1,.12),std('#4a2e1c'),[0,.5,-1.8]),mesh(new THREE.BoxGeometry(1.4,1,.12),std('#4a2e1c'),[0,.5,1.8]));
  ['#5a1a10','#2a4a6a','#3a3a48','#7a5a2a','#4a2a5a'].forEach((c,k)=>{tb.add(mesh(new THREE.CylinderGeometry(.24,.18,.2,12),std('#d9cdb4'),[0,1.2,-1.5+k*.7]));tb.add(mesh(new THREE.CircleGeometry(.2,12).rotateX(-PI/2),std(c),[0,1.31,-1.5+k*.7],false))});
  tb.add(mesh(new THREE.CylinderGeometry(.025,.01,.6,6).rotateZ(PI/2),std('#efe4c8'),[.4,1.14,.2]));
  pick(w,g,'marcas');pick(w,tb,'pigmentos');
  hot(w,{id:'marcas',name:'Parede das caçadas',at:[-W/2+.4,9.6,4.5],cam:[14,-2,1],lore:'marcas',acts:[{l:'Como se faz uma marca',f:()=>selectHot('pigmentos')}]});
  hot(w,{id:'pigmentos',name:'Mesa dos pigmentos',at:[-13.2,2.6,4.5],cam:[6,2.4,4],info:{t:'Mesa dos pigmentos',sub:'Como uma Marca de Caça é feita',cat:'Religião',body:'<ol><li><b>O pigmento.</b> Depois da caçada, quem abateu a criatura guarda um pouco dela, sangue seco, casca, tinta de concha ou pó de chifre. Mói tudo numa tigela de osso.</li><li><b>A noite do Banquete.</b> A marca só é feita na noite do Banquete da Caça, diante da família ou da matilha.</li><li><b>Quem marca.</b> Um parente mais velho ou um Ouvinte, com agulha de osso. Quem é marcado não pode gritar; pode cantar.</li><li><b>O lugar.</b> Antebraço para caçada sozinho, ombro para caçada em matilha, costas para quem salvou alguém.</li><li><b>Os traços.</b> Embaixo do desenho, um traço para cada camada de Érebo onde foi a caçada.</li></ol><p class="mute">O pai da casa tem três ondas no ombro e dois traços. Uma caçada em matilha na Camada II.</p>',rel:['marcas','travessia','matilhas']}})}
 // mesa longa e a família
 {const g=group(s,[0,0,2.6]);const tM=std('#7a4e2e',{roughness:.6});g.add(mesh(new THREE.BoxGeometry(12,.26,3.2),tM,[0,.82,0]));[[-5.4,-1.2],[5.4,-1.2],[-5.4,1.2],[5.4,1.2]].forEach(([x,z])=>g.add(mesh(new THREE.BoxGeometry(.4,.8,.4),std('#4a2e1c'),[x,.4,z])));
  [-2.4,2.4].forEach(z=>g.add(mesh(new THREE.BoxGeometry(10.5,.16,.9),std('#6a4428'),[0,.48,z])));
  g.add(inst(new THREE.CylinderGeometry(.42,.32,.12,16),std('#e9e4d8'),8,(o,i)=>{o.position.set(-4.2+(i%4)*2.8,1.01,i<4?-.9:.9);return '#e9e4d8'}));
  g.add(inst(new THREE.SphereGeometry(.4,12,8,0,TAU,0,PI/2),std('#ffffff'),4,(o,i)=>{o.position.set(-3+i*2,.95,0);o.rotation.x=PI;o.scale.y=.6;return any(['#c9a06a','#5a8a4a','#a8323e','#e2c07a'])}));
  g.add(mesh(new THREE.SphereGeometry(.35,12,10),std('#3a5a6a',{roughness:.3}),[.6,1.25,0]),mesh(new THREE.CylinderGeometry(.06,.06,.5,6),std('#3a5a6a'),[1,1.35,0]));g.children[g.children.length-1].rotation.z=-.9;
  for(let k=0;k<3;k++)g.add(mesh(new THREE.CylinderGeometry(.08,.1,.7,8),std('#efe4c8',{emissive:'#ffd27f',emissiveIntensity:.3}),[-1.5+k*1.5,1.3,0]));const cf=pts(3,i=>[-1.5+i*1.5,1.75,0,'#ffd27f'],.6,{opacity:1});g.add(cf);
  // lustre de galhos
  const ch=group(s,[0,8.2,2.6]);ch.add(mesh(new THREE.TorusGeometry(3,.12,8,40).rotateX(PI/2),beamM));for(let k=0;k<14;k++){const a=k/14*TAU;ch.add(mesh(new THREE.SphereGeometry(.16,8,6),glowM('#ffd9a0',2.4),[Math.cos(a)*3,-.25,Math.sin(a)*3],false))}[0,1,2,3].forEach(k=>{const a=k/4*TAU;ch.add(tube([[Math.cos(a)*3,0,Math.sin(a)*3],[0,HW-8.2+.3,0]],.04,std('#2a1a10'),2))});
  // cadeira da cabeceira, com almofada (o lugar de Setsuko no jantar)
  {const c2=group(s,[-6.95,0,2.6],PI/2);c2.add(mesh(new THREE.BoxGeometry(1.1,.14,1),std('#6a4428'),[0,.52,0]),mesh(new THREE.BoxGeometry(1.1,1.6,.14),std('#4a2e1c'),[0,1.3,-.46]),mesh(new THREE.BoxGeometry(.92,.12,.82),std('#5f7f6a',{roughness:1}),[0,.65,0]));[[-.45,-.4],[.45,-.4],[-.45,.4],[.45,.4]].forEach(([x,z])=>c2.add(mesh(new THREE.BoxGeometry(.12,.5,.12),std('#4a2e1c'),[x,.25,z])))}
  // coisas da Satsuki: notebook, pasta de trabalho e um presente para o Yuno
  {const lp=group(s,[-1.3,.96,1.0]);lp.add(mesh(new THREE.BoxGeometry(.52,.025,.36),std('#c9ccd2',{metalness:.2,roughness:.4}),[0,0,0]));const lid=group(lp,[0,.012,.18]);lid.add(mesh(new THREE.BoxGeometry(.52,.34,.016),std('#c9ccd2',{metalness:.2,roughness:.4}),[0,.17,0]),mesh(new THREE.PlaneGeometry(.46,.28).rotateY(PI),glowM('#9ec8ff',.9),[0,.17,-.01],false));lid.rotation.x=.25;w.lid=lid;
   const bag=group(s,[-.3,0,-.55]);bag.add(mesh(new THREE.BoxGeometry(.95,.66,.26),std('#2a2026',{roughness:.5}),[0,.33,0]),mesh(new THREE.TorusGeometry(.13,.025,6,14,PI),std('#1a1418'),[0,.66,0]),mesh(new THREE.BoxGeometry(.97,.04,.28),std('#c9a24a',{metalness:.7}),[0,.5,0]));bag.rotation.y=.2;
   const gift=group(s,[-2.4,.96,1.5]);gift.add(mesh(new THREE.BoxGeometry(.34,.4,.22),std('#2f7a52',{roughness:.6}),[0,.2,0]),mesh(new THREE.BoxGeometry(.35,.05,.23),std('#e2c07a'),[0,.3,0]),mesh(new THREE.TorusGeometry(.06,.018,6,12),std('#e2c07a'),[-.04,.44,0]),mesh(new THREE.TorusGeometry(.06,.018,6,12),std('#e2c07a'),[.04,.44,0]));
   w.satsuki=[lp,bag,gift]}
  w.talkTo=c=>{w.setLay('mesa');w.talk={c,i:-1,t0:0};flyTo(V(innerWidth>760?2.4:-1,6.4,12.5),V(-3.4,1.7,2.6),1.6);showInfo({t:c.t,sub:c.sub,cat:'Jantar em família',body:EL.dlgHTML(c),rel:['fuujin-yuno','fuujin-setsuko','fuujin-hyoga','fuujin-satsuki'],acts:EL.CONVERSAS.filter(o=>o!==c).map(o=>({l:o.t,f:()=>w.talkTo(o)}))})};
  pick(w,g,'fala');hot(w,{id:'fala',name:'Jantar em família',at:anchor(g,0,4.4,0),cam:[5,4,10],f:()=>{w.setLay('mesa');showInfo({t:'Jantar em família',sub:'Os Fuujin à mesa',cat:'Conversas',body:'<p>Por mais cheia que esteja a semana, os Fuujin jantam juntos. Setsuko na cabeceira, Yuno ao lado dela, Hyoga em frente, e Satsuki sempre que consegue vir de fora. É à mesa que aparecem os assuntos que pesam, a saúde da mãe, a promessa do filho, a palavra "monstro".</p><p>Escolha uma conversa. As falas aparecem em ordem e a família olha para quem fala.</p>',rel:['conversas','fuujin-setsuko','fuujin-yuno'],acts:EL.CONVERSAS.map(o=>({l:o.t,f:()=>w.talkTo(o)}))})}})}
 // ===== a cozinha do Hyoga =====
 const DISH=[];
 {const stone=std('#d8d2c6',{roughness:.45}),wood=std('#5a3a24',{roughness:.8});
  s.add(mesh(new THREE.BoxGeometry(5.6,1.02,1.1),wood,[12.9,.51,-10.4]),mesh(new THREE.BoxGeometry(5.8,.1,1.25),stone,[12.9,1.07,-10.35]));
  for(let k=0;k<4;k++)s.add(mesh(new THREE.BoxGeometry(1.3,.85,.03),std('#6a4428'),[10.7+k*1.42,.5,-9.84]),mesh(new THREE.BoxGeometry(.3,.04,.04),std('#c9a24a',{metalness:.8}),[10.7+k*1.42,.85,-9.8]));
  // fogão, panelas e coifa
  s.add(mesh(new THREE.BoxGeometry(1.5,.05,.95),std('#1e1e22',{roughness:.3}),[14.2,1.15,-10.3]));[[13.85,-10.3],[14.55,-10.3]].forEach(([x,z])=>s.add(mesh(new THREE.TorusGeometry(.22,.03,6,20).rotateX(PI/2),glowM('#ff7a3a',1.6),[x,1.19,z],false)));
  s.add(mesh(new THREE.CylinderGeometry(.3,.28,.5,20),std('#a8aeb6',{metalness:.85,roughness:.25}),[13.85,1.44,-10.3]),mesh(new THREE.CylinderGeometry(.33,.33,.05,20),std('#a8aeb6',{metalness:.85,roughness:.25}),[13.85,1.7,-10.3]));
  {const pan=group(s,[14.6,1.22,-10.3]);pan.add(mesh(new THREE.CylinderGeometry(.32,.26,.08,20),std('#26262a',{metalness:.5,roughness:.4}),[0,0,0]),mesh(new THREE.CylinderGeometry(.03,.03,.6,6).rotateZ(PI/2),std('#3a2416'),[.58,.02,.1]))}
  s.add(mesh(new THREE.BoxGeometry(2,.9,1.1),std('#4a2e1c'),[14.2,3.7,-10.35]),mesh(new THREE.BoxGeometry(.9,4.6,.8),std('#4a2e1c'),[14.2,6.4,-10.6]));
  // prateleiras com potes e tigelas
  [2.55,3.35].forEach((y,j)=>{s.add(mesh(new THREE.BoxGeometry(2.8,.08,.5),std('#6a4428'),[11.5,y,-10.7]));for(let k=0;k<6;k++){const c=['#7a9a6a','#c9a06a','#a8323e','#e9e4d8','#3a5a6a','#e2c07a'][(k+j*2)%6];
   if((k+j)%2)s.add(mesh(new THREE.CylinderGeometry(.13,.13,.34,12),new THREE.MeshStandardMaterial({color:c,transparent:true,opacity:.75,roughness:.2}),[10.4+k*.44,y+.21,-10.7]));else s.add(mesh(new THREE.SphereGeometry(.17,12,8,0,TAU,0,PI/2).rotateX(PI),std(c,{roughness:.5}),[10.4+k*.44,y+.2,-10.7]))}});
  {const rack=group(s,[11.2,2.1,-10.86]);rack.add(mesh(new THREE.BoxGeometry(1.4,.05,.05),std('#2a2a2e',{metalness:.8}),[0,0,0]));[[-.5,'#c9ccd2'],[-.2,'#c9ccd2'],[.15,'#3a2416'],[.5,'#c9a24a']].forEach(([x,c])=>{rack.add(mesh(new THREE.BoxGeometry(.06,.5,.02),std(c,{metalness:.7,roughness:.3}),[x,-.28,.04]))})}
  // a ilha da cozinha, com luminárias pendentes
  s.add(mesh(new THREE.BoxGeometry(5,.95,1.6),wood,[12.7,.475,-5.6]),mesh(new THREE.BoxGeometry(5.3,.12,1.9),stone,[12.7,1.01,-5.6]));
  [11,12.7,14.4].forEach(x=>{s.add(mesh(new THREE.CylinderGeometry(.012,.012,3.4,4),std('#1a1410'),[x,5.3,-5.6]),mesh(new THREE.ConeGeometry(.32,.34,14,1,true),std('#2f5f46',{side:THREE.DoubleSide}),[x,3.55,-5.6]),mesh(new THREE.SphereGeometry(.1,8,6),glowM('#ffd9a0',2.2),[x,3.42,-5.6],false))});
  const kl=new THREE.PointLight(0xffd8a0,.55,10,1.6);kl.position.set(12.7,3.2,-5.6);s.add(kl);
  s.add(mesh(new THREE.BoxGeometry(.9,.05,.55),std('#a8774a',{roughness:.7}),[12.7,1.095,-6.25]));
  for(let k=0;k<5;k++)s.add(mesh(new THREE.CylinderGeometry(.05,.05,.03,10),std(k<3?'#f08a3a':'#7aa84a'),[12.45+k*.12,1.135,-6.3+(k%2)*.08]));
  [[10.25,-5.1],[10.25,-5.5],[15.15,-5.2]].forEach(([x,z],k)=>{s.add(mesh(new THREE.CylinderGeometry(.13,.1,.22,10),std('#c97a4a'),[x,1.18,z]));for(let j=0;j<5;j++)s.add(mesh(new THREE.SphereGeometry(.07,6,5),std(k?'#5a9a4a':'#3f7a3a'),[x+rr(-.08,.08),1.35+rr(0,.08),z+rr(-.08,.08)]))});
  const Y=1.07;
  // 1. Ushio-nabe: donabe de barro preto, caldo dourado, peixe, kombu, shiitake e algas-lume
  {const d=group(s,[11,Y,-5.25]);d.add(mesh(new THREE.CylinderGeometry(.5,.5,.05,24),std('#6a4428'),[0,.025,0]));
   const pr=[[0,0],[.3,0],[.4,.05],[.45,.16],[.45,.28],[.48,.31],[.48,.34],[.43,.34],[.41,.3],[.4,.14],[.3,.08],[0,.08]].map(([x,y])=>new THREE.Vector2(x,y));d.add(mesh(new THREE.LatheGeometry(pr,32),std('#2a2220',{roughness:.35}),[0,.05,0]));
   d.add(mesh(new THREE.TorusGeometry(.465,.022,8,32).rotateX(PI/2),std('#8a5a3a',{roughness:.3}),[0,.39,0]));
   d.add(mesh(new THREE.CircleGeometry(.4,28).rotateX(-PI/2),std('#c98a3a',{roughness:.15,metalness:.1}),[0,.32,0],false));
   for(let k=0;k<5;k++){const a=k/5*TAU+.3,f=mesh(new THREE.BoxGeometry(.17,.035,.09),std('#f3e6da'),[Math.cos(a)*.2,.335,Math.sin(a)*.2]);f.rotation.y=-a;d.add(f);d.add(mesh(new THREE.BoxGeometry(.17,.012,.02),std('#9aa6b0'),[Math.cos(a)*.2,.355,Math.sin(a)*.2]));d.children[d.children.length-1].rotation.y=-a}
   [[-.12,.1],[.1,-.14]].forEach(([x,z])=>{const kb=mesh(new THREE.PlaneGeometry(.26,.07).rotateX(-PI/2),std('#2f4a2a',{side:THREE.DoubleSide}),[x,.33,z],false);kb.rotation.y=rr(0,PI);d.add(kb)});
   [[.05,.05],[-.15,-.1],[.18,.12]].forEach(([x,z])=>{d.add(mesh(new THREE.SphereGeometry(.06,10,6,0,TAU,0,PI/2),std('#6a4428'),[x,.335,z]))});
   for(let k=0;k<8;k++)d.add(mesh(new THREE.TorusGeometry(.018,.007,4,8).rotateX(PI/2),std('#7ac06a'),[rr(-.28,.28),.34,rr(-.28,.28)]));
   for(let k=0;k<7;k++)d.add(mesh(new THREE.SphereGeometry(.016,6,4),glowM('#7affd8',1.6),[rr(-.3,.3),.34,rr(-.3,.3)],false));
   const lid=group(d,[.5,.32,-.25]);lid.rotation.z=-1.2;lid.add(mesh(new THREE.SphereGeometry(.44,24,8,0,TAU,0,PI*.3),std('#2a2220',{roughness:.35}),[0,-.33,0]),mesh(new THREE.SphereGeometry(.05,8,6),std('#8a5a3a'),[0,.1,0]));
   DISH.push(d)}
  // 2. Tataki de pedra de rio: peixe selado por fora, sobre a pedra, com sal de amaranto, shiso, molho e yuzu
  {const d=group(s,[12.7,Y,-5.2]);d.rotation.y=-.1;
   const st=mesh(new THREE.CylinderGeometry(.5,.52,.09,10),std('#3a3a40',{roughness:.6}),[0,.045,0]);st.scale.set(1,1,.62);d.add(st);
   const sh=mesh(new THREE.CircleGeometry(.13,10).rotateX(-PI/2),std('#3f8a3a',{side:THREE.DoubleSide}),[-.18,.1,.02],false);sh.scale.set(1.8,1,1);d.add(sh);
   for(let k=0;k<7;k++){const sl=group(d,[-.32+k*.1,.13,0]);sl.rotation.set(0,0,-.75);sl.add(mesh(new THREE.BoxGeometry(.07,.08,.3),std('#d8404f',{roughness:.45}),[0,0,0]),mesh(new THREE.BoxGeometry(.072,.008,.302),std('#8a4a34'),[0,.042,0]),mesh(new THREE.BoxGeometry(.078,.07,.012),std('#6a3424'),[0,0,.15]),mesh(new THREE.BoxGeometry(.078,.07,.012),std('#6a3424'),[0,0,-.15]))}
   const yz=mesh(new THREE.CylinderGeometry(.08,.08,.05,14,1,false,0,PI),std('#f2c94a',{roughness:.4}),[.34,.12,.08]);yz.rotation.set(PI/2,0,.4);d.add(yz);
   [[.3,-.14],[.36,-.08],[.24,-.18],[.4,-.16]].forEach(([x,z])=>d.add(mesh(new THREE.CircleGeometry(.022,10).rotateX(-PI/2),std('#3a1a10',{roughness:.2}),[x,.092,z],false)));
   for(let k=0;k<14;k++)d.add(mesh(new THREE.BoxGeometry(.012,.012,.012),std(k%3?'#f4ece0':'#b04a6a'),[rr(-.3,.3),.16,rr(-.12,.12)]));
   const rest=mesh(new THREE.BoxGeometry(.06,.03,.05),std('#7a2a1a'),[.05,.0,.42]);d.add(rest);[-.025,.025].forEach(x=>{const hs=mesh(new THREE.CylinderGeometry(.008,.012,.5,6),std('#7a4a2a'),[.05+x,.03,.4]);hs.rotation.z=PI/2;hs.rotation.y=.12;d.add(hs)});
   DISH.push(d)}
  // 3. Tarte de la Racine: massa amanteigada, amaranto e cogumelos-lanterna; uma fatia já servida
  {const d=group(s,[14.4,Y,-5.25]);d.add(mesh(new THREE.CylinderGeometry(.44,.4,.035,28),std('#efe8dc',{roughness:.4}),[0,.02,0]));
   const T=TAU*.86;d.add(mesh(new THREE.CylinderGeometry(.33,.31,.1,28,1,false,.3,T),std('#c99556',{roughness:.7}),[0,.09,0]));
   d.add(mesh(new THREE.CircleGeometry(.3,28,.3-PI/2,T).rotateX(-PI/2),std('#7a2f4a',{roughness:.5}),[0,.141,0],false));
   for(let k=0;k<24;k++){const a=.3+k/23*T;d.add(mesh(new THREE.SphereGeometry(.034,6,5),std('#d9a466',{roughness:.7}),[Math.sin(a)*.315,.145,Math.cos(a)*.315]))}
   for(let k=0;k<9;k++){const a=.5+k/9*T*.95,r=rr(.08,.22),cx=Math.sin(a)*r,cz=Math.cos(a)*r;d.add(mesh(new THREE.CylinderGeometry(.012,.016,.04,6),std('#efe4c8'),[cx,.16,cz]),mesh(new THREE.SphereGeometry(.045,10,6,0,TAU,0,PI/2),std('#ffd27f',{emissive:'#ffb347',emissiveIntensity:.8}),[cx,.175,cz]))}
   for(let k=0;k<16;k++)d.add(mesh(new THREE.BoxGeometry(.015,.006,.015),std('#5a9a4a'),[rr(-.2,.2),.146,rr(-.2,.2)]));
   const pl=group(d,[.58,0,.32]);pl.add(mesh(new THREE.CylinderGeometry(.2,.18,.025,20),std('#efe8dc',{roughness:.4}),[0,.015,0]),mesh(new THREE.CylinderGeometry(.24,.22,.1,6,1,false,0,TAU*.14),std('#c99556',{roughness:.7}),[-.1,.08,-.08]),mesh(new THREE.CircleGeometry(.21,6,-PI/2,TAU*.14).rotateX(-PI/2),std('#7a2f4a'),[-.1,.131,-.08],false));
   pl.add(mesh(new THREE.SphereGeometry(.04,10,6,0,TAU,0,PI/2),std('#ffd27f',{emissive:'#ffb347',emissiveIntensity:.8}),[-.02,.14,-.02]));
   DISH.push(d)}
  DISH.forEach(d=>pick(w,d,'hyoga'))}
 // ===== o canto de Setsuko: poltrona, manta, remédios e cadernos de criaturas =====
 const CHAIR={x:12.2,z:6.0,r:-1.3};
 {const g=group(s,[10.5,0,4.8]);g.add(mesh(new THREE.CircleGeometry(4.4,40).rotateX(-PI/2),std('#7a3a2a',{roughness:1}),[0,.04,0],false),mesh(new THREE.RingGeometry(3.6,4,40).rotateX(-PI/2),std('#e2c07a'),[0,.05,0],false));
  const ac=group(s,[CHAIR.x,0,CHAIR.z],CHAIR.r),fab=std('#5f7f6a',{roughness:1}),fab2=std('#4f6f5a',{roughness:1});
  ac.add(mesh(new THREE.BoxGeometry(1.5,.42,1.35),fab,[0,.4,0]),mesh(new THREE.BoxGeometry(1.32,.16,1.2),fab2,[0,.69,.04]),mesh(new THREE.BoxGeometry(1.5,1.6,.34),fab,[0,1.2,-.6]),mesh(new THREE.BoxGeometry(1.2,.7,.16),fab2,[0,1.2,-.42]));
  [-1,1].forEach(sd=>ac.add(mesh(new THREE.BoxGeometry(.26,.62,1.35),fab,[sd*.74,.72,0]),mesh(new THREE.CylinderGeometry(.14,.14,1.35,12).rotateX(PI/2),fab,[sd*.74,1.03,0])));
  [[-.6,-.5],[.6,-.5],[-.6,.5],[.6,.5]].forEach(([x,z])=>ac.add(mesh(new THREE.CylinderGeometry(.05,.04,.2,6),std('#3a2416'),[x,.1,z])));
  const plaid=canvasTex(128,128,(x,W2,H2)=>{x.fillStyle='#e9dfc8';x.fillRect(0,0,W2,H2);x.fillStyle='rgba(47,95,70,.55)';for(let i=0;i<4;i++){x.fillRect(i*32+4,0,10,H2);x.fillRect(0,i*32+4,W2,10)}x.fillStyle='rgba(168,50,62,.45)';for(let i=0;i<4;i++){x.fillRect(i*32+20,0,3,H2);x.fillRect(0,i*32+20,W2,3)}});
  const pm=new THREE.MeshStandardMaterial({map:plaid,roughness:1});w.blanket=group(ac);w.blanket.add(mesh(new THREE.BoxGeometry(.9,.05,.66),pm,[0,1.08,.32]),mesh(new THREE.BoxGeometry(.9,.78,.05),pm,[0,.72,.66]));
  const fur=group(s,[15.2,5.4,6.2]);fur.add(mesh(new THREE.CylinderGeometry(.006,.006,.5,4),std('#3a2416'),[0,.25,0]),mesh(new THREE.SphereGeometry(.16,14,8,0,TAU,0,PI/2),new THREE.MeshStandardMaterial({color:'#bfe4ff',transparent:true,opacity:.55,roughness:.1}),[0,-.12,0]),mesh(new THREE.BoxGeometry(.09,.36,.004),std('#e9dfc8'),[0,-.5,0]));w.furin=fur;
  // mesinha: remédios, chá, caixa de comprimidos e o caderno de campo
  const L=V(.267,0,.964),F=V(Math.sin(CHAIR.r),0,Math.cos(CHAIR.r)),tp=V(CHAIR.x,0,CHAIR.z).addScaledVector(L,1.25).addScaledVector(F,.25);
  const tb=group(s,[tp.x,0,tp.z],CHAIR.r);tb.add(mesh(new THREE.CylinderGeometry(.45,.45,.06,20),std('#6a4428'),[0,1.0,0]),mesh(new THREE.CylinderGeometry(.06,.08,1,8),std('#4a2e1c'),[0,.5,0]),mesh(new THREE.CylinderGeometry(.3,.3,.04,16),std('#4a2e1c'),[0,.02,0]));
  [['#b8742a',-.22,-.14,.22],['#b8742a',-.12,-.22,.17],['#e9e4d8',-.26,.0,.14]].forEach(([c,x,z,h])=>{tb.add(mesh(new THREE.CylinderGeometry(.045,.045,h,10),new THREE.MeshStandardMaterial({color:c,transparent:true,opacity:.85,roughness:.2}),[x,1.03+h/2,z]),mesh(new THREE.CylinderGeometry(.048,.048,.04,10),std('#efe8dc'),[x,1.05+h,z]))});
  tb.add(mesh(new THREE.BoxGeometry(.3,.04,.1),std('#efe8dc'),[.02,1.05,-.24]));for(let k=0;k<7;k++)tb.add(mesh(new THREE.BoxGeometry(.03,.006,.06),std(['#7a9ae0','#e0a87a','#e9e4d8'][k%3]),[-.11+k*.04,1.072,-.24]));
  tb.add(mesh(new THREE.CylinderGeometry(.07,.055,.1,14),std('#e9e4d8',{roughness:.3}),[.2,1.08,.08]),mesh(new THREE.CircleGeometry(.06,14).rotateX(-PI/2),std('#a8b86a'),[.2,1.12,.08],false));
  const sk=canvasTex(256,180,(x,W2,H2)=>{x.fillStyle='#f3ead4';x.fillRect(0,0,W2,H2);x.strokeStyle='#3a3020';x.lineWidth=2;x.beginPath();x.ellipse(70,80,38,22,.2,0,TAU);x.moveTo(104,74);x.lineTo(130,56);x.moveTo(104,82);x.lineTo(132,96);x.stroke();for(let i=0;i<3;i++){x.beginPath();x.moveTo(40+i*14,96);x.lineTo(34+i*16,126);x.stroke()}x.fillStyle='#3a3020';x.font='14px Figtree, Arial';['resp. 14/min','muda c/ maré','Camada II'].forEach((t,i)=>x.fillText(t,150,40+i*30));x.strokeStyle='rgba(47,95,70,.6)';x.beginPath();x.moveTo(128,0);x.lineTo(128,H2);x.stroke()});
  tb.add(mesh(new THREE.PlaneGeometry(.4,.28).rotateX(-PI/2),new THREE.MeshStandardMaterial({map:sk,roughness:1}),[.08,1.035,.24],false));
  const jar=group(tb,[-.05,1.03,.12]);jar.add(mesh(new THREE.CylinderGeometry(.08,.08,.2,14),new THREE.MeshStandardMaterial({color:'#cfe8ff',transparent:true,opacity:.3,roughness:.05}),[0,.1,0]),mesh(new THREE.SphereGeometry(.035,8,6),glowM('#7affd8',1.4),[0,.08,0],false),mesh(new THREE.CylinderGeometry(.085,.085,.03,14),std('#6a4428'),[0,.21,0]));
  tb.updateMatrixWorld(true);w.teaS=tb.localToWorld(V(.2,1.12,.08));
  pick(w,ac,'setsuko');pick(w,tb,'setsuko')}
 // ===== a escrivaninha do Yuno, de frente para a floresta =====
 {const g=group(s,[14.7,0,9.3],-PI/2);g.add(mesh(new THREE.BoxGeometry(2.6,.1,1.1),std('#6a4428'),[0,1.2,0]));[[-1.2,-.45],[1.2,-.45],[-1.2,.45],[1.2,.45]].forEach(([x,z])=>g.add(mesh(new THREE.BoxGeometry(.1,1.2,.1),std('#4a2e1c'),[x,.6,z])));
  const nb=canvasTex(256,180,(x,W2,H2)=>{x.fillStyle='#f6f1e4';x.fillRect(0,0,W2,H2);x.strokeStyle='rgba(47,140,90,.25)';for(let i=1;i<9;i++){x.beginPath();x.moveTo(0,i*20);x.lineTo(W2,i*20);x.stroke()}x.fillStyle='#1f4a36';x.font='600 13px Figtree, Arial';['Notas da turma','Izanami, líder. Decide rápido.','Eu, organizar. Ouvir antes.','Mãe, remédios 8h / 20h.','Promessa, me formar.'].forEach((t,i)=>x.fillText(t,10,16+i*20));x.fillStyle='rgba(47,140,90,.5)';x.fillRect(W2/2-1,0,2,H2)});
  g.add(mesh(new THREE.PlaneGeometry(.7,.48).rotateX(-PI/2),new THREE.MeshStandardMaterial({map:nb,roughness:1}),[0,1.255,.1],false));
  for(let k=0;k<4;k++)g.add(mesh(new THREE.BoxGeometry(.5,.06,.68),std(['#2f7a52','#1f4a36','#3f8a5a','#2a2a30'][k],{roughness:.7}),[-.95,1.28+k*.065,-.05]));
  g.add(mesh(new THREE.CylinderGeometry(.006,.006,.36,4),std('#c9a24a'),[.42,1.26,.12]));g.children[g.children.length-1].rotation.z=PI/2-.4;
  g.add(mesh(new THREE.CylinderGeometry(.12,.14,.05,12),std('#1f4a36'),[.95,1.27,-.3]),mesh(new THREE.CylinderGeometry(.015,.015,.6,6),std('#1f4a36'),[.95,1.57,-.3]),mesh(new THREE.ConeGeometry(.16,.2,14,1,true),std('#2f7a52',{side:THREE.DoubleSide}),[.85,1.86,-.2]),mesh(new THREE.SphereGeometry(.05,8,6),glowM('#fff1c8',2),[.85,1.8,-.2],false));
  g.add(mesh(new THREE.CylinderGeometry(.14,.11,.22,12),std('#c97a4a'),[.55,1.36,-.35]));for(let k=0;k<7;k++){const lf=mesh(new THREE.SphereGeometry(.09,8,6),std('#3f8a3a'),[.55+rr(-.1,.1),1.55+rr(0,.15),-.35+rr(-.1,.1)]);lf.scale.set(1,.5,1.6);lf.rotation.y=rr(0,PI);g.add(lf)}
  const ph=canvasTex(128,100,(x,W2,H2)=>{x.fillStyle='#3a5a6a';x.fillRect(0,0,W2,H2);x.fillStyle='#e9dfc8';x.fillRect(0,H2*.65,W2,H2);[['#f2f0ea',34],['#2f5fb4',58],['#ebe8e0',80],['#c9ccd2',100]].forEach(([c,cx])=>{x.fillStyle=c;x.fillRect(cx-8,40,16,50);x.fillStyle='#eec4a2';x.beginPath();x.arc(cx,32,8,0,TAU);x.fill()})});
  const fr=group(g,[-.2,1.25,-.38]);fr.rotation.x=-.2;fr.add(mesh(new THREE.BoxGeometry(.34,.28,.03),std('#2a2026'),[0,.15,0]),mesh(new THREE.PlaneGeometry(.29,.23),new THREE.MeshStandardMaterial({map:ph,roughness:.8}),[0,.15,.017],false));
  const pi=group(g,[.2,1.25,-.3]);pi.add(mesh(new THREE.ConeGeometry(.07,.11,12).rotateX(PI),std('#2f7a52',{roughness:.4}),[0,.07,0]),mesh(new THREE.CylinderGeometry(.075,.075,.025,12),std('#e2c07a'),[0,.13,0]),mesh(new THREE.CylinderGeometry(.012,.012,.07,6),std('#3a2416'),[0,.17,0]));
  const ch=group(s,[13.75,0,9.3],PI/2);ch.add(mesh(new THREE.BoxGeometry(.9,.1,.85),std('#6a4428'),[0,.74,0]),mesh(new THREE.BoxGeometry(.9,1,.1),std('#4a2e1c'),[0,1.25,-.4]));[[-.4,-.38],[.4,-.38],[-.4,.38],[.4,.38]].forEach(([x,z])=>ch.add(mesh(new THREE.BoxGeometry(.08,.74,.08),std('#4a2e1c'),[x,.37,z])));
  pick(w,g,'yuno')}
 // ===== raposas: pelo preto, tons laranja, de três a doze caudas =====
 const mkFox=(x,z,r,n,mode)=>{const g=group(s,[x,0,z],r),bk=TOON.mat({color:'#0f0d10'}),org=TOON.mat({color:'#e8772e'}),crm=TOON.mat({color:'#f2d6b8'}),dk=TOON.mat({color:'#0c0a0c'});
  const b=group(g,[0,mode==='sit'?.62:.34,0]);const sit=mode==='sit';
  const bo=mesh(new THREE.SphereGeometry(.4,16,12),bk,[0,0,0]);bo.scale.set(.78,.72,1.3);if(sit){bo.rotation.x=-.75;bo.position.set(0,.05,-.05)}b.add(bo);
  const ch=mesh(new THREE.SphereGeometry(.24,12,10),org,[0,sit?.22:.02,sit?.3:.36]);ch.scale.set(1,1.1,.8);b.add(ch);
  const hd=group(b,[0,sit?.62:.26,sit?.32:.6]);w.foxH.push({hd,ph:rr(0,TAU),mode});
  hd.add(mesh(new THREE.SphereGeometry(.24,14,10),bk,[0,0,0]));const sn=mesh(new THREE.ConeGeometry(.12,.3,12).rotateX(PI/2),bk,[0,-.05,.26]);hd.add(sn);hd.add(mesh(new THREE.SphereGeometry(.12,10,8),crm,[0,-.09,.12]),mesh(new THREE.SphereGeometry(.035,8,6),dk,[0,-.04,.41]));
  [-1,1].forEach(sd=>{const e=mesh(new THREE.ConeGeometry(.1,.26,4),bk,[sd*.13,.22,-.02]);e.rotation.z=-sd*.25;hd.add(e);const ei=mesh(new THREE.ConeGeometry(.055,.16,4),org,[sd*.13,.2,.03]);ei.rotation.z=-sd*.25;hd.add(ei);
   if(mode==='sleep'){const c=mesh(new THREE.BoxGeometry(.08,.012,.01),dk,[sd*.09,.03,.21]);c.rotation.z=sd*.25;hd.add(c)}else{const ey=mesh(new THREE.SphereGeometry(.04,10,8),glowM('#ffb347',1.6),[sd*.09,.04,.2],false);ey.userData.decal=1;hd.add(ey)}});
  if(mode==='sleep'){hd.position.set(.18,-.02,.62);hd.rotation.set(.25,-.5,-.25)}
  const legY=sit?-.62:-.34;[[-.15,.3],[.15,.3],[-.17,-.3],[.17,-.3]].forEach(([lx,lz],i)=>{if(mode==='sleep')return;const L=mesh(new THREE.CylinderGeometry(.055,.045,sit&&i<2?.6:.3,8),bk,[lx,sit&&i<2?legY+.3:legY+.15,sit&&i<2?.25:lz]);b.add(L);b.add(mesh(new THREE.SphereGeometry(.06,8,6),org,[lx,legY+.04,sit&&i<2?.28:lz+.03]))});
  if(sit)[-1,1].forEach(sd=>{const h=mesh(new THREE.SphereGeometry(.2,10,8),bk,[sd*.2,-.48,-.15]);h.scale.set(.8,.7,1.3);b.add(h)});
  const tails=[];for(let k=0;k<n;k++){const u=n>1?k/(n-1)-.5:0,tp=group(b,sit?[0,-.45,-.35]:[0,.02,-.45]);const spread=mode==='sleep'?2.6:Math.min(2.2,.22*n);
   tp.userData={by:u*spread+(mode==='sleep'?.9:0),bx:mode==='sleep'?.12:sit?.55:.3,ph:k*.7};const t=group(tp,[0,0,-.42]);
   const tm=mesh(new THREE.SphereGeometry(.15,12,8),bk,[0,0,0]);tm.scale.set(1,1,3.2);t.add(tm);const tip=mesh(new THREE.SphereGeometry(.11,10,8),org,[0,0,-.38]);tip.scale.set(1,1,1.6);t.add(tip);tails.push(tp)}
  g.scale.setScalar(.58);TOON.ize(g,{rel:.05});w.foxes.push({g,b,tails,mode,ph:rr(0,TAU)});pick(w,g,'raposas');return g};
 w.foxes=[];w.foxH=[];
 mkFox(10.5,6.9,2.6,12,'sleep');mkFox(10.7,-7.6,1.45,3,'sit');mkFox(-2.6,-7.0,.7,7,'lie');
 // ===== a família =====
 const NM={yuno:'Yuno',hyoga:'Hyoga',setsuko:'Setsuko',satsuki:'Satsuki'},ID={Yuno:'yuno',Hyoga:'hyoga',Setsuko:'setsuko',Satsuki:'satsuki'},ids=Object.keys(NM);
 const cF=V(Math.sin(CHAIR.r),0,Math.cos(CHAIR.r)),cR=V(-Math.cos(CHAIR.r),0,Math.sin(CHAIR.r)),cS=V(CHAIR.x,0,CHAIR.z).addScaledVector(cF,-.18),yP=V(CHAIR.x,0,CHAIR.z).addScaledVector(cR,1.15).addScaledVector(cF,.95);
 const LAY={casa:{yuno:{p:[yP.x,yP.z],r:Math.atan2(CHAIR.x-yP.x,CHAIR.z-yP.z),st:'cha',look:'setsuko'},hyoga:{p:[12.7,-7.35],r:0,st:'coz'},setsuko:{p:[cS.x,cS.z],r:CHAIR.r,st:'pol',seat:.77,look:'yuno',m:'s'},satsuki:{p:[-1.3,.22],r:0,st:'note',seat:.56}},
  mesa:{setsuko:{p:[-6.55,2.6],r:PI/2,st:'sit',seat:.71},yuno:{p:[-3.9,.22],r:0,st:'sit',seat:.56},satsuki:{p:[-1.3,.22],r:0,st:'sit',seat:.56},hyoga:{p:[-3.4,4.98],r:PI,st:'sit',seat:.56}}};
 const CH={};w.CH=CH;let lay='casa';
 const prop={yuno:A=>{const c=group(null);c.add(mesh(new THREE.CylinderGeometry(.034,.027,.065,12),TOON.mat({color:'#e9e4d8'}),[0,0,0]),mesh(new THREE.CircleGeometry(.03,12).rotateX(-PI/2),TOON.mat({color:'#a8b86a'}),[0,.031,0],false));c.position.set(0,0,0);CH.yuno.cup=TOON.hand(A,'D',c);if(CH.yuno.cup){CH.yuno.cup.position.y-=.02;CH.yuno.cup.rotation.x=1.25}},
  hyoga:A=>{const k=group(null);k.add(mesh(new THREE.BoxGeometry(.012,.09,.022),TOON.mat({color:'#2a1a10'}),[0,0,0]),mesh(new THREE.BoxGeometry(.006,.16,.03),TOON.mat({color:'#d8dde4'}),[0,-.12,.006]));CH.hyoga.knife=TOON.hand(A,'D',k);if(CH.hyoga.knife)CH.hyoga.knife.rotation.x=1.4}};
 ids.forEach(id=>{const c={hy:0,mf:'n'};CH[id]=c;c.A=TOON.make(s,'familia',id,{onReady:A=>{pick(w,A.m,id);if(prop[id])prop[id](A)}});c.A.g.scale.setScalar(1.2)});
 w.setLay=n=>{lay=n;ids.forEach(id=>{const c=CH[id],o=LAY[n][id];c.L=o;c.A.g.position.set(o.p[0],0,o.p[1]);c.A.g.rotation.y=o.r});if(w.blanket)w.blanket.visible=n==='casa'};w.setLay('casa');
 const ani=(id,y)=>anchor(CH[id].A.g,0,y,0);
 hot(w,{id:'yuno',name:'Yuno',at:ani('yuno',2.05),cam:[-3.2,.6,5.4],lore:'fuujin-yuno'});
 hot(w,{id:'setsuko',name:'Setsuko',at:ani('setsuko',1.75),cam:[-4.6,.8,3.6],lore:'fuujin-setsuko'});
 const dishAct=(k)=>({l:EL.PRATOS[k].t,f:()=>{w.talk=null;w.setLay('casa');const p=DISH[k].getWorldPosition(V(0,0,0));flyTo(p.clone().add(V(.9,1.5,2.1)),p.clone().add(V(0,.2,0)),1.4);showInfo({t:EL.PRATOS[k].t,sub:EL.PRATOS[k].sub,cat:'A cozinha do Hyoga',body:EL.PRATOS[k].body,rel:['cozinha-ilha','fuujin-hyoga'],acts:[0,1,2].filter(j=>j!==k).map(dishAct)})}});
 hot(w,{id:'hyoga',name:'Hyoga na cozinha',at:ani('hyoga',2.15),cam:[-2.4,1.4,6.4],lore:'fuujin-hyoga',f:()=>{w.talk=null;w.setLay('casa')},acts:[0,1,2].map(dishAct)});
 hot(w,{id:'satsuki',name:'Satsuki',at:ani('satsuki',1.85),cam:[2.6,1.2,4.6],lore:'fuujin-satsuki'});
 hot(w,{id:'raposas',name:'As raposas',at:[10.5,1.6,6.9],cam:[-2.4,2.4,3.6],lore:'raposas-fuujin'});
 // energia dourada do Hyoga, vento verde do Yuno, vapor do caldo e do chá
 const gold=pts(90,()=>[0,-50,0,'#ffd27f'],.07,{opacity:.95});s.add(gold);const gP=gold.geometry.attributes.position;
 const grn=pts(30,()=>[0,-50,0,'#7dffb0'],.06,{opacity:.9});s.add(grn);const nP=grn.geometry.attributes.position;
 const stm=pts(40,()=>[0,-50,0,'#ffffff'],.16,{opacity:.22,blending:THREE.NormalBlending});s.add(stm);const sP=stm.geometry.attributes.position;
 const tmp=V(0,0,0),tq=V(0,0,0);
 const br=(t,p)=>Math.sin(t*1.6+p)*.012;
 const POSE={cha:t=>({bracoD:[-.42,0,-.14],antebracoD:[-1.3,0,.1],tronco:[.03+br(t,0),0,0],cabeca:[.16,0,0]}),
  coz:t=>{const c=Math.max(0,Math.sin(t*7));return{tronco:[.12,0,0],cabeca:[.34,0,0],bracoD:[-.62+c*.12,0,-.14],antebracoD:[-.7-c*.28],bracoE:[-.55,0,.16],antebracoE:[-.95+Math.sin(t*1.3)*.1]}},
  pol:t=>TOON.sit({tronco:[-.16+br(t,1),0,0],bracoE:[-.32,0,.1],antebracoE:[-.75],bracoD:[-.32,0,-.1],antebracoD:[-.75],cabeca:[.08,0,0]}),
  note:t=>TOON.sit({tronco:[.14,0,0],bracoE:[-.6,0,.12],antebracoE:[-.8+Math.sin(t*11)*.05],bracoD:[-.6,0,-.12],antebracoD:[-.8+Math.sin(t*12+1)*.05],cabeca:[.24,0,0]}),
  sit:t=>TOON.sit({tronco:[.05+br(t,2),0,0],bracoE:[-.45,0,.1],antebracoE:[-.85],bracoD:[-.45,0,-.1],antebracoD:[-.85]})};
 let spk=[];
 w.acts=[{l:'Vista geral',icon:'map',f:()=>{w.talk=null;w.setLay('casa');goHome()}},{l:'Jantar em família',icon:'book',f:()=>selectHot('fala')},{l:'Os pratos do Hyoga',icon:'scroll',f:()=>selectHot('hyoga')},{l:'Sair para a vila',icon:'up',cls:'gold',f:()=>go('vila')}];
 w.leave=()=>{w.talk=null};
 w.update=(dt,now)=>{w.fire.intensity=2.2+Math.sin(now*13)*.25+Math.sin(now*7.3)*.2;w.fl.scale.set(1+Math.sin(now*11)*.1,1+Math.sin(now*9)*.2,1);w.fl2.scale.y=1+Math.sin(now*13+1)*.25;w.ffl.rotation.y=Math.sin(now*.1)*.05;
  w.furin.rotation.z=Math.sin(now*1.7)*.1+Math.sin(now*.53)*.05;w.furin.rotation.x=Math.sin(now*1.1)*.06;
  if(w.lid)w.lid.rotation.x+=((lay==='casa'?.25:-1.52)-w.lid.rotation.x)*Math.min(1,dt*4);
  // conversa: a linha acende no painel, quem fala gesticula e os outros olham
  if(w.talk){const T=w.talk;const cl=T.i>=0?T.c.lines[T.i][1].length:0;if(!T.t0||(performance.now()-T.t0)/1000>Math.max(3,1.6+cl*.05)){T.i=(T.i+1)%T.c.lines.length;T.t0=performance.now();const q=T.c.lines[T.i][0];spk=q==='Todos'?ids.slice():[ID[q]].filter(Boolean);
    const ps=document.querySelectorAll('#pBody .dlg p');ps.forEach((p,i)=>p.classList.toggle('on',i===T.i));const el=ps[T.i];if(el){let sc=el.parentElement;while(sc&&sc!==document.body&&!(sc.scrollHeight>sc.clientHeight+4&&/(auto|scroll)/.test(getComputedStyle(sc).overflowY)))sc=sc.parentElement;if(sc&&sc!==document.body){const r=el.getBoundingClientRect(),rs=sc.getBoundingClientRect();sc.scrollBy({top:r.top-rs.top-rs.height/2+r.height/2,behavior:'smooth'})}}}}
  else spk=[];
  const all=w.talk&&spk.length>1;
  ids.forEach(id=>{const c=CH[id],A=c.A;if(!A.ready||!c.L)return;A.update(dt);const L=c.L,sp=w.talk&&spk.includes(id);const o=POSE[L.st](now);
   if(sp){if(all){o.bracoD=[-1.35,0,-.25];o.antebracoD=[-.55]}else{o.bracoD=[-.7+Math.sin(now*2.6)*.14,0,-.32];o.antebracoD=[-1.0+Math.sin(now*3.1)*.12]}}
   A.pose(o);A.g.position.y=L.seat!=null?L.seat+.1-.576*A.S:0;
   let tgt=null;if(w.talk&&spk.length&&!sp&&!all)tgt=CH[spk[0]];else if(!w.talk&&L.look)tgt=CH[L.look];
   let yaw=0;if(tgt){const d=tgt.A.g.position;yaw=Math.atan2(d.x-A.g.position.x,d.z-A.g.position.z)-A.g.rotation.y;yaw=Math.atan2(Math.sin(yaw),Math.cos(yaw));yaw=clamp(yaw,-1.1,1.1)}
   c.hy+=(yaw-c.hy)*Math.min(1,dt*4);if(A.P.cabeca)A.P.cabeca.rotation.y=c.hy;
   const mf=sp?(all?'s':(Math.sin(now*13+id.length)>.1?'o':'n')):(lay==='casa'&&L.m)||'n';if(mf!==c.mf){c.mf=mf;A.face(mf)}});
  if(CH.hyoga.knife)CH.hyoga.knife.visible=lay==='casa';
  // energia dourada: gira nas mãos do Hyoga e escorre até os pratos
  const hA=CH.hyoga.A;if(hA.ready&&lay==='casa'&&hA.P.antebracoD){hA.P.antebracoD.localToWorld(tmp.set(-.012,-.31,.03));for(let i=0;i<90;i++){const k=i%3,d=DISH[k].position;
    if(i<36){const a=now*3+i*.7,r=.16+.05*Math.sin(i);gP.setXYZ(i,tmp.x+Math.cos(a)*r,tmp.y+Math.sin(a*1.3)*.1,tmp.z+Math.sin(a)*r)}
    else{const u=(now*.22+i/54)%1,sw=now*2+i;gP.setXYZ(i,lerp(tmp.x,d.x,u)+Math.cos(sw)*.05,lerp(tmp.y,d.y+.35,u)+Math.sin(u*PI)*.55,lerp(tmp.z,d.z,u)+Math.sin(sw)*.05)}}gP.needsUpdate=true;gold.visible=true}else gold.visible=false;
  // vento verde do Yuno esfriando o chá da mãe
  const cup=CH.yuno.cup;if(cup&&lay==='casa'){cup.getWorldPosition(tq);for(let i=0;i<30;i++){const u=(now*.35+i/30)%1,a=i*2.4+now*1.5;nP.setXYZ(i,tq.x+Math.cos(a)*.12*(1+u),tq.y+.05+u*.35,tq.z+Math.sin(a)*.12*(1+u))}nP.needsUpdate=true;grn.visible=true}else grn.visible=false;
  // vapor: caldo (24) e chá da mesinha (16)
  for(let i=0;i<40;i++){const b=i<24?DISH[0].position:w.teaS,u=(now*(i<24?.32:.22)+i/(i<24?24:16))%1;sP.setXYZ(i,b.x+Math.sin(i*1.7)*.12*(1+u),b.y+(i<24?.42:.02)+u*(i<24?.9:.5),b.z+Math.cos(i*2.3)*.12*(1+u))}sP.needsUpdate=true;
  // raposas: respiram, mexem as caudas e a cabeça
  w.foxes.forEach(f=>{f.b.scale.y=1+Math.sin(now*(f.mode==='sleep'?1.4:2)+f.ph)*.025;f.tails.forEach(t=>{const u=t.userData;t.rotation.set(u.bx+Math.sin(now*1.2+u.ph)*.06,u.by+Math.sin(now*1.5+u.ph)*.1,0)})});
  w.foxH.forEach(h=>{if(h.mode==='sleep')return;h.hd.rotation.y=Math.sin(now*.4+h.ph)*.35;h.hd.rotation.z=Math.sin(now*.7+h.ph)*.08})};
}});

/* ================= TEMPLO DO CICLO ================= */
/* figura humana simples, animada (andar, ajoelhar, erguer os braços) */
function pessoa(o={}){const g=new THREE.Group(),b=new THREE.Group();g.add(b);const cl=std(o.c||any(CLOTH),{roughness:.8}),sk=std(o.s||any(SKIN)),hr=std(o.hc||any(['#1a1410','#3a2416','#5a3a24','#2a1a10']));
 const legs=[-.13,.13].map(x=>{const l=new THREE.Group();l.position.set(x,.8,0);l.add(mesh(new THREE.CylinderGeometry(.1,.09,.8,6),std('#3a2c22'),[0,-.4,0]));g.add(l);return l});
 b.add(mesh(new THREE.CylinderGeometry(.24,.36,1,10),cl,[0,1.1,0]),mesh(new THREE.SphereGeometry(.27,10,8),cl,[0,1.56,0]),mesh(new THREE.SphereGeometry(.19,12,10),sk,[0,1.85,0]),mesh(new THREE.SphereGeometry(.2,12,8,0,TAU,0,PI*.55),hr,[0,1.88,-.03]));
 if(o.band)b.add(mesh(new THREE.TorusGeometry(.3,.04,6,20).rotateX(PI/2),std(o.band),[0,1.2,0]));
 const arms=[-.33,.33].map(x=>{const a=new THREE.Group();a.position.set(x,1.55,0);a.add(mesh(new THREE.CylinderGeometry(.07,.06,.6,6),cl,[0,-.3,0]),mesh(new THREE.SphereGeometry(.07,8,6),sk,[0,-.62,0]));b.add(a);return a});
 g.scale.setScalar(o.sc||1);g.userData={tgt:null,face:null,k:0,kT:0,arm:0,armT:0,sp:2.2,ph:rnd()*TAU,b,legs,arms};return g}
function stepPessoa(f,dt){const u=f.userData;let mv=false,yaw=null;if(u.tgt){const d=u.tgt.clone().sub(f.position);d.y=0;const L=d.length();if(L>.05){mv=true;f.position.addScaledVector(d.normalize(),Math.min(L,dt*u.sp));yaw=Math.atan2(d.x,d.z)}}
 if(yaw==null&&u.face!=null)yaw=u.face;if(yaw!=null){let dd=yaw-f.rotation.y;dd=Math.atan2(Math.sin(dd),Math.cos(dd));f.rotation.y+=dd*Math.min(1,dt*6)}
 u.k+=(u.kT-u.k)*Math.min(1,dt*3);u.arm+=(u.armT-u.arm)*Math.min(1,dt*3);u.ph+=dt*(mv?9:0);const sw=mv?Math.sin(u.ph):0;
 u.b.position.y=-u.k*.55+(mv?Math.abs(sw)*.05:0);u.legs.forEach((l,i)=>{l.rotation.x=(i?sw:-sw)*.5-u.k*1.4;l.scale.y=1-u.k*.3});u.arms.forEach((a,i)=>{a.rotation.x=-u.arm*2.7+(i?-sw:sw)*.4;a.rotation.z=(i?1:-1)*(.08+u.arm*.25)})}
const SEATINFO=['Litoral, mar e Talassa. Quem senta aqui sente as marés e as criaturas do mar aberto antes de qualquer sonar.','Florestas e criaturas da superfície. As raízes da Árvore-Avó envolvem este assento mais do que os outros.','Santuários, o Poço dos Mortos e o Reflexo. É o assento dos sonhos e dos mortos.','A capital, a tecnologia e a mudança. É o único assento com metal incrustado na pedra.','As vilas e as cidades, as pessoas da ilha, nascidas aqui ou chegadas.','Érebo e as sete camadas. A pedra deste assento veio da Camada VI.','Desconhecido. Ocupado uma única vez, no século XIX; os registros foram apagados.'];
/* placa de pedra com texto gravado */
function steleTex(title,lines,o={}){return canvasTex(512,640,(g,W,H)=>{g.fillStyle=o.bg||'#8d8a84';g.fillRect(0,0,W,H);for(let i=0;i<900;i++){g.fillStyle=`rgba(${Math.random()<.5?0:255},${Math.random()<.5?0:255},${Math.random()<.5?0:255},.04)`;g.fillRect(Math.random()*W,Math.random()*H,3,3)}
 g.strokeStyle='rgba(30,24,20,.55)';g.lineWidth=6;g.strokeRect(18,18,W-36,H-36);g.fillStyle='#2a2420';g.font='700 40px Marcellus, serif';g.textAlign='center';g.fillText(title,W/2,86);
 g.font='500 27px Figtree, Arial, sans-serif';g.textAlign='left';lines.forEach((l,i)=>{const y=150+i*(o.gap||64);if(l.c){g.fillStyle=l.c;g.beginPath();g.arc(62,y-9,13,0,TAU);g.fill();g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=2;g.stroke()}g.fillStyle='#2a2420';g.fillText(l.t||l,l.c?90:50,y)})})}
/* entorno do Templo do Ciclo: a Vila da Raiz em volta, a estrada para a capital e o horizonte fiel ao mapa
 (o templo fica no meio da vila, na floresta a oeste de Nova Arcádia; montanhas a nordeste, mar a oeste) */
/* o rio da vila: nasce nos morros ao sul, passa atrás do moinho e desce para o mar a oeste */
const RIV=(()=>{const cv=new THREE.CatmullRomCurve3([[40,214],[4,178],[-34,150],[-70,128],[-110,120],[-160,126],[-210,114],[-250,100],[-300,86]].map(([x,z])=>V(x,0,z)));return{cv,P:cv.getSpacedPoints(160)}})();
function rivD(x,z){if(z<48)return 99;const P=RIV.P;let m=1e9;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],dx=b.x-a.x,dz=b.z-a.z,t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz),0,1),ex=a.x+dx*t-x,ez=a.z+dz*t-z;const q=ex*ex+ez*ez;if(q<m)m=q}return Math.sqrt(m)}
function stH(x,z){const d=Math.hypot(x,z+10),r=rivD(x,z);let h=sstep(110,280,d)*(3+12*fbm(x*.006+4,z*.006,3))*(1-sstep(40,16,r));if(x<-240)h-=(-240-x)*.11;return h-2*sstep(13,6,r)}
/* o mapa inteiro da vila e do templo; as duas cenas chamam isto, então as casas, a estrada e o rio ficam nos mesmos lugares.
 o.vila: liga as explicações e portas que só fazem sentido na cena da vila */
function stEnv(w,s,o={}){setSeed(4242);
 {const g=new THREE.PlaneGeometry(2600,2600,230,230);g.rotateX(-PI/2);const p=g.attributes.position,col=new Float32Array(p.count*3),c=C();
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),h=stH(x,z);p.setY(i,h);const q=fbm(x*.03,z*.03,3),d=Math.hypot(x,z+10),rv=rivD(x,z);
   if(h<.6&&x<-200)c.set('#d8c89a');else c.set('#2c4d30').lerp(C('#41683a'),q).lerp(C('#4a7040'),sstep(120,60,d)*.6);if(rv<16)c.lerp(C('#6b6448'),sstep(16,8,rv)*.8);col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b}
  g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeVertexNormals();const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95});m.userData.noTx=1;const t=mesh(g,m,[0,-.02,0],false);t.receiveShadow=true;s.add(t)}
 {const wm=waterMat('#2f7fa0',{opacity:.9});w.water.push(wm);s.add(mesh(new THREE.PlaneGeometry(8000,8000).rotateX(-PI/2),wm,[0,-3,0],false))}
 // estrada do portal até a capital, e a placa
 const RD=[[0,58],[6,92],[44,118],[130,104],[250,40],[400,-90],[500,-250]];{const cv=new THREE.CatmullRomCurve3(RD.map(([x,z])=>V(x,0,z))),N=220,pos=[],idx=[];
  for(let i=0;i<=N;i++){const q=cv.getPointAt(i/N),t=cv.getTangentAt(i/N),wd=lerp(3.2,6,i/N);[-1,1].forEach(sd=>{const x=q.x-t.z*wd*sd,z=q.z+t.x*wd*sd;pos.push(x,stH(x,z)+.12,z)});if(i){const a=(i-1)*2;idx.push(a,a+2,a+1,a+1,a+2,a+3)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();s.add(mesh(g,std('#b9ae96',{roughness:1,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}),null,false));w.road=cv}
 {const g=group(s,[10,0,68]);const wd=std('#5a3a28');g.add(mesh(new THREE.CylinderGeometry(.18,.22,5.4,8),wd,[0,2.7,0]));
  [['Nova Arcádia  →',-.62,4.6,'#e2c07a'],['Vila da Raiz  →',PI/2,3.7,'#cfe8c0'],['Costa oeste  →',PI,2.8,'#bfe0f0']].forEach(([t,ry,y,cl])=>{const tx=canvasTex(512,96,(c,W,H)=>{c.fillStyle='#3e2616';c.fillRect(0,0,W,H);c.fillStyle=cl;c.font='600 46px Marcellus, serif';c.textAlign='center';c.fillText(t,W/2,64)});
   const b=group(g,[0,y,0],ry);const pl=new THREE.MeshStandardMaterial({map:tx,roughness:.9});pl.userData.noTx=1;b.add(mesh(new THREE.BoxGeometry(3.4,.62,.12),wd,[1.6,0,0]),mesh(new THREE.PlaneGeometry(3.3,.6),pl,[1.6,0,.07],false),mesh(new THREE.PlaneGeometry(3.3,.6),pl,[1.6,0,-.07],false).rotateY(PI))})}
 // o recinto: chão de cascalho claro, mureta de pedra com musgo e a abertura do portal
 {const RX=46,RZ=62,CZ=6;const gt=canvasTex(512,512,(c,W,H)=>{c.fillStyle='#8f8b78';c.fillRect(0,0,W,H);for(let i=0;i<9000;i++){const v=Math.random();c.fillStyle=v<.5?'rgba(60,58,48,.35)':v<.85?'rgba(190,184,160,.35)':'rgba(70,110,60,.45)';c.fillRect(Math.random()*W,Math.random()*H,2,2)}
   c.strokeStyle='rgba(200,194,170,.25)';c.lineWidth=2;for(let y=6;y<H;y+=12){c.beginPath();for(let x=0;x<=W;x+=16)c.lineTo(x,y+Math.sin(x*.05)*2);c.stroke()}});gt.wrapS=gt.wrapT=THREE.RepeatWrapping;gt.repeat.set(10,13);
  const gm=new THREE.MeshStandardMaterial({map:gt,roughness:1});gm.userData.noTx=1;s.add(mesh(new THREE.CircleGeometry(1,72).rotateX(-PI/2).scale(RX,1,RZ),gm,[0,.02,CZ],false));
  const P=[];for(let i=0;i<=90;i++){const a=PI/2+.2+i/90*(TAU-.4);P.push([Math.cos(a)*(RX+2),Math.sin(a)*(RZ+2)+CZ])}
  const wallM=std('#8d877e',{roughness:.95,flatShading:true}),moss=std('#4f7a3e',{roughness:1});for(let i=0;i<P.length-1;i++){const[x0,z0]=P[i],[x1,z1]=P[i+1],L=Math.hypot(x1-x0,z1-z0),b=mesh(new THREE.BoxGeometry(L+.2,1.4,1.2),wallM,[(x0+x1)/2,.7,(z0+z1)/2]);b.rotation.y=-Math.atan2(z1-z0,x1-x0);s.add(b);const m=mesh(new THREE.BoxGeometry(L+.2,.25,1.3),moss,[(x0+x1)/2,1.5,(z0+z1)/2],false);m.rotation.y=b.rotation.y;s.add(m)}
  const lm=winMat('#fff1cf','#ffc46b',2);lm.userData.k=1.4;w.win.push(lm);for(let i=0;i<P.length;i+=6){const[x,z]=P[i];s.add(mesh(new THREE.BoxGeometry(.8,.7,.8),lm,[x,1.9,z],false),mesh(new THREE.ConeGeometry(.75,.5,4).rotateY(PI/4),wallM,[x,2.5,z]))}
  // árvores floridas e canteiros de musgo junto da mureta (deixam livres o portal e a Árvore-Avó)
  const ok=a=>{const d=((a%TAU)+TAU)%TAU;return Math.abs(d-PI/2)>.5&&Math.abs(d-PI*1.5)>.7};const FT=[0,1].map(()=>flTree({h:rr(5,7),r:.28,br:4,brL:2.6,leaf:[any(['#f2a6c8','#e889ac']),'#ffd6e8'],cr:1.8,cl:3,bark:'#5a3a32',bark2:'#3a2420'}));
  const TP=[];for(let i=0;i<30;i++){const a=i/30*TAU;if(!ok(a))continue;TP.push([Math.cos(a)*(RX-5),Math.sin(a)*(RZ-5)+CZ])}
  FT.forEach((G,j)=>{const Q=TP.filter((_,i)=>i%2===j);s.add(flInst(G,flMat({bend:.001}),Q.length,(o,i)=>{o.position.set(Q[i][0],0,Q[i][1]);o.rotation.y=rnd()*TAU;o.scale.setScalar(rr(.9,1.25))},true))});
  const BP=[];for(let i=0;i<70;i++){const a=rnd()*TAU;if(!ok(a))continue;const k=rr(.8,.95);BP.push([Math.cos(a)*RX*k,Math.sin(a)*RZ*k+CZ])}
  s.add(flInst(flMerge([[flBlob(1,1,.3,.6),(c,x,y)=>c.set(any(['#3f6a3a','#4f7a3e','#5a8a4a'])).multiplyScalar(.85+y*.2)]]),flMat({}),BP.length,(o,i)=>{o.position.set(BP[i][0],.2,BP[i][1]);o.scale.set(rr(1.2,2.4),rr(.6,1),rr(1.2,2.4))},true));
  w.petalsT=pts(160,()=>{const a=rnd()*TAU;return[Math.cos(a)*RX*rr(.7,.95),rr(.5,7),Math.sin(a)*RZ*rr(.7,.95)+CZ,any(['#ffd0e4','#f2a6c8','#ffffff'])]},.5,{opacity:.85,blending:THREE.NormalBlending});s.add(w.petalsT)}
 // a Vila da Raiz: casas-tronco em volta do pátio, pontes de corda e lanternas
 const homes=[],smk=[];
 for(let i=0;i<16;i++){const a=lerp(.42,-PI-.42,i/15)+rr(-.05,.05),r=rr(78,104),x=Math.cos(a)*r,z=-26+Math.sin(a)*r,R=rr(2.6,3.8),Hh=rr(7,11),y=stH(x,z);
  const H=vlHouse(w,s,{p:[x,y,z],look:[0,y,-6],R,H:Hh,roof:i%3===0?'cap':i%3===1?'thatch':'leaf',deck:i%3!==2});homes.push(H);if(H.chim)smk.push(H.chim);
  if(i%2===0){const d=V(-x,0,-26-z).normalize(),sd=V(-d.z,0,d.x),yp=V(x,0,z).addScaledVector(sd,R*2.6+2.8);vlYard(s,[yp.x,stH(yp.x,yp.z),yp.z],Math.atan2(d.x,d.z),['lenha','horta','varal','barris'][(i/2)%4])}}
 for(let i=0;i<15;i+=3){const A=homes[i],B=homes[i+1],pa=A.g.position,pb=B.g.position,d=pb.clone().sub(pa).setY(0).normalize();vlBridge(s,V(pa.x+d.x*A.deckR,pa.y+A.deckY+.12,pa.z+d.z*A.deckR),V(pb.x-d.x*B.deckR,pb.y+B.deckY+.12,pb.z-d.z*B.deckR),{lights:true})}
 // a vila fora do muro: praça do Giro, casas grandes de madeira (a dos Fuujin é a maior), moinho no rio e o Jardim da Devolução
 const VX={praca:[-28,84],fuujin:[-60,92],moinho:[-100,106],t3:[-16,116],devol:[-64,46]};w.vx=VX;
 const casa=stTimber(w,s,...VX.fuujin,1,'FUUJIN',[-28,80]),moinho=vlMoinho(w,s),t3=stTimber(w,s,...VX.t3,.7,null,[-24,84]);w.vxh={casa,moinho,t3};[casa,t3].forEach(g=>smk.push(g.userData.chim));
 // ruelas de terra: do começo da estrada até a praça, e da praça até cada casa, o moinho, a ponte e o jardim
 const LN=[[[1,60],[-6,68],[-17,77],[-28,84]],[[-28,84],[-38,88],[-49,89]],[[-28,84],[-45,98],[-66,104],[-92,102]],[[-28,84],[-22,98],[-17.6,108.6]],[[-17,77],[-40,62],[-58,50]],[[-28,84],[-31,104],[-32.5,122],[-31.5,134]],
  [[9,73],[34,64],[56,44],[60,8],[55,-30],[36,-62],[0,-78],[-36,-62],[-55,-30],[-60,6],[-58,30],[-49,56]]],LP=[];w._ring=LN[LN.length-1];
 LN.forEach((L,i)=>{vlPath(s,L,i?1.8:2.6,stH);const cv=new THREE.CatmullRomCurve3(L.map(([x,z])=>V(x,0,z)));cv.getSpacedPoints(Math.ceil(cv.getLength()/2)).forEach(q=>LP.push(q));
  if(i<2)[.2,.55,.9].forEach((u,k)=>{const q=cv.getPointAt(u),t=cv.getTangentAt(u),sd=k%2?-2.8:2.8,x=q.x-t.z*sd,z=q.z+t.x*sd,g=group(s,[x,stH(x,z),z]),M=vlMats();g.add(mesh(new THREE.CylinderGeometry(.18,.22,1.4,6),M.stone,[0,.7,0]),mesh(new THREE.BoxGeometry(.6,.5,.6),M.stone,[0,1.6,0]),mesh(new THREE.SphereGeometry(.16,8,6),glowM('#ffd27f',2),[0,1.6,0],false),mesh(new THREE.ConeGeometry(.55,.4,4).rotateY(PI/4),M.stone,[0,2.05,0]))})});
 // praça: chão de pedra, bancos e a bacia de Giro
 {const[x,z]=VX.praca,g=group(s,[x,stH(x,z),z]);g.add(mesh(new THREE.CircleGeometry(7.5,40).rotateX(-PI/2),std('#a39d90',{roughness:1,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),[0,.08,0],false));
  g.add(inst(new THREE.BoxGeometry(1,1,1),std('#ffffff',{roughness:.95}),36,(o,i)=>{const a=i/36*TAU;o.position.set(Math.cos(a)*7.6,.1,Math.sin(a)*7.6);o.rotation.y=-a;o.scale.set(.5,.2,1.4);return any(['#8d877e','#7d776f','#9a948a'])}));
  const bs=group(g);bs.add(mesh(new THREE.CylinderGeometry(2.4,2.6,.6,24),std('#8d8a84'),[0,.3,0]),mesh(new THREE.CylinderGeometry(2,1.2,.4,24),std('#3a4660',{metalness:.4}),[0,.62,0]));w.vxBasin=bs;
  [[-5.6,2.6,.5],[5,-3.6,2.5]].forEach(([a,b,r])=>{const bn=group(g,[a,0,b],r);bn.add(mesh(new THREE.BoxGeometry(2.4,.12,.6),std('#7a5232'),[0,.5,0]),mesh(new THREE.BoxGeometry(.3,.45,.5),vlMats().stone,[-.9,.22,0]),mesh(new THREE.BoxGeometry(.3,.45,.5),vlMats().stone,[.9,.22,0]))})}
 // Jardim da Devolução
 {const[x,z]=VX.devol,g=group(s,[x,stH(x,z),z]);g.add(inst(new THREE.ConeGeometry(.3,1,5),std('#ffffff'),40,(o,i)=>{const a=rnd()*TAU,d=rr(1,5);o.position.set(Math.cos(a)*d,.5,Math.sin(a)*d);o.scale.set(1,rr(.8,2),1);return any(['#e7a6c2','#9fe6ff','#ffe08a','#c6a8ff'])}));w.vxDevol=g}
 // o rio: espelho d'água em faixa, a roda do moinho e uma ponte de tábuas em arco
 {const P=RIV.P.filter(p=>p.x>-276),pos=[],idx=[],HW=10;P.forEach((q,i)=>{const n=P[Math.min(i+1,P.length-1)],m=P[Math.max(i-1,0)],t=n.clone().sub(m).setY(0).normalize(),y=q.x>-232?-.3:lerp(-.3,-2.85,clamp((-232-q.x)/40,0,1));[-1,1].forEach(sd=>pos.push(q.x-t.z*HW*sd,y,q.z+t.x*HW*sd));if(i){const a=(i-1)*2;idx.push(a,a+2,a+1,a+1,a+2,a+3)}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const rv=mesh(g,waterMat('#3f8fa8',{side:THREE.DoubleSide}),null,false);rv.receiveShadow=true;s.add(rv);w.water.push(rv.material);s.add(mesh(new THREE.CircleGeometry(10.4,36).rotateX(-PI/2),rv.material,[P[0].x,-.3,P[0].z],false));
  const at=(x,z)=>{let k=0;P.forEach((q,i)=>{if(Math.hypot(q.x-x,q.z-z)<Math.hypot(P[k].x-x,P[k].z-z))k=i});const t=P[Math.min(k+1,P.length-1)].clone().sub(P[Math.max(k-1,0)]).setY(0).normalize();return{q:P[k],n:V(-t.z,0,t.x)}};
  {const{q,n}=at(-40,148),bg=group(s,[q.x,0,q.z]);bg.rotation.y=Math.atan2(n.x,n.z);const pl=std('#8a6a48',{roughness:.9}),dk=std('#5a3a28');for(let k=0;k<=28;k++){const u=k/28-.5,b=mesh(new THREE.BoxGeometry(2.8,.16,.95),pl,[0,1.7*Math.cos(u*PI)-.25,u*27]);b.rotation.x=-Math.sin(u*PI)*.19;bg.add(b)}
   [-1.35,1.35].forEach(x=>{bg.add(tube([...Array(11)].map((_,k)=>{const u=k/10-.5;return[x,1.7*Math.cos(u*PI)+.65,u*26]}),.06,dk,24));for(let k=0;k<=6;k++){const u=k/6-.5;bg.add(mesh(new THREE.BoxGeometry(.14,.95,.14),dk,[x,1.7*Math.cos(u*PI)+.2,u*26]))}})}}
 if(o.vila){pick(w,casa,'go-casa');door(w,'casa',anchor(casa,0,14.5,0),{name:'Casa da família Fuujin'});
  hot(w,{id:'casas',name:'Casas de madeira',at:anchor(t3,0,15,0),cam:[-12,7,24],lore:'casas',near:160});
  pick(w,w.vxBasin,'giros-vila');hot(w,{id:'giros-vila',name:'Bacia de Giro da praça',at:[VX.praca[0],4,VX.praca[1]],cam:[8,6,10],lore:'giros',near:140,acts:[{l:'Ir à Arena dos Giros',f:()=>go('giros')}]});
  pick(w,w.vxDevol,'devolucao');hot(w,{id:'devolucao',name:'Jardim da Devolução',at:[VX.devol[0],4,VX.devol[1]],cam:[8,8,12],lore:'devolucao',near:140});
  pick(w,moinho,'moinho');hot(w,{id:'moinho',name:'Moinho do rio',at:anchor(moinho,0,13,0),cam:[16,9,22],near:160,info:{t:'Moinho do rio',sub:'A roda que gira o dia inteiro',cat:'Lugares',body:'<p>Uma casa de pedra e madeira com a parede dos fundos dentro do rio que desce dos morros ao sul. A roda de pás gira com a correnteza e move a mó que faz a farinha da vila; o moleiro leva os sacos até a carroça e, do outro lado da ruela, o lenhador racha a lenha que aquece as casas no inverno.</p>',rel:['vila-raiz','casas']}})}
 // bairros novos, ofícios e casas em vários estilos (js/vila.js)
 w._smkExtra=[];const BXR=vlBairros(w,s,o,homes);w._smkExtra.forEach(p=>smk.push(p));
 w.smk=vlSmoke(s,smk);
 faVila(w,s);
 // floresta em volta (folhosas perto, coníferas longe), sem cobrir a estrada nem a vila
 const CLR=[[...VX.praca,11],[...VX.fuujin,17],[...VX.moinho,13],[...VX.t3,12],[...VX.devol,9],...BXR.clr];BXR.lp.forEach(L=>{const cv=new THREE.CatmullRomCurve3(L.map(([x,z])=>V(x,0,z)));cv.getSpacedPoints(Math.ceil(cv.getLength()/2)).forEach(q=>LP.push(q))});
 const near=(x,z,r)=>{for(const h of homes){if(Math.hypot(x-h.g.position.x,z-h.g.position.z)<r)return true}for(const[a,b,c]of CLR){if(Math.hypot(x-a,z-b)<c+r)return true}for(const q of LP){if(Math.hypot(x-q.x,z-q.z)<r+1.5)return true}if(rivD(x,z)<r+10)return true;const u=w.road;for(let k=0;k<=40;k++){const q=u.getPointAt(k/40);if(Math.hypot(x-q.x,z-q.z)<r+3)return true}return false};
 const T=[0,1,2].map(()=>flTree({h:rr(11,16),r:.6,br:5,brL:5,brUp:.5,leaf:[any(['#2f6b4a','#3a7a4a','#2a5f40']),'#5a9a5a'],cr:3.6,cl:3,bark:'#4a3528',bark2:'#2e2018'}));const P=[];
 for(let i=0;i<12000&&P.length<900;i++){const a=rnd()*TAU,r=rr(104,430),x=Math.cos(a)*r,z=-10+Math.sin(a)*r,h=stH(x,z);if(h<1||near(x,z,9))continue;P.push([x,h,z])}
 T.forEach((G,j)=>{const Q=P.filter((_,i)=>i%3===j);s.add(flInst(G,flMat({bend:.0006,sp:.8}),Q.length,(o,i)=>{const[x,h,z]=Q[i];o.position.set(x,h-.4,z);o.rotation.y=rnd()*TAU;o.scale.setScalar(rr(.8,1.4))},true))});
 const F=[];for(let i=0;i<9000&&F.length<1600;i++){const a=rnd()*TAU,r=rr(380,1000),x=Math.cos(a)*r,z=-10+Math.sin(a)*r,h=stH(x,z);if(h<1.5||near(x,z,14))continue;F.push([x,h,z])}
 s.add(inst(new THREE.ConeGeometry(1,1,7),std('#ffffff',{flatShading:true}),F.length,(o,i)=>{const[x,h,z]=F[i],sz=rr(6,12);o.position.set(x,h+sz*1.4,z);o.scale.set(sz,sz*3,sz);return any(['#1f3a2a','#24402e','#2a4a34','#2f5238'])},false));
 // capim que balança com o vento, entre a mureta do templo, as casas e a beira do rio
 {const Q=[];for(let i=0;i<16000&&Q.length<1500;i++){const a=rnd()*TAU,r=rr(20,150),x=Math.cos(a)*r*1.1-20,z=20+Math.sin(a)*r;if((x/49)**2+((z-6)/65)**2<1)continue;if(Math.hypot(x,z+10)>150||near(x,z,4))continue;Q.push([x,stH(x,z),z])}
  s.add(flInst(flMerge(flGrass(9,1.1,'#3f6a2a','#9acb5a',{sp:.5})),flMat({bend:.25,ds:true}),Q.length,(o,i)=>{o.position.set(...Q[i]);o.rotation.y=rnd()*TAU;o.scale.setScalar(rr(.7,1.4))},false))}
 // horizonte: Nova Arcádia a leste-nordeste, com a Torre de Pesquisa, e as montanhas a nordeste
 const C0=V(640,0,-450);{const g=group(s,[C0.x,stH(C0.x,C0.z)-2,C0.z]);g.scale.setScalar(.62);const st=std('#e8eef2',{roughness:.6}),gr=std('#5f9c4b',{roughness:1}),wn=winMat('#cfe0ea','#ffd9a0',1.6);w.win.push(wn);
  g.add(mesh(new THREE.CylinderGeometry(150,170,14,40),std('#6f8a5e'),[0,4,0],false));
  for(let i=0;i<30;i++){const a=rnd()*TAU,r=rr(25,130),x=Math.cos(a)*r,z=Math.sin(a)*r,h=rr(28,95),R=rr(6,12);g.add(mesh(new THREE.CylinderGeometry(R*.8,R,h,12),i%3?st:wn,[x,11+h/2,z],false));for(let y=16;y<h;y+=14)g.add(mesh(new THREE.TorusGeometry(R*.95,1.4,6,16).rotateX(PI/2),gr,[x,11+y,z],false))}
  g.add(mesh(new THREE.SphereGeometry(42,32,16,0,TAU,0,PI/2),std('#1d2a4a',{metalness:.4,roughness:.3}),[-20,11,30],false));
  const tw=group(g,[60,11,-40]);tw.add(mesh(new THREE.CylinderGeometry(9,16,260,16),st,[0,130,0],false));for(let k=0;k<7;k++){const y=40+k*30,lf=mesh(new THREE.BoxGeometry(70-k*5,3,22),gr,[0,y,0],false);lf.rotation.y=k*1.1;tw.add(lf)}
  w.beacon=mesh(new THREE.SphereGeometry(12,20,14),glowM('#ff7ad9',2),[0,272,0],false);tw.add(w.beacon);
  const ring=mesh(new THREE.TorusGeometry(110,1.6,6,80).rotateX(PI/2),glowM('#7fd8ff',1),[0,36,0],false);g.add(ring);w.cring=ring;
  door(w,'arcadia',anchor(g,0,90,0),{name:'Nova Arcádia (a leste)',verb:'Ir'})}
 s.add(inst(new THREE.ConeGeometry(1,1,6),std('#6a7f74',{flatShading:true}),7,(o,i)=>{const a=-.72+rr(-.3,.3),r=rr(1050,1300);o.position.set(Math.cos(a)*r,0,Math.sin(a)*r);const sz=rr(220,320);o.scale.set(sz,rr(130,210),sz);o.position.y=o.scale.y/2-20},false));
 w.envUp=(dt,now)=>{{const p=w.petalsT.geometry.attributes.position;for(let i=0;i<p.count;i++){let y=p.getY(i)-dt*.5;if(y<.1)y=7;p.setY(i,y);p.setX(i,p.getX(i)+Math.sin(now*.6+i)*dt*.3)}p.needsUpdate=true}w.beacon.material.emissiveIntensity=1.4+Math.sin(now*1.6)*.8;w.cring.material.emissiveIntensity=.5+(w.rig?w.rig.night:0)*1.6}}
EL.def('santuario',{title:'Templo do Ciclo',parent:'vila',kana:'じゅんかんどう',sub:'Junkan-dō, o Caminho do Ciclo',desc:'O pátio sagrado aos pés da Árvore-Avó, no meio da Vila da Raiz, na floresta a oeste da capital. As casas-tronco da vila cercam o pátio; a estrada que sai do Portal da Espiral leva a Nova Arcádia, cujas torres aparecem a leste por cima das árvores. Use os botões de baixo para ver o Primeiro Sopro de cada Face ou o Rito do Chamado.',lore:'templo',seed:71,
build(w){const s=w.scene;s.fog=new THREE.Fog('#13213f',180,1250);w.min=8;w.max=340;w.home={p:[-96,52,128],t:[8,12,-14]};w.polar=[.12,PI*.48];w.bloom=.7;w.bound=[0,0,80];w.water=[];
 const rig=skyRig(w,{R:2200,shadow:95,D:300,ground:'#2f4a2a'});const amb={intensity:0};
 stEnv(w,s);
 const sun=new THREE.DirectionalLight(0xffc88a,0);sun.position.set(60,18,40);s.add(sun);const warm=new THREE.PointLight(0xffb36b,0,50,2);warm.position.set(0,5,8);s.add(warm);
 stTemplo(w,s);
 // a saída para a vila fica na placa, logo depois do Portal da Espiral
 door(w,'vila',[10,7.4,68],{name:'Vila da Raiz',verb:'Sair para',opt:{portal:1},near:400});
 // criaturas da floresta
 w.beasts=[['Chifre-Duplo','#a8865a',[-38,0,-6]],['Lebre-de-Geada','#e8e4dc',[36,0,-4]],['Chifre-Duplo','#8a6a48',[38,0,34]]].map(([n,c,p],k)=>{const cr=fauna(n,c);cr.g.scale.setScalar(k===1?.6:.62);cr.g.position.set(...p);s.add(cr.g);return{cr,home:V(...p),tgt:null,ph:k*2}});
 // fiéis no pátio (somem durante os ritos, para que só a cena do rito fique na tela)
 const fiel=stCrew(w,s);w.crew=fiel;
 hot(w,{id:'gente',name:'Gente do templo',at:[13,5,27],cam:[10,7,16],near:90,info:{t:'Gente do templo',sub:'Quem cuida do pátio e quem passa por ele',cat:'Religião',body:'<p>Os <b>Aprendizes</b> varrem o caminho de pedra e acendem as lanternas; um <b>Ouvinte</b> recebe quem chega no Portal e outro reza no Pavilhão do Sopro e limpa os sete Assentos. Gente da vila cuida dos canteiros e alimenta as carpas, e os mais velhos passam a tarde no banco do Muro dos Chegados.</p><p>Quem vem rezar entra pelo Portal da Espiral, lava as mãos na Bacia do Orvalho e escolhe aonde ir, a mesa das promessas, o pavilhão, as raízes da Árvore-Avó, o Muro ou o lago. Sai pelo mesmo Portal.</p>',rel:['clero','templo','acolhida']}});
 // atores dos ritos: roupas que dizem quem é quem e um nome flutuante
 const actor=(o,name)=>{const f=npcDress(pessoa(o),o);f.visible=false;f.userData.name=name;s.add(f);return f};
 const A={ouv:actor({c:'#efe8d8',hc:'#c9c4bc',robe:1,stole:'#7fd8ff'},'Ouvinte'),mae:actor({c:'#a8323e'},'Mãe'),pai:actor({c:'#2f5f9a'},'Pai'),avo:actor({c:'#6a4aa8',hc:'#d9d4cc',robe:1},'Avó'),
  cand:actor({c:'#e8dcc0',stole:'#ffffff'},'Quem foi chamado'),sumo:actor({c:'#f4f1ea',hc:'#e8e4dc',robe:1,stole:'#ffd36b',sc:1.06},'Sumo-Ouvinte'),gen1:actor({c:'#3a3a48',band:'#c8a670'},'General'),gen2:actor({c:'#4f6f3f',band:'#c8a670'},'General')};w.actors=A;
 const place=(f,x,z,face)=>{f.visible=true;f.position.set(x,0,z);f.userData.tgt=V(x,0,z);f.userData.kT=0;f.userData.k=0;f.userData.armT=0;f.userData.sp=2.2;if(face!=null){f.rotation.y=face;f.userData.face=face}};
 // cada passo começa com todos na marca do passo anterior (mesmo se alguém pulou o passo)
 const to=(f,x,z,face)=>{const u=f.userData;if(u.tgt&&f.position.distanceTo(u.tgt)>.8)f.position.copy(u.tgt);u.tgt=V(x,0,z);u.face=face};
 // efeitos dos ritos
 const STONE=V(0,0,10);
 w.fxp=pts(700,()=>[0,0,0,'#ffffff'],1.2,{opacity:0});s.add(w.fxp);w.fxv=[];for(let i=0;i<700;i++)w.fxv.push([rnd()*TAU,rr(1,14),rr(0,12),rnd()]);
 w.roots=[];for(let k=0;k<10;k++){const a=k/10*TAU+.2,L=rr(8,11);const r=tube([[Math.cos(a)*3,-.3,Math.sin(a)*3],[Math.cos(a)*4.6,.75,Math.sin(a)*4.6],[Math.cos(a+.15)*L*.72,.45,Math.sin(a+.15)*L*.72],[Math.cos(a+.25)*L,-.6,Math.sin(a+.25)*L]],.24,std('#6b4a32',{emissive:'#ffb35a',emissiveIntensity:0}),24);r.position.copy(STONE);r.scale.y=.001;s.add(r);w.roots.push(r)}
 // veios de luz que correm pelo chão (Raiz)
 const veinM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uT:FL_T,uP:{value:0}},vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float uT,uP;varying vec2 vU;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){vec2 p=(vU-.5)*2.;float r=length(p),a=atan(p.y,p.x);float w=n(vec2(a*3.,r*4.))*2.;float l=1.-smoothstep(0.,.06,abs(sin(a*9.+w+r*2.)));l*=1.-smoothstep(.0,.05,abs(fract(r*3.-uT*.4)-.5)-.38);float front=smoothstep(uP+.02,uP-.1,r);float a2=l*front*(1.-r)*1.6*step(.08,uP);gl_FragColor=vec4(vec3(1.,.72,.35)*a2,a2);}'});
 const vein=mesh(new THREE.PlaneGeometry(34,34).rotateX(-PI/2),veinM,[STONE.x,.08,STONE.z],false);s.add(vein);
 const sprout=new THREE.InstancedMesh(flMerge([[flBlob(.35,1,.3,1.4),(c,x,y)=>c.set('#6fbf5a').lerp(C('#c8ff8a'),clamp(y+.3,0,1))]]),flMat({gi:.6}),60);sprout.frustumCulled=false;s.add(sprout);const SP=[...Array(60)].map(()=>{const a=rnd()*TAU,r=rr(3,13);return[STONE.x+Math.cos(a)*r,STONE.z+Math.sin(a)*r,rr(.6,1.4),rnd()]});
 // névoa que desce (Véu)
 const mists=[[.7,60,3],[1.9,48,2.4],[3.4,70,2]].map(([y,R,sc])=>{const m=mesh(new THREE.PlaneGeometry(R,R).rotateX(-PI/2),ilMist(R,'#e8f0ff',0,sc),[STONE.x,y,STONE.z],false);s.add(m);return m});
 // fitas de vento (Centelha)
 const gT=canvasTex(128,8,(c,W,H)=>{const g=c.createLinearGradient(0,0,W,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.6,'rgba(255,250,220,.95)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,W,H)});
 const ribbons=[...Array(16)].map((_,k)=>{const m=mesh(new THREE.PlaneGeometry(7,.5),new THREE.MeshBasicMaterial({map:gT,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}),null,false);m.userData={a:k/16*TAU,r:rr(3,9),y:rr(.5,8),sp:rr(1.2,2.4)};s.add(m);return m});
 // coluna de luz e ondas no chão (primeiro choro e resposta do assento)
 const pillar=mesh(new THREE.CylinderGeometry(.8,1.1,46,24,1,true),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{uO:{value:0},uC:{value:C('#fff2c0')},uT:FL_T},vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float uO,uT;uniform vec3 uC;varying vec2 vU;void main(){float a=pow(1.-vU.y,2.2)*(.7+.3*sin(vU.y*40.-uT*6.))*uO;gl_FragColor=vec4(uC*a,a);}'}),[STONE.x,23,STONE.z],false);s.add(pillar);
 const waves=[...Array(4)].map(()=>{const m=mesh(new THREE.RingGeometry(.92,1,72).rotateX(-PI/2),addM('#fff2c0',0,{side:THREE.DoubleSide}),[0,.12,0],false);m.userData={t:9,d:2,R:14};s.add(m);return m});let wi=0;
 const wave=(p,col,R=16,d=2.2)=>{const m=waves[wi++%waves.length];m.position.set(p.x,.12,p.z);m.material.color.set(col);m.userData={t:0,d,R}};
 // pegadas de luz (Chamado)
 const STEPS=pts(60,()=>[0,-99,0,'#fff2c0'],.9,{opacity:.9});s.add(STEPS);let stI=0,lastSt=null;
 // anel que marca onde olhar
 const focus=mesh(new THREE.RingGeometry(2.4,2.8,64).rotateX(-PI/2),addM('#e2c07a',0,{side:THREE.DoubleSide}),[0,.1,0],false);s.add(focus);
 const riteFill=new THREE.HemisphereLight('#a9c2ff','#4a3a2a',0);s.add(riteFill);
 // onde a câmera do rito não pode entrar: pavilhão, estelas, casa, tronco da Árvore-Avó
 const OBST=[[-8,2,3.4],[10,38,2.6],[-9,22,2.4],[24,14,7],[0,-26,13.5],[-26.2,10.6,3]];
 const camBlocked=p=>(Math.abs(p.x)<7.8&&p.z>2.2&&p.z<17.8&&p.y<14.4)||OBST.some(([x,z,r])=>Math.hypot(p.x-x,p.z-z)<r&&p.y<(r>10?62:8));
 const FX={face:null,roots:0,warm:0,fog:0,dawn:0,glow:0,wind:0,beasts:null,seat:-1};const fx={roots:0,warm:0,fog:0,dawn:0,glow:0,wind:0};w.FX=FX;
 const reset=()=>{w.babyStone=false;Object.assign(FX,{face:null,roots:0,warm:0,fog:0,dawn:0,glow:0,wind:0,beasts:null,seat:-1});Object.values(A).forEach(f=>f.visible=false);w.baby.visible=false;w.beasts.forEach(b=>b.tgt=null);
  const P=STEPS.geometry.attributes.position;for(let i=0;i<P.count;i++)P.setY(i,-99);P.needsUpdate=true;lastSt=null;waves.forEach(m=>m.userData.t=9)};
 const SOPRO={raiz:['Raiz','As raízes saem da terra em volta da pedra, veios de luz quente correm pelo chão, brotos nascem no cascalho e os animais da floresta se aproximam sem medo.'],veu:['Véu','A névoa desce de repente e cobre o pátio até a cintura, os pássaros se calam e vagalumes azuis acendem em pleno amanhecer.'],centelha:['Centelha','O vento muda de direção várias vezes, fitas de ar riscam o pátio e faíscas de luz giram em espiral em volta da pedra.']};
 const soproSteps=(face)=>[
  {t:'A chegada',b:'No sétimo dia, antes do amanhecer, a <b>família</b> atravessa o Portal da Espiral em silêncio. A <b>Mãe</b> leva o bebê enrolado em fibra de folha; o <b>Ouvinte</b> espera no caminho de lanternas.',d:9,cam:[[-11,4.2,27],[0,2.2,42]],f:[0,34],on:()=>{reset();place(A.mae,-1,50,PI);place(A.pai,1.4,51,PI);place(A.avo,0,53,PI);place(A.ouv,-5,26,0);w.baby.visible=true;to(A.mae,-1,30,PI);to(A.pai,1.4,31,PI);to(A.avo,0,33,PI)}},
  {t:'O orvalho',b:'Na Bacia do Orvalho, o <b>Ouvinte</b> molha os pés do bebê com a água que escorre das folhas da Árvore-Avó. Ninguém fala.',d:7,cam:[[-18,4.2,33],[-6.8,1.7,24.6]],f:[-7,25],on:()=>{to(A.mae,-6.6,25,-2.4);to(A.ouv,-8.6,24.8,PI/2);to(A.pai,-3.4,26.4,-2.2);to(A.avo,-3,29,-2.4);setTimeout(()=>A.ouv.userData.armT=.5,1800)}},
  {t:'A pedra',b:'O bebê é deitado na <b>Pedra do Sopro</b>, sob o pavilhão. A família se ajoelha em volta; o Ouvinte fica de pé entre a pedra e a Árvore-Avó.',d:8,cam:[[0,5.2,24],[0,1.3,10]],f:[0,10],on:()=>{A.ouv.userData.armT=0;to(A.ouv,0,6.4,0);to(A.mae,-3.2,13.2,PI*.8);to(A.pai,-3.7,9.4,PI/2);to(A.avo,3.2,13.2,-PI*.8);setTimeout(()=>{w.babyStone=true},2600);setTimeout(()=>[A.mae,A.pai,A.avo].forEach(f=>f.userData.kT=1),4200)}},
  {t:'O silêncio',b:'Todos prendem a respiração junto com o Ouvinte enquanto o céu clareia. É o último sopro que a família oferece à ilha em troca do primeiro sopro do bebê.',d:7,cam:[[-3,3.6,19.5],[0,1.4,10]],f:[0,10],on:()=>{[A.mae,A.pai,A.avo].forEach(f=>f.userData.kT=1);FX.dawn=.5}},
  {t:'A resposta: '+SOPRO[face][0],b:SOPRO[face][1],d:10,cam:[[-17,4.2,31],[0,3.4,10]],f:[0,10],on:()=>{FX.face=face;FX.dawn=.85;wave(STONE,face==='raiz'?'#ffc46b':face==='veu'?'#bfe8ff':'#fff2a8',18,2.6);if(face==='raiz'){FX.roots=1;FX.warm=1;FX.beasts=STONE}if(face==='veu')FX.fog=1;if(face==='centelha')FX.wind=1}},
  {t:'O primeiro choro',b:'O bebê respira fundo e chora. O <b>Ouvinte</b> ergue as mãos e diz, <b>"A ilha te ouviu."</b> A família recebe uma pedra gravada com a Face, a primeira Pedra de Promessa da criança.',d:9,cam:[[-15,7.5,31],[0,2.6,10]],f:[0,10],on:()=>{FX.glow=1;FX.dawn=1;wave(STONE,'#ffffff',22,2);setTimeout(()=>wave(STONE,'#fff2c0',14,1.6),500);A.ouv.userData.armT=1;[A.mae,A.pai,A.avo].forEach(f=>f.userData.kT=0)}}];
 const chamSteps=()=>{const k=Math.max(0,EL.occ.findIndex(o=>!o));const sp=w.seatPos[k],n=SEATS[k][0],col=SEATS[k][1];const wp=w.seatPos.map(p=>{const d=p.clone().sub(V(0,0,-26)).normalize();return p.clone().add(d.multiplyScalar(3.4))});
  // câmeras do lado de fora do arco de assentos (nunca atrás do pavilhão): dist para fora, altura, desvio lateral
  const out=(p,dist,h,side)=>{const d=p.clone().sub(V(0,0,-26)).setY(0).normalize(),f=sd=>[p.x+d.x*dist-d.z*sd,h,p.z+d.z*dist+d.x*sd];for(;dist>5;dist-=1){const a=f(side),c=f(-side);if(!camBlocked(V(...a)))return a;if(!camBlocked(V(...c)))return c}return f(side)};return[
  {t:'A vigília',b:'Numa noite sem lua, <b>quem mostrou os sinais do Chamado</b> passa a noite sozinho diante dos sete Assentos, ajoelhado, sem comer e sem falar.',d:8,cam:[[10,4,3],[0,1.2,-2]],f:[0,-1],on:()=>{reset();place(A.cand,0,-1,PI);A.cand.userData.kT=1}},
  {t:'A caminhada',b:'Antes do amanhecer, a pessoa anda descalça pelas raízes da Árvore-Avó, de assento em assento, e para diante de cada um. Os passos ficam marcados de luz.',d:11,cam:[[0,25,14],[0,0,-14]],f:[0,-12],on:()=>{A.cand.userData.kT=0;A.cand.userData.sp=4;w.path=wp.slice(0,k+1)}},
  {t:'A resposta',b:`Diante do <b>Assento ${ART[k]} ${n}</b>, a pedra acende com a cor dele e um feixe de luz sobe. As raízes se movem e as criaturas da floresta se aproximam e se curvam.`,d:9,cam:[out(sp,11,4.5,4),[sp.x,2.6,sp.z]],f:[sp.x,sp.z],on:()=>{w.path=null;A.cand.userData.sp=2.2;to(A.cand,wp[k].x,wp[k].z);FX.seat=k;FX.beasts=sp;FX.warm=.6;wave(sp,col,16,2.4)}},
  {t:'O reconhecimento',b:'O <b>Sumo-Ouvinte</b> se aproxima e diz, <b>"A ilha te reconhece."</b> Os <b>Generais</b> presentes se ajoelham.',d:9,cam:[out(sp,12,4.6,-5),[wp[k].x,1.6,wp[k].z]],f:[wp[k].x*.8,wp[k].z+3],on:()=>{place(A.sumo,0,12,PI);place(A.gen1,-3,14,PI);place(A.gen2,3,14,PI);to(A.sumo,wp[k].x*.7,wp[k].z+3);to(A.gen1,wp[k].x*.7-2.4,wp[k].z+5.4);to(A.gen2,wp[k].x*.7+2.4,wp[k].z+5.4);setTimeout(()=>{A.gen1.userData.kT=1;A.gen2.userData.kT=1;A.sumo.userData.armT=.7},3600)}},
  {t:'A primeira escuta',b:'O novo Guardião senta no assento até o sol nascer. Muitos dizem que é ali que sentem a ilha inteira pela primeira vez. (Demonstração. Ao fim do rito, o assento volta ao estado real.)',d:9,cam:[out(sp,14,6.5,1),[sp.x,3.4,sp.z]],f:[sp.x,sp.z],on:()=>{to(A.cand,sp.x,sp.z+1.6);A.cand.userData.kT=.7;FX.dawn=1;wave(sp,col,24,2.8)}}]};
 // tocador de ritos: legenda embaixo, câmera em plano fixo com giro lento
 w.rite=null;const bar=stRiteBar();
 const keepH=()=>{if(w.saveH==null)w.saveH=EL.auto||EL.lua?null:EL.hour},backH=()=>{if(w.saveH!=null){EL.hour=w.saveH;w.saveH=null;clockUI()}};
 const endUI=()=>{bar.hide();document.body.classList.remove('rite-on');controls.enabled=true;fly&&fly.lock&&(fly=null)};
 const stopRite=()=>{w.rite=null;w.path=null;reset();backH();endUI();goHome()};
 const step=()=>{const R=w.rite;if(!R)return;R.i++;R.el=0;R.paused=false;
  if(R.i>=R.steps.length){bar.end(R.title,[{l:'Ver de novo',f:R.again},{l:'Ler sobre o rito',f:()=>{const L=R.lore;stopRite();showInfo(L)}},{l:'Encerrar',pr:1,f:stopRite}]);R.done=true;return}
  const st=R.steps[R.i];flyTo(V(...st.cam[0]),V(...st.cam[1]),2.6,null,{lock:true});R.drift=(R.i%2?1:-1)*.025;focus.position.set(st.f[0],.1,st.f[1]);focus.userData.t=0;st.on();
  bar.show(R.title,R.i,R.steps.length,st.t,st.b,[{l:'Pausar',id:'pause',f:()=>{R.paused=!R.paused;bar.paused(R.paused)}},{l:'Próximo passo',pr:1,f:step},{l:'Parar',f:stopRite}])};
 const begin=(r)=>{keepH();closePanel();selId=null;document.body.classList.add('rite-on');controls.enabled=false;w.rite=r;step()};
 const sopro=(face)=>begin({title:'Primeiro Sopro · '+SOPRO[face][0],steps:soproSteps(face),i:-1,lore:'primeiro-sopro',again:()=>sopro(face)});
 const chamado=()=>begin({title:'Rito do Chamado',steps:chamSteps(),i:-1,lore:'chamado',again:chamado});
 w.acts=[{text:'Primeiro Sopro:'},{l:'Raiz',f:()=>sopro('raiz')},{l:'Véu',f:()=>sopro('veu')},{l:'Centelha',f:()=>sopro('centelha')},{l:'Rito do Chamado',icon:'play',f:chamado},{l:'Vista geral',icon:'map',f:()=>{if(w.rite)stopRite();else goHome()}},{l:'No mapa',icon:'map',f:()=>EL.openMap&&EL.openMap()},{l:'Voltar à vila',icon:'up',cls:'gold',f:()=>go('vila',{portal:1})}];
 // vindo da vila, a câmera atravessa o Portal da Espiral
 w.enter=(o={})=>{if(o.portal){camera.position.set(0,7,78);controls.target.set(0,6,30);controls.update();flyTo(V(0,7.5,58),V(0,5,12),3)}};
 w.leave=()=>{if(camera.view&&camera.view.enabled)camera.clearViewOffset();w.rite=null;w.path=null;reset();backH();endUI()};
 w.min=14;w.polar=[.12,PI*.45];
 const cc=new THREE.Color(),tp=V(),TRUNK=V(0,0,-26);
 w.update=(dt,now)=>{fiel.g.visible=!w.rite;if(!w.rite)fiel.update(dt,now);w.tplUp(dt,now,FX.face==='centelha'?Math.sin(now*1.3)*3:.4);w.rune.material.emissiveIntensity=1.2+.5*Math.sin(now*2)+fx.glow*2;
  // rito: tempo do passo, giro lento da câmera e nomes sobre as pessoas
  // durante o rito, o centro da imagem sobe para a área livre acima da legenda
  {const be=w.rite&&document.getElementById('riteBar'),oy=be?Math.round(be.offsetHeight*.5):0;if(oy){if(!camera.view||camera.view.offsetY!==oy||camera.view.fullWidth!==innerWidth||camera.view.fullHeight!==innerHeight){camera.setViewOffset(innerWidth,innerHeight,0,oy,innerWidth,innerHeight)}}else if(camera.view&&camera.view.enabled)camera.clearViewOffset()}
  if(w.rite){const R=w.rite;if(!R.done){if(!R.paused)R.el+=dt;bar.prog(Math.min(1,R.el/R.steps[R.i].d));if(R.el>R.steps[R.i].d)step()}
   if(!fly){const o=camera.position.clone().sub(controls.target);o.applyAxisAngle(V(0,1,0),R.drift*dt);const np=controls.target.clone().add(o);if(camBlocked(np))R.drift=-R.drift;else camera.position.copy(np)}
   bar.tags(Object.values(A).filter(f=>f.visible).map(f=>{tp.copy(f.position);tp.y+=2.5*f.scale.y;tp.project(camera);return{n:f.userData.name,x:(tp.x*.5+.5)*innerWidth,y:(-tp.y*.5+.5)*innerHeight,v:tp.z<1}}))}
  else{bar.tags([]);// a câmera não entra no tronco da Árvore-Avó
   const dx=camera.position.x-TRUNK.x,dz=camera.position.z-TRUNK.z,d=Math.hypot(dx,dz);if(d<13&&camera.position.y<62){const k=13/d;camera.position.x=TRUNK.x+dx*k;camera.position.z=TRUNK.z+dz*k}}
  focus.userData.t=(focus.userData.t||0)+dt;focus.material.opacity=w.rite&&!w.rite.done?Math.max(0,.55-focus.userData.t*.12)*(.7+.3*Math.sin(now*3)):0;
  if(w.path&&w.path.length){const u=A.cand.userData,p=w.path[0];if(!u.tgt||u.tgt.distanceTo(p)>.01)u.tgt=p.clone();if(A.cand.position.distanceTo(p)<.2)w.path.shift()}
  if(A.cand.visible&&(!lastSt||A.cand.position.distanceTo(lastSt)>.9)&&w.path){lastSt=A.cand.position.clone();STEPS.geometry.attributes.position.setXYZ(stI++%60,lastSt.x+(stI%2?.15:-.15),.12,lastSt.z);STEPS.geometry.attributes.position.needsUpdate=true}
  Object.values(A).forEach(f=>{if(f.visible)stepPessoa(f,dt)});
  if(w.baby.visible){if(w.babyStone)w.baby.position.lerp(V(0,1.75,10),Math.min(1,dt*2));else w.baby.position.copy(A.mae.position).add(V(Math.sin(A.mae.rotation.y)*.45,1.25-A.mae.userData.k*.5,Math.cos(A.mae.rotation.y)*.45))}
  w.baby.material.emissiveIntensity=fx.glow*1.6*(.6+.4*Math.sin(now*6));
  ['roots','warm','fog','dawn','glow','wind'].forEach(k=>fx[k]+=(FX[k]-fx[k])*Math.min(1,dt*.9));
  w.roots.forEach((x,i)=>{const tg=sstep(0,1,fx.roots*1.4-i*.05);x.scale.y+=(Math.max(.001,tg)-x.scale.y)*.08;x.material.emissiveIntensity=fx.roots*(.22+.15*Math.sin(now*2+i))});
  veinM.uniforms.uP.value=fx.roots*1.05;{const q=new THREE.Object3D();SP.forEach((p,i)=>{const g=sstep(p[3]*.6,p[3]*.6+.4,fx.roots)*p[2];q.position.set(p[0],0,p[1]);q.scale.set(g,g*(1+Math.sin(now*2+i)*.05),g);q.updateMatrix();sprout.setMatrixAt(i,q.matrix)});sprout.instanceMatrix.needsUpdate=true}
  mists.forEach((m,k)=>{m.material.uniforms.uO.value=fx.fog*(.75-k*.15);m.rotation.y+=dt*.02*(k%2?1:-1)});
  ribbons.forEach(m=>{const u=m.userData,a=u.a+now*u.sp,y=u.y+Math.sin(now*.7+u.a)*1.5;m.position.set(STONE.x+Math.cos(a)*u.r,y,STONE.z+Math.sin(a)*u.r);m.rotation.set(0,-a,Math.sin(now+u.a)*.3);m.material.opacity=fx.wind*.8});
  pillar.material.uniforms.uO.value=fx.glow*.45;pillar.scale.x=pillar.scale.z=1+Math.sin(now*3)*.06;
  waves.forEach(m=>{const u=m.userData;u.t+=dt;const k=u.t/u.d;if(k<1){m.scale.setScalar(.5+k*u.R);m.material.opacity=(1-k)*.85}else m.material.opacity=0});
  warm.intensity=fx.warm*1.3+fx.glow*.7;sun.intensity=fx.dawn*.6;s.fog.near=180-fx.fog*172;s.fog.far=1250-fx.fog*1110;if(w.rite&&w.saveH!=null){EL.hour=5.35+fx.dawn*1.35;clockUI()}riteFill.intensity+=((w.rite?.75-fx.dawn*.35:0)-riteFill.intensity)*Math.min(1,dt*2);if(w.envUp)w.envUp(dt,now);if(w.smk)w.smk(dt,now);
  w.beasts.forEach(b=>{const tg=FX.beasts?FX.beasts.clone().add(b.home.clone().sub(FX.beasts).normalize().multiplyScalar(8.5)):b.home.clone().add(V(Math.sin(now*.2+b.ph)*4,0,Math.cos(now*.17+b.ph)*4));const d=tg.sub(b.cr.g.position);d.y=0;const L=d.length();if(L>.3){b.cr.g.position.addScaledVector(d.normalize(),Math.min(L,dt*(FX.beasts?3:1.2)));b.cr.g.rotation.y=Math.atan2(d.x,d.z)-PI/2}b.cr.anim(now+b.ph,L>.3);b.cr.g.rotation.z=FX.beasts&&L<.4?-.18:0});
  // partículas de cada Face: Raiz = poeira dourada que sobe, Véu = vagalumes azuis na névoa, Centelha = faíscas em espiral
  const r=FX.face,P2=w.fxp.geometry.attributes.position,Cc=w.fxp.geometry.attributes.color;cc.set(r==='centelha'?'#fff2a8':r==='veu'?'#bfe8ff':'#ffc46b');
  for(let i=0;i<700;i++){const v=w.fxv[i];let x,y,z;if(r==='centelha'){const a=v[0]+now*(2+v[3]*2)*(Math.sin(now*.7)>0?1:-1),rad=1.5+((v[2]+now*3)%12)*.55;x=Math.cos(a)*rad;z=10+Math.sin(a)*rad;y=(v[2]+now*3)%12}else if(r==='veu'){x=Math.cos(v[0])*v[1]*1.8+Math.sin(now*.3+i)*1.2;z=10+Math.sin(v[0])*v[1]*1.8;y=.6+v[3]*3.5+Math.sin(now*1.3+i)*.4}else{const yy=(v[2]*.5+now*(.4+v[3]*.6))%6;x=Math.cos(v[0])*v[1]*.9+Math.sin(now+i)*.2;z=10+Math.sin(v[0])*v[1]*.9;y=i%2?-99:yy}P2.array[i*3]=x;P2.array[i*3+1]=y;P2.array[i*3+2]=z;Cc.array[i*3]=cc.r;Cc.array[i*3+1]=cc.g;Cc.array[i*3+2]=cc.b}
  P2.needsUpdate=true;Cc.needsUpdate=true;w.fxp.material.size=r==='veu'?1.4:r==='centelha'?1.1:.75;const blink=r==='veu'?.55+.45*Math.sin(now*4):1;w.fxp.material.opacity+=((r?(r==='veu'?.7*blink:.6):0)-w.fxp.material.opacity)*Math.min(1,dt*3)};
}});
/* legenda dos ritos: passo, texto, progresso e botões; nomes sobre as pessoas */
function stRiteBar(){let el=document.getElementById('riteBar');if(!el){const st=document.createElement('style');st.textContent=`
#riteBar{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);width:min(720px,calc(100vw - 24px));background:rgba(10,16,36,.88);border:1px solid rgba(226,192,122,.45);border-radius:14px;padding:14px 18px 12px;color:#efe8d8;z-index:40;backdrop-filter:blur(6px);box-shadow:0 12px 40px rgba(0,0,0,.45)}
#riteBar .k{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#e2c07a}#riteBar h3{margin:3px 0 5px;font:600 21px Marcellus,serif;color:#fff}#riteBar p{margin:0 0 10px;font-size:14.5px;line-height:1.55;color:#dfe6f2}#riteBar p b{color:#ffe3a8;font-weight:600}
#riteBar .dots{display:flex;gap:6px;margin-bottom:11px}#riteBar .dots i{flex:1;height:4px;border-radius:2px;background:rgba(255,255,255,.14);position:relative;overflow:hidden}#riteBar .dots i.d{background:#e2c07a}#riteBar .dots i b{position:absolute;left:0;top:0;bottom:0;background:#e2c07a;width:0}
#riteBar .bt{display:flex;gap:8px;flex-wrap:wrap}#riteBar button{background:rgba(255,255,255,.06);color:#efe8d8;border:1px solid rgba(226,192,122,.5);border-radius:999px;padding:6px 15px;font:inherit;font-size:13px;cursor:pointer}#riteBar button:hover{background:rgba(226,192,122,.18)}#riteBar button.pr{background:#e2c07a;color:#1a1f33;border-color:#e2c07a}
body.rite-on #acts,body.rite-on #labels,body.rite-on #hint{visibility:hidden!important}
.rtag{position:fixed;left:0;top:0;font-size:11.5px;padding:2px 9px;border-radius:999px;background:rgba(10,16,36,.78);color:#efe8d8;border:1px solid rgba(226,192,122,.35);pointer-events:none;z-index:35;white-space:nowrap;transform:translate(-50%,-100%)}`;document.head.appendChild(st);
  el=document.createElement('div');el.id='riteBar';el.hidden=true;el.setAttribute('role','region');el.setAttribute('aria-live','polite');el.setAttribute('aria-label','Rito em andamento');document.body.appendChild(el)}
 const tg=[];const B={hide(){el.hidden=true;B.tags([])},
  show(title,i,n,t,b,acts){el.hidden=false;el.innerHTML=`<div class="k"></div><h3></h3><p></p><div class="dots">${[...Array(n)].map((_,k)=>`<i class="${k<i?'d':''}">${k===i?'<b></b>':''}</i>`).join('')}</div><div class="bt"></div>`;el.querySelector('.k').textContent=title+' · passo '+(i+1)+' de '+n;el.querySelector('h3').textContent=t;el.querySelector('p').innerHTML=b;B.btns(acts)},
  end(title,acts){el.hidden=false;el.innerHTML='<div class="k"></div><h3>O rito terminou</h3><p>Veja de novo, leia a explicação completa ou volte a explorar o templo.</p><div class="bt"></div>';el.querySelector('.k').textContent=title;B.btns(acts);B.tags([])},
  btns(acts){const bt=el.querySelector('.bt');acts.forEach(a=>{const b=document.createElement('button');b.textContent=a.l;if(a.pr)b.className='pr';if(a.id)b.dataset.id=a.id;b.onclick=a.f;bt.appendChild(b)})},
  paused(p){const b=el.querySelector('[data-id=pause]');if(b)b.textContent=p?'Continuar':'Pausar'},
  prog(k){const b=el.querySelector('.dots b');if(b)b.style.width=(k*100).toFixed(1)+'%'},
  tags(L){while(tg.length<L.length){const d=document.createElement('div');d.className='rtag';document.body.appendChild(d);tg.push(d)}tg.forEach((d,i)=>{const t=L[i];if(!t||!t.v){d.style.display='none';return}d.style.display='block';if(d.textContent!==t.n)d.textContent=t.n;d.style.left=t.x+'px';d.style.top=t.y+'px'})}};return B}

