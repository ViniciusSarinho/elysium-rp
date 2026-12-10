/* ================= TORRE DE PESQUISA e O MICÉLIO =================
 A torre é uma árvore de cerâmica e vidro: um tronco oco com o cristal de Elisita
 subindo por dentro, e os laboratórios brotando como folhas em espiral (ângulo áureo).
 O Micélio é outra cena: o plano de dados, onde a ilha aparece como informação. */

/* placa de neon que sempre olha para a câmera */
function neonSign(t,col,w=13){const tx=canvasTex(512,112,(g,W,H)=>{g.fillStyle='rgba(8,10,24,.82)';g.fillRect(0,0,W,H);g.strokeStyle=col;g.lineWidth=4;g.strokeRect(5,5,W-10,H-10);g.fillStyle=col;g.font='700 40px Figtree, Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';g.shadowColor=col;g.shadowBlur=12;g.fillText(t.toUpperCase(),W/2,H/2+2)});
 const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthWrite:false,toneMapped:false}));sp.scale.set(w,w*112/512,1);return sp}
const LABS=[
 ['lab-bio','Bioteca de Érebo','#5fe0b0'],['lab-flora','Estufa da Restituição','#8fe36b'],['lab-arsenal','Arsenal','#ff7a52'],['lab-eng','Oficina de Engenharia','#ffd36b'],
 ['lab-med','Ala Médica','#7fd8ff'],['lab-estratos','Sala dos Estratos','#c9a7ff'],['lab-mares','Tanque das Marés','#3fb0ff'],['lab-ceu','Observatório','#a9b8ff']];
const DEPT=LABS.map(l=>l[2]);

/* ---------- pesquisadores: jaleco longo, visor de dados e prancheta de luz ----------
 o.avatar: a mesma pessoa como avatar luminoso dentro do Micélio */
const LFG={};function lfGeo(){if(LFG.coat)return LFG;
 LFG.coat=new THREE.CylinderGeometry(.2,.34,1.08,10,1,true);LFG.coat.translate(0,-.54,0);
 LFG.chest=new THREE.CylinderGeometry(.19,.16,.56,8);LFG.chest.scale(1,1,.72);
 LFG.leg=new THREE.CylinderGeometry(.075,.06,.88,6);LFG.leg.translate(0,-.44,0);
 LFG.arm=new THREE.CylinderGeometry(.07,.05,.64,6);LFG.arm.translate(0,-.32,0);
 LFG.head=new THREE.SphereGeometry(.15,12,9);LFG.hair=new THREE.SphereGeometry(.165,12,8,0,TAU,0,PI*.55);LFG.hair.rotateX(-.35);
 LFG.visor=new THREE.BoxGeometry(.27,.05,.07);LFG.pad=new THREE.BoxGeometry(.26,.34,.02);return LFG}
function labFolk(par,n,f,o={}){const G=lfGeo(),av=!!o.avatar;
 const body=av?new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.6,blending:THREE.AdditiveBlending,depthWrite:false}):std('#ffffff',{roughness:.55,side:THREE.DoubleSide});
 const lit=new THREE.MeshBasicMaterial({color:'#ffffff',toneMapped:false});body.userData.noTx=1;
 const mk=(g,k,m)=>{const x=new THREE.InstancedMesh(g,m,n*k);x.castShadow=!av;x.frustumCulled=false;par.add(x);return x};
 const legs=mk(G.leg,2,body),coat=mk(G.coat,1,body),chest=mk(G.chest,1,body),arms=mk(G.arm,2,body),head=mk(G.head,1,body),hair=mk(G.hair,1,body),visor=mk(G.visor,1,lit),pad=mk(G.pad,1,lit);
 const d=[],col2=(m,i,c)=>{m.setColorAt(i*2,c);m.setColorAt(i*2+1,c)};
 for(let i=0;i<n;i++){const p=f(i);d.push(p);const dep=C(p.col||any(DEPT));
  if(av){const c=dep.clone().multiplyScalar(.8);[coat,chest,head,hair].forEach(m=>m.setColorAt(i,c));col2(legs,i,c);col2(arms,i,c);visor.setColorAt(i,C('#ffffff'));pad.setColorAt(i,dep)}
  else{const ct=C(any(o.coat||['#f4f5f2','#eef2f0','#e4f0ec','#f2efe6','#dfe8f0'])),cl=C(any(PANTS));coat.setColorAt(i,ct);col2(arms,i,ct);chest.setColorAt(i,dep.clone().multiplyScalar(.45));col2(legs,i,cl);head.setColorAt(i,C(any(SKIN)));hair.setColorAt(i,C(any(HAIR)));visor.setColorAt(i,dep);pad.setColorAt(i,dep)}
  p.sz=rr(.92,1.06);p.ph=rnd()*TAU;if(p.pad==null)p.pad=rnd()<.55;const v=Math.abs(p.s||0)*(p.r||0);p.mv=v>.05;p.fq=clamp(v*3.2,3,9)}
 const M=new THREE.Matrix4(),L=new THREE.Matrix4(),R=new THREE.Matrix4(),E=new THREE.Euler(),o3=new THREE.Object3D(),Z=new THREE.Matrix4().makeScale(0,0,0);
 const put=(im,k,x,y,z,rx,rz=0)=>{E.set(rx,0,rz);R.makeRotationFromEuler(E);R.setPosition(x,y,z);L.multiplyMatrices(M,R);im.setMatrixAt(k,L)};
 const all=[legs,coat,chest,arms,head,hair,visor,pad];
 return{d,update(t){d.forEach((p,i)=>{const a=p.a+t*(p.s||0),x=p.c[0]+Math.cos(a)*(p.r||0),z=p.c[1]+Math.sin(a)*(p.r||0);
   const w=p.mv?Math.sin(t*p.fq+p.ph):0,b=p.mv?Math.abs(Math.cos(t*p.fq+p.ph))*.05:Math.sin(t*1.5+p.ph)*.01;
   o3.position.set(x,(p.y||0)+b,z);o3.rotation.set(0,p.mv?-a+(p.s>=0?0:PI):(p.yaw||0),0);o3.scale.setScalar(p.sz);o3.updateMatrix();M.copy(o3.matrix);
   const lw=w*.55,work=p.mv?0:Math.sin(t*2.2+p.ph);
   put(legs,i*2,.1,.9,0,lw);put(legs,i*2+1,-.1,.9,0,-lw);put(chest,i,0,1.27,0,0);put(coat,i,0,1.52,0,p.mv?.04:0);
   if(p.mv){put(arms,i*2,.25,1.5,0,-w*.4,-.06);put(arms,i*2+1,-.25,1.5,0,w*.4,.06)}else{put(arms,i*2,.25,1.5,0,p.pad?-1.15:-.95-work*.25,-.2);put(arms,i*2+1,-.25,1.5,0,-.95+work*.25,.2)}
   put(head,i,0,1.75,0,p.mv?0:-.15);put(hair,i,0,1.79,-.02,p.mv?0:-.15);put(visor,i,0,1.77,.125,0);
   if(p.pad&&!p.mv)put(pad,i,.12,1.18,.4,-1.05);else pad.setMatrixAt(i,Z)});
  all.forEach(m=>m.instanceMatrix.needsUpdate=true)}}}

/* ---------- peças da arquitetura ---------- */
function twLeaf(L0,L1,W){const s=new THREE.Shape(),D=L1-L0;s.moveTo(L0,-W*.35);s.bezierCurveTo(L0+D*.3,-W*1.05,L0+D*.8,-W*.7,L1,0);s.bezierCurveTo(L0+D*.8,W*.7,L0+D*.3,W*1.05,L0,W*.35);s.lineTo(L0,-W*.35);return s}
// faixa vertical (guarda-corpo de vidro) ao longo de pontos [x,z]
function twStrip(P,h,mat){const pos=[];for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];pos.push(a[0],0,a[1],b[0],0,b[1],b[0],h,b[1],a[0],0,a[1],b[0],h,b[1],a[0],h,a[1])}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();return new THREE.Mesh(g,mat)}
const twTube=(P,r,mat,seg=40,closed=false,rad=8)=>new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p=>V(...p)),closed),seg,r,rad,closed),mat);
// costelas em hélice: sobem torcendo e se abrem no topo como uma flor
function twRibs(par,n,o,mat){for(let i=0;i<n;i++){const a0=i/n*TAU,P=[];for(let y=0;y<=o.top;y+=o.top/12){const a=a0+y/o.top*o.twist;const r=o.r0+(o.r1-o.r0)*y/o.top;P.push([Math.cos(a)*r,y,Math.sin(a)*r])}
  const at=a0+o.twist;[[o.r1*1.5,o.top+o.f*.35],[o.r1*2.4,o.top+o.f*.65],[o.r1*3.1,o.top+o.f*.6],[o.r1*3.5,o.top+o.f*.3]].forEach(([r,y],j)=>{const a=at+(j+1)*.06;P.push([Math.cos(a)*r,y,Math.sin(a)*r])});par.add(twTube(P,o.w,mat,90,false,7))}}

/* a Torre vista de fora, em miniatura (usada na capital) */
function torreMini(g,w){const cer=std('#f1ede4',{roughness:.4,metalness:.1}),gold=std('#d8b46a',{metalness:.7,roughness:.3}),gl=new THREE.MeshStandardMaterial({color:'#dff4ff',transparent:true,opacity:.35,roughness:.05,emissive:'#ff7ad9',emissiveIntensity:.25});
 g.add(mesh(new THREE.CylinderGeometry(6,7,1.6,32),cer,[0,.8,0]),mesh(new THREE.CylinderGeometry(2.2,2.2,36,20,1,true),gl,[0,19,0],false));twRibs(g,6,{r0:3,r1:2.4,top:37,twist:1.2,f:9,w:.22},cer);
 const lf=new THREE.ExtrudeGeometry(twLeaf(1.6,10,5),{depth:.35,bevelEnabled:false,curveSegments:16});lf.rotateX(-PI/2);
 for(let k=0;k<6;k++){const d=mesh(lf,cer,[0,7+k*4.6,0]);d.rotation.y=-PI/2+(k+1)*2.39996;g.add(d)}
 g.add(mesh(new THREE.CylinderGeometry(5,3.6,.8,24),cer,[0,37.4,0]),mesh(new THREE.TorusGeometry(5,.12,5,32).rotateX(PI/2),gold,[0,37.8,0]));
 const cr=mesh(new THREE.OctahedronGeometry(1.6,0),glowM('#ff7ad9',2),[0,44,0],false);cr.scale.y=1.8;g.add(cr);g.add(mesh(new THREE.CylinderGeometry(.5,.5,30,8,1,true),addM('#ff9ae8',.25),[0,58,0],false));return cr}

EL.def('elisita',{title:'Torre de Pesquisa',parent:'arcadia',kana:'けんきゅうとう',sub:'O centro de ciência da ilha',desc:'A torre é uma árvore de cerâmica e vidro. O cristal de Elisita sobe pelo tronco oco e os laboratórios brotam em espiral, um por andar, como folhas. No térreo, a Câmara de Imersão leva ao Micélio, o plano de dados da ilha. Em volta, sete campos de prova ligados por raízes testam as pesquisas em escala real. Use "Passeio pela torre" para subir andar por andar, ou "Campos de prova" para visitar os testes.',lore:'torre',seed:121,
build(w){const s=w.scene;s.fog=new THREE.Fog('#cfe8f6',420,1500);w.min=8;w.max=720;w.home={p:[0,150,430],t:[0,80,0]};w.bloom=.75;w.polar=[.05,PI*.56];w.water=[];
 skyRig(w,{R:1800,shadow:240,D:620});backdrop(s,1000,{h0:70,h1:180});
 const TOP=170,STEP=20,Y0=28;
 const cer=std('#f1ede4',{roughness:.4,metalness:.1}),cer2=std('#e2dccd',{roughness:.6}),gold=std('#d8b46a',{metalness:.7,roughness:.3}),
  glass=new THREE.MeshStandardMaterial({color:'#c8f4ff',transparent:true,opacity:.16,roughness:.05,metalness:.2,depthWrite:false,side:THREE.DoubleSide}),
  shaftM=new THREE.MeshStandardMaterial({color:'#e8f6ff',transparent:true,opacity:.22,roughness:.04,metalness:.2,emissive:'#ff7ad9',emissiveIntensity:.12,depthWrite:false,side:THREE.DoubleSide});
 [cer,cer2,gold].forEach(m=>m.userData.noTx=1);
 // chão, praça de pedra, espelhos d'água e jardim
 groundDisc(s,1000,'#6f9a52','#5a8a48',{f:.02});
 const pt=canvasTex(1024,1024,(g,W,H)=>{g.fillStyle='#e7e1d3';g.fillRect(0,0,W,H);g.translate(W/2,H/2);for(let r=60;r<W/2;r+=34){g.strokeStyle=`rgba(150,130,100,${r%68?.18:.32})`;g.lineWidth=r%68?2:4;g.beginPath();g.arc(0,0,r,0,TAU);g.stroke()}
  for(let k=0;k<48;k++){g.rotate(TAU/48);g.strokeStyle='rgba(150,130,100,.14)';g.lineWidth=2;g.beginPath();g.moveTo(120,0);g.lineTo(W/2,0);g.stroke()}});
 const plaza=mesh(new THREE.CircleGeometry(92,120).rotateX(-PI/2),new THREE.MeshStandardMaterial({map:pt,roughness:.8}),[0,.05,0],false);plaza.material.userData.noTx=1;s.add(plaza);
 [[.35,1.1],[PI-1.45,1.1],[PI+.35,1.1],[TAU-1.45,1.1]].forEach(([a0,l])=>{const wm=waterMat('#2f8ab8',{opacity:.9});w.water.push(wm);const p=new THREE.Mesh(new THREE.RingGeometry(62,74,64,1,a0,l).rotateX(-PI/2),wm);p.position.y=.12;s.add(p);
  s.add(mesh(new THREE.RingGeometry(74,75.2,64,1,a0,l).rotateX(-PI/2),cer2,[0,.14,0],false))});
 // hifas físicas: os cabos de luz que saem da torre para a cidade, gravados na pedra
 {const P=[];for(let k=0;k<30;k++){const a=k/30*TAU+rr(-.05,.05),pp=[];for(let j=0;j<=10;j++){const r=48+j*4.3,aa=a+Math.sin(j*.9+k)*.05;pp.push([Math.cos(aa)*r,.08,Math.sin(aa)*r])}P.push([flRib(pp,[-Math.sin(a),0,Math.cos(a)],pp.map((_,j)=>.18-j*.012),flCol('#7fd8ff','#2fb8ff'))])}
  s.add(new THREE.Mesh(flMerge(P),new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false})))}
 const leafM=flMat({bend:.0006,ds:1}),grassM=flMat({bend:.3,ds:1});
 s.add(flInst(flG('twArv',()=>flTree({h:11,r:.5,br:4,brL:3.6,leaf:['#2f7a46','#8acb6a'],cl:3,cr:2.4,bark:'#6a5440'})),leafM,120,q=>{let a,r;do{a=rnd()*TAU;r=rr(98,430)}while(!twFree(Math.cos(a)*r,Math.sin(a)*r,8));q.position.set(Math.cos(a)*r,0,Math.sin(a)*r);q.rotation.y=rnd()*TAU;q.scale.setScalar(rr(.8,1.3));return'#ffffff'},true));
 s.add(flInst(flG('twCerej',()=>flTree({h:7,r:.35,br:4,brL:2.6,brUp:.3,leaf:['#d86a9a','#ffd0e4'],cl:3,cr:1.8,sy:.6,bark:'#4a3430'})),leafM,26,q=>{const a=(rnd()+.5*Math.floor(rnd()*2))*PI*.9+.15,r=rr(80,88);q.position.set(Math.cos(a)*r,0,Math.sin(a)*r);q.rotation.y=rnd()*TAU;q.scale.setScalar(rr(.9,1.25));return'#ffffff'},true));
 s.add(flInst(flG('twCapim',()=>flMerge(flGrass(8,1.1,'#3f6a2a','#9acb6a'))),grassM,1100,q=>{let a,r;do{a=rnd()*TAU;r=rr(93,440)}while(!twFree(Math.cos(a)*r,Math.sin(a)*r,2));q.position.set(Math.cos(a)*r,0,Math.sin(a)*r);q.rotation.y=rnd()*TAU;q.scale.setScalar(rr(.8,1.5));return'#ffffff'}));
 lampPosts(s,[...Array(12)].map((_,k)=>[Math.cos(k/12*TAU+.13)*86,Math.sin(k/12*TAU+.13)*86]));
 // pódio, tronco de vidro e costelas de cerâmica
 s.add(mesh(new THREE.CylinderGeometry(42,46,4,96),cer,[0,2,0]),mesh(new THREE.TorusGeometry(42.1,.26,6,120).rotateX(PI/2),gold,[0,4,0],false));
 [0,1,2,3].forEach(k=>{const g=group(s,null,k*PI/2+PI/4);for(let j=0;j<4;j++)g.add(mesh(new THREE.BoxGeometry(13,1,1.4),cer2,[0,.5+j,46.2-j*1.1]))});
 const shaft=mesh(new THREE.CylinderGeometry(13,13,TOP-4,64,1,true),shaftM,[0,4+(TOP-4)/2,0],false);s.add(shaft);
 twRibs(s,12,{r0:16,r1:13.6,top:TOP+2,twist:1.25,f:30,w:.8},cer);twTrunk(s,w,TOP);
 for(let k=0;k<7;k++)s.add(mesh(new THREE.TorusGeometry(14.4,.34,6,80).rotateX(PI/2),gold,[0,Y0+k*STEP,0],false));
 // núcleo de Elisita: cresce do chão por dentro do tronco e vira um feixe de luz
 const cm=new THREE.MeshStandardMaterial({color:'#ffe9ff',emissive:'#b13dff',emissiveIntensity:1.1,roughness:.08,metalness:.1,transparent:true,opacity:.92,flatShading:true});cm.userData.noTx=1;
 const crys=group(s,[0,4,0]);for(let k=0;k<15;k++){const h=k?rr(7,20):50,c=mesh(new THREE.OctahedronGeometry(1,0),cm,[k?rr(-4.6,4.6):0,0,k?rr(-4.6,4.6):0]);c.scale.set(k?rr(1.3,2.1):3.2,h,k?rr(1.3,2.1):3.2);c.position.y=h*.7;c.rotation.set(k?rr(-.3,.3):0,rnd()*PI,k?rr(-.3,.3):0);crys.add(c)}
 const beam=mesh(new THREE.CylinderGeometry(3.2,3.2,320,24,1,true),addM('#ff9ae8',.15,{side:THREE.DoubleSide}),[0,210,0],false);s.add(beam);
 const cl=new THREE.PointLight(0xff8fe0,2.2,130,1.6);cl.position.set(0,34,0);s.add(cl);
 flDrift(s,w,180,()=>[rr(-6,6),rr(6,TOP),rr(-6,6)],()=>rnd()<.7?'#ffc8f4':'#ffffff',.6,{vy:4,y0:6,y1:TOP+10,amp:.7,sw:.8});
 pick(w,crys,'elisita');hot(w,{id:'elisita',name:'Núcleo de Elisita',at:anchor(crys,0,30,0),cam:[22,6,36],lore:'elisita'});
 // elevadores-cápsula correndo por fora do tronco
 w.caps=[0,2.1,4.2].map((a,k)=>{const x=Math.cos(a)*14.2,z=Math.sin(a)*14.2;s.add(mesh(new THREE.BoxGeometry(.4,TOP-6,.4),gold,[Math.cos(a)*15.2,4+(TOP-6)/2,Math.sin(a)*15.2],false));
  const c=group(s,[x,10,z]);c.scale.setScalar(1.5);c.add(mesh(new THREE.CylinderGeometry(1,1,2.4,16),glass,null,false),mesh(new THREE.CylinderGeometry(1.05,1.05,.25,16),cer,[0,1.3,0]),mesh(new THREE.CylinderGeometry(1.05,1.05,.25,16),cer,[0,-1.3,0]),mesh(new THREE.TorusGeometry(1.06,.06,5,24).rotateX(PI/2),glowM('#7fd8ff',2),[0,0,0],false));return{c,ph:k*2.1,sp:rr(.12,.2)}});
 // ===== os laboratórios =====
 const dk=std('#2a2f42',{metalness:.65,roughness:.35}),met=std('#a3acc0',{metalness:.85,roughness:.25});
 w.tanks=[];w.bub=[];w.plants=[];w.drones=[];w.sonar=[];w.anim=[];
 const B=[
 // 0 · Bioteca de Érebo: tanques com criaturas
 (g)=>{[['Medusa-Celeste','#9fd8ff',-7],['Sapo-Sino','#7fbf5a',0],['Raia-de-Vento','#c9a7ff',7]].forEach(([n,c,x],k)=>{const t=group(g,[x,0,-2]);t.add(mesh(new THREE.CylinderGeometry(2.7,2.9,.8,24),dk,[0,.4,0]),mesh(new THREE.CylinderGeometry(2.7,2.7,.6,24),dk,[0,8.5,0]));
   t.add(mesh(new THREE.CylinderGeometry(2.45,2.45,7.4,24,1,true),glass,[0,4.5,0],false));t.add(mesh(new THREE.CylinderGeometry(2.35,2.35,7.2,24),addM('#2fe0c0',.13),[0,4.5,0],false));
   const cr=fauna(n,c);cr.g.scale.setScalar(.55);cr.g.position.y=3.8;t.add(cr.g);w.tanks.push({cr,ph:k*2.1});
   const b=pts(36,()=>[rr(-1.8,1.8),rr(1,8),rr(-1.8,1.8),'#dffcff'],.45,{opacity:.75});t.add(b);w.bub.push(b)});
  g.add(mesh(new THREE.BoxGeometry(16,1,2),dk,[0,.9,5]));g.add(inst(new THREE.CylinderGeometry(.22,.22,.9,8),std('#ffffff',{transparent:true,opacity:.85,emissive:'#224',emissiveIntensity:.4}),14,(o,i)=>{o.position.set(-7+i*1.07,1.85,5);return any(['#5fe0b0','#ffd36b','#ff7ad9','#7fd8ff'])},false))},
 // 1 · Estufa da Restituição: plantas que rebrotam
 (g)=>{g.add(mesh(new THREE.SphereGeometry(9.5,32,16,0,TAU,0,PI/2),new THREE.MeshStandardMaterial({color:'#d8ffe0',transparent:true,opacity:.12,roughness:.05,side:THREE.DoubleSide,depthWrite:false}),[0,0,-1],false));
  const rb=new THREE.Mesh(new THREE.SphereGeometry(9.55,14,6,0,TAU,0,PI/2),new THREE.MeshBasicMaterial({color:'#8fe36b',wireframe:true,transparent:true,opacity:.3}));rb.position.z=-1;g.add(rb);
  for(let k=0;k<9;k++){const x=(k%3-1)*4.4,z=-1+(Math.floor(k/3)-1)*4.2;g.add(mesh(new THREE.CylinderGeometry(1.1,.85,1.2,12),std('#8a5a3a'),[x,.6,z]));const p=group(g,[x,1.2,z]);
   for(let j=0;j<5;j++){const l=mesh(new THREE.ConeGeometry(.45,2.6,5),std(any(['#4fae4f','#6fcf5a','#3f8f45']),{flatShading:true}),[Math.cos(j*1.3)*.4,1.3,Math.sin(j*1.3)*.4]);l.rotation.set(Math.cos(j*1.3)*.35,0,Math.sin(j*1.3)*.35);p.add(l)}
   p.add(mesh(new THREE.SphereGeometry(.35,8,6),glowM(any(['#ff7ad9','#ffd36b','#9fe6ff']),1.4),[0,2.7,0],false));w.plants.push({p,ph:k*.37})}},
 // 2 · Arsenal: armaduras, exoarmadura, lâminas e o banco de impacto
 (g)=>{const sc=std('#5fae8a',{metalness:.5,roughness:.4,flatShading:true});
  [[-9,met],[-6,sc]].forEach(([x,m])=>{const a=group(g,[x,0,-4]);a.add(mesh(new THREE.CylinderGeometry(.9,.9,.3,16),dk,[0,.15,0]),mesh(new THREE.CylinderGeometry(.12,.12,1.4,6),dk,[0,.9,0]),mesh(new THREE.CylinderGeometry(.8,.55,1.9,8),m,[0,2.5,0]),mesh(new THREE.SphereGeometry(.44,12,8),m,[0,3.85,0]),mesh(new THREE.BoxGeometry(.7,.12,.3),glowM('#7fd8ff',1.6),[0,3.88,.32],false));
   [-1,1].forEach(sx=>{a.add(mesh(new THREE.SphereGeometry(.45,10,8),m,[sx*.9,3.2,0]),mesh(new THREE.CylinderGeometry(.2,.17,1.6,8),m,[sx*1,2.3,0]))})});
  {const e=group(g,[1.5,0,-3.5]);e.scale.setScalar(1.7);const fr=std('#3a4058',{metalness:.7,roughness:.3}),pl=std('#c9cfdb',{metalness:.6,roughness:.35});
   [-1,1].forEach(sx=>{e.add(mesh(new THREE.BoxGeometry(.5,1.6,.6),fr,[sx*.45,.8,0]),mesh(new THREE.BoxGeometry(.6,.25,.9),fr,[sx*.45,.12,.15]),mesh(new THREE.BoxGeometry(.45,1.5,.5),pl,[sx*1.15,2.4,0]),mesh(new THREE.BoxGeometry(.5,.5,.6),fr,[sx*1.15,1.5,.1]))});
   e.add(mesh(new THREE.BoxGeometry(1.7,1.5,1),pl,[0,2.4,0]),mesh(new THREE.BoxGeometry(1.2,.6,.8),fr,[0,1.5,0]),mesh(new THREE.BoxGeometry(.8,.6,.7),pl,[0,3.45,0]));
   const ec=mesh(new THREE.OctahedronGeometry(.32,0),glowM('#ff7ad9',2.2),[0,2.5,.55],false);e.add(ec);w.exo=ec}
  {const r=group(g,[-2,0,-7.5]);r.add(mesh(new THREE.BoxGeometry(5.4,3.8,.3),dk,[0,2.4,0]));for(let k=0;k<6;k++){r.add(mesh(new THREE.BoxGeometry(.12,2.6,.04),met,[-2.1+k*.84,2.8,.25]),mesh(new THREE.TorusGeometry(.22,.05,6,12),std('#c8a670',{metalness:.6}),[-2.1+k*.84,1.45,.25]))}}
  {const t=group(g,[8,0,1]);t.add(mesh(new THREE.BoxGeometry(6,.4,3),dk,[0,.2,0]));t.add(mesh(new THREE.BoxGeometry(.5,3.2,2.6),std('#6a5a48',{flatShading:true}),[2.2,2,0]));const ram=mesh(new THREE.CylinderGeometry(.45,.45,3,12).rotateZ(PI/2),met,[-1,2,0]);t.add(ram);
   t.add(mesh(new THREE.BoxGeometry(.4,2.6,.4),dk,[-2.7,1.3,0]));const sp=pts(30,()=>[1.8,2+rr(-.9,.9),rr(-.9,.9),'#ffd36b'],.9,{opacity:0});t.add(sp);w.ram={ram,sp}}},
 // 3 · Oficina de Engenharia: braço robótico, drones e baterias
 (g)=>{const arm=group(g,[-4,0,-2]);arm.add(mesh(new THREE.CylinderGeometry(1.2,1.4,.8,16),dk,[0,.4,0]));const j1=group(arm,[0,.8,0]);j1.add(mesh(new THREE.BoxGeometry(.7,3.4,.7),std('#ffb84a',{metalness:.4,roughness:.4}),[0,1.7,0]));
  const j2=group(j1,[0,3.4,0]);j2.add(mesh(new THREE.SphereGeometry(.5,12,8),dk));j2.add(mesh(new THREE.BoxGeometry(.55,2.8,.55),std('#ffb84a',{metalness:.4,roughness:.4}),[0,1.4,0]));const tip=mesh(new THREE.ConeGeometry(.35,.7,8),met,[0,3,0]);j2.add(tip);w.arm={j1,j2};
  for(let k=0;k<6;k++){g.add(mesh(new THREE.CylinderGeometry(.6,.6,2.4,16),dk,[4+(k%3)*1.5,1.2,-5+Math.floor(k/3)*1.6]));g.add(mesh(new THREE.CylinderGeometry(.62,.62,.25,16),glowM('#ff7ad9',1.6),[4+(k%3)*1.5,1.6,-5+Math.floor(k/3)*1.6],false))}
  g.add(mesh(new THREE.BoxGeometry(18,.6,1.6),dk,[0,.8,4.5]));
  for(let k=0;k<4;k++){const d=group(g);d.add(mesh(new THREE.BoxGeometry(.9,.25,.9),std('#e9eef6',{metalness:.4})));[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>d.add(mesh(new THREE.TorusGeometry(.32,.05,4,14),dk,[a*.6,.1,b*.6]).rotateX(PI/2)));d.add(mesh(new THREE.SphereGeometry(.1,6,4),glowM('#7fff9a',2),[0,-.1,.45],false));w.drones.push({d,ph:k*1.6})}},
 // 4 · Ala Médica: maca, holograma do corpo e prótese
 (g)=>{g.add(mesh(new THREE.BoxGeometry(2.4,1,5.4),std('#e8eef4'),[-4,.9,0]),mesh(new THREE.BoxGeometry(2,.3,5),std('#bfe6ff'),[-4,1.55,0]));const pat=mesh(new THREE.CylinderGeometry(.42,.42,3.6,10),std('#6a8aa8'),[-4,2,.2]);pat.rotation.x=PI/2;g.add(pat);g.add(mesh(new THREE.SphereGeometry(.38,12,8),std('#e0b896'),[-4,2.05,-2]));
  const lamp=new THREE.Mesh(new THREE.TorusGeometry(1.8,.18,8,32),glowM('#e9f6ff',1.4));lamp.rotation.x=PI/2;lamp.position.set(-4,6,0);g.add(lamp);
  const holo=group(g,[4,0,-1]);holo.add(mesh(new THREE.CylinderGeometry(1.6,1.8,.5,24),dk,[0,.25,0]));const hw=new THREE.MeshBasicMaterial({color:'#7fd8ff',wireframe:true,transparent:true,opacity:.55});const hb=group(holo,[0,.6,0]);
  hb.add(new THREE.Mesh(new THREE.CylinderGeometry(.55,.4,2.2,10),hw).translateY(2.6),new THREE.Mesh(new THREE.SphereGeometry(.45,10,8),hw).translateY(4.1),new THREE.Mesh(new THREE.CylinderGeometry(.18,.15,2.1,6),hw).translateX(.85).translateY(2.6),new THREE.Mesh(new THREE.CylinderGeometry(.18,.15,2.1,6),hw).translateX(-.85).translateY(2.6),new THREE.Mesh(new THREE.CylinderGeometry(.2,.16,2.2,6),hw).translateX(.3).translateY(.6),new THREE.Mesh(new THREE.CylinderGeometry(.2,.16,2.2,6),hw).translateX(-.3).translateY(.6));
  hb.add(mesh(new THREE.BoxGeometry(.5,.6,.2),glowM('#ff7ad9',2),[.85,2.4,0],false));w.holo=hb;
  const pr=group(g,[8.5,0,2]);pr.add(mesh(new THREE.CylinderGeometry(1,1,.4,20),std('#c9cfd8'),[0,.2,0]),mesh(new THREE.BoxGeometry(.5,3.6,.5),std('#9aa2b2',{metalness:.5}),[0,2.2,0]),mesh(new THREE.SphereGeometry(.6,12,8),std('#c8a670',{metalness:.5}),[0,4.2,0]),mesh(new THREE.BoxGeometry(.3,2.6,.3),glowM('#ff7ad9',1.4),[.55,2.8,0],false))},
 // 5 · Sala dos Estratos: colunas de rocha das sete camadas
 (g)=>{EL.LAYERS.forEach((L,i)=>{const x=-9+i*3,c=group(g,[x,0,-3]);c.add(mesh(new THREE.CylinderGeometry(1.1,1.1,.4,16),glowM(L.sky[1],1.4),[0,.2,0],false));
   const cs=[L.side,L.sky[1],L.sky[0],L.side];cs.forEach((col,j)=>c.add(mesh(new THREE.CylinderGeometry(.8,.8,1.5,14),std(col,{roughness:.9,flatShading:true}),[0,1.15+j*1.5,0])));
   const lab=neonSign('Camada '+L.n,L.sky[1],3.4);lab.position.set(0,7.6,0);c.add(lab)});
  const tb=group(g,[0,0,4]);tb.add(mesh(new THREE.CylinderGeometry(3,3.2,1,32),dk,[0,.5,0]));const hs=group(tb,[0,1.4,0]);EL.LAYERS.forEach((L,i)=>{const r=new THREE.Mesh(new THREE.TorusGeometry(2.6-i*.3,.08,6,48),glowM(L.sky[1],1.6));r.rotation.x=PI/2;r.position.y=3.6-i*.5;hs.add(r)});w.strata=hs},
 // 6 · Tanque das Marés: ondas, sonar e uma criatura marinha
 (g)=>{g.add(mesh(new THREE.CylinderGeometry(8,8.4,1.4,48,1,true),std('#2a3a52',{metalness:.5,side:THREE.DoubleSide}),[0,.7,-1]));g.add(mesh(new THREE.TorusGeometry(8,.3,8,64),std('#3a4a68',{metalness:.6}),[0,1.4,-1]).rotateX(PI/2));
  const wm2=waterMat('#1f8ac0',{opacity:.85});w.water.push(wm2);const wa=new THREE.Mesh(new THREE.CircleGeometry(7.9,48),wm2);wa.rotation.x=-PI/2;wa.position.set(0,1.1,-1);g.add(wa);
  const fish=fauna('Dentes-de-Abismo','#3a6a8a');fish.g.scale.setScalar(.45);g.add(fish.g);w.fish={f:fish,g};
  for(let k=0;k<3;k++){const r=new THREE.Mesh(new THREE.RingGeometry(.9,1.1,48),addM('#7fd8ff',.6,{side:THREE.DoubleSide}));r.rotation.x=-PI/2;r.position.set(0,1.2,-1);g.add(r);w.sonar.push(r)}},
 // 7 · Observatório: cúpula, telescópio e a Lua Azul em holograma
 (g)=>{const d=group(g,[0,0,-2]);d.add(mesh(new THREE.CylinderGeometry(6,6.2,4,32),std('#cfd6e2',{metalness:.3,roughness:.4}),[0,2,0]));const dome=group(d,[0,4,0]);dome.add(mesh(new THREE.SphereGeometry(6,32,16,.35,TAU-.7,0,PI/2),std('#e8ecf2',{metalness:.4,roughness:.3,side:THREE.DoubleSide})));
  const tel=mesh(new THREE.CylinderGeometry(.7,.9,7,16),std('#3a4058',{metalness:.7}),[0,2.6,1.4]);tel.rotation.x=-.75;dome.add(tel);w.dome=dome;
  const moon=mesh(new THREE.SphereGeometry(1.6,24,16),glowM('#7fb8ff',1.6),[6,9,3],false);g.add(moon);const mr=new THREE.Mesh(new THREE.TorusGeometry(2.4,.06,6,48),glowM('#bfe0ff',1.4));mr.position.copy(moon.position);mr.rotation.x=1.2;g.add(mr);w.moon=mr;
  const vane=group(g,[-7,0,2]);vane.add(mesh(new THREE.CylinderGeometry(.1,.12,6,6),met,[0,3,0]));const cup=group(vane,[0,6,0]);for(let k=0;k<3;k++){const p=group(cup);p.rotation.y=k*TAU/3;p.add(mesh(new THREE.SphereGeometry(.3,8,6,0,TAU,0,PI/2),met,[.9,0,0]).rotateZ(PI/2))}w.vane=cup}];
 // cada laboratório é uma folha da torre, numa espiral de ângulo áureo
 w.labs=[];const vineG=flG('twVinhas',()=>{const P=[];for(let j=0;j<5;j++){const x=flR(-1,1),z=flR(-.5,.5),L=flR(2,5.5);P.push([flLimb([[x,0,z],[x+flR(-.3,.3),-L*.5,z+.2],[x,-L,z]],.07,.03,5,4,flCol('#3f8a3a','#7acb5a'))]);P.push([flBlob(.35,1,.3,.6),'#4f9a4a',flMx([x,-.1,z])])}return flMerge(P)}),vineM=flMat({ds:1});
 const folkSpec=[];
 const deck=(k,a,y,o={})=>{const[id,name,col]=LABS[k];const g=group(s,[0,y,0]);g.rotation.y=a;const L=o.L||60,W=o.W||27;
  const sh=twLeaf(12,L,W),geo=new THREE.ExtrudeGeometry(sh,{depth:1.4,bevelEnabled:true,bevelThickness:.25,bevelSize:.35,bevelSegments:2,curveSegments:28});geo.rotateX(-PI/2);geo.translate(0,-1.65,0);g.add(mesh(geo,cer));
  const pts=sh.getPoints(90).map(p=>[p.x,-p.y]);g.add(twTube(pts.map(p=>[p[0],.06,p[1]]),.1,glowM(col,1.2),180,true,5));
  const rail=pts.filter(p=>p[0]>15);g.add(twStrip(rail,1.3,glass));g.add(twTube(rail.map(p=>[p[0],1.3,p[1]]),.06,gold,120,false,5));
  g.add(mesh(new THREE.BoxGeometry(L-16,.05,3.4),cer2,[(L+12)/2+1,.03,0],false));
  // nervuras acesas por baixo (à noite), como veias de uma folha
  const vm=winMat('#000000',col,1.6);w.win.push(vm);const vein=[];const edgeAt=x=>{let best=pts[0];pts.forEach(p=>{if(p[1]>0&&Math.abs(p[0]-x)<Math.abs(best[0]-x))best=p});return best[1]};
  vein.push([[13,-1.75,0],[L-2,-1.75,0]]);for(let j=1;j<7;j++){const x=12+j*(L-14)/7,e=edgeAt(x+4)*.92;[1,-1].forEach(sg=>vein.push([[x,-1.75,0],[x+4,-1.75,sg*e]]))}
  vein.forEach(v=>g.add(twTube(v,.09,vm,4,false,4)));
  [[1,0],[-1,0],[0,1]].forEach(([sz,c])=>g.add(twTube([[13,-18-c*5,0],[20,-8-c*2,sz*3.6],[32+c*12,-1.8,sz*6]],.7,cer,24,false,7)));
  const vi=new THREE.InstancedMesh(vineG,vineM,8);vi.frustumCulled=false;const q=new THREE.Object3D();pts.filter(p=>p[0]>22).filter((_,j)=>j%7===3).slice(0,8).forEach((p,j)=>{q.position.set(p[0]*.97,0,p[1]*.97);q.rotation.y=rr(0,TAU);q.scale.setScalar(rr(.8,1.2));q.updateMatrix();vi.setMatrixAt(j,q.matrix)});g.add(vi);
  const lt=new THREE.PointLight(col,.9,48,2);lt.position.set(34,12,0);g.add(lt);
  const ct=group(g,[36,0,0]);ct.rotation.y=PI/2;ct.scale.setScalar(1.55);B[k](ct);twConsole(g,col,w);
  const sg=neonSign(name,col,15);sg.position.set(15.5,15,0);sg.rotation.y=PI/2;g.add(sg);pick(w,g,id);
  const wx=(lx,lz)=>[lx*Math.cos(a)+lz*Math.sin(a),-lx*Math.sin(a)+lz*Math.cos(a)],c=wx(36,0);
  hot(w,{id,name,at:anchor(g,36,5,0),cam:[Math.cos(a)*44+Math.sin(a)*20,13,-Math.sin(a)*44+Math.cos(a)*20],lore:id});
  // gente trabalhando no andar
  [[19.5,4],[19.5,-4],[19.5,0],[48,12],[48,-12]].forEach(([lx,lz])=>{const p=wx(lx,lz),tg=lx<25?wx(17,lz):c,yaw=Math.atan2(tg[0]-p[0],tg[1]-p[1]);folkSpec.push({c:p,y,yaw,col,work:1})});
  [[52,0,3],[26,0,2.2],[40,0,4.5]].forEach(([lx,lz,r])=>{const p=wx(lx,lz);folkSpec.push({c:p,y,r,a:rnd()*TAU,s:rr(.25,.4)*(rnd()<.5?-1:1),col})});
  w.labs.push({id,a,y,c});return g};
 for(let k=0;k<7;k++)deck(k,-PI/2+(k+1)*2.39996,Y0+k*STEP);
 // coroa: o Observatório no topo, sob as costelas abertas e as folhas solares
 {const[id,name,col]=LABS[7];const g=group(s,[0,TOP,0]);g.add(mesh(new THREE.CylinderGeometry(24,16,3,72),cer,[0,-1.5,0]),mesh(new THREE.TorusGeometry(24,.16,5,120).rotateX(PI/2),glowM(col,1.3),[0,.06,0],false));
  const rp=[];for(let j=0;j<=96;j++){const a=j/96*TAU;rp.push([Math.cos(a)*23.6,Math.sin(a)*23.6])}g.add(twStrip(rp,1.3,glass));
  const ct=group(g,[0,0,0]);ct.scale.setScalar(1.6);B[7](ct);const sg=neonSign(name,col,15);sg.position.set(0,27,0);g.add(sg);pick(w,g,id);
  hot(w,{id,name,at:anchor(g,0,12,0),cam:[38,22,48],lore:id});w.labs.push({id,a:0,y:TOP,c:[0,0],top:1});
  for(let j=0;j<6;j++){const a=j/6*TAU;const p=[Math.cos(a)*16,Math.sin(a)*16];folkSpec.push({c:p,y:TOP,yaw:Math.atan2(-p[0],-p[1]),col,work:1})}
  const sl=new THREE.ShapeGeometry(twLeaf(0,13,6)),slM=std('#d8c070',{metalness:.55,roughness:.3,emissive:'#5a3a00',emissiveIntensity:.25,side:THREE.DoubleSide});slM.userData.noTx=1;
  for(let j=0;j<10;j++){const a=(j+.5)/10*TAU+1.25,m=mesh(sl,slM,[Math.cos(a)*19,TOP+17,Math.sin(a)*19]);m.rotation.set(0,-a,0);m.rotateZ(.55);m.rotateX(PI/2);s.add(m)}}
 // ===== térreo: a Câmara de Imersão, porta para o Micélio =====
 {const ic=group(s,[0,4,0]);ic.rotation.y=-PI/2;const X=29;
  ic.add(mesh(new THREE.CylinderGeometry(10.5,10.5,.2,64),std('#1a2030',{metalness:.5,roughness:.35}),[X,.1,0],false),mesh(new THREE.TorusGeometry(10.5,.12,5,80).rotateX(PI/2),glowM('#7fd8ff',1.4),[X,.22,0],false));
  for(let k=0;k<14;k++){const a=k/14*TAU,r=mesh(new THREE.BoxGeometry(8.6,.04,.14),glowM('#2fb8ff',1),[X+Math.cos(a)*5.4,.22,Math.sin(a)*5.4],false);r.rotation.y=-a;ic.add(r)}
  const raiz=group(ic,[X,0,0]);raiz.add(mesh(new THREE.CylinderGeometry(1.4,1.9,3.4,6),std('#20263a',{metalness:.55,roughness:.3}),[0,1.7,0]));raiz.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.CylinderGeometry(1.42,1.92,3.42,6)),new THREE.LineBasicMaterial({color:'#7fd8ff'})).translateY(1.7));
  const rc=mesh(new THREE.OctahedronGeometry(.9,0),cm,[0,5,0],false);rc.scale.y=1.8;raiz.add(rc);w.raizC=rc;
  hot(w,{id:'imersao',name:'Câmara de Imersão',at:anchor(ic,X,8,0),cam:[0,14,30],lore:'imersao'});pick(w,raiz,'imersao');
  // cápsulas de imersão: pesquisadores deitados, visor aceso
  const podM=std('#f1ede4',{roughness:.35}),lid=new THREE.MeshStandardMaterial({color:'#bff4ff',transparent:true,opacity:.28,roughness:.05,depthWrite:false,side:THREE.DoubleSide});podM.userData.noTx=1;
  for(let k=0;k<8;k++){const a=(k+.5)/9*TAU+PI*.12;if(Math.cos(a)>.75)continue;const p=group(ic,[X+Math.cos(a)*7,0,Math.sin(a)*7]);p.lookAt(ic.localToWorld(V(X,0,0)));
   p.add(mesh(new THREE.BoxGeometry(1.5,.8,3),podM,[0,.4,0]),mesh(new THREE.BoxGeometry(1.2,.08,2.7),glowM('#7fd8ff',1.2),[0,.84,0],false));
   const lidm=new THREE.Mesh(new THREE.CylinderGeometry(.75,.75,2.9,16,1,true,0,PI).rotateX(PI/2).rotateZ(PI/2),lid);lidm.position.y=.85;lidm.rotation.y=PI/2;p.add(lidm);
   p.add(mesh(new THREE.CylinderGeometry(.24,.2,1.7,8).rotateX(PI/2),std(any(['#3a4a6a','#5a3a4a','#2a4a3a'])),[0,1.05,.3]),mesh(new THREE.SphereGeometry(.17,10,8),std(any(SKIN)),[0,1.05,-.75]),mesh(new THREE.BoxGeometry(.3,.06,.08),glowM('#ff7ad9',2.4),[0,1.12,-.9],false))}
  // o portal: a passagem para o plano de dados
  const pg=group(ic,[X+10.6,0,0]);pg.rotation.y=PI/2;pg.add(mesh(new THREE.BoxGeometry(8.4,.6,2),cer,[0,.3,0]),mesh(new THREE.TorusGeometry(3.6,.42,10,64),cer,[0,4.4,0]),mesh(new THREE.TorusGeometry(3.15,.08,6,64),glowM('#7fd8ff',2.4),[0,4.4,0],false));
  const sw=canvasTex(512,512,(g,W,H)=>{g.translate(W/2,H/2);for(let k=0;k<70;k++){g.rotate(TAU/70*3.1);g.strokeStyle=`rgba(${k%3?127:255},${k%3?216:122},255,${.25+Math.random()*.4})`;g.lineWidth=2+Math.random()*3;g.beginPath();for(let r=10;r<W/2;r+=8){const a=r*.02;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.stroke()}});
  const disc=mesh(new THREE.CircleGeometry(3.15,48),new THREE.MeshBasicMaterial({map:sw,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),[0,4.4,0],false);pg.add(disc);w.portal=disc;
  pick(w,pg,'go-micelio');door(w,'micelio',anchor(pg,0,9.4,0),{name:'O Micélio',verb:'Mergulhar no'});
  for(let j=0;j<6;j++){const a=j/6*TAU+.3;ic.add(twTube([[X+Math.cos(a)*11,0,Math.sin(a)*11],[X+Math.cos(a)*8,7,Math.sin(a)*8],[X,10.5,0]],.28,cer,24,false,6))}
  const sg=neonSign('Câmara de Imersão','#7fd8ff',10);sg.position.set(X,13.5,0);ic.add(sg);
  [[X-3,4],[X-3,-4],[X+4,-6]].forEach(([lx,lz])=>{const p=[-lz,lx],yaw=Math.atan2(0-p[0],X-p[1]);folkSpec.push({c:p,y:4,yaw,col:'#7fd8ff',work:1})})}
 // gente: pesquisadores na praça e nos andares, visitantes
 for(let k=0;k<60;k++)folkSpec.push({c:[0,0],y:0,r:rr(50,86),a:rnd()*TAU,s:rr(.02,.05)*(rnd()<.5?-1:1)});
 twCampus(w,s,folkSpec,{cer,cer2,gold,glass,dk,met,cm});const folk=labFolk(s,folkSpec.length,i=>folkSpec[i]);const visit=walkers(s,30,()=>({c:[0,0],r:rr(50,86),a:rnd()*TAU,s:rr(.02,.05)*(rnd()<.5?-1:1)}));
 // drones de carga e pássaros em volta da torre
 const drones=[];for(let k=0;k<10;k++){const d=group(s);d.add(mesh(new THREE.CylinderGeometry(.9,.9,.3,16),cer),mesh(new THREE.TorusGeometry(.9,.06,4,20).rotateX(PI/2),glowM(any(DEPT),2),[0,0,0],false),mesh(new THREE.BoxGeometry(.8,.7,.8),std('#c8a670'),[0,-.55,0]));d.scale.setScalar(1.4);drones.push({d,r:rr(40,90),y:rr(20,TOP),sp:rr(.06,.12)*(k%2?1:-1),ph:rnd()*TAU})}
 flFlyers(s,w,14,()=>[rr(-40,40),rr(100,190),rr(-40,40)],{kind:'bird',c0:'#3a3a40',c1:'#7a7a80',r0:50,r1:110,sp:.25,size:1.3});
 // passeio: do térreo à coroa
 const tour=()=>{const st=w.labs.filter(L=>!L.top).map(L=>{const P=V(L.c[0],L.y+5,L.c[1]);return{p:[P.x+Math.cos(L.a)*44+Math.sin(L.a)*20,P.y+14,P.z-Math.sin(L.a)*44+Math.cos(L.a)*20],t:[P.x,P.y,P.z],d:2.2,wait:2600,f:()=>showInfo(L.id)}});
  flyPath([{p:[0,120,330],t:[0,85,0],d:2,wait:1800,f:()=>showInfo('torre')},{p:[0,24,82],t:[0,8,29],d:2.2,wait:2600,f:()=>showInfo('imersao')},{p:[-22.5,26,36.6],t:[-30.5,8,12.6],d:2,wait:2800,f:()=>showInfo(TW_INFO['luz-solida'])},...st,{p:[44,TOP+26,56],t:[0,TOP+8,0],d:2.4,wait:2600,f:()=>showInfo('lab-ceu')},...twTourCampus(w),{p:[0,60,90],t:[0,34,0],d:2.6,f:()=>showInfo('elisita')}])};
 w.acts=[{l:'Passeio pela torre',icon:'play',cls:'gold',f:tour},{l:'Mergulhar no Micélio',icon:'play',f:()=>go('micelio')},{l:'Campos de prova',icon:'play',f:()=>flyPath(twTourCampus(w))},{l:'Vista geral',icon:'map',f:goHome},{l:'Voltar à capital',icon:'up',f:()=>go('arcadia')}];
 w.update=(dt,now)=>{folk.update(now);visit.update(now);w.campusUp(dt,now);if(w.fx)for(const f of w.fx)f(dt,now);
  cm.emissiveIntensity=.9+.35*Math.sin(now*1.3);cl.intensity=2+.6*Math.sin(now*1.3);beam.material.opacity=.12+.05*Math.sin(now*1.3);
  w.caps.forEach(c=>{c.c.position.y=8+(Math.sin(now*c.sp+c.ph)*.5+.5)*(TOP-14)});w.portal.rotation.z-=dt*.8;w.raizC.rotation.y+=dt;
  drones.forEach(D=>{const a=now*D.sp+D.ph;D.d.position.set(Math.cos(a)*D.r,D.y+Math.sin(now*.7+D.ph)*2,Math.sin(a)*D.r)});
  w.tanks.forEach(t=>{t.cr.anim(now+t.ph,1);t.cr.g.position.y=3.8+Math.sin(now*.8+t.ph)*.6;t.cr.g.rotation.y=now*.3+t.ph});
  w.bub.forEach(b=>{const p=b.geometry.attributes.position;for(let i=0;i<p.count;i++){let y=p.getY(i)+dt*1.6;if(y>8)y=1;p.setY(i,y)}p.needsUpdate=true});
  w.plants.forEach(q=>{const u=(now*.1+q.ph)%1;q.p.scale.set(.5+u*.6,.15+u*1.05,.5+u*.6)});
  {const c=(now*.7)%1,hit=c>.82;w.ram.ram.position.x=-1+sstep(.55,.82,c)*1.6-sstep(.86,1,c)*1.6;w.ram.sp.material.opacity=hit?(1-(c-.82)/.18):0;w.ram.sp.scale.setScalar(1+(c-.82)*4);w.exo.material.emissiveIntensity=1.8+Math.sin(now*3)*.6;w.exo.rotation.y+=dt*2}
  w.arm.j1.rotation.y=Math.sin(now*.6)*1.2;w.arm.j2.rotation.z=-.6+Math.sin(now*.9)*.5;
  w.drones.forEach((d,k)=>{const a=now*.5+d.ph;d.d.position.set(Math.cos(a)*6,6+Math.sin(now*1.3+k),-1+Math.sin(a)*3.5);d.d.rotation.y=-a});
  w.holo.rotation.y+=dt*.6;w.strata.rotation.y+=dt*.4;w.dome.rotation.y+=dt*.12;w.moon.rotation.z+=dt*.5;w.vane.rotation.y+=dt*3;
  {const f=w.fish,a=now*.35;f.f.g.position.set(Math.cos(a)*4.6,.55,-1+Math.sin(a)*4.6);f.f.g.rotation.y=-a;f.f.anim(now,1)}
  w.sonar.forEach((r,k)=>{const u=(now*.35+k/3)%1;r.scale.setScalar(1+u*6.5);r.material.opacity=(1-u)*.6})};
}});

/* ================= O MICÉLIO: o plano de dados ================= */
const MZ_HEX='float hexE(vec2 p){vec2 r=vec2(1.,1.732),h=r*.5;vec2 a=mod(p,r)-h,b=mod(p-h,r)-h;vec2 g=dot(a,a)<dot(b,b)?a:b;vec2 q=abs(g);return max(dot(q,vec2(.5,.866)),q.x);}';
const MZ_VW='varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
const mzMat=(o)=>{const m=new THREE.ShaderMaterial(Object.assign({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide},o));m.userData.noTx=1;return m};
// relevo da ilha como o Micélio o lê
const mzIsl=(x,z)=>{const r=Math.hypot(x*1.08,z)/98,n=fbm(x*.018+3,z*.018+7,4);return Math.max(0,(1-r*r)*1.1+(n-.5)*.9-.1)*34};
EL.def('micelio',{title:'O Micélio',parent:'elisita',kana:'きんしたい',sub:'O plano de dados da ilha',desc:'Do outro lado da Câmara de Imersão, a ilha vira informação. O relevo em curvas de nível, as Hifas pulsando entre bairros, as Raízes descendo no escuro dentro da Membrana e o Bosque, onde os avatares andam. Use "Pulso no Micélio" para mandar uma onda pela rede. No centro, a Torre aparece feita de dados, com os campos de prova girando em volta; os veios de Elisita dobram a grade e o Coração pulsa lá embaixo.',lore:'micelio',seed:131,
build(w){const s=w.scene;s.background=C('#03050d');s.fog=new THREE.FogExp2('#03050d',.0016);w.min=10;w.max=560;w.home={p:[0,130,280],t:[0,8,0]};w.polar=[.04,PI*.9];w.bloom=1.15;
 const U={uT:{value:0},uP:{value:-1},uS:{value:MZ_STONES.map(([x,z])=>new THREE.Vector4(x,z,14,.6))},uA:{value:-1},uR:{value:new THREE.Vector3(0,0,-1)},uD:{value:1}};
 // céu: escuro, com fios de dados e uma aurora de Elisita
 s.add(new THREE.Mesh(new THREE.SphereGeometry(1400,32,16),mzMat({side:THREE.BackSide,blending:THREE.NormalBlending,transparent:false,fog:false,uniforms:U,vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float uT,uD;varying vec3 vP;void main(){vec3 d=normalize(vP);float h=d.y,az=atan(d.z,d.x);vec3 c=mix(vec3(.008,.012,.035),vec3(.03,.02,.075),smoothstep(-.3,.7,h));float au=pow(max(0.,sin(az*3.+uT*.05)*.5+.5),6.)*smoothstep(.05,.35,h)*(1.-smoothstep(.35,.9,h));c+=au*vec3(.7,.25,.75)*.3*(1.6-uD);c+=uD*vec3(.008,.02,.045)*smoothstep(-.2,.6,h);float th=pow(abs(sin(az*110.)),500.)*smoothstep(-.1,.6,h)*(.5+.5*sin(h*40.-uT*2.+az*7.));c+=th*vec3(.2,.7,1.)*.35;gl_FragColor=vec4(c,1.);}'})));
 // chão: grade hexagonal que some na distância, com anéis de varredura
 s.add(new THREE.Mesh(new THREE.PlaneGeometry(2400,2400).rotateX(-PI/2),mzMat({uniforms:U,vertexShader:MZ_VW,fragmentShader:'uniform float uT,uP;varying vec3 vW;'+MZ_HEX+MZ_SH+'void main(){float d=length(vW.xz);float sf=stoneF(vW.xz);vec2 wp=vW.xz+sf*vec2(sin(vW.z*.15+uT*2.),cos(vW.x*.15-uT*1.7))*2.5;float ln=smoothstep(.43,.5,hexE(wp/7.));float f=exp(-d*.0035);float ring=exp(-abs(d-mod(uT*28.,800.))*.06);float pr=uP>0.?exp(-abs(d-uP)*.04)*2.:0.;float aw=uA>0.?exp(-abs(d-uA)*.05)*1.6:0.;vec3 rv=ripV(vW.xz);wp+=rv.xy*2.2;float rw=uR.z>0.?exp(-abs(length(vW.xz-uR.xy)-uR.z)*.08)*2.:0.;vec3 c=mix(vec3(.12,.55,1.),vec3(1.,.45,.85),.5+.5*sin(d*.012-uT*.25));c=mix(c,vec3(1.,.4,.85),clamp(sf*.8+aw*.5+rw*.4,0.,1.));c=mix(c,vec3(.75,.95,1.),clamp(rv.z*.8,0.,.8));float a=((.22+ring*.9+pr+aw+rw+sf*.5+rv.z*1.8)*ln+.015+sf*.02+rv.z*.12)*f;gl_FragColor=vec4(c*a,a);}'})));
 // a ilha em curvas de nível
 const ig=new THREE.PlaneGeometry(240,240,160,160).rotateX(-PI/2);{const p=ig.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,mzIsl(p.getX(i),p.getZ(i)))}
 const isl=new THREE.Mesh(ig,mzMat({uniforms:U,extensions:{derivatives:true},vertexShader:'varying vec3 vW;varying float vH;void main(){vH=position.y;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:'uniform float uT,uP;varying vec3 vW;varying float vH;'+MZ_SH+'void main(){if(vH<.05)discard;float sf=stoneF(vW.xz);vec3 rv=ripV(vW.xz);float q=(vH+sf*sin(uT*3.+length(vW.xz)*.25)*1.4+rv.z*2.)/2.4,c=abs(fract(q)-.5),wd=fwidth(q);float ln=1.-smoothstep(0.,wd*1.6,c-.0);ln=max(ln,(1.-smoothstep(0.,wd*1.2,abs(fract(vW.x/6.)-.5)))*.15);float sc=1.-smoothstep(0.,1.2,abs(vH-mod(uT*7.,40.)));vec3 col=mix(vec3(.15,.75,1.),vec3(1.,.55,.9),clamp(vH/34.,0.,1.));float a=.05+ln*.55+sc*.4;col=mix(col,vec3(1.,.42,.85),clamp(sf*.7,0.,1.));a+=sf*ln*.5+rv.z*(ln*.8+.15)+(uA>0.?exp(-abs(length(vW.xz)-uA)*.06)*ln:0.);float d=length(vW.xz);if(uP>0.)a+=exp(-abs(d-uP)*.05)*1.2;gl_FragColor=vec4(col*a,a);}'}));
 s.add(isl);w.isl=isl;s.add(w.islP=pts(2600,()=>{let x,z,h;do{x=rr(-115,115);z=rr(-115,115);h=mzIsl(x,z)}while(h<.6);return[x,h+.3,z,rnd()<.8?'#7fd8ff':'#ffb8ec']},.9,{opacity:.55}));
 hot(w,{id:'ilha',name:'A ilha, vista em dados',at:[-60,mzIsl(-60,20)+8,20],cam:[-30,40,90],info:{t:'A ilha vista em dados',sub:'O mapa vivo do Micélio',cat:'Micélio',body:'<p>Aqui o chão é medida. Cada curva de nível é um sensor, cada ponto de luz é algo que transmite. Quem entra no Micélio vê a ilha como a rede a enxerga, e não como os olhos.</p><p>A faixa que sobe e desce pelo relevo é a varredura. O Micélio relê a ilha inteira de tempos em tempos.</p>',rel:['micelio','torre']}});
 // hifas: a rede cresce dos bairros como um fungo, e pulsos correm por ela
 {const seg=[],dd=[],roots=[[0,0],[46,-34],[-52,22],[22,58],[-34,-56],[74,30],[-86,-18],[150,-70],[-160,90],[60,140]];const tips=[];roots.forEach(([x,z])=>{for(let j=0;j<3;j++)tips.push({x,z,a:rnd()*TAU,d:0})});
  let n=0;while(tips.length&&n<3400){const t=tips.shift(),L=rr(3,6.5),a=t.a+rr(-.45,.45),x=t.x+Math.cos(a)*L,z=t.z+Math.sin(a)*L;if(Math.hypot(x,z)>360)continue;seg.push(t.x,mzIsl(t.x,t.z)+.3,t.z,x,mzIsl(x,z)+.3,z);dd.push(t.d,t.d+L);n++;tips.push({x,z,a,d:t.d+L});if(rnd()<.085)tips.push({x,z,a:a+rr(.6,1.2)*(rnd()<.5?-1:1),d:t.d+L})}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(seg,3));g.setAttribute('d',new THREE.Float32BufferAttribute(dd,1));
  s.add(new THREE.LineSegments(g,mzMat({uniforms:U,vertexShader:'attribute float d;varying float vD;varying vec3 vW;void main(){vD=d;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
   fragmentShader:'uniform float uT,uP;varying float vD;varying vec3 vW;'+MZ_SH+'void main(){float p=pow(fract(vD*.022-uT*.45),14.);vec3 c=mix(vec3(.25,.85,1.),vec3(1.,.5,.9),.5+.5*sin(vD*.03));float a=.3+p*2.2;float r=length(vW.xz);if(uP>0.)a+=exp(-abs(r-uP)*.08)*3.;a+=stoneF(vW.xz)*1.2+ripV(vW.xz).z*2.5;gl_FragColor=vec4(c*a,1.);}'})));
  s.add(pts(roots.length,i=>[roots[i][0],mzIsl(...roots[i])+1.5,roots[i][1],'#ffffff'],7,{opacity:.9}));
  hot(w,{id:'hifas',name:'Hifas',at:[46,mzIsl(46,-34)+6,-34],cam:[30,28,50],info:{t:'Hifas',sub:'A rede que liga a ilha',cat:'Micélio',body:'<p>Cada fio é uma ligação entre casas, laboratórios e postos. A rede cresce sozinha, como um fungo. Quando um bairro novo se liga, as Hifas mais próximas se estendem até ele em poucos dias.</p><p>Os pulsos que correm pelos fios são mensagens. Quanto mais um lugar fala, mais grosso e brilhante o nó.</p>',rel:['micelio']}})}
 // a Torre espelhada, os campos de prova, os veios de Elisita e o Coração
 mzLive(w,s,U);
 // raízes: descem do chão até os cofres, dentro da Membrana
 {const rm=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false});rm.userData.noTx=1;const tips=[];
  [[0,0],[26,18],[-24,-14]].forEach(([x,z],j)=>{const P=[];flBranchy(P,[x,-.5,z],[0,-1,0],j?16:22,j?1.5:2.2,4,{n:2,spread:.85,up:-.25,dec:.76,bc:flCol('#ff7ad9','#7fd8ff'),rad:6,tip:(P2,e)=>tips.push(e)});s.add(new THREE.Mesh(flMerge(P),rm))});
  const vf=new THREE.MeshBasicMaterial({color:'#2fb8ff',transparent:true,opacity:.08,blending:THREE.AdditiveBlending,depthWrite:false}),ve=new THREE.LineBasicMaterial({color:'#7fd8ff'});w.vaults=[];
  tips.filter((_,j)=>j%3===0).slice(0,9).forEach(e=>{const g=group(s,e);g.add(mesh(new THREE.CylinderGeometry(3,3,6,6),vf,null,false),new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.CylinderGeometry(3,3,6,6)),ve));const c=mesh(new THREE.OctahedronGeometry(1.3,0),glowM('#ff7ad9',2.4),null,false);c.scale.y=1.7;g.add(c);w.vaults.push(c)});
  hot(w,{id:'raizes',name:'As Raízes',at:[0,-70,0],cam:[46,-10,70],info:{t:'As Raízes',sub:'Cofres gravados em Elisita',cat:'Micélio',body:'<p>Abaixo da grade, a rede desce no escuro até as Raízes. Cofres onde os dados ficam gravados fisicamente em cristal de Elisita. Nenhuma ligação de fora chega até elas.</p><p>Para ler uma Raiz é preciso estar na Câmara de Imersão, com o corpo presente, e girar o próprio Esporo.</p>',rel:['micelio','elisita','imersao']}})}
 // a Membrana: a casca que isola as Raízes de qualquer rede de fora
 const mem=new THREE.Mesh(new THREE.IcosahedronGeometry(78,5),mzMat({uniforms:U,vertexShader:'varying vec3 vN,vV,vP;void main(){vP=position;vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform float uT,uP;varying vec3 vN,vV,vP;'+MZ_HEX+'void main(){vec3 n=normalize(vP);float f=pow(1.-abs(dot(vN,vV)),2.4);float ln=smoothstep(.42,.5,hexE(vec2(atan(n.z,n.x)*9.,n.y*14.)));float rp=.5+.5*sin(vP.y*.18+uT*1.6);float a=f*.45+ln*.1*(.4+rp*.6);if(uP>0.)a+=ln*.8*exp(-abs(length(vP-vec3(0.,78.,0.))-uP*.5)*.05);gl_FragColor=vec4(vec3(.35,.8,1.)*a,a);}'}));
 mem.position.y=-86;s.add(mem);hot(w,{id:'membrana',name:'A Membrana',at:[-58,-40,30],cam:[-60,10,90],info:{t:'A Membrana',sub:'O isolamento das Raízes',cat:'Micélio',body:'<p>Uma casca de células em volta das Raízes. Nada atravessa sem um Esporo válido; tentativas de fora aparecem como manchas que a Membrana absorve e devolve à Torre como alerta.</p><p>É a razão de a ilha poder guardar seus segredos mesmo com Talassa ligada ao resto do mundo.</p>',rel:['micelio','talassa']}});
 // o Bosque: árvores de luz que crescem e se desfazem, com avatares andando entre elas
 {const BX=150,BZ=-60,seg=[],dd=[],ph=[],lp=[],ld=[],lph=[];
  for(let t=0;t<18;t++){const a=rnd()*TAU,r=Math.sqrt(rnd())*48,x=BX+Math.cos(a)*r,z=BZ+Math.sin(a)*r,p0=rnd(),H=rr(12,22);
   const grow=(p,d,L,dep,dist)=>{const e=[p[0]+d[0]*L,p[1]+d[1]*L,p[2]+d[2]*L];seg.push(...p,...e);dd.push(dist/H/1.8,(dist+L)/H/1.8);ph.push(p0,p0);
    if(dep<=0){for(let j=0;j<3;j++){lp.push(e[0]+rr(-1.2,1.2),e[1]+rr(-.6,1),e[2]+rr(-1.2,1.2));ld.push((dist+L)/H/1.8);lph.push(p0)}return}
    for(let j=0;j<(dep>3?2:3);j++){const aa=rnd()*TAU,nd=V(d[0]+Math.cos(aa)*.75,d[1]+.35,d[2]+Math.sin(aa)*.75).normalize();grow(e,[nd.x,nd.y,nd.z],L*.7,dep-1,dist+L)}};grow([x,0,z],[0,1,0],H*.42,5,0)}
  const GL='uniform float uT;attribute float d,ph;varying float vD,vG;';const gv='vD=d;vG=fract(uT*.035+ph)*1.7;';
  const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.Float32BufferAttribute(seg,3));tg.setAttribute('d',new THREE.Float32BufferAttribute(dd,1));tg.setAttribute('ph',new THREE.Float32BufferAttribute(ph,1));
  s.add(new THREE.LineSegments(tg,mzMat({uniforms:U,vertexShader:GL+'void main(){'+gv+'gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float vD,vG;void main(){float a=step(vD,vG)*(1.-smoothstep(1.3,1.7,vG));vec3 c=mix(vec3(.4,1.,.75),vec3(1.,.85,.5),vD);gl_FragColor=vec4(c*a*1.4,a);}'})));
  const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(lp,3));lg.setAttribute('d',new THREE.Float32BufferAttribute(ld,1));lg.setAttribute('ph',new THREE.Float32BufferAttribute(lph,1));
  s.add(new THREE.Points(lg,mzMat({uniforms:U,vertexShader:GL+'void main(){'+gv+'vec4 mv=modelViewMatrix*vec4(position+vec3(0.,sin(uT+position.x)*.3,0.),1.);gl_PointSize=clamp(500./-mv.z,2.,14.);gl_Position=projectionMatrix*mv;}',fragmentShader:'varying float vD,vG;void main(){float r=length(gl_PointCoord-.5);if(r>.5)discard;float a=smoothstep(vD,vD+.15,vG)*(1.-smoothstep(1.3,1.7,vG))*(1.-r*2.);gl_FragColor=vec4(vec3(.7,1.,.8)*a*1.5,a);}'})));
  w.avatars=labFolk(s,28,()=>({c:[BX+rr(-20,20),BZ+rr(-20,20)],y:0,r:rr(6,26),a:rnd()*TAU,s:rr(.03,.07)*(rnd()<.5?-1:1),col:any(['#7fd8ff','#ff9ad0','#ffd36b','#8fe36b','#c9a7ff'])}),{avatar:true});
  hot(w,{id:'bosque',name:'O Bosque',at:[BX,22,BZ],cam:[-30,26,60],info:{t:'O Bosque',sub:'O espaço onde as pessoas se encontram',cat:'Micélio',body:'<p>A parte do Micélio feita para estar junto. Árvores de luz que crescem com o que as pessoas escrevem e se desfazem quando ninguém mais lê. Cada avatar tem a cor do Esporo de quem entrou.</p><p>Gancho. Há quem veja no Bosque coisas que ninguém programou.</p>',rel:['micelio','imersao']}})}
 // esporos: as chaves de cada um, girando sobre a ilha
 {const gl=['キ','ノ','コ','ネ','ツ','ト','ハ'];w.spores=gl.map((ch,k)=>{const a=k/gl.length*TAU,r=rr(48,80),g=group(s,[Math.cos(a)*r,rr(44,62),Math.sin(a)*r]);g.add(mesh(new THREE.TorusGeometry(3,.2,6,48),glowM('#ffd36b',2.2),null,false),mesh(new THREE.TorusGeometry(2.2,.08,6,6),glowM('#ff9ad0',2),null,false));
   const tx=canvasTex(128,128,(c,W,H)=>{c.fillStyle='#fff6d8';c.font='700 84px "Noto Sans JP", sans-serif';c.textAlign='center';c.textBaseline='middle';c.shadowColor='#ffd36b';c.shadowBlur=18;c.fillText(ch,W/2,H/2+4)});
   const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthWrite:false,toneMapped:false}));sp.scale.set(3.2,3.2,1);g.add(sp);
   const ln=mesh(new THREE.CylinderGeometry(.06,.06,60,4,1,true),addM('#ffd36b',.25),[0,-30,0],false);g.add(ln);return{g,a,r,y:g.position.y}});
  hot(w,{id:'esporos',name:'Esporos',at:anchor(w.spores[0].g,0,5,0),cam:[18,8,26],info:{t:'Esporos',sub:'Chaves pessoais',cat:'Micélio',body:'<p>Cada pessoa da ilha tem um Esporo, uma chave física, presa ao corpo, somada à biometria. No Micélio ele aparece como um anel girando, com um sinal só seu. Sem Esporo não se abre uma Raiz; com o Esporo de outra pessoa, a Membrana percebe.</p>',rel:['micelio']}})}
 // glifos subindo como esporos de dados
 {const atl=canvasTex(512,128,(g,W,H)=>{const G='キノコネツトハイ01アルセフ◇ミ';g.fillStyle='#fff';g.font='700 52px "Noto Sans JP", sans-serif';g.textAlign='center';g.textBaseline='middle';for(let i=0;i<16;i++)g.fillText(G[i],(i%8)*64+32,Math.floor(i/8)*64+34)});
  const n=1500,P=[],Gi=[],Sp=[];for(let i=0;i<n;i++){const a=rnd()*TAU,r=rr(70,460);P.push(Math.cos(a)*r,rr(-10,210),Math.sin(a)*r);Gi.push(Math.floor(rnd()*16));Sp.push(rr(2,7))}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('g',new THREE.Float32BufferAttribute(Gi,1));g.setAttribute('sp',new THREE.Float32BufferAttribute(Sp,1));
  const gp=new THREE.Points(g,mzMat({uniforms:Object.assign({map:{value:atl}},U),vertexShader:'uniform float uT,uA;attribute float g,sp;varying float vG,vA;void main(){vec3 p=position;float dA=uA>0.?exp(-abs(length(p.xz)-uA)*.03):0.;p.y=mod(p.y+uT*sp,220.)-10.+dA*14.;vA=smoothstep(-10.,25.,p.y)*(1.-smoothstep(150.,210.,p.y));vG=g;vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=clamp(1400./-mv.z,2.,30.);gl_Position=projectionMatrix*mv;}',
   fragmentShader:'uniform sampler2D map;varying float vG,vA;void main(){vec2 uv=vec2((mod(vG,8.)+gl_PointCoord.x)/8.,1.-(floor(vG/8.)+gl_PointCoord.y)/2.);float a=texture2D(map,uv).a*vA*.75;vec3 c=mix(vec3(.3,.85,1.),vec3(1.,.55,.9),step(.62,fract(vG*.37)));gl_FragColor=vec4(c*a,a);}'}));gp.frustumCulled=false;s.add(gp)}
 // a anomalia: algo que ninguém programou, na borda do mapa
 {const cr=fauna('O Ceifador Pálido','#e8e8f0');cr.g.updateMatrixWorld(true);const P=[],v=new THREE.Vector3();cr.g.traverse(o=>{if(!o.isMesh||!o.geometry.attributes.position)return;const p=o.geometry.attributes.position,st=Math.max(1,Math.floor(p.count/260));for(let i=0;i<p.count;i+=st){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);P.push([v.x,v.y,v.z])}});
  const an=pts(P.length,i=>[...P[i],rnd()<.85?'#ffffff':'#ff4a6a'],.5,{opacity:.85});const ag=group(s,[-190,26,-170]);ag.scale.setScalar(5);ag.lookAt(0,26,0);ag.add(an);w.anom=ag;
  hot(w,{id:'anomalia',name:'???',at:anchor(ag,0,4,0),cam:[40,10,60],info:{t:'Sem registro',sub:'Algo que ninguém programou',cat:'Micélio',body:'<p>Na borda do mapa, onde a grade já quase some, às vezes aparece uma forma feita de pontos. Não tem Esporo, não responde a comandos e não está em nenhuma Raiz.</p><p>Os técnicos da Torre a chamam de "eco". Alguns pesquisadores juram que ela tem o formato de criaturas que só existem nas camadas mais fundas de Érebo.</p>',rel:['micelio','erebo']}})}
 // a saída: o mesmo portal da Câmara de Imersão, visto deste lado
 {const g=group(s,[0,0,150]);g.add(mesh(new THREE.TorusGeometry(9,.5,10,80),glowM('#7fd8ff',2.2),[0,10,0],false),mesh(new THREE.TorusGeometry(7.6,.12,6,80),glowM('#ff9ad0',2),[0,10,0],false));
  const sw=canvasTex(256,256,(c,W,H)=>{const gr=c.createRadialGradient(W/2,H/2,10,W/2,H/2,W/2);gr.addColorStop(0,'rgba(255,255,255,.7)');gr.addColorStop(.6,'rgba(127,216,255,.25)');gr.addColorStop(1,'rgba(127,216,255,0)');c.fillStyle=gr;c.fillRect(0,0,W,H)});
  const disc=mesh(new THREE.CircleGeometry(8.6,48),new THREE.MeshBasicMaterial({map:sw,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),[0,10,0],false);g.add(disc);w.exitD=disc;
  pick(w,g,'go-elisita');door(w,'elisita',anchor(g,0,22,0),{name:'Torre de Pesquisa',verb:'Voltar à'})}
 w.pT=null;
 w.acts=[{l:'Pulso no Micélio',icon:'play',cls:'gold',f:()=>{w.pT=0;w.surge=clock.elapsedTime}},{l:'A Torre',f:()=>selectHot('torreDados')},{l:'O Coração',f:()=>selectHot('coracao')},{l:'O Bosque',f:()=>selectHot('bosque')},{l:'Vista geral',icon:'map',f:goHome},{l:'Voltar à Torre',icon:'up',f:()=>go('elisita')}];
 w.update=(dt,now)=>{U.uT.value=now;if(w.pT!=null){w.pT+=dt;U.uP.value=w.pT*95;if(w.pT>7)w.pT=null}else U.uP.value=-1;if(bloom)bloom.strength=w.bloom;
  w.avatars.update(now);w.liveUp(dt,now);w.tNode.rotation.y+=dt;
  w.vaults.forEach((c,k)=>{c.rotation.y+=dt*(1+k*.1);c.material.emissiveIntensity=2+Math.sin(now*2+k)*.8});
  w.spores.forEach((S,k)=>{const a=S.a+now*.03;S.g.position.set(Math.cos(a)*S.r,S.y+Math.sin(now*.8+k)*2,Math.sin(a)*S.r);S.g.rotation.y=now*.6+k;S.g.children[0].rotation.x=now*.4});
  w.exitD.rotation.z+=dt*.5;
  const gl=Math.random()<.06;w.anom.position.x=-190+(gl?rr(-3,3):0);w.anom.children[0].material.opacity=gl?.3:.75+Math.sin(now*3)*.1};
}});
