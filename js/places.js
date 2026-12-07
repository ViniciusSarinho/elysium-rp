/* Lugares da superfície: capital, Conclave, Academia, Vila da Raiz, casa-tronco e Templo do Ciclo. */

EL.occ=[true,true,true,false,false,false,false];try{const s=JSON.parse(localStorage.getItem('elysium-occ'));if(Array.isArray(s)&&s.length===7)EL.occ=s}catch(e){}
EL.saveOcc=()=>{try{localStorage.setItem('elysium-occ',JSON.stringify(EL.occ))}catch(e){}};
const SEATS=[['Maré','#5fd0ff'],['Raiz','#79d49b'],['Véu','#c9a7ff'],['Centelha','#ffd36b'],['Povo','#ff9e7a'],['Profundezas','#ff7a45'],['Âmago','#ffffff']];
const ART=['da','da','do','da','do','das','do'];
const SKIN=['#f0d3b8','#d9a67e','#a8714d','#7a4a30','#f5dcc6'],CLOTH=['#2f5f9a','#a8323e','#e2c07a','#4f6f3f','#6a4aa8','#efe8d8','#3a3a48','#d0567e'];

/* pessoas caminhando em órbitas */
function walkers(par,n,f){const body=new THREE.InstancedMesh(new THREE.CylinderGeometry(.24,.36,1.25,7),std('#ffffff'),n),head=new THREE.InstancedMesh(new THREE.SphereGeometry(.25,10,8),std('#ffffff'),n);
 const d=[];for(let i=0;i<n;i++){d.push(f(i));body.setColorAt(i,C(any(CLOTH)));head.setColorAt(i,C(any(SKIN)))}body.castShadow=true;par.add(body,head);const o=new THREE.Object3D();
 return{update(t){d.forEach((p,i)=>{const a=p.a+t*p.s;const x=p.c[0]+Math.cos(a)*p.r,z=p.c[1]+Math.sin(a)*p.r*(p.e||1);o.position.set(x,(p.y||0)+.62+Math.abs(Math.sin(t*7+i))*.06,z);o.rotation.set(0,-a+(p.s>0?0:PI),0);o.updateMatrix();body.setMatrixAt(i,o.matrix);o.position.y+=.86;o.updateMatrix();head.setMatrixAt(i,o.matrix)});body.instanceMatrix.needsUpdate=true;head.instanceMatrix.needsUpdate=true}}}
/* moldura distante: montanhas e floresta */
function backdrop(s,r,o={}){s.add(inst(new THREE.ConeGeometry(1,1,6),std('#ffffff',{flatShading:true}),o.n||46,(m,i)=>{const a=i/(o.n||46)*TAU+rr(-.05,.05),d=r+rr(0,r*.25),h=rr(o.h0||25,o.h1||60);m.position.set(Math.cos(a)*d,h/2-2,Math.sin(a)*d);m.scale.set(rr(18,32),h,rr(18,32));return any(o.cols||['#4f6f5a','#5d7c66','#6a8a70'])},false))}
function forestRing(s,r0,r1,n,cols){s.add(inst(new THREE.ConeGeometry(1,1,7),std('#ffffff',{flatShading:true}),n,(m,i)=>{const a=rnd()*TAU,d=rr(r0,r1),sz=rr(1.6,3.2);m.position.set(Math.cos(a)*d,sz*1.8,Math.sin(a)*d);m.scale.set(sz,sz*3.6,sz);return any(cols||['#2e6b3f','#25593a','#3c7d45'])}))}
function lampPosts(par,list){const pm=std('#2f3442',{metalness:.5,roughness:.4}),lm=winMat('#fff4d8','#ffd27f',2.2);list.forEach(([x,z])=>{par.add(mesh(new THREE.CylinderGeometry(.08,.12,3.4,6),pm,[x,1.7,z]));par.add(mesh(new THREE.SphereGeometry(.28,10,8),lm,[x,3.5,z],false))});return lm}
function spiralGlyph(r,mat,w=.12){const g=new THREE.Group();for(let k=0;k<3;k++){const p=[];for(let j=0;j<=40;j++){const a=k*TAU/3+j/40*TAU*1.1,q=.1*r+j/40*r;p.push([Math.cos(a)*q,Math.sin(a)*q,0])}g.add(tube(p,w,mat,80))}return g}

/* ================= NOVA ARCÁDIA ================= */
EL.def('arcadia',{title:'Nova Arcádia',parent:'ilha',kana:'ノヴァ・アルカディア',sub:'A capital solarpunk',desc:'O coração da ilha, no planalto central. Jardins em cada andar, trens levitando sobre trilhos cobertos de musgo e a grande cúpula do Conclave. Daqui saem as portas para o Conclave, a Academia Amaranto, a Arena dos Giros, a Torre de Pesquisa e o Poço Central.',lore:'arcadia',seed:21,
build(w){const s=w.scene;s.fog=new THREE.Fog('#cfe8f6',140,620);w.min=18;w.max=150;w.home={p:[0,52,92],t:[0,8,0]};w.polar=[.25,PI*.45];w.bound=[0,0,40];w.water=[];w.bloom=.5;
 const rig=skyRig(w,{R:700,shadow:70,D:200});backdrop(s,260,{h0:40,h1:90});
 groundDisc(s,120,'#86b860','#5f9c4b',{f:.04});
 // praça
 const plaza=new THREE.Mesh(new THREE.CircleGeometry(20,64).rotateX(-PI/2),std('#e3dccb',{roughness:.85}));plaza.position.y=.05;plaza.receiveShadow=true;s.add(plaza);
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
  [[-16,-44],[16,-46],[0,-56]].forEach(([x,z],k)=>{const m=mesh(lg,fm,[x,0,z]);m.scale.setScalar(.8+k*.15);s.add(m)})}
 // anel maglev
 {const R=32;const tr=new THREE.Mesh(new THREE.TorusGeometry(R,.5,8,120),std('#e9e6dc'));tr.rotation.x=PI/2;tr.position.y=7;s.add(tr);const moss=new THREE.Mesh(new THREE.TorusGeometry(R,.55,6,120,TAU),std('#5f9c4b',{roughness:1}));moss.rotation.x=PI/2;moss.position.y=7.35;moss.scale.z=.4;s.add(moss);
  s.add(inst(new THREE.CylinderGeometry(.35,.45,7,8),std('#d9d4c7'),36,(o,i)=>{const a=i/36*TAU;o.position.set(Math.cos(a)*R,3.5,Math.sin(a)*R)}));
  const tm=winMat('#f4f6f8','#ffe7a8',1.6);w.win.push(tm);w.cars=[0,1,2].map(k=>{const c=mesh(new THREE.BoxGeometry(5,1.3,1.6),tm,null);s.add(c);return c});
  pick(w,tr,'maglev');w.trainA=anchor(s,R,10,0)}
 // Academia Amaranto
 {const a=group(s,[34,0,26],-.9);const wm2=std('#f1e9ec');a.add(mesh(new THREE.BoxGeometry(16,7,8),wm2,[0,3.5,0]));a.add(mesh(new THREE.ConeGeometry(9.5,4,4),std('#c9557c'),[0,9,0]).rotateY(PI/4));
  a.add(mesh(new THREE.CylinderGeometry(1.6,2,16,10),wm2,[6,8,2]));const ring=new THREE.Mesh(new THREE.TorusGeometry(2.2,.25,8,40),glowM('#ff6fae',2.2));ring.position.set(6,16.6,2);a.add(ring);w.amaRing=ring;
  a.add(mesh(new THREE.IcosahedronGeometry(3,1),std('#e889ac',{flatShading:true}),[-6,8.4,5]));pick(w,a,'go-academia');door(w,'academia',anchor(a,0,15,0),{cam:[10,10,26]})}
 // Arena dos Giros
 {const g=group(s,[-30,0,28],.7);const prof=[new THREE.Vector2(9,0),new THREE.Vector2(13,5),new THREE.Vector2(13.4,5.6),new THREE.Vector2(12.6,5.6),new THREE.Vector2(9,1.2)];g.add(mesh(new THREE.LatheGeometry(prof,40),std('#cfd3dc',{side:THREE.DoubleSide})));
  g.add(mesh(new THREE.CylinderGeometry(8.8,8.8,.6,40),std('#2c3552',{metalness:.5,roughness:.3}),[0,.3,0]));const lr=new THREE.Mesh(new THREE.TorusGeometry(13,.18,6,60),glowM('#7fd8ff',1.8));lr.rotation.x=PI/2;lr.position.y=5.8;g.add(lr);
  for(let k=0;k<4;k++){const a2=k/4*TAU+.4;g.add(mesh(new THREE.CylinderGeometry(.2,.25,12,6),std('#2f3442'),[Math.cos(a2)*14,6,Math.sin(a2)*14]));g.add(mesh(new THREE.BoxGeometry(1.6,.8,.6),winMat('#fff','#ffffff',2),[Math.cos(a2)*14,12,Math.sin(a2)*14],false))}
  pick(w,g,'go-giros');door(w,'giros',anchor(g,0,13,0),{name:'Arena dos Giros'})}
 // Poço Central
 {const g=group(s,[24,0,-4]);const fr=std('#d7dbe2',{metalness:.4,roughness:.4});for(let k=0;k<4;k++){const a=k/4*TAU+PI/4;g.add(mesh(new THREE.BoxGeometry(.6,30,.6),fr,[Math.cos(a)*3.4,15,Math.sin(a)*3.4]))}
  for(let y=4;y<30;y+=4.5)g.add(mesh(new THREE.TorusGeometry(4.8,.18,6,4),fr,[0,y,0]).rotateX(PI/2));const rim=new THREE.Mesh(new THREE.TorusGeometry(4.6,.5,10,40),glowM('#ff9a5a',1.8));rim.rotation.x=PI/2;rim.position.y=.4;g.add(rim);
  const cab=mesh(new THREE.BoxGeometry(2.6,3.2,2.6),winMat('#e9f6ff','#7fd8ff',2),[0,5,0],false);w.win.push(cab.material);g.add(cab);w.cab=cab;pick(w,g,'go-elevador');door(w,'elevador',anchor(g,0,33,0),{name:'Poço Central',verb:'Descer pelo'})}
 // Torre de Pesquisa (Elisita e Micélio)
 {const g=group(s,[-6,0,40]);g.add(mesh(new THREE.CylinderGeometry(2.4,3.6,18,8),std('#cfd6e2',{metalness:.3,roughness:.35}),[0,9,0]));const cr=mesh(new THREE.OctahedronGeometry(2.4,0),glowM('#ff7ad9',1.8),[0,21.5,0],false);cr.scale.y=1.7;g.add(cr);w.cr=cr;
  pick(w,g,'go-elisita');door(w,'elisita',anchor(g,0,27,0),{name:'Torre de Pesquisa'})}
 // Vieux-Quartier e Pilar dos Giros
 {const g=group(s,[18,0,44]);const vm=winMat('#e6dccb','#ffb75e',1.4);w.win.push(vm);for(let k=0;k<10;k++){const x=rr(-9,9),z=rr(-5,5),h=rr(3,6);const b=group(g,[x,0,z],rr(0,PI));b.add(mesh(new THREE.BoxGeometry(3,h,3),vm,[0,h/2,0]));b.add(mesh(new THREE.ConeGeometry(2.4,1.8,4),std('#39404c'),[0,h+.9,0]).rotateY(PI/4))}
  g.add(mesh(new THREE.CylinderGeometry(.5,.65,7,12),std('#cfc6b4'),[0,3.5,-9]));const gt=mesh(new THREE.ConeGeometry(1.1,1.2,16),std('#d7b35a',{metalness:.55,roughness:.3}),[0,7.6,-9]);gt.rotation.x=PI;g.add(gt);w.pilar=gt;pick(w,g,'vieux');w.vA=anchor(g,0,10,-9)}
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
 w.update=(dt,now)=>{w.people.update(now);w.fallT.offset.y-=dt*1.4;w.sg.rotation.z+=dt*.15;w.hubs.forEach((h,k)=>h.rotation.z=now*(2+k*.3));w.amaRing.rotation.y+=dt;w.cr.rotation.y+=dt*.6;w.pilar.rotation.y+=dt*.8;
  w.cars.forEach((c,k)=>{const a=now*.18-k*.17;c.position.set(Math.cos(a)*32,8.3,Math.sin(a)*32);c.rotation.y=-a});w.cab.position.y=3+(Math.sin(now*.4)*.5+.5)*22;
  const a=now*.04;w.ship.position.set(Math.cos(a)*30,38+Math.sin(now*.5),Math.sin(a)*20);w.ship.rotation.y=-a-PI/2};
}});

/* ================= CONCLAVE (interior) ================= */
/* setor de anel extrudado (degraus, mesas curvas). a0/a1 em radianos; PI/2 aponta para -z */
function annSector(r0,r1,a0,a1,h,mat,y=0){const sh=new THREE.Shape();sh.absarc(0,0,r1,a0,a1,false);sh.absarc(0,0,r0,a1,a0,true);const g=new THREE.ExtrudeGeometry(sh,{depth:h,bevelEnabled:false,curveSegments:48});g.rotateX(-PI/2);g.translate(0,y,0);return mesh(g,mat)}
const polar=(a,r,y=0)=>[Math.cos(a)*r,y,-Math.sin(a)*r];
function hallBanner(title,sub,col){return canvasTex(160,512,(g,W,H)=>{g.fillStyle=col;g.fillRect(0,0,W,H);const gr=g.createLinearGradient(0,0,W,0);gr.addColorStop(0,'rgba(0,0,0,.25)');gr.addColorStop(.5,'rgba(255,255,255,.08)');gr.addColorStop(1,'rgba(0,0,0,.25)');g.fillStyle=gr;g.fillRect(0,0,W,H);
 g.strokeStyle='rgba(255,240,200,.85)';g.lineWidth=5;g.strokeRect(10,10,W-20,H-60);g.beginPath();g.moveTo(0,H-50);g.lineTo(W/2,H);g.lineTo(W,H-50);g.fillStyle='rgba(0,0,0,0)';g.globalCompositeOperation='destination-out';g.fill();g.globalCompositeOperation='source-over';
 g.save();g.translate(W/2,H*.45);g.rotate(-PI/2);g.fillStyle='#fff8e6';g.font='600 40px Marcellus';g.textAlign='center';g.textBaseline='middle';g.fillText(title.toUpperCase(),0,0);g.restore();
 g.fillStyle='rgba(255,248,230,.85)';g.beginPath();g.arc(W/2,72,22,0,TAU);g.fill();g.fillStyle=col;g.beginPath();g.arc(W/2,72,13,0,TAU);g.fill();if(sub){g.fillStyle='#fff8e6';g.font='700 16px Figtree';g.textAlign='center';g.fillText(sub,W/2,H-78)}})}
EL.def('conclave',{title:'O Conclave',parent:'arcadia',kana:'コンクラーヴェ',sub:'Sob a grande cúpula',desc:'O salão de decisões da ilha. No alto do estrado, os sete tronos dos Guardiões (só três acendem); em volta da mesa-holograma, as bancadas dos Generais; na frente, o Sumo-Ouvinte e o Delegado do Japão. O público assiste da galeria.',lore:'conclave',seed:31,
build(w){const s=w.scene;s.background=C('#121a33');s.fog=new THREE.Fog('#121a33',70,160);w.min=8;w.max=30;w.home={p:[0,14,21],t:[0,4,-7]};w.polar=[.2,PI*.48];w.bloom=.75;w.bound=[0,0,14];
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
 hot(w,{id:'galeria',name:'Galeria do Povo',at:polar(-PI/2+.6,R-2,10.5),cam:[6,4,-10],info:{t:'Galeria do Povo',sub:'As sessões são abertas',cat:'Organização',body:'<p>Qualquer elisiano pode subir à galeria e assistir às sessões. Não se aplaude nem se vaia: quem quer se manifestar deixa uma fita da cor do assento que apoia no parapeito. No fim do dia, as fitas são contadas e registradas no Micélio.</p>',rel:['conclave','hierarquia']}});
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
  w.thr.push({em,beam,veil});pick(w,g,'tronos')});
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
 hot(w,{id:'delegado',name:'Delegado do Japão',at:polar(PI/2+1.05+7*step,12.4,4.2),cam:[3,5,9],info:{t:'O Delegado do Japão',sub:'Voz sem voto',cat:'Organização',body:'<p>Elysium é um <b>Território Especial Autônomo</b>. O Japão compartilha a diplomacia e a defesa externa e mantém um Delegado no Conclave, que fala em nome de Tóquio mas não vota.</p><p>Desde o ataque da Liga, a relação ficou mais tensa: Tóquio pressiona por mais presença de heróis profissionais, e a ilha só os aceita na superfície, nunca em Érebo sem a Licença de Descida.</p>',rel:['conclave','ascensao']}});
 hot(w,{id:'hierarquia',name:'Hierarquia',at:[0,1.2,15],cam:[0,9,12],lore:'hierarquia'});
 // porta de entrada
 {const p=polar(-PI/2,R-.3,0);const g=group(s,p);g.lookAt(0,0,0);const ds=new THREE.Shape();ds.moveTo(-2.2,0);ds.lineTo(-2.2,5);ds.absarc(0,5,2.2,PI,0,true);ds.lineTo(2.2,0);g.add(mesh(new THREE.ShapeGeometry(ds),std('#5a3a22',{side:THREE.DoubleSide}),[0,0,.15],false));const fr=new THREE.Mesh(new THREE.TorusGeometry(2.4,.25,6,30,PI),gold);fr.position.set(0,5,.2);g.add(fr)}
 w.acts=[{l:'Vista geral',icon:'map',f:goHome},{l:'Tronos dos Guardiões',f:()=>selectHot('tronos')},{l:'Bancadas dos Generais',f:()=>selectHot('generais')},{l:'Mesa-holograma',f:()=>selectHot('mesa')},{l:'Sair para a praça',icon:'up',cls:'gold',f:()=>go('arcadia')}];
 w.update=(dt,now)=>{w.gal.update(now);w.holo.rotation.y+=dt*.12;w.hrings.forEach((r,k)=>{r.position.y=1.5+((now*.35+k*.5)%1)*2.6;r.material.opacity=1});if(w.ogl)w.ogl.rotation.z+=dt*.4;if(w.jflag)w.jflag.rotation.y=Math.sin(now*1.6)*.2;w.dring.material.emissiveIntensity=1.2+.6*Math.sin(now*2);shafts.forEach((sh,k)=>sh.material.opacity=.05+.025*Math.sin(now*.4+k));
  w.thr.forEach((t,k)=>{const on=EL.occ[k];t.em.emissiveIntensity+=((on?.9+.25*Math.sin(now*2+k):0)-t.em.emissiveIntensity)*.1;t.beam.material.opacity+=((on?.045:0)-t.beam.material.opacity)*.1;t.veil.visible=!on})};
}});

/* ================= ACADEMIA AMARANTO ================= */
EL.def('academia',{title:'Academia Amaranto',parent:'arcadia',kana:'アマラント学院',sub:'Grau não se espera, grau se arranca',desc:'O campus da Academia Amaranto. No pátio, a Amaranteira e os sete pilares dos Graus; em volta, a Grande Biblioteca, os Campos de Individualidade, o Ginásio de Força, as Quadras, o Anfiteatro, o Salão das Lâminas, o Pavilhão da Escuta e, ao longe, o Monte do Silêncio. Use "Passeio pela Academia" para conhecer tudo em sequência.',lore:'academia',seed:41,
build(w){const s=w.scene;s.fog=new THREE.Fog('#cfe8f6',160,620);w.min=14;w.max=190;w.home={p:[0,78,128],t:[0,0,-8]};w.polar=[.22,PI*.46];w.bound=[0,0,70];w.water=[];w.pan=true;w.bloom=.55;
 skyRig(w,{R:700,shadow:110,D:240});backdrop(s,300,{h0:30,h1:80});groundDisc(s,150,'#8cbd66','#6aa552',{f:.04});forestRing(s,104,140,170);
 const pave=std('#e3dccb',{roughness:.85}),plaster=std('#f4eef0'),stone=std('#d9d0be',{roughness:.8}),wood=std('#6b4a32'),roofM=std('#c9557c');
 const path=(x1,z1,x2,z2,wd=4)=>{const L=Math.hypot(x2-x1,z2-z1);const m=new THREE.Mesh(new THREE.PlaneGeometry(L,wd).rotateX(-PI/2),pave);m.position.set((x1+x2)/2,.06,(z1+z2)/2);m.rotation.y=-Math.atan2(z2-z1,x2-x1);m.receiveShadow=true;s.add(m)};
 const pav=new THREE.Mesh(new THREE.CircleGeometry(17,64).rotateX(-PI/2),pave);pav.position.y=.07;pav.receiveShadow=true;s.add(pav);
 [[0,-46],[46,-40],[62,-14],[-62,-14],[44,48],[-44,48],[-70,-64],[34,12],[-34,12]].forEach(([x,z])=>path(0,0,x,z));
 // prédio principal em U
 const wm=winMat('#f4eef0','#ffd6e6',1.2);w.win.push(wm);
 [[0,-26,32,10,0],[-21,-11,22,9,PI/2],[21,-11,22,9,PI/2]].forEach(([x,z,l,h,r])=>{const g=group(s,[x,0,z],r);g.add(mesh(new THREE.BoxGeometry(l,h,7),wm,[0,h/2,0]));const rf=mesh(new THREE.CylinderGeometry(4.6,4.6,l+1,3),roofM,[0,h+1.2,0]);rf.rotation.z=PI/2;g.add(rf)});
 {const t=group(s,[0,0,-26]);t.add(mesh(new THREE.CylinderGeometry(2.4,3,24,10),wm,[0,12,0]));const ring=new THREE.Mesh(new THREE.TorusGeometry(3,.3,8,40),glowM('#ff6fae',2.4));ring.position.y=25;t.add(ring);w.ring=ring}
 // amaranteira central
 {const t=group(s,[0,0,0]);t.add(mesh(new THREE.CylinderGeometry(.8,1.4,8,8),std('#6b4a3a'),[0,4,0]));[[0,9,0,4.5],[3,8,1,3],[-3,8.5,-1,3.2],[1,11,-2,2.8]].forEach(([x,y,z,r])=>t.add(mesh(new THREE.IcosahedronGeometry(r,1),std('#e05a8a',{flatShading:true}),[x,y,z])));
  const pet=pts(160,()=>[rr(-8,8),rr(0,12),rr(-8,8),'#ff9cc0'],.7,{opacity:.8,blending:THREE.NormalBlending});t.add(pet);w.pet=pet;pick(w,t,'academia');hot(w,{id:'academia',name:'A Amaranteira',at:[0,15,0],cam:[8,4,16],lore:'academia'})}
 // sete pilares com cordões dos Graus
 const GR=[['I · Semente','#f4f4f4'],['II · Raiz','#8a5a3a'],['III · Caule','#5faa5a'],['IV · Ramo','#3f7fd8'],['V · Copa','#c9d0da'],['VI · Flor','#ff8fc6'],['VII · Fruto','#e2b33a']];
 w.cords=[];GR.forEach(([n,c],k)=>{const a=PI*.15+k*(PI*.7)/6,r=13.5,x=Math.cos(a)*r,z=Math.sin(a)*r;const g=group(s,[x,0,z]);g.add(mesh(new THREE.CylinderGeometry(.6,.75,7+k*.6,10),std('#e9e4d8'),[0,(7+k*.6)/2,0]));
  const cm=std(c,{emissive:c,emissiveIntensity:.2});const cord=tube([[0,7+k*.6,.7],[.5,5,.9],[-.4,3.4,.85],[.3,1.6,.9]],.14,cm,24);g.add(cord);w.cords.push(cm);pick(w,g,'grau'+k);
  hot(w,{id:'grau'+k,name:n,at:anchor(g,0,8.6+k*.6,0),cam:[x*.2,4,z*.2+10],lore:'graus',hint:'Cordão '+n,near:70})});
 // ---------- Grande Biblioteca ----------
 {const B=group(s,[0,0,-66]);B.add(mesh(new THREE.CylinderGeometry(21,22,8,72),stone,[0,4,0]));
  for(let k=0;k<24;k++){const a=k/24*TAU;B.add(mesh(new THREE.BoxGeometry(1.2,8,1.2),plaster,[Math.cos(a)*21.6,4,Math.sin(a)*21.6]))}
  const gl=new THREE.MeshStandardMaterial({color:'#d6f2ff',transparent:true,opacity:.26,metalness:.4,roughness:.05,side:THREE.DoubleSide,depthWrite:false});B.add(mesh(new THREE.SphereGeometry(20.6,64,24,0,TAU,0,PI/2),gl,[0,8,0],false));
  const met=std('#9aa7b8',{metalness:.6,roughness:.3});for(let k=0;k<14;k++){const rib=new THREE.Mesh(new THREE.TorusGeometry(20.7,.18,5,40,PI/2),met);rib.position.y=8;rib.rotation.y=k/14*TAU;B.add(rib)}
  [6,12].forEach(h=>{const r=Math.sqrt(20.7*20.7-h*h);const t=new THREE.Mesh(new THREE.TorusGeometry(r,.18,5,80),met);t.rotation.x=PI/2;t.position.y=8+h;B.add(t)});
  // a árvore que atravessa a cúpula
  B.add(mesh(new THREE.CylinderGeometry(1.8,3.4,30,12),std('#6b4a3a'),[0,15,0]));[[0,31,0,7],[5,28,3,5],[-5,29,-2,5.5],[2,34,-4,4.5],[-3,33,4,4.2]].forEach(([x,y,z,r])=>B.add(mesh(new THREE.IcosahedronGeometry(r,1),std('#4f9b4d',{flatShading:true}),[x,y,z])));
  [0,1,2,3,4].forEach(k=>{const a=k/5*TAU;B.add(tube([[Math.cos(a)*2,1,Math.sin(a)*2],[Math.cos(a)*7,.4,Math.sin(a)*7],[Math.cos(a)*12,.3,Math.sin(a)*12]],.5,std('#5b4334'),20))});
  // estantes-holograma em anéis e drones de busca
  const shelves=group(B);w.shelves=shelves;[[9,1.2],[13,4.6],[17,1.2]].forEach(([r,y],j)=>{const n=Math.round(r*2.2);shelves.add(inst(new THREE.BoxGeometry(2.2,3,.25),std('#ffffff',{emissive:'#7fd8ff',emissiveIntensity:.5,transparent:true,opacity:.75}),n,(o,i)=>{const a=i/n*TAU;o.position.set(Math.cos(a)*r,y+1.5,Math.sin(a)*r);o.rotation.y=-a+PI/2;return['#bfe8ff','#ffd6e6','#fff1c4'][j]},false))});
  w.drones=[];for(let k=0;k<10;k++){const d=mesh(new THREE.OctahedronGeometry(.45,0),glowM('#7fd8ff',2.4),null,false);B.add(d);w.drones.push({d,r:rr(6,16),y:rr(10,20),s:rr(.3,.7)*(k%2?1:-1),p:rnd()*TAU})}
  B.add(tube([[-21,7.5,4],[-21.6,4,6],[-21.8,1,9]],.3,std('#3f8f5f'),12),tube([[21,7.5,-4],[21.6,4,-7],[21.8,1,-9]],.3,std('#3f8f5f'),12));
  pick(w,B,'biblioteca');hot(w,{id:'biblioteca',name:'Grande Biblioteca',at:[0,40,-66],cam:[18,16,40],lore:'biblioteca'})}
 // ---------- Campos de Individualidade ----------
 {const F=group(s,[64,0,-14]);F.add(mesh(new THREE.BoxGeometry(36,.5,36),std('#cfd6e2',{roughness:.6}),[0,.25,0]));const edge=new THREE.LineBasicMaterial({color:'#7fd8ff',transparent:true,opacity:.8});
  const cell=(x,z,col)=>{const c=group(F,[x,.5,z]);c.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(15.4,7,15.4)),edge).translateY(3.5));c.add(mesh(new THREE.BoxGeometry(15.4,7,15.4),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.07,side:THREE.DoubleSide,depthWrite:false}),[0,3.5,0],false));return c};
  const fire=cell(-8.6,-8.6,'#ff7a45');fire.add(mesh(new THREE.BoxGeometry(15,.1,15),std('#3a2a26'),[0,.05,0]));const cr=new THREE.Mesh(new THREE.RingGeometry(3,3.6,40).rotateX(-PI/2),glowM('#ff6a2a',2));cr.position.y=.12;fire.add(cr);
  w.cflames=[];for(let k=0;k<6;k++){const a=k/6*TAU;const f=mesh(new THREE.ConeGeometry(.7,2.6,10),glowM('#ffb347',2.6),[Math.cos(a)*5,1.3,Math.sin(a)*5],false);fire.add(f);w.cflames.push(f)}
  const water=cell(8.6,-8.6,'#38b4e8');const pool=new THREE.Mesh(new THREE.PlaneGeometry(14.6,14.6).rotateX(-PI/2),waterMat('#2f9ccf'));pool.position.y=.2;water.add(pool);w.water.push(pool.material);
  w.cols=[];for(let k=0;k<4;k++){const c=mesh(new THREE.CylinderGeometry(.6,.9,1,16),new THREE.MeshStandardMaterial({color:'#bfeaff',transparent:true,opacity:.6,roughness:.05}),[(k%2?3:-3),.5,(k<2?3:-3)],false);water.add(c);w.cols.push(c)}
  const wind=cell(-8.6,8.6,'#c9f6ff');const tw=group(wind,[0,0,0]);tw.add(mesh(new THREE.CylinderGeometry(.3,.4,5.4,8),std('#e9edf2'),[0,2.7,0]));const hub=group(tw,[0,5.4,0]);for(let b=0;b<3;b++){const bl=group(hub);bl.rotation.y=b*TAU/3;bl.add(mesh(new THREE.BoxGeometry(5,.12,.8),std('#f4f4f4'),[2.5,0,0]))}w.hub=hub;
  const sw=pts(160,()=>[0,0,0,'#e8fbff'],.8,{opacity:.8});wind.add(sw);w.swirl=sw;
  const grav=cell(8.6,8.6,'#c9a7ff');w.blocks=[];for(let k=0;k<7;k++){const b=mesh(new THREE.BoxGeometry(1.6,1.6,1.6),std(any(['#c9a7ff','#e9e3f2','#8fe3ff']),{flatShading:true}),[rr(-5,5),rr(1.5,5.5),rr(-5,5)]);grav.add(b);w.blocks.push(b)}
  [-4,4].forEach(x=>grav.add(mesh(new THREE.CylinderGeometry(.5,.6,2.4,10),std('#d8c9a8'),[x,1.2,-5])));
  const tower=group(F,[19,0,19]);tower.add(mesh(new THREE.CylinderGeometry(1.4,1.8,12,10),std('#e9edf2'),[0,6,0]),mesh(new THREE.CylinderGeometry(3.4,2.4,2.6,10),winMat('#d6f2ff','#8fe3ff',1.2),[0,13,0]));
  w.trainees=walkers(F,10,i=>({c:[i%2?8.6:-8.6,i<5?-8.6:8.6],r:rr(2,5),a:rnd()*TAU,s:rr(.2,.5)*(i%2?1:-1),y:.5}));
  pick(w,F,'campos-dom');hot(w,{id:'campos-dom',name:'Campos de Individualidade',at:[64,14,-14],cam:[16,18,30],lore:'campos-dom'})}
 // ---------- Ginásio de Força e pista ----------
 {const G=group(s,[-64,0,-14]);const tr=new THREE.Mesh(new THREE.RingGeometry(19,23,72).rotateX(-PI/2),std('#c0583e',{roughness:.9}));tr.scale.z=1.45;tr.position.y=.06;G.add(tr);
  [20.3,21.7].forEach(r=>{const l=new THREE.Mesh(new THREE.RingGeometry(r,r+.12,96).rotateX(-PI/2),std('#ffffff'));l.scale.z=1.45;l.position.y=.08;G.add(l)});
  G.add(mesh(new THREE.BoxGeometry(22,.6,30),stone,[0,.3,0]));const roof=new THREE.Mesh(new THREE.CylinderGeometry(10.5,10.5,30,40,1,true,-PI/2,PI),new THREE.MeshStandardMaterial({color:'#d6f2ff',transparent:true,opacity:.35,metalness:.4,roughness:.08,side:THREE.DoubleSide,depthWrite:false}));roof.rotation.x=PI/2;roof.position.y=.6;G.add(roof);
  for(let k=0;k<7;k++){const a=new THREE.Mesh(new THREE.TorusGeometry(10.5,.25,6,30,PI),std('#9aa7b8',{metalness:.6}));a.position.set(0,.6,-15+k*5);G.add(a)}
  const end=new THREE.Mesh(new THREE.CircleGeometry(10.5,40,0,PI),plaster);end.position.set(0,.6,-15);G.add(end);
  const iron=std('#2f3442',{metalness:.6,roughness:.4});for(let k=0;k<4;k++){const r=group(G,[-6,.6,-10+k*5]);r.add(mesh(new THREE.BoxGeometry(.2,2.4,.2),iron,[-1.2,1.2,0]),mesh(new THREE.BoxGeometry(.2,2.4,.2),iron,[1.2,1.2,0]),mesh(new THREE.CylinderGeometry(.06,.06,4,6).rotateZ(PI/2),iron,[0,2.2,0]));[-1.8,1.8].forEach(x=>r.add(mesh(new THREE.CylinderGeometry(.7,.7,.25,16).rotateZ(PI/2),std('#c0392b'),[x,2.2,0])))}
  const wall=group(G,[7,.6,-6]);wall.add(mesh(new THREE.BoxGeometry(.6,8,10),std('#8a7f72',{flatShading:true}),[0,4,0]));wall.add(pts(60,()=>[-.4,rr(.5,7.6),rr(-4.6,4.6),any(['#ff7aa2','#7fd8ff','#ffd36b','#7ed6a5'])],1.1,{opacity:1}));
  for(let k=0;k<3;k++){const p=group(G,[5,.6,6+k*3.4]);p.add(mesh(new THREE.CylinderGeometry(.5,.55,3,12),std('#d8c9a8'),[0,1.5,0]))}
  w.gym=walkers(G,12,i=>({c:[0,0],r:i<6?rr(2,5):0,a:rnd()*TAU,s:i<6?rr(.1,.2):0,y:.6}));w.runners=walkers(G,10,i=>({c:[0,0],r:21,e:1.45,a:i/10*TAU,s:.35}));
  pick(w,G,'ginasio');hot(w,{id:'ginasio',name:'Ginásio de Força',at:[-64,15,-14],cam:[-18,14,32],lore:'ginasio'})}
 // ---------- Quadras ----------
 {const Q=group(s,[44,0,48],-.5);const ct=(col)=>canvasTex(256,416,(g,W,H)=>{g.fillStyle=col;g.fillRect(0,0,W,H);g.strokeStyle='#fff';g.lineWidth=5;g.strokeRect(10,10,W-20,H-20);g.beginPath();g.moveTo(10,H/2);g.lineTo(W-10,H/2);g.stroke();g.beginPath();g.arc(W/2,H/2,38,0,TAU);g.stroke();g.strokeRect(W/2-60,10,120,60);g.strokeRect(W/2-60,H-70,120,60)});
  [[-8.5,'#3f7f5f'],[8.5,'#2f5f9a']].forEach(([x,c])=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(15,24).rotateX(-PI/2),new THREE.MeshStandardMaterial({map:ct(c),roughness:.8}));m.position.set(x,.1,0);m.receiveShadow=true;Q.add(m);
   [-11,11].forEach(z=>Q.add(mesh(new THREE.BoxGeometry(4,2.4,.15),std('#f4f4f4'),[x,1.2,z])))});
  for(let k=0;k<4;k++)Q.add(mesh(new THREE.BoxGeometry(2,1+k*.5,30),stone,[19+k*2,.5+k*.25,0]));
  w.drill=walkers(Q,20,i=>({c:[i<10?-8.5:8.5,0],r:rr(2,7),e:1.6,a:rnd()*TAU,s:rr(.25,.5)*(i%2?1:-1),y:.1}));
  pick(w,Q,'quadras');hot(w,{id:'quadras',name:'Quadras das Matilhas',at:[44,8,48],cam:[10,16,28],lore:'quadras'})}
 // ---------- Anfiteatro ----------
 {const P=group(s,[-44,0,48]);for(let k=0;k<6;k++)P.add(annSector(9+k*1.7,9+(k+1)*1.7,PI+.2,TAU-.2,.55+k*.55,k%2?stone:std('#e6dcc8')));
  P.add(mesh(new THREE.BoxGeometry(14,1.2,7),std('#7a5a3e'),[0,.6,-1.5]));const shell=new THREE.Mesh(new THREE.SphereGeometry(8,40,16,0,PI,0,PI/2),std('#d9cbb6',{side:THREE.DoubleSide,roughness:.7}));shell.rotation.y=PI;shell.position.set(0,1.2,-2);P.add(shell);
  const scr=mesh(new THREE.PlaneGeometry(9,4.2),new THREE.MeshBasicMaterial({map:canvasTex(512,240,(g,W,H)=>{const gr=g.createLinearGradient(0,0,W,H);gr.addColorStop(0,'#1d2a63');gr.addColorStop(1,'#6a1d48');g.fillStyle=gr;g.fillRect(0,0,W,H);g.fillStyle='#ffd6e6';g.font='600 34px Marcellus';g.textAlign='center';g.fillText('PALESTRA DO MÊS',W/2,80);g.fillStyle='#fff';g.font='400 26px Figtree';g.fillText('“O que Érebo ensina a quem volta”',W/2,140);g.fillStyle='#7fd8ff';g.font='700 18px Figtree';g.fillText('GRAU COPA · PALCO DAS VOZES',W/2,196)}),transparent:true,opacity:.92,side:THREE.DoubleSide}),[0,6.4,-2.6],false);P.add(scr);w.scr=scr;
  w.audience=walkers(P,40,i=>{const k=i%5;return{c:[0,0],r:9.85+k*1.7,a:.35+rnd()*(PI-.7),s:.00001,y:.55+k*.55}});
  const sp=new THREE.SpotLight(0xffe2b0,1.4,40,.5,.5,1);sp.position.set(0,14,10);sp.target.position.set(0,1,-2);P.add(sp,sp.target);
  pick(w,P,'palco');hot(w,{id:'palco',name:'Anfiteatro · Palco das Vozes',at:[-44,11,44],cam:[0,10,26],lore:'palco'})}
 // ---------- Monte do Silêncio ----------
 {const M=group(s,[-74,0,-70]);const geo=new THREE.ConeGeometry(30,30,64,12);const p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const n=fbm(x*.08+3,z*.08+1,3);const k=1+(n-.5)*.35;if(y<14.9){p.setX(i,x*k);p.setZ(i,z*k)}p.setY(i,y+(y>13?-2.5:0))}geo.computeVertexNormals();
  const hill=mesh(geo,std('#6f9a52',{flatShading:true}),[0,13,0]);M.add(hill);M.add(inst(new THREE.DodecahedronGeometry(1,0),std('#8a8f84',{flatShading:true}),30,o=>{const a=rnd()*TAU,h=rr(2,22),r=(30-h)*.97;o.position.set(Math.cos(a)*r,h,Math.sin(a)*r);o.scale.setScalar(rr(1,2.6))}));
  const sp=[];for(let j=0;j<=60;j++){const t=j/60,h=1+t*24,r=(30-h)*1.0+.6,a=t*TAU*2.2;sp.push([Math.cos(a)*r,h+.2,Math.sin(a)*r])}M.add(tube(sp,.7,pave,200));
  const top=group(M,[0,25.5,0]);top.add(mesh(new THREE.CylinderGeometry(3.4,3.4,.5,6),std('#d9cdb5'),[0,.25,0]));for(let k=0;k<6;k++){const a=k/6*TAU;top.add(mesh(new THREE.CylinderGeometry(.16,.16,3.4,6),wood,[Math.cos(a)*3,2,Math.sin(a)*3]))}top.add(mesh(new THREE.ConeGeometry(4.4,2,6),std('#3b4a5a'),[0,4.6,0]));
  const tr=group(M,[4.5,25,2]);tr.add(mesh(new THREE.CylinderGeometry(.3,.5,4,6),std('#6b4a3a'),[0,2,0]),mesh(new THREE.IcosahedronGeometry(2,1),std('#c0392b',{flatShading:true}),[0,4.6,0]));
  [[10,11,14],[-12,8,9],[2,14,-12]].forEach(([x,y,z])=>{const c=group(M,[x*1.05,y,z*1.05]);c.lookAt(0,y,0);c.add(mesh(new THREE.BoxGeometry(3,2.6,3),std('#a49b8c',{flatShading:true}),[0,1.3,0]),mesh(new THREE.BoxGeometry(.9,1.6,.1),std('#2a2622'),[0,.8,1.52]))});
  const fl=[];for(let k=0;k<9;k++){const t=k/8;fl.push([-3+t*6,26.6+Math.sin(t*PI)*-.6,-3+t*2])}M.add(tube(fl,.03,std('#555'),20));w.flagsM=[];for(let k=1;k<8;k++){const f=mesh(new THREE.PlaneGeometry(.6,.8),std(['#c0392b','#2f6fa8','#e2c07a','#4f6f3f','#f4f4f4'][k%5],{side:THREE.DoubleSide}),[-3+k/8*6,26.1+Math.sin(k/8*PI)*-.6,-3+k/8*2],false);M.add(f);w.flagsM.push(f)}
  w.hermit=walkers(top,1,()=>({c:[0,0],r:.0001,a:0,s:0,y:.5}));
  pick(w,M,'monte');hot(w,{id:'monte',name:'Monte do Silêncio',at:[-74,34,-70],cam:[30,12,46],lore:'monte'})}
 // ---------- Salão das Lâminas ----------
 {const L=group(s,[46,0,-42],-.35);L.add(mesh(new THREE.BoxGeometry(24,.8,14),stone,[0,.4,0]));L.add(mesh(new THREE.BoxGeometry(22,8,12),std('#efe6d6'),[0,4.8,0]));
  for(let k=0;k<7;k++)L.add(mesh(new THREE.BoxGeometry(.6,8,.6),wood,[-10.5+k*3.5,4.8,6.1]));const rf=mesh(new THREE.CylinderGeometry(8.4,8.4,25,3),std('#39404c'),[0,10.6,0]);rf.rotation.z=PI/2;rf.scale.set(1,1,.62);L.add(rf);
  EL.SCHOOLS.forEach((sc,k)=>{const b=mesh(new THREE.PlaneGeometry(2,5.4),std(sc.color,{side:THREE.DoubleSide}),[-7+k*3.5,5.4,6.5],false);L.add(b);(w.lban=w.lban||[]).push(b)});
  const sg=group(L,[0,9.6,6.4]);[-1,1].forEach(d=>{const bl=mesh(new THREE.BoxGeometry(5,.22,.06),std('#e6ecf4',{metalness:.6,roughness:.2}),[0,0,0]);bl.rotation.z=d*.6;sg.add(bl)});
  pick(w,L,'go-laminas');door(w,'laminas',anchor(L,0,15,0),{name:'Salão das Lâminas',verb:'Entrar no'})}
 // ---------- Campo das Matilhas ----------
 {const g=group(s,[-34,0,12]);g.add(mesh(new THREE.CylinderGeometry(9,9,.3,40),std('#c9a873'),[0,.15,0]));const ring=new THREE.Mesh(new THREE.TorusGeometry(5,.15,6,40),std('#f4f4f4'));ring.rotation.x=PI/2;ring.position.y=.35;g.add(ring);
  for(let k=0;k<5;k++){const a=k/5*TAU;const d=group(g,[Math.cos(a)*7.5,0,Math.sin(a)*7.5]);d.add(mesh(new THREE.CylinderGeometry(.12,.12,3,6),std('#6b4a3a'),[0,1.5,0]),mesh(new THREE.CylinderGeometry(.5,.45,1.6,10),std('#d8c9a8'),[0,2.4,0]),mesh(new THREE.BoxGeometry(2,.2,.2),std('#6b4a3a'),[0,2.6,0]))}
  w.spar=walkers(g,8,i=>({c:[0,0],r:i%2?2.2:2.6,a:i*PI/4,s:i%2?.6:-.6}));pick(w,g,'matilhas');hot(w,{id:'matilhas',name:'Campo das Matilhas',at:[-34,6,12],cam:[-6,10,18],lore:'matilhas'})}
 // ---------- Pavilhão da Escuta ----------
 {const g=group(s,[34,0,12]);const pool=new THREE.Mesh(new THREE.CircleGeometry(9,40).rotateX(-PI/2),waterMat('#3fa6c8'));pool.position.y=.1;g.add(pool);w.water.push(pool.material);
  g.add(mesh(new THREE.CylinderGeometry(4,4,.5,6),std('#d9cdb5'),[0,.6,0]));for(let k=0;k<6;k++){const a=k/6*TAU;g.add(mesh(new THREE.CylinderGeometry(.2,.2,4,6),wood,[Math.cos(a)*3.6,2.8,Math.sin(a)*3.6]))}g.add(mesh(new THREE.ConeGeometry(5.4,2.4,6),std('#3b4a5a'),[0,6,0]));
  w.monks=walkers(g,4,i=>({c:[0,0],r:1.6,a:i*PI/2,s:.0001,y:.85}));const lot=pts(30,()=>{const a=rnd()*TAU,d=rr(5,8.5);return[Math.cos(a)*d,.3,Math.sin(a)*d,'#ffc6e0']},1.2,{opacity:.9});g.add(lot);
  pick(w,g,'escuta');hot(w,{id:'escuta',name:'Pavilhão da Escuta',at:[34,8,12],cam:[6,8,16],lore:'escuta'})}
 w.win.push(lampPosts(s,[[-10,12],[10,12],[-14,-2],[14,-2],[0,-40],[30,-30],[-30,-30],[40,20],[-40,20]]));
 w.people=walkers(s,40,i=>({c:[0,0],r:rr(5,40),a:rnd()*TAU,s:rr(.03,.07)*(rnd()<.5?-1:1)}));
 const tour=()=>{closePanel();flyPath([{p:[30,40,-20],t:[0,14,-66],d:2.6,f:()=>showInfo('biblioteca'),wait:3200},{p:[90,30,16],t:[64,2,-14],d:2.6,f:()=>showInfo('campos-dom'),wait:3200},{p:[-30,28,20],t:[-64,4,-14],d:2.6,f:()=>showInfo('ginasio'),wait:3200},{p:[60,24,84],t:[44,0,48],d:2.4,f:()=>showInfo('quadras'),wait:3200},{p:[-44,20,82],t:[-44,3,44],d:2.4,f:()=>showInfo('palco'),wait:3200},{p:[-30,40,-30],t:[-74,18,-70],d:2.6,f:()=>showInfo('monte'),wait:3200},{p:[70,20,-10],t:[46,5,-42],d:2.6,f:()=>showInfo('escolas-lamina'),wait:3000},{p:[0,78,128],t:[0,0,-8],d:2.6}])};
 w.acts=[{l:'Passeio pela Academia',icon:'play',cls:'gold',f:tour},{l:'Vista geral',icon:'map',f:goHome},{l:'Grande Biblioteca',f:()=>selectHot('biblioteca')},{l:'Campos de Individualidade',f:()=>selectHot('campos-dom')},{l:'Os sete Graus',f:()=>selectHot('grau3')},{l:'Voltar à capital',icon:'up',f:()=>go('arcadia')}];
 w.update=(dt,now)=>{w.people.update(now);w.spar.update(now);w.trainees.update(now);w.gym.update(now);w.runners.update(now);w.drill.update(now);w.audience.update(now);w.hermit.update(now);
  w.ring.rotation.y+=dt;w.pet.rotation.y+=dt*.1;const p=w.pet.geometry.attributes.position;for(let i=0;i<p.count;i++){let y=p.getY(i)-dt*.8;if(y<0)y=12;p.setY(i,y)}p.needsUpdate=true;
  w.cords.forEach((m,k)=>m.emissiveIntensity=.2+.25*Math.sin(now*2+k));w.shelves.rotation.y+=dt*.04;w.drones.forEach(D=>{const a=now*D.s+D.p;D.d.position.set(Math.cos(a)*D.r,D.y+Math.sin(now+D.p),Math.sin(a)*D.r);D.d.rotation.y+=dt*2});
  w.cflames.forEach((f,k)=>f.scale.set(1+.2*Math.sin(now*9+k),1+.5*Math.abs(Math.sin(now*5+k*2)),1));w.cols.forEach((c,k)=>{const h=1+5*Math.abs(Math.sin(now*.8+k));c.scale.y=h;c.position.y=h/2});w.hub.rotation.y+=dt*4;
  const sp=w.swirl.geometry.attributes.position;for(let i=0;i<sp.count;i++){const a=now*2+i*.4,r=1+(i%20)*.3,y=(i*.13+now*1.5)%6.5;sp.setXYZ(i,Math.cos(a)*r,y,Math.sin(a)*r)}sp.needsUpdate=true;
  w.blocks.forEach((b,k)=>{b.position.y=2.5+Math.sin(now*.9+k)*1.6;b.rotation.x+=dt*.3;b.rotation.y+=dt*.2});w.flagsM.forEach((f,k)=>f.rotation.y=Math.sin(now*2+k)*.4);w.lban.forEach((b,k)=>b.rotation.y=Math.sin(now*1.2+k)*.12)};
}});

/* ================= VILA DA RAIZ ================= */
EL.def('vila',{title:'Vila da Raiz',parent:'ilha',kana:'ねっこの村',sub:'Casas dentro das árvores antigas',desc:'Uma vila na floresta, onde as famílias mais antigas moram em casas-tronco ligadas por pontes de corda. No centro, a Árvore-Avó guarda o Templo do Ciclo em suas raízes.',lore:'vila-raiz',seed:51,
build(w){const s=w.scene;s.fog=new THREE.Fog('#bcd8c8',60,300);w.min=14;w.max=95;w.home={p:[10,40,95],t:[0,14,0]};w.polar=[.2,PI*.47];w.bound=[0,0,30];w.water=[];w.bloom=.6;
 const rig=skyRig(w,{R:500,shadow:60,D:150,ground:'#2f4a2a'});
 groundDisc(s,110,'#4f7a3e','#3d6a36',{f:.08});forestRing(s,44,90,420,['#2e6b3f','#25593a','#1f4a30','#3c7d45']);
 s.add(inst(new THREE.IcosahedronGeometry(1,0),std('#ffffff',{flatShading:true}),160,(o,i)=>{const a=rnd()*TAU,d=rr(8,42);o.position.set(Math.cos(a)*d,.3,Math.sin(a)*d);o.scale.set(rr(.6,1.4),rr(.4,.8),rr(.6,1.4));return any(['#5f8f4a','#6f9e52','#4c7a3a','#c78bb0'])}));
 // a Árvore-Avó
 const bark=std('#5a4232',{roughness:.95});{const t=group(s,[0,0,-10]);t.add(mesh(new THREE.CylinderGeometry(4.6,7.5,42,14),bark,[0,21,0]));
  for(let k=0;k<9;k++){const a=k/9*TAU;t.add(tube([[Math.cos(a)*3,6,Math.sin(a)*3],[Math.cos(a)*8,2,Math.sin(a)*8],[Math.cos(a)*14,-.4,Math.sin(a)*14]],1.3,bark,18))}
  for(let k=0;k<6;k++){const a=k/6*TAU+.3;t.add(tube([[0,32,0],[Math.cos(a)*8,38,Math.sin(a)*8],[Math.cos(a)*15,40,Math.sin(a)*15]],.9,bark,16))}
  [[0,46,0,14],[11,41,4,9],[-10,42,-3,10],[3,52,-4,9],[-6,40,9,8],[8,45,-9,8],[-12,48,6,7]].forEach(([a,b,c,r])=>t.add(mesh(new THREE.IcosahedronGeometry(r,1),std('#3f7f4f',{flatShading:true}),[a,b,c])));
  const tdoor=group(t,[0,0,6.6]);const dm=winMat('#2a1a10','#ffcf8a',2.2);w.win.push(dm);dm.userData.k=1.4;tdoor.add(mesh(new THREE.CylinderGeometry(2,2,.6,24,1,false,0,PI),dm,[0,2.4,0]).rotateX(PI/2));tdoor.add(mesh(new THREE.BoxGeometry(4,2.4,.5),dm,[0,1.2,0]));
  const gl=spiralGlyph(1.1,glowM('#7fd8ff',2),.1);gl.position.set(0,6.2,.4);tdoor.add(gl);w.tgl=gl;
  const lan=pts(120,()=>{const a=rnd()*TAU,d=rr(6,16);return[Math.cos(a)*d,rr(20,36),Math.sin(a)*d,'#ffd27f']},1.8,{opacity:.95});t.add(lan);pick(w,t,'go-santuario');door(w,'santuario',anchor(t,0,10,7),{name:'Templo do Ciclo'})}
 // casas-tronco
 const hm=winMat('#7a5a3e','#ffb75e',1.4,{roughness:.9});w.win.push(hm);const roofs=['#3d6b3a','#8a5a3a','#6a7a3a','#a04a3a'];const homes=[];
 const house=(x,z,r,h,cap)=>{const g=group(s,[x,0,z]);g.lookAt(0,0,-10);g.add(mesh(new THREE.CylinderGeometry(r,r*1.18,h,14),bark,[0,h/2,0]));
  for(let k=0;k<5;k++){const a=k/5*TAU;g.add(tube([[Math.cos(a)*r*.9,1,Math.sin(a)*r*.9],[Math.cos(a)*r*1.4,.2,Math.sin(a)*r*1.4],[Math.cos(a)*r*1.8,-.3,Math.sin(a)*r*1.8]],.35,bark,10))}
  if(cap){g.add(mesh(new THREE.SphereGeometry(r*1.7,20,10,0,TAU,0,PI/2),std(any(['#c0392b','#d9884a','#e8d9b8']),{roughness:.7}),[0,h,0]));g.add(inst(new THREE.SphereGeometry(.3,8,6),std('#fff8ea'),6,(o,i)=>{const a=i/6*TAU;o.position.set(Math.cos(a)*r*1.1,h+r*1.1,Math.sin(a)*r*1.1)},false))}
  else g.add(mesh(new THREE.ConeGeometry(r*1.6,h*.7,14),std(any(roofs),{flatShading:true}),[0,h+h*.35,0]));
  g.add(mesh(new THREE.CylinderGeometry(.9,.9,.3,16,1,false,0,PI),hm,[0,1.4,r*1.02]).rotateX(PI/2));g.add(mesh(new THREE.BoxGeometry(1.8,1.4,.3),hm,[0,.7,r*1.02]));
  g.add(mesh(new THREE.CircleGeometry(.45,16),hm,[r*.6,h*.62,r*.82],false).rotateY(.6));g.add(mesh(new THREE.CircleGeometry(.45,16),hm,[-r*.6,h*.55,r*.82],false).rotateY(-.6));
  homes.push(g);return g};
 const spots=[[-22,6,3,6,0],[-26,-14,2.6,5,1],[22,4,3.2,7,0],[25,-16,2.6,5,1],[-14,22,2.4,5,0],[14,22,2.6,5,1],[-32,-2,2.2,4.4,0],[33,-4,2.3,4.6,1],[0,26,2.8,6,0]];
 spots.forEach(p=>house(...p));
 // pontes de corda entre plataformas
 const rope=std('#b09a72',{roughness:1});[[0,2],[1,3],[4,5]].forEach(([a,b])=>{const A=homes[spots[a][3]>0?a:a].position.clone(),B=homes[b].position.clone();const ya=spots[a][3]+.2,yb=spots[b][3]+.2;const pts3=[];for(let j=0;j<=12;j++){const t=j/12;const p=A.clone().lerp(B,t);pts3.push([p.x,lerp(ya,yb,t)-Math.sin(t*PI)*2.2,p.z])}
  s.add(tube(pts3,.35,std('#8a6a48'),40));s.add(tube(pts3.map(p=>[p[0],p[1]+1.1,p[2]]),.06,rope,40))});
 const casa=homes[0];pick(w,casa,'go-casa');door(w,'casa',anchor(casa,0,9.5,0),{name:'Casa da família Aomori'});
 // riacho, roda d'água e ponte
 {const pts3=[];for(let j=0;j<=20;j++){const t=j/20;pts3.push([lerp(-60,60,t),.08,22+Math.sin(t*5)*6])}const cv=new THREE.CatmullRomCurve3(pts3.map(p=>V(...p)));
  const rv=new THREE.Mesh(new THREE.TubeGeometry(cv,80,2.4,8,false),waterMat('#3f9fb8'));rv.scale.y=.08;s.add(rv);w.water.push(rv.material);
  const wh=group(s,[20,2.6,23.5]);for(let k=0;k<8;k++){const p=group(wh);p.rotation.z=k*TAU/8;p.add(mesh(new THREE.BoxGeometry(.3,2.6,1.2),std('#7a5a3e'),[0,1.3,0]))}wh.add(mesh(new THREE.CylinderGeometry(.4,.4,1.6,10).rotateX(PI/2),std('#5a4232')));w.wheel=wh;
  const br=mesh(new THREE.BoxGeometry(3,.4,7),std('#8a6a48'),[-4,.9,25]);br.rotation.y=.2;s.add(br)}
 // praça com bacia de Giro e santuário de devolução
 {const g=group(s,[-6,0,10]);g.add(mesh(new THREE.CylinderGeometry(2.4,2.6,.6,24),std('#8d8a84'),[0,.3,0]));g.add(mesh(new THREE.CylinderGeometry(2,1.2,.4,24),std('#3a4660',{metalness:.4}),[0,.62,0]));pick(w,g,'giros-vila');
  hot(w,{id:'giros-vila',name:'Bacia de Giro da praça',at:[-6,3,10],cam:[4,6,10],lore:'giros',acts:[{l:'Ir à Arena dos Giros',f:()=>go('giros')}]})}
 {const g=group(s,[12,0,-24]);g.add(inst(new THREE.ConeGeometry(.3,1,5),std('#ffffff'),40,(o,i)=>{const a=rnd()*TAU,d=rr(1,5);o.position.set(Math.cos(a)*d,.5,Math.sin(a)*d);o.scale.set(1,rr(.8,2),1);return any(['#e7a6c2','#9fe6ff','#ffe08a','#c6a8ff'])}));pick(w,g,'devolucao');
  hot(w,{id:'devolucao',name:'Jardim da Devolução',at:[12,4,-24],cam:[8,8,12],lore:'devolucao'})}
 // casa do Ouvinte
 {const g=homes[3];hot(w,{id:'ouvintes',name:'Casa do Ouvinte',at:anchor(g,0,9,0),cam:[6,6,12],lore:'clero'})}
 hot(w,{id:'vila',name:'A Vila',at:[-22,12,6],cam:[-10,10,20],lore:'vila-raiz',near:80});
 hot(w,{id:'costumes',name:'Costumes',at:[-14,9,22],cam:[0,8,16],lore:'costumes',near:80});
 const ff=pts(300,()=>[rr(-40,40),rr(1,14),rr(-40,40),'#d6ff8a'],1.2,{opacity:0});s.add(ff);
 w.onSky=(d,nt,L)=>{ff.material.opacity=Math.max(nt*.5,L)*.9};
 w.people=walkers(s,16,i=>({c:[0,-10],r:rr(14,24),a:rnd()*TAU,s:rr(.04,.08)*(rnd()<.5?-1:1)}));
 w.acts=[{l:'Vista geral',icon:'map',f:goHome},{l:'Entrar numa casa',icon:'door',f:()=>go('casa')},{l:'Voltar à ilha',icon:'up',f:()=>go('ilha')}];
 w.update=(dt,now)=>{w.people.update(now);w.wheel.rotation.z-=dt*.8;w.tgl.rotation.z+=dt*.4;ff.rotation.y+=dt*.01};
}});

/* ================= CASA-TRONCO (interior) ================= */
EL.def('casa',{title:'Casa da família Aomori',short:'Casa-tronco',parent:'vila',kana:'きのいえ',sub:'Por dentro de um lar elisiano',desc:'Uma sala redonda dentro de um tronco: lareira no centro, Pedras de Promessa na prateleira, piões pendurados para as crianças e os ditados da família pintados na parede. Clique nos objetos.',lore:'casa-tronco',seed:61,
build(w){const s=w.scene;s.background=C('#1a120c');s.fog=new THREE.Fog('#1a120c',30,70);w.min=4;w.max=17;w.home={p:[0,7,12],t:[0,2.6,0]};w.polar=[.3,PI*.49];w.bloom=.7;w.bound=[0,0,4];
 s.add(new THREE.HemisphereLight(0xffe2c0,0x2a1a10,.4));const fire=new THREE.PointLight(0xff9a4a,2.2,26,1.6);fire.position.set(0,1.6,0);fire.castShadow=true;s.add(fire);w.fire=fire;
 const win=new THREE.PointLight(0xbfe4ff,.6,20);win.position.set(0,4,-7);s.add(win);
 // paredes de madeira com anéis
 const wt=canvasTex(512,256,(g,W,H)=>{g.fillStyle='#6b4a32';g.fillRect(0,0,W,H);for(let i=0;i<60;i++){g.strokeStyle=`rgba(${40+Math.random()*30},${25+Math.random()*20},10,.5)`;g.lineWidth=1+Math.random()*3;g.beginPath();const y=Math.random()*H;g.moveTo(0,y);for(let x=0;x<=W;x+=32)g.lineTo(x,y+Math.sin(x*.03+i)*4);g.stroke()}});wt.wrapS=THREE.RepeatWrapping;wt.repeat.x=3;
 const wall=new THREE.Mesh(new THREE.CylinderGeometry(8,8,8,48,1,true),new THREE.MeshStandardMaterial({map:wt,side:THREE.BackSide,roughness:.9}));wall.position.y=4;s.add(wall);
 const ceil=new THREE.Mesh(new THREE.ConeGeometry(8,4,48,1,true),new THREE.MeshStandardMaterial({map:wt,side:THREE.BackSide,roughness:.9}));ceil.position.y=10;s.add(ceil);
 const ft=canvasTex(512,512,(g,W,H)=>{g.fillStyle='#8a6440';g.fillRect(0,0,W,H);g.translate(W/2,H/2);for(let r=10;r<256;r+=9+Math.random()*6){g.strokeStyle=`rgba(60,40,20,${.25+Math.random()*.3})`;g.lineWidth=1.5;g.beginPath();g.arc(0,0,r,0,TAU);g.stroke()}});
 s.add(mesh(new THREE.CircleGeometry(8,48).rotateX(-PI/2),new THREE.MeshStandardMaterial({map:ft,roughness:.85}),null,false));
 // lareira
 {const g=group(s);g.add(mesh(new THREE.CylinderGeometry(1.4,1.6,.5,16),std('#6f6a66',{flatShading:true}),[0,.25,0]));for(let k=0;k<5;k++){const l=mesh(new THREE.CylinderGeometry(.12,.14,1.6,6),std('#3a2416'),[0,.6,0]);l.rotation.set(PI/2.4,k/5*TAU,0);g.add(l)}
  const fl=mesh(new THREE.ConeGeometry(.6,1.6,10),glowM('#ffb347',3),[0,1.2,0],false);g.add(fl);w.fl=fl;const sm=pts(60,()=>[rr(-.3,.3),rr(1.5,6),rr(-.3,.3),'#8a7a6a'],.8,{opacity:.25,blending:THREE.NormalBlending});g.add(sm);w.smoke=sm;
  pick(w,g,'lareira');hot(w,{id:'lareira',name:'Lareira',at:[0,3,0],cam:[3,3,5],lore:'costumes'})}
 // prateleira com Pedras de Promessa
 {const g=group(s,[-6.4,0,-3.6]);g.lookAt(0,0,0);for(let k=0;k<3;k++)g.add(mesh(new THREE.BoxGeometry(3.2,.15,.8),std('#5a3a24'),[0,2+k*1.1,0]));g.add(inst(new THREE.DodecahedronGeometry(.18,0),std('#ffffff'),18,(o,i)=>{o.position.set(-1.3+(i%6)*.5,2.2+Math.floor(i/6)*1.1,0);o.rotation.set(rnd(),rnd(),0);return any(['#c9b48a','#8aa2c9','#d9d9d9','#9cc98a'])}));
  pick(w,g,'pedras');hot(w,{id:'pedras',name:'Pedras de Promessa',at:anchor(g,0,5.6,0),cam:[2,1,4],info:{t:'Pedras de Promessa',sub:'Juramentos gravados',cat:'Cultura',body:'<p>Pedras pequenas gravadas com o símbolo de quem promete. Trocar uma Pedra de Promessa é jurar: casamentos, alianças de matilha, dívidas e vinganças. Quem quebra a promessa tem a pedra devolvida em público.</p><p>Cada família guarda as suas numa prateleira perto da lareira. Na Devolução, as pedras do morto vão junto com o corpo.</p>',rel:['costumes','devolucao']}})}
 // pergaminho com ditados
 {const tx=canvasTex(256,640,(g,W,H)=>{g.fillStyle='#efe4c8';g.fillRect(0,0,W,H);g.fillStyle='#7a2a1a';g.fillRect(0,0,W,18);g.fillRect(0,H-18,W,18);g.fillStyle='#1a1410';g.font='800 64px "Shippori Mincho B1", serif';['回','っ','て','倒','れ','て','起','き','る'].forEach((c,i)=>g.fillText(c,96,96+i*60));g.font='600 20px Figtree';g.save();g.translate(40,140);g.rotate(PI/2);g.fillText('Girou, caiu, levanta.',0,0);g.restore()});
  const sc=mesh(new THREE.PlaneGeometry(1.4,3.5),new THREE.MeshStandardMaterial({map:tx,roughness:.9,side:THREE.DoubleSide}),null,false);sc.position.set(5.2,4.6,-5.8);sc.lookAt(0,4.6,0);s.add(sc);
  pick(w,sc,'ditados');hot(w,{id:'ditados',name:'Ditados da família',at:anchor(s,5.2,6.8,-5.8),cam:[-2,0,4],lore:'ditados'})}
 // pele com Marcas de Caça
 {const tx=canvasTex(512,512,(g,W,H)=>{g.fillStyle='rgba(0,0,0,0)';g.fillRect(0,0,W,H);g.fillStyle='#b9925e';g.beginPath();g.ellipse(256,256,220,180,0,0,TAU);g.fill();g.strokeStyle='#2a1a10';g.lineWidth=10;g.lineCap='round';for(let k=0;k<7;k++){g.beginPath();const x=140+k*36;g.moveTo(x,170);g.lineTo(x+18,230);g.lineTo(x,290);g.stroke()}g.beginPath();g.arc(256,340,40,0,TAU);g.stroke()});
  const hide=mesh(new THREE.PlaneGeometry(3.6,3),new THREE.MeshStandardMaterial({map:tx,transparent:true,roughness:1,side:THREE.DoubleSide}),null,false);hide.position.set(6.8,4,2.8);hide.lookAt(0,4,0);s.add(hide);
  pick(w,hide,'marcas');hot(w,{id:'marcas',name:'Marcas de Caça',at:anchor(s,6.8,6,2.8),cam:[-3,0,1],lore:'marcas'})}
 // piões pendurados
 {const g=group(s,[-4,0,3]);w.tops=[];for(let k=0;k<5;k++){const t=group(g,[k*.7-1.4,6.4-k%2*.6,0]);t.add(mesh(new THREE.CylinderGeometry(.01,.01,1.6,4),std('#e8dcc0'),[0,.8,0],false));const b=mesh(new THREE.ConeGeometry(.3,.5,12),std(any(CLOTH),{metalness:.4}),[0,-.1,0]);b.rotation.x=PI;t.add(b);w.tops.push(t)}
  pick(w,g,'amuletos');hot(w,{id:'amuletos',name:'Piões das crianças',at:[-4,7.6,3],cam:[2,0,4],lore:'giros',hint:'O pião é símbolo da vida que gira'})}
 // mesa baixa, chá e almofadas
 {const g=group(s,[3,0,3]);g.add(mesh(new THREE.CylinderGeometry(1.4,1.4,.15,20),std('#5a3a24'),[0,.6,0]),mesh(new THREE.CylinderGeometry(.2,.3,.5,8),std('#5a3a24'),[0,.3,0]));g.add(mesh(new THREE.SphereGeometry(.28,12,8),std('#3a5a6a',{roughness:.3}),[0,.85,0]));for(let k=0;k<3;k++){const a=k/3*TAU;g.add(mesh(new THREE.CylinderGeometry(.12,.09,.2,10),std('#e9e4d8'),[Math.cos(a)*.7,.78,Math.sin(a)*.7]));g.add(mesh(new THREE.CylinderGeometry(.6,.6,.25,16),std(['#a8323e','#2f5f9a','#e2c07a'][k]),[Math.cos(a)*2.2,.12,Math.sin(a)*2.2]))}
  pick(w,g,'fala');hot(w,{id:'fala',name:'Conversa à mesa',at:[3,2.2,3],cam:[2,2,4],lore:'saudacoes',acts:[{l:'Ler os ditados',f:()=>showInfo('ditados')},{l:'Ler a gíria',f:()=>showInfo('giria')}]})}
 // janela redonda para a floresta
 {const tx=canvasTex(256,256,(g,W,H)=>{const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#9fd0f0');gr.addColorStop(1,'#2f6a3a');g.fillStyle=gr;g.fillRect(0,0,W,H);g.fillStyle='#1f4a30';for(let k=0;k<12;k++){const x=Math.random()*W;g.beginPath();g.moveTo(x,H);g.lineTo(x+20,90+Math.random()*60);g.lineTo(x+40,H);g.fill()}});
  const wn=mesh(new THREE.CircleGeometry(1.6,32),new THREE.MeshBasicMaterial({map:tx}),[0,4.6,-7.9],false);s.add(wn);const fr=new THREE.Mesh(new THREE.TorusGeometry(1.65,.16,8,40),std('#3a2416'));fr.position.copy(wn.position);s.add(fr);
  hot(w,{id:'elisiano',name:'A língua da casa',at:[0,7,-7.6],cam:[0,-1,6],lore:'elisiano'})}
 w.acts=[{l:'Vista geral',icon:'map',f:goHome},{l:'Sair para a vila',icon:'up',f:()=>go('vila')}];
 w.update=(dt,now)=>{w.fire.intensity=2+Math.sin(now*13)*.25+Math.sin(now*7.3)*.2;w.fl.scale.set(1+Math.sin(now*11)*.1,1+Math.sin(now*9)*.2,1);w.smoke.rotation.y+=dt*.3;w.tops.forEach((t,k)=>{t.rotation.y=now*(.3+k*.1);t.rotation.z=Math.sin(now+k)*.05})};
}});

/* ================= TEMPLO DO CICLO ================= */
EL.def('santuario',{title:'Templo do Ciclo',parent:'vila',kana:'じゅんかんどう',sub:'Junkan-dō, o Caminho do Ciclo',desc:'O pátio sagrado aos pés da Árvore-Avó. Aqui ficam a Pedra do Sopro, o Muro dos Chegados e os sete Assentos dos Guardiões. Use os botões de baixo para ver o Primeiro Sopro de cada Face.',lore:'ciclo',seed:71,
build(w){const s=w.scene;s.background=C('#0a1426');s.fog=new THREE.Fog('#0a1426',60,200);w.min=10;w.max=110;w.home={p:[-26,30,62],t:[0,4,-6]};w.polar=[.15,PI*.47];w.bloom=.85;w.bound=[0,0,24];
 const amb=new THREE.HemisphereLight(0x9fb8ff,0x1a2a1a,.55);s.add(amb);const moonL=new THREE.DirectionalLight(0xbfe4ff,.9);moonL.position.set(-30,50,30);moonL.castShadow=true;moonL.shadow.mapSize.set(1024,1024);Object.assign(moonL.shadow.camera,{left:-40,right:40,top:40,bottom:-40});s.add(moonL);
 const warm=new THREE.PointLight(0xffb36b,0,60,2);warm.position.set(0,4,0);s.add(warm);
 groundDisc(s,60,'#24402a','#3a5a34',{f:.2});forestRing(s,62,110,260,['#1f3a2a','#24402e','#2a4a34']);
 {const t=group(s,[0,0,-26]);const bark=std('#4e3a2e',{roughness:.95});t.add(mesh(new THREE.CylinderGeometry(3.4,5.5,26,12),bark,[0,13,0]));
  for(let k=0;k<9;k++){const a=k/9*TAU;t.add(tube([[0,4,0],[Math.cos(a)*6,1.5,Math.sin(a)*6],[Math.cos(a)*12,-.2,Math.sin(a)*12]],.9,bark,20))}
  [[0,30,0,10],[7,27,3,7],[-7,27.5,-1,7.5],[2,34,-3,6],[-3,25,6,6],[5,31,-6,6]].forEach(([a,b,c,r])=>t.add(mesh(new THREE.IcosahedronGeometry(r,1),std('#2f6b52',{flatShading:true}),[a,b,c])));
  t.add(pts(120,()=>{const a=rnd()*TAU,d=rr(5,13);return[Math.cos(a)*d,rr(18,26),Math.sin(a)*d,'#ffd27f']},1.6,{opacity:.95}));
  pick(w,t,'arvore');hot(w,{id:'arvore',name:'Árvore-Avó',at:anchor(t,0,40,0),cam:[22,16,30],lore:'ciclo'})}
 {const p=group(s,[0,0,16]);const st=std('#d9d4c7',{roughness:.7});p.add(mesh(new THREE.CylinderGeometry(.8,1,12,16),st,[-7,6,0]),mesh(new THREE.CylinderGeometry(.8,1,12,16),st,[7,6,0]),mesh(new THREE.BoxGeometry(19,1.2,1.6),st,[0,12.4,0]),mesh(new THREE.BoxGeometry(16,.8,1.2),st,[0,10.2,0]));
  const sp=spiralGlyph(2.4,glowM('#7fd8ff',2.4),.13);sp.position.y=7;p.add(sp);w.spiral=sp;pick(w,p,'portal');hot(w,{id:'portal',name:'Portal da Espiral',at:anchor(p,0,15,0),cam:[0,10,30],lore:'simbolos'})}
 {const g=group(s);g.add(mesh(new THREE.CylinderGeometry(3.2,3.6,1,9),std('#8d8a84',{flatShading:true}),[0,.5,0]));const rune=new THREE.Mesh(new THREE.TorusGeometry(4.3,.12,6,64),glowM('#7fd8ff',1.6));rune.rotation.x=-PI/2;rune.position.y=.1;g.add(rune);w.rune=rune;
  const baby=mesh(new THREE.SphereGeometry(.5,16,10),std('#f1e6d6'),[0,1.4,0]);baby.scale.set(1.5,.8,.8);g.add(baby);pick(w,g,'pedra');hot(w,{id:'pedra',name:'Pedra do Sopro',at:anchor(g,0,4,0),cam:[10,9,16],lore:'primeiro-sopro'})}
 {const m=group(s,[-24,0,4],.6);m.add(mesh(new THREE.BoxGeometry(12,3,1.4),std('#9b948a',{flatShading:true}),[0,1.5,0]));m.add(inst(new THREE.DodecahedronGeometry(.32,0),std('#ffffff'),60,(o,i)=>{o.position.set(-5.5+(i%15)*.78,.6+Math.floor(i/15)*.62,.75);o.rotation.set(rnd(),rnd(),0);return['#c9b48a','#8aa2c9','#c98a8a','#9cc98a','#d9d9d9','#6b6b6b'][i%6]}));
  pick(w,m,'muro');hot(w,{id:'muro',name:'Muro dos Chegados',at:anchor(m,0,5,0),cam:[-14,9,22],lore:'acolhida'})}
 {const g=group(s,[22,0,6]);g.add(mesh(new THREE.BoxGeometry(5,3.6,4),std('#6b5a48'),[0,1.8,0]));g.add(mesh(new THREE.ConeGeometry(4,2,4),std('#3a3a48'),[0,4.6,0]).rotateY(PI/4));const lm=winMat('#ffe7a8','#ffd27f',2);g.add(mesh(new THREE.BoxGeometry(1.6,2,.2),lm,[0,1,2.05],false));
  pick(w,g,'clero');hot(w,{id:'clero',name:'Casa dos Ouvintes',at:anchor(g,0,7,0),cam:[10,8,16],lore:'clero'})}
 hot(w,{id:'tabus',name:'Tabus',at:[10,3,-14],cam:[8,8,14],lore:'tabus'});
 hot(w,{id:'seitas',name:'Correntes e heresias',at:[-12,3,-14],cam:[-8,8,14],lore:'seitas'});
 w.seat=[];SEATS.forEach(([n,c],k)=>{const a=PI+.32+k*(PI-.64)/6,r=17,x=Math.cos(a)*r,z=Math.sin(a)*r;const sg=group(s,[x,0,z]);sg.lookAt(0,0,0);
  sg.add(mesh(new THREE.BoxGeometry(2.6,7,1.4),std('#6f6a66',{flatShading:true,roughness:.85}),[0,3.5,0]));sg.add(mesh(new THREE.BoxGeometry(3.4,.6,2.2),std('#5a5552'),[0,.3,0]));
  const em=new THREE.MeshStandardMaterial({color:'#111',emissive:c,emissiveIntensity:0});sg.add(mesh(new THREE.CircleGeometry(.75,32),em,[0,5.4,.72],false));
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.5,1.2,30,16,1,true),addM(c,0,{side:THREE.DoubleSide}));beam.position.y=22;sg.add(beam);w.seat.push({em,beam});pick(w,sg,'seat'+k);
  const e=EL.byId.guardioes;const info={t:'Assento '+ART[k]+' '+n,sub:'Guardião '+ART[k]+' '+n,cat:'Organização',rel:['guardioes','conclave']};
  hot(w,{id:'seat'+k,name:'Assento '+ART[k]+' '+n,at:anchor(sg,0,8.6,0),cam:[x*.35,9,z*.35+14],f:()=>{const on=EL.occ[k];info.body=e.body;info.acts=[{l:on?'Marcar como vago':'Marcar como ocupado',f:()=>{EL.occ[k]=!EL.occ[k];EL.saveOcc();selectHot('seat'+k)}}];info.sub='Guardião '+ART[k]+' '+n+' · '+(on?'ocupado':'vago');showInfo(info)}})});
 w.fx=pts(700,()=>[0,0,0,'#ffffff'],1.2,{opacity:0});s.add(w.fx);w.fxv=[];for(let i=0;i<700;i++)w.fxv.push([rnd()*TAU,rr(1,14),rr(0,12),rnd()]);
 w.roots=[];for(let k=0;k<8;k++){const a=k/8*TAU+.2;const r=tube([[Math.cos(a)*3,0,Math.sin(a)*3],[Math.cos(a)*5,2.5,Math.sin(a)*5],[Math.cos(a)*7,.5,Math.sin(a)*7],[Math.cos(a)*10,-1,Math.sin(a)*10]],.45,std('#6b4a32'),24);r.scale.y=.001;s.add(r);w.roots.push(r)}
 w.rite=null;w.riteT=0;
 const rite=(r)=>{w.rite=r;w.riteT=0;flyTo(V(-17,10,7),V(0,2.5,-1));const tx={raiz:['Face: Raiz','As raízes se movem sob a pedra e a terra esquenta. Animais se aproximam.'],veu:['Face: Véu','Névoa, silêncio súbito dos pássaros e vagalumes em pleno dia.'],centelha:['Face: Centelha','O vento muda de direção várias vezes e algo inesperado acontece.']}[r];
  showInfo({t:tx[0],sub:'O Primeiro Sopro',cat:'Religião',body:`<p>${tx[1]}</p><p>A origem da individualidade (Naturalista, Espiritualista ou Extraordinário) tende a seguir a Face de nascimento, mas não sempre. O rito é só para quem nasceu na ilha.</p>`,rel:['primeiro-sopro','faces','origens']})};
 w.acts=[{text:'Primeiro Sopro:'},{l:'Raiz',f:()=>rite('raiz')},{l:'Véu',f:()=>rite('veu')},{l:'Centelha',f:()=>rite('centelha')},{l:'Vista geral',icon:'map',f:()=>{w.rite=null;goHome()}}];
 w.leave=()=>{w.rite=null};
 const cc=new THREE.Color();
 w.update=(dt,now)=>{w.spiral.rotation.z+=dt*.4;w.rune.material.emissiveIntensity=1.2+.5*Math.sin(now*2);
  SEATS.forEach((d,k)=>{const on=EL.occ[k];w.seat[k].em.emissiveIntensity+=((on?2.6:0)-w.seat[k].em.emissiveIntensity)*.1;w.seat[k].beam.material.opacity+=((on?.16:0)-w.seat[k].beam.material.opacity)*.1});
  w.riteT+=dt;const r=w.rite,k=Math.min(1,w.riteT/2);
  w.roots.forEach((x,i)=>{const tg=r==='raiz'?sstep(0,1,k-i*.04):0;x.scale.y+=(Math.max(.001,tg)-x.scale.y)*.1});
  warm.intensity+=((r==='raiz'?2.2:0)-warm.intensity)*.08;amb.intensity+=((r==='veu'?.25:.55)-amb.intensity)*.05;
  s.fog.near+=((r==='veu'?5:60)-s.fog.near)*.03;s.fog.far+=((r==='veu'?70:200)-s.fog.far)*.03;
  const p=w.fx.geometry.attributes.position,c=w.fx.geometry.attributes.color;cc.set(r==='centelha'?'#fff2a8':r==='veu'?'#bfe8ff':'#c9a06a');
  for(let i=0;i<700;i++){const v=w.fxv[i];let x,y,z;if(r==='centelha'){const a=v[0]+now*(2+v[3]*2),rad=2+((v[2]+now*3)%12)*.6;x=Math.cos(a)*rad;z=Math.sin(a)*rad;y=(v[2]+now*3)%12}else if(r==='veu'){x=Math.cos(v[0])*v[1]*2+Math.sin(now*.3+i)*1.2;z=Math.sin(v[0])*v[1]*2;y=v[3]*6+Math.sin(now+i)*.5}else{x=Math.cos(v[0])*v[1];z=Math.sin(v[0])*v[1];y=v[3]*1.2}p.array[i*3]=x;p.array[i*3+1]=y;p.array[i*3+2]=z;c.array[i*3]=cc.r;c.array[i*3+1]=cc.g;c.array[i*3+2]=cc.b}
  p.needsUpdate=true;c.needsUpdate=true;w.fx.material.size=r==='veu'?2.6:1.2;w.fx.material.opacity+=((r?(r==='veu'?.55:.9):0)-w.fx.material.opacity)*.06};
}});
