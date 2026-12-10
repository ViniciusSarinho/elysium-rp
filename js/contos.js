/* Contos da Ilha: três histórias contadas como pequenos filmes em 3D, com legenda e câmera própria.
   1. A ilha que olhou de volta (1837, a descoberta)
   2. O Guardião Amargo (o Anômalo e as pedras elisianas)
   3. Ninguém nada sozinho (conto de fadas das baleias, para as crianças)
   Modelos: models/contos.glb (Étienne e os moradores ajoelhados), arena.glb (Guardiões e estrangeiros), fauna.glb (baleias, golfinhos, tartaruga). */
let CT_P=null;const CT_MAT=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.66});CT_MAT.userData.noTx=1;
function ctGLB(){if(!CT_P)CT_P=(THREE.GLTFLoader?fetch('models/contos.glb?v=2',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}):Promise.reject(new Error('sem GLTFLoader')))
 .then(buf=>new Promise((ok,no)=>new THREE.GLTFLoader().parse(buf,'',ok,no))).then(gl=>{const T={};gl.scene.traverse(o=>{if(o.name)T[o.name]=o});return T});return CT_P}
const ctE=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
const ctL=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k)];

/* Étienne Elisíos: peças separadas para andar, sentar e desenhar; óculos redondos e caderno feitos aqui */
function ctEtienne(par){const g=new THREE.Group();g.rotation.order='YXZ';par.add(g);const E={g,P:{}};
 ctGLB().then(T=>{const src=T.et;if(!src)return;const m=src.clone(true);m.traverse(o=>{if(o.isMesh){o.material=CT_MAT;o.castShadow=true}});g.add(m);
  m.children.slice().forEach(c=>E.P[c.name.replace('et_','')]=c);const P=E.P;
  if(P.cabelo&&P.cabeca){P.cabelo.position.set(0,0,0);P.cabeca.add(P.cabelo)}
  if(P.cabeca){const br=std('#c9a24a',{metalness:.6,roughness:.3});[-1,1].forEach(sx=>{const r=new THREE.Mesh(new THREE.TorusGeometry(.027,.0045,6,18),br);r.position.set(sx*.043,.152,.118);P.cabeca.add(r)});P.cabeca.add(mesh(new THREE.BoxGeometry(.03,.005,.005),br,[0,.156,.12],false))}
  if(P.bracoE){const nb=new THREE.Group();nb.position.set(.03,-.68,.1);nb.add(mesh(new THREE.BoxGeometry(.15,.02,.2),std('#5a3a22'),[0,0,0],false),mesh(new THREE.BoxGeometry(.14,.024,.19),std('#efe6cf'),[0,.006,0],false));nb.rotation.x=-.5;P.bracoE.add(nb);E.nb=nb}});
 E.pose=(o={})=>{const P=E.P;if(!P.pernaE)return;const w=o.walk||0,ph=o.ph||0,s=Math.sin(ph);
  P.pernaE.rotation.set(o.sit?-1.45:s*.55*w,0,o.sit?.12:0);P.pernaD.rotation.set(o.sit?-1.45:-s*.55*w,0,o.sit?-.12:0);
  P.bracoE.rotation.set(o.armE!=null?o.armE:-s*.4*w,0,.06);P.bracoD.rotation.set(o.armD!=null?o.armD:s*.4*w,0,o.armDz||-.06);
  P.cabeca.rotation.set(o.hx||0,o.hy||0,0);if(E.nb)E.nb.visible=!!o.book};
 return E}
/* morador ajoelhado (pintado aqui: roupa e pele) */
function ctAjo(par,roupa,pele,sc=1){const g=new THREE.Group();par.add(g);g.scale.setScalar(sc);const A={g,tr:null};
 ctGLB().then(T=>{const src=T.ajo;if(!src)return;const mat=CT_MAT;src.children.forEach(c=>{if(!c.geometry)return;const m=new THREE.Mesh(arPaint(c.geometry,roupa,pele),mat);m.position.copy(c.position);m.castShadow=true;g.add(m);if(/tronco/.test(c.name))A.tr=m})});
 A.bow=k=>{if(A.tr)A.tr.rotation.x=k};return A}
/* Guardiões e estrangeiros: o lutador da Arena, sem lançador */
function ctPerson(par,L,sc=1){const g=new THREE.Group();g.rotation.order='YXZ';par.add(g);const A={g,F:null};
 arGLB().then(T=>{const F=makeFighter(T,Object.assign({juiz:true},L));F.scale.setScalar(sc);g.add(F);A.F=F.userData});
 A.pose=(o={})=>{const u=A.F;if(!u)return;u.up.rotation.set(o.bow||0,0,0);u.hd.rotation.set(o.hx||0,o.hy||0,0);
  u.aE.rotation.set(o.ax!=null?o.ax:0,0,o.az||0);u.aD.rotation.set(o.dx!=null?o.dx:0,0,o.dz||0)};return A}
/* veleiro de 1837 */
function ctBrig(sc=1){const g=new THREE.Group(),wood=std('#5a3a24',{roughness:.7}),sail=std('#efe6d0',{side:THREE.DoubleSide,roughness:.95}),dk=std('#2e2218');
 g.add(mesh(hullGeo(22,5.4,2.8),wood,[0,-1.2,0]));g.add(mesh(new THREE.BoxGeometry(18,.3,4.6),std('#8a6a48'),[-1.5,1.6,0]));
 [[-5,15],[3,17]].forEach(([x,h])=>{g.add(mesh(new THREE.CylinderGeometry(.18,.26,h,8),dk,[x,h/2,0]));
  [[h*.42,5.6,4.6],[h*.72,4.6,3.4]].forEach(([y,wd,ht])=>{const pg=new THREE.PlaneGeometry(wd,ht,6,1),p=pg.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.cos(p.getX(i)/wd*PI)*.7);pg.computeVertexNormals();const sm=mesh(pg,sail,[x+.5,y,0]);sm.rotation.y=PI/2+.5;g.add(sm)})});
 {const jg=new THREE.BufferGeometry().setFromPoints([V(3.4,16,0),V(15.5,4.4,0),V(3.4,3.2,0)]);jg.computeVertexNormals();g.add(mesh(jg,sail,[0,0,0]))}
 const bs=mesh(new THREE.CylinderGeometry(.1,.14,8,6),dk,[13,2.6,0]);bs.rotation.z=-1.2;g.add(bs);
 g.add(mesh(new THREE.PlaneGeometry(1.6,1),std('#2a4a8a',{side:THREE.DoubleSide}),[3.8,17.2,0],false));g.scale.setScalar(sc);return g}
function ctRowboat(){const g=new THREE.Group();g.add(mesh(hullGeo(4.4,1.5,.7),std('#7a5634'),[0,-.35,0]));g.add(mesh(new THREE.BoxGeometry(.3,.08,1.3),std('#5a3a22'),[-.4,.32,0]));return g}
function ctStones(par,n,fn,mat){const out=[];for(let i=0;i<n;i++){const p=fn(i);const m=mesh(new THREE.OctahedronGeometry(rr(.16,.34),0),mat,p,false);m.scale.y=1.6;m.rotation.set(rnd(),rnd()*TAU,rnd());m.userData.p0=V(...p);par.add(m);out.push(m)}return out}
function ctRing(par,col){const m=new THREE.Mesh(new THREE.TorusGeometry(1,.12,6,48),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));m.rotation.x=PI/2;par.add(m);return m}
function ctBeam(par,col){const g=new THREE.CylinderGeometry(.09,.09,1,6).translate(0,.5,0);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));par.add(m);
 m.aim=(a,b,op)=>{m.position.copy(a);const d=V().subVectors(b,a),L=d.length();m.scale.set(1,L,1);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());m.material.opacity=op};return m}
function ctSpout(par){const m=new THREE.Mesh(new THREE.SphereGeometry(1,10,8),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0,depthWrite:false}));par.add(m);
 m.set=(sc,b)=>{m.material.opacity=b>0&&b<1?(1-b)*.75:0;m.scale.set(.5+b*1.2,.8+b*3.5,.5+b*1.2).multiplyScalar(sc);m.position.set(0,(2+b*2.5)*sc,3.6*sc)};return m}
const ctTree=(par,x,y,z,s)=>{const g=group(par,[x,y,z]);g.add(mesh(new THREE.CylinderGeometry(.18*s,.3*s,3*s,6),std('#6b4a32'),[0,1.5*s,0]));
 const lf=std(any(['#4f8f43','#5fa04e','#3f7f3a','#6aa856']),{flatShading:true});for(let k=0;k<3;k++){const c=mesh(new THREE.ConeGeometry((1.8-k*.45)*s,2.2*s,7),lf,[0,(3+k*1.3)*s,0]);c.rotation.y=k*.9;c.rotation.z=.12*(k%2?1:-1);g.add(c)}return g};

/* ---------------- os três contos ---------------- */
const CONTOS=[
 {id:'descoberta',t:'A ilha que olhou de volta',k:'見つけた島',ano:'1837',shots:[
  {txt:'Primavera de 1837. O naturalista Étienne Elisíos procurava uma ilha que não aparecia em mapa nenhum.',env:'aurora',c0:[[54,7,152],[20,4,104]],c1:[[36,5,118],[12,3,76]]},
  {txt:'Na névoa da manhã a costa surgiu de repente: verde, alta e silenciosa. Ele desceu sozinho no barco a remo, com o caderno, a bolsa e os óculos embaçados de sal.',env:'aurora',c0:[[10,3.2,44],[3,1.6,30]],c1:[[6,2.6,18],[1,1.4,6]]},
  {txt:'Os pescadores de Shiohama já viviam ali. Quando ele pisou na areia, todos se ajoelharam. Mas não olhavam para ele: olhavam para a ilha atrás dele.',env:'manha',c0:[[9,2.2,7],[1,1.2,2]],c1:[[7,2,-3],[0,1.1,-11]]},
  {txt:'— Estamos sendo vistos — sussurrou o mais velho. Étienne não entendeu. Ainda.',env:'manha',c0:[[-1.4,1.25,-15.4],[-1.6,1,-9.6]],c1:[[-1.1,1.35,-14.6],[-1.4,1.05,-9.6]]},
  {txt:'Durante semanas ele desenhou tudo: as árvores que cresciam em espiral, os bichos que mudavam de jeito de um mês para o outro, a água que corria morro acima nas noites de lua azul.',env:'dia',c0:[[-7.2,2.3,-38.8],[-10,.9,-34.4]],c1:[[-8.6,1.7,-37.3],[-10,.9,-34.2]]},
  {txt:'Numa noite achou as pedras. Brilhavam como se respirassem, e cada uma ficava mais clara quando ele chegava perto.',env:'noite',c0:[[6,3.4,-36],[0,1,-44]],c1:[[-5,2.4,-38],[0,.9,-44]]},
  {txt:'Na última página do caderno ele escreveu: “Não fui eu que achei esta ilha. Ela me deixou chegar.” Dizem que a ilha nunca o chamou. Mesmo assim, ele ficou.',env:'noite',c0:[[0,4,-34],[0,1.4,-44]],c1:[[0,34,40],[0,6,-50]]}]},
 {id:'amargo',t:'O Guardião Amargo',k:'苦い守護者',ano:'c. 1855',shots:[
  {txt:'Antes das três chamas que ardem hoje, houve um tempo em que quatro Guardiões se sentavam na pedra. O do sétimo assento era o mais forte de todos.',env:'crepusculo',c0:[[-11,4.6,-9],[-20,1.6,-25]],c1:[[-29,4.2,-10.5],[-21,1.6,-25]]},
  {txt:'Chamavam-no de Anômalo. A energia anômala corria nele como em ninguém: levantava o mar com a mão e fazia a terra ouvir quando falava. Para muita gente, era quase um deus.',env:'crepusculo',c0:[[-21.6,2.6,-20.6],[-27,1.9,-24.8]],c1:[[-22.6,2,-21.6],[-27,2.3,-24.8]]},
  {txt:'Mas navios de fora começaram a chegar. À noite, homens desciam à praia e levavam as pedras brilhantes que a ilha deixava à mostra.',env:'noite2',c0:[[31,3.2,41],[19,1.2,27]],c1:[[31,2.6,35],[23,1.2,31]]},
  {txt:'O Anômalo foi atrás deles. A raiva estourou como tempestade, e a praia inteira tremeu.',env:'noite2',c0:[[10,3.6,37],[21,1.6,29]],c1:[[7,4.8,40],[21,1.4,29]]},
  {txt:'Os estrangeiros correram até os outros Guardiões e contaram a história do jeito deles: o Anômalo tinha enlouquecido e quase os matara também.',env:'noite2',c0:[[-12,3,-6],[-20,1.4,-16]],c1:[[-26,3,-6],[-20,1.4,-16]]},
  {txt:'Os Guardiões acreditaram. E lutaram entre si, três contra um, numa noite que as famílias ainda contam baixinho.',env:'batalha',c0:[[-7,5.5,-19],[-20,2,-9]],c1:[[-33,5.5,-19],[-20,2,-9]]},
  {txt:'O Anômalo perdeu. Mas, ao cair, chamou para si todas as pedras elisianas que encontrou e afundou com elas para o mundo oco: o Érebo.',env:'batalha',c0:[[-12,6,-2],[-20,1,-12]],c1:[[-15,12,-4],[-20,-2,-12]]},
  {txt:'Desde então as pedras só aparecem lá embaixo, nas sete camadas do Érebo. O assento dele foi raspado a cinzel. Há quem diga que ele ainda está no fundo, guardando o que levou. Ninguém sabe onde.',env:'alvorada',c0:[[-23,2.2,-20.6],[-28.4,1.1,-25.3]],c1:[[-14,7,-10],[-25,1.4,-24]]}]},
 {id:'baleias',t:'Ninguém nada sozinho',k:'一人で泳ぐ者はいない',ano:'conto das crianças',shots:[
  {txt:'Na praia de Shiohama, quando as crianças não querem dormir, a vó do cais conta a história da pequena Nami.',env:'fogueira',c0:[[5,2.4,6],[0,.8,0]],c1:[[-5,2.2,5.5],[0,.8,0]]},
  {txt:'Numa noite de tempestade, uma baleia pequenina se perdeu da mãe. Quando o mar acalmou, ela estava sozinha num azul grande demais.',env:'tempestade',c0:[[8,3,150],[0,0,160]],c1:[[5,1.4,154],[0,0,160]]},
  {txt:'Quem a achou primeiro foi a Velha Tartaruga. — Eu sou lenta — disse —, mas sei o caminho. Vem comigo.',env:'cinza',c0:[[6,1.6,150],[0,-.2,158]],c1:[[4,1.2,144],[0,-.2,152]]},
  {txt:'No meio do caminho chegaram os golfinhos, rindo e pulando. — A gente é rápido! A gente leva recado! E foram na frente, avisando o mar inteiro.',env:'cinza',c0:[[10,3,140],[0,.5,146]],c1:[[8,3,128],[0,.5,136]]},
  {txt:'O recado chegou à família das baleias grandes. Nenhuma delas era mãe da Nami. Mesmo assim, todas viraram para ela.',env:'dourado',c0:[[-20,13,150],[0,0,116]],c1:[[-12,10,141],[0,0,116]]},
  {txt:'— Aqui ninguém nada sozinho — disse a baleia mais velha. E puseram Nami no meio, onde a água é mais quentinha.',env:'dourado',c0:[[18,6,118],[0,0,112]],c1:[[16,4,98],[0,0,98]]},
  {txt:'Nami cresceu. E um dia, quando um golfinho pequeno apareceu perdido, foi ela quem virou primeiro.',env:'dia3',c0:[[17,6,90],[1,0,74]],c1:[[13,4.5,78],[1,0,64]]},
  {txt:'— Família é quem vira para você quando você está perdido — termina a vó. — Por isso, nesta ilha, ninguém fica sozinho. E as crianças dormem ouvindo as baleias respirando lá fora.',env:'fogueira',c0:[[.6,2,-5.8],[0,.6,2.5]],c1:[[-3,5,-10],[12,0,30]]}]}];
CONTOS.forEach(c=>c.shots.forEach(s=>s.d=Math.max(7,s.txt.length/15+2.2)));
const CT_ENV={
 aurora:{bg:'#f2c9a4',fog:['#f0cfae',40,260],hemi:['#ffe9d0','#4a5a70',.75],sun:['#ffc890',1,[60,30,80]],sea:'#4f87a0'},
 manha:{bg:'#9fcbe6',fog:['#b4d4e6',90,420],hemi:['#fff6e4','#556a50',.62],sun:['#fff0d0',.95,[40,60,50]],sea:'#3f8fb0'},
 dia:{bg:'#a9d6ef',fog:['#bfe0f0',90,380],hemi:['#fff6e4','#556a50',.66],sun:['#fff4dc',1.2,[30,70,20]],sea:'#3a8fb4'},
 noite:{bg:'#0c1530',fog:['#0c1530',30,180],hemi:['#4a5a90','#0a1020',.42],sun:['#9fb4ff',.35,[-30,50,30]],sea:'#0f2a44'},
 crepusculo:{bg:'#d98a6a',fog:['#c98a78',50,240],hemi:['#ffd0b0','#3a2a40',.7],sun:['#ff9a5a',1,[60,18,30]],sea:'#3a5a7a'},
 noite2:{bg:'#0a1228',fog:['#0a1228',30,170],hemi:['#4a5a90','#0a1020',.45],sun:['#9fb4ff',.35,[30,50,60]],sea:'#0e2440'},
 batalha:{bg:'#1a1030',fog:['#1a1030',30,160],hemi:['#7a60b0','#120a1c',.5],sun:['#c8a0ff',.45,[-20,40,40]],sea:'#140f2e'},
 alvorada:{bg:'#e8c4b0',fog:['#e8d0c0',40,240],hemi:['#fff0e0','#4a4a5a',.8],sun:['#ffd0a0',1,[-40,25,60]],sea:'#5a8aa0'},
 fogueira:{bg:'#0e1a3a',fog:['#0e1a3a',30,170],hemi:['#4a5a90','#0a0e1c',.45],sun:['#b8c8ff',.45,[-40,50,60]],sea:'#0c2440'},
 tempestade:{bg:'#2c3644',fog:['#2c3644',18,110],hemi:['#8a9ab0','#1e2430',.75],sun:['#9aaabb',.3,[10,60,10]],sea:'#1a3040'},
 cinza:{bg:'#9fb4c4',fog:['#a8bccb',30,170],hemi:['#e8f0f8','#3a5060',.75],sun:['#fff0e0',.8,[30,50,40]],sea:'#3a7894'},
 dourado:{bg:'#f0b878',fog:['#f0c08a',40,220],hemi:['#ffe0b8','#3a4060',.7],sun:['#ffb060',1.1,[-60,14,-40]],sea:'#4a7a98'},
 dia3:{bg:'#a9d6ef',fog:['#bfe0f0',50,240],hemi:['#fff6e4','#3a6080',.85],sun:['#fff4dc',1.2,[30,70,20]],sea:'#2f8ab4'}};

EL.def('contos',{title:'Contos da Ilha',parent:'biblioteca',kana:'島の昔話',sub:'Três histórias que a ilha conta',desc:'Escolha um conto embaixo da tela. A história se conta sozinha; use os botões da legenda para pausar, voltar ou avançar.',lore:'contos',seed:203,noHint:true,
build(w){const s=w.scene;w.min=.2;w.max=600;w.polar=[.01,PI-.01];w.home={p:[26,6,118],t:[8,3,70]};w.bloom=.7;w.bound=null;
 s.background=C('#0c1530');s.fog=new THREE.Fog('#0c1530',40,200);
 const hemi=new THREE.HemisphereLight(0xffffff,0x334455,.7);s.add(hemi);const sun=new THREE.DirectionalLight(0xffffff,1);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-40,right:40,top:40,bottom:-40,near:1,far:300});sun.shadow.bias=-.0006;s.add(sun,sun.target);
 const flash=new THREE.PointLight(0xc8a0ff,0,60,2);s.add(flash);
 const seaM=std('#3a8fb4',{roughness:.22,metalness:.25,transparent:true,opacity:.86});const sea=mesh(new THREE.PlaneGeometry(1400,1400).rotateX(-PI/2),seaM,[0,0,0],false);sea.receiveShadow=true;s.add(sea);
 const glint=pts(900,()=>[rr(-160,160),.05,rr(-120,260),'#ffffff'],.35,{opacity:.5});s.add(glint);
 const G=[0,1,2].map(()=>{const g=new THREE.Group();g.visible=false;s.add(g);return g});
 const sand=std('#e6d3a4',{roughness:.95}),grass=std('#5f9c4b',{roughness:1}),rock=std('#7b7a72',{flatShading:true,roughness:1});rock.userData.noTx=1;

 /* ---- 1. A ilha que olhou de volta ---- */
 const A1={};{const g=G[0];
  g.add(mesh(new THREE.CylinderGeometry(30,32,1.2,56),sand,[0,-.4,-22]));g.add(mesh(new THREE.CylinderGeometry(24,26,1.4,48),grass,[0,-.3,-46]));
  {const h=mesh(new THREE.IcosahedronGeometry(1,2),std('#4f8a46',{flatShading:true,roughness:1}),[0,-2,-86]);h.scale.set(64,30,36);g.add(h)}
  [[-44,0,-40,18,14,22],[46,0,-34,16,12,20],[-30,0,-70,20,22,18],[34,0,-74,22,18,18]].forEach(([x,y,z,a,b,c])=>{const r=mesh(new THREE.IcosahedronGeometry(1,1),rock,[x,y,z]);r.scale.set(a,b,c);g.add(r)});
  for(let i=0;i<34;i++){const x=rr(-22,22),z=rr(-66,-28);if(Math.hypot(x,z+44)<8||Math.hypot(x+10,z+34)<4.5)continue;ctTree(g,x,.4,z,rr(.9,1.5))}
  ctTree(g,-12.6,.4,-36,1.3);ctTree(g,-7.4,.4,-37.5,1.1);
  A1.stoneM=glowM('#8ff3ff',.3);A1.stones=ctStones(g,26,i=>{const a=i/26*TAU+rnd()*.2,r=rr(2,6.5);return[Math.cos(a)*r,.6,-44+Math.sin(a)*r]},A1.stoneM);
  A1.motes=pts(160,()=>[rr(-6,6),rr(0,6),rr(-50,-38),'#8ff3ff'],.25,{opacity:0});g.add(A1.motes);A1.light=new THREE.PointLight(0x8ff3ff,0,26,2);A1.light.position.set(0,2.5,-44);g.add(A1.light);
  A1.brig=ctBrig(.9);g.add(A1.brig);A1.row=ctRowboat();g.add(A1.row);
  [[12,4.5,.4],[16,3,.2],[-14,4,-.3]].forEach(([x,z,r])=>{const c=ctRowboat();c.position.set(x,.15,z);c.rotation.y=PI/2+r;c.scale.setScalar(1.2);g.add(c)});
  A1.et=ctEtienne(g);
  A1.fish=[[-3,-10],[-5.6,-11],[3,-10.4],[5.4,-11.6],[-3.6,-13.6],[4,-14]].map(([x,z],k)=>{const a=ctAjo(g,any(['#2f3f66','#4a4a3a','#5a6a7a','#3a4a5a']),any(['#c99a72','#b8865e','#d4a47c']),k===0?1.02:1);a.g.position.set(x,.2,z);a.g.rotation.y=PI+(x>0?.25:-.25);return a});
  A1.old=A1.fish[0];
  A1.anim=(i,k,t,now)=>{const e=ctE(k),E=A1.et;A1.stones.forEach((st,j)=>{st.rotation.y+=.01;st.position.y=.6+Math.sin(now*1.3+j)*.08});
   A1.brig.position.set(i===0?lerp(34,14,k):14,.0,i===0?lerp(128,82,k):82);A1.brig.rotation.y=PI/2+.25;A1.brig.rotation.z=Math.sin(now*.8)*.03;
   const rp=i===0?[22,40]:i===1?ctL([8,0,40],[1.6,0,9],Math.min(1,k*1.5)).filter((v,j)=>j!==1):[1.6,9];A1.row.position.set(rp[0],.12+Math.sin(now*1.3)*.05,rp[1]);A1.row.rotation.y=PI/2+.12;
   let ep,ry=PI,pose={};const fishBow=i>=2?(i===2?Math.min(1,k*3)*.75:.75):0;
   if(i<=1){ep=i===0?[22,.6,40]:[A1.row.position.x,.5,A1.row.position.z-.6];pose={armE:-.2,hy:Math.sin(now*.4)*.4}}
   else if(i===2){ep=ctL([1.6,.2,6],[0,.2,-9],k);pose={walk:1,ph:t*5.4}}
   else if(i===3){ep=[0,.2,-9-k*.6];ry=PI+.0;pose={hy:1-.25*k,walk:k<.2?1:0,ph:t*5.4}}
   else if(i===4){ep=[-10,-.45,-34];ry=PI*.92;pose={sit:1,book:1,armE:-1.15,armD:-1.05+Math.sin(now*6)*.07,armDz:.2,hx:.35}}
   else{ep=i===5?ctL([3,.4,-38.5],[1.2,.4,-41.5],Math.min(1,k*1.6)):[1.2,-.45,-41.5];ry=PI*.85;pose=i===5?{walk:k<.62?1:0,ph:t*4,hx:.25}:{sit:1,book:1,armE:-1.15,armD:-1.05+Math.sin(now*6)*.06,armDz:.2,hx:.25}}
   E.g.visible=i>0;A1.row.visible=i>0;E.g.position.set(...ep);E.g.rotation.y=ry;if(pose.walk)E.g.position.y+=Math.abs(Math.sin((pose.ph||0)))*.03;E.pose(pose);
   A1.fish.forEach((f,j)=>{f.bow(fishBow*(j===0&&i===3?.45:1)+Math.sin(now*.9+j)*.03)});
   const glow=i===5?.4+1.8*k:i===6?2:.35;A1.stoneM.emissiveIntensity=glow+Math.sin(now*2.2)*.25*(glow>1?1:0);A1.light.intensity=i>=5?glow*.4:0;A1.motes.material.opacity=i>=5?Math.min(.7,glow*.3):0;
   A1.motes.position.y=(now*.3)%2;}}

 /* ---- 2. O Guardião Amargo ---- */
 const A2={};{const g=G[1];const SC=V(-20,0,-22),BC=V(-20,0,-12);A2.SC=SC;A2.BC=BC;
  g.add(mesh(new THREE.CylinderGeometry(48,50,2,64),grass,[-10,-1,-25]));g.add(mesh(new THREE.CylinderGeometry(16,18,1.2,40),sand,[24,-.5,30]));
  [[-50,0,-50,20,24,20],[-60,0,0,14,10,16],[30,0,-50,22,20,20],[8,0,-60,26,30,18]].forEach(([x,y,z,a,b,c])=>{const r=mesh(new THREE.IcosahedronGeometry(1,1),rock,[x,y,z]);r.scale.set(a,b,c);g.add(r)});
  for(let i=0;i<26;i++){const x=rr(-48,30),z=rr(-58,-30);ctTree(g,x,0,z,rr(1,1.6))}
  const stoneP=std('#cfc6b4',{roughness:.85});A2.flames=[];A2.plaque=null;
  for(let k=0;k<7;k++){const a=PI*(.12+k/6*.76),x=SC.x+Math.cos(a)*9,z=SC.z-Math.sin(a)*9;const p=group(g,[x,0,z]);p.rotation.y=Math.atan2(SC.x-x,SC.z+4-z);
   p.add(mesh(new THREE.BoxGeometry(1.8,1,1.4),stoneP,[0,.5,0]));p.add(mesh(new THREE.BoxGeometry(1.8,2.4,.4),stoneP,[0,1.2,-.6]));
   const pl=mesh(new THREE.BoxGeometry(.9,.36,.06),std('#d7b35a',{metalness:.5,roughness:.3}),[0,.55,.72],false);p.add(pl);if(k===6)A2.plaque=pl;
   const on=k===1||k===2||k===4||k===6;const f=mesh(new THREE.ConeGeometry(.3,1,8),glowM(k===6?'#b07aff':'#ffcf6a',2.4),[0,2.9,-.6],false);f.visible=on;p.add(f);A2.flames.push(f)}
  A2.scr=group(g,[0,0,0]);{const pl=A2.plaque;pl.parent.add(A2.scr);A2.scr.position.copy(pl.position);for(let c=0;c<5;c++)A2.scr.add(mesh(new THREE.BoxGeometry(.04,rr(.2,.34),.02),std('#2a2420'),[rr(-.38,.38),0,.04],false));A2.scr.visible=false}
  A2.stoneM=glowM('#8ff3ff',1.6);A2.stones=ctStones(g,30,i=>[rr(-4,14),.5,rr(-10,8)],A2.stoneM);
  A2.brig=ctBrig(.9);A2.brig.position.set(52,0,78);A2.brig.rotation.y=-.6;g.add(A2.brig);
  A2.boats=[[28,40],[32,37]].map(([x,z])=>{const b=ctRowboat();b.position.set(x,.12,z);b.rotation.y=.7;g.add(b);return b});
  const GL=[{roupa:'#2f6fa8',calca:'#1e2a40',pele:'#e8c09a',cab:'cab_coque',cabelo:'#1a1418',ace:'ace_capa',ac:'#7fd0ff',k:1},{roupa:'#4f7a3a',calca:'#2a2a22',pele:'#d9a67e',cab:'cab_curto',cabelo:'#1a1418',ace:'ace_capa',ac:'#2f4a26',k:2},{roupa:'#e8e2f0',calca:'#6a6280',pele:'#f2d8c4',cab:'cab_longo',cabelo:'#c9a46a',ace:'ace_capa',ac:'#9a8ad0',k:4}];
  A2.grd=GL.map(L=>{const a=ctPerson(g,L);const ang=PI*(.12+L.k/6*.76);a.seat=V(SC.x+Math.cos(ang)*7.6,0,SC.z-Math.sin(ang)*7.6);a.col=L.ac;return a});
  A2.am=ctPerson(g,{roupa:'#2a2235',calca:'#16121e',pele:'#c9a28a',cab:'cab_longo',cabelo:'#d8d4dc',ace:'ace_capa',ac:'#3b1f4f'},1.35);
  A2.aura=pts(220,()=>{const a=rnd()*TAU,r=rr(.6,1.8);return[Math.cos(a)*r,rr(0,3.6),Math.sin(a)*r,any(['#b07aff','#7a3aff','#ff5fd0'])]},.16,{opacity:0});A2.am.g.add(A2.aura);
  A2.forn=[0,1,2,3,4].map(k=>{const a=ctPerson(g,{roupa:any(['#5a4a3a','#4a5060','#6a5a4a','#3a3a48']),calca:'#2a2420',pele:any(['#e8c09a','#f2d0b4','#d9a67e']),cab:any(['cab_curto','cab_barba']),cabelo:any(['#3a2a1a','#8a5a2a','#1a1418']),ace:'ace_chapeu',ac:'#2a2420'});
   const sack=mesh(new THREE.SphereGeometry(.28,10,8),std('#7a5a3a'),[0,-.82,.12],false);const gl=mesh(new THREE.OctahedronGeometry(.16),A2.stoneM,[0,-.62,.12],false);a.sack=[sack,gl];
   const tryAdd=()=>{if(a.F){a.F.aE.add(sack,gl)}else setTimeout(tryAdd,300)};tryAdd();a.ph=k*1.3;return a});
  A2.lamp=new THREE.PointLight(0xffb060,0,16,2);g.add(A2.lamp);A2.ring=ctRing(g,'#c88aff');A2.ring2=ctRing(g,'#7fd8ff');A2.beams=A2.grd.map(a=>ctBeam(g,a.col));
  A2.hole=mesh(new THREE.CircleGeometry(1,48).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:'#05020a'}),[BC.x,.03,BC.z],false);g.add(A2.hole);A2.holeR=ctRing(g,'#b07aff');A2.holeR.position.set(BC.x,.08,BC.z);
  A2.anim=(i,k,t,now)=>{const e=ctE(k),am=A2.am,P=V();let ap=V(-27.1,0,-24.8),ary=.45,apose={},aura=.25,shake=0,fl=0;
   A2.flames.forEach((f,j)=>{f.visible=j===1||j===2||j===4||(j===6&&i<7);f.scale.y=.85+.2*Math.sin(now*9+j)});A2.scr.visible=i===7;A2.plaque.material.color.set(i===7?'#4a4038':'#d7b35a');
   // estrangeiros
   A2.forn.forEach((f,j)=>{let p,ry=0,po={},vis=i>=2&&i<=5;const fx=[22,25,28,24,30][j],fz=[28,32,30,35,34][j];
    if(i===2){const kk=Math.min(1,Math.max(0,k*1.3-j*.06));p=ctL([4+j*2.2,0,-2+j*2],[fx,.1,fz],kk);ry=Math.atan2(fx-4,fz+2);po={dx:Math.sin(t*5+f.ph)*.4,hx:.1}}
    else if(i===3){const back=Math.min(1,Math.max(0,(k-.18)*3));p=[fx+back*3,.1,fz+back*3.6];ry=PI+.5;po={bow:-back*1.2,ax:-2.6*back,dx:-2.4*back};p[1]=.1+(back>0&&back<1?Math.sin(back*PI)*1.2:0)}
    else if(i===4){vis=j<2;p=j===0?[-21.4,0,-15.2]:[-18.4,0,-15];ry=PI;po={bow:.7,ax:-1.2,dx:-1.3+Math.sin(now*3+j)*.3}}
    else p=[0,0,0];if(p&&vis){f.g.position.set(...p);f.g.rotation.y=ry}f.g.visible=vis;f.pose(po);f.sack.forEach(m=>m.visible=i===2||i===3)});
   {const f0=A2.forn[1].g;A2.lamp.position.set(f0.position.x,2.2,f0.position.z);A2.lamp.intensity=i===2||i===3?2.2:0}
   A2.boats[0].position.y=A2.boats[1].position.y=.12+Math.sin(now*1.2)*.05;
   // Guardiões
   A2.grd.forEach((a,j)=>{let p=a.seat.clone(),po={};
    if(i===4){po={hy:Math.sin(now*.8+j)*.2,dx:j===0?-.4:0}}
    if(i===5||i===6){const ang=PI*.25+j*PI*.25;p=V(BC.x+Math.cos(ang)*7.4,0,BC.z-Math.sin(ang)*7.4*-1);p.z=BC.z+Math.sin(ang)*7.4;
     po={ax:-1.6,dx:-1.6+Math.sin(now*8+j)*.15,bow:-.1}}
    a.g.position.copy(p);a.g.rotation.y=i>=5&&i<=6?Math.atan2(BC.x-p.x,BC.z-p.z):Math.atan2(SC.x-p.x,SC.z+12-p.z);a.pose(po);a.g.visible=true});
   // Anômalo
   if(i===0){apose={hy:Math.sin(now*.5)*.3};aura=.3}
   else if(i===1){apose={ax:-2.6*e,dx:-2.6*e,hx:-.2};aura=.3+e*.7;fl=e*.6}
   else if(i===2){am.g.visible=false}
   else if(i===3){ap=V(18,.1,25);ary=.7;const r=Math.min(1,k*2.2);apose={ax:-2.8*r,dx:-2.8*r,az:.4*r,dz:-.4*r,hx:-.3};aura=1;fl=k>.2&&k<.45?(1-Math.abs(k-.3)/.15)*3:0;shake=k>.2&&k<.4?.25:0;
    A2.ring.position.set(18,.4,25);const rk=Math.max(0,(k-.2)/.5);A2.ring.scale.setScalar(.5+rk*18);A2.ring.material.opacity=rk>0&&rk<1?(1-rk)*.9:0}
   else if(i===4){am.g.visible=false}
   else if(i===5||i===6){ap=BC.clone();apose={ax:-2.4+Math.sin(now*6)*.3,dx:-2.4-Math.sin(now*6)*.3,az:.6,dz:-.6,hx:-.25};aura=1;
    if(i===6){const sink=Math.max(0,(k-.35)/.65);ap.y=-sink*7;apose={ax:-3,dx:-3,hx:-.5}}
    fl=i===5?.8+Math.max(0,Math.sin(now*7))*2.4:(k<.4?2:2*(1-k));shake=i===5?.12:(k<.5?.08:0)}
   if(i!==2&&i!==4&&i!==7){am.g.visible=true;am.g.position.copy(ap);am.g.rotation.y=ary;am.pose(apose)}else am.g.visible=false;
   A2.aura.material.opacity=am.g.visible?aura*.7:0;A2.aura.rotation.y=now*.8;A2.aura.scale.setScalar(1+.08*Math.sin(now*5));
   if(i!==3){A2.ring.material.opacity=0}
   // feixes da batalha
   A2.beams.forEach((b,j)=>{const g0=A2.grd[j].g.position;if(i===5){b.aim(V(g0.x,2.6,g0.z),V(ap.x,2.6,ap.z),.55+.4*Math.sin(now*14+j*2))}else if(i===6&&k<.4){b.aim(V(g0.x,2.6,g0.z),V(ap.x,2.6+ap.y,ap.z),.8*(1-k/.4))}else b.material.opacity=0});
   A2.ring2.position.set(BC.x,1.4,BC.z);if(i===5){const q=(now*.9)%1;A2.ring2.scale.setScalar(1+q*8);A2.ring2.material.opacity=(1-q)*.6}else A2.ring2.material.opacity=0;
   // a fenda para o Érebo
   const hr=i===6?Math.min(1,k*2.2)*5:0;A2.hole.visible=hr>.05;A2.hole.scale.setScalar(Math.max(.01,hr));A2.holeR.scale.setScalar(Math.max(.01,hr));A2.holeR.material.opacity=hr>.05?.9:0;
   // pedras: espalhadas, depois puxadas para ele e engolidas
   A2.stones.forEach((st,j)=>{const p0=st.userData.p0;st.rotation.y+=.02;
    if(i<=5){st.visible=i<2||(i===2&&j>=8);st.position.set(p0.x,p0.y+Math.sin(now+j)*.06,p0.z);if(i===1){st.position.y=p0.y+e*1.4*Math.sin(j)+e*1.2}}
    else if(i===6){st.visible=true;const q=Math.min(1,k*1.4),a=j/30*TAU+now*2*(1+q),r=lerp(Math.hypot(p0.x-BC.x,p0.z-BC.z),.8,q);
     st.position.set(lerp(p0.x,BC.x+Math.cos(a)*r,q),lerp(p0.y,2.2+ap.y*.8+Math.sin(a*2)*.6,q),lerp(p0.z,BC.z+Math.sin(a)*r,q));st.visible=ap.y>-5.5}
    else st.visible=false});
   A2.stoneM.emissiveIntensity=1.6+Math.sin(now*3)*.3+(i===6?1.2:0);flash.position.set(ap.x,4,ap.z);flash.color.set(i===3?'#c88aff':'#b07aff');flash.intensity=fl*1.2;
   return shake}}

 /* ---- 3. Ninguém nada sozinho ---- */
 const A3={};{const g=G[2];
  g.add(mesh(new THREE.CylinderGeometry(16,18,1.2,48),sand,[0,-.5,-4]));
  [[-20,0,-14,12,8,12],[18,0,-16,10,7,12],[0,0,-30,30,18,14]].forEach(([x,y,z,a,b,c])=>{const r=mesh(new THREE.IcosahedronGeometry(1,1),rock,[x,y,z]);r.scale.set(a,b,c);g.add(r)});
  for(let i=0;i<10;i++)ctTree(g,rr(-12,12),.1,rr(-16,-11),rr(1,1.4));
  {const f=group(g,[0,.1,0]);for(let k=0;k<5;k++){const l=mesh(new THREE.CylinderGeometry(.09,.09,1.2,6),std('#5a3a22'),[0,.12,0]);l.rotation.set(PI/2,0,0);l.rotation.y=k/5*PI;const p=new THREE.Group();p.rotation.y=k/5*PI;p.add(l);f.add(p)}
   A3.fl=[0,1,2].map(k=>{const c=mesh(new THREE.ConeGeometry(.28-k*.06,.9-k*.15,7),glowM(['#ff8a2a','#ffb04a','#ffe08a'][k],2.6),[0,.5,0],false);f.add(c);return c});
   A3.fire=new THREE.PointLight(0xff9a4a,2.4,18,2);A3.fire.position.set(0,1.2,0);f.add(A3.fire);
   A3.sparks=pts(30,()=>[rr(-.4,.4),rr(.6,2),rr(-.4,.4),any(['#ffb04a','#ffe08a'])],.1,{opacity:.8});f.add(A3.sparks)}
  A3.vo=ctAjo(g,'#6a3a4a','#c99a72',1.05);A3.vo.g.position.set(0,.1,-2.5);
  A3.kids=[...Array(7)].map((_,k)=>{const a=-.3+k/6*(PI+.6),x=Math.cos(a)*2.7,z=Math.sin(a)*2.3+.4;const c=ctAjo(g,any(['#e07a5a','#3f8fd0','#f0c040','#5aa04a','#c06ad0','#ff8ac9','#4ac0b0']),any(['#c99a72','#e8c09a','#a8714d','#f2d0b4']),.58);c.g.position.set(x,.1,z);c.g.rotation.y=Math.atan2(-x,-z+.3);return c});
  A3.moon=mesh(new THREE.SphereGeometry(7,20,14),new THREE.MeshBasicMaterial({color:'#f4efe0',fog:false}),[-60,60,200],false);g.add(A3.moon);
  A3.rain=pts(2400,()=>[rr(-30,30),rr(0,30),rr(130,190),'#c8d8e8'],.3,{opacity:0});g.add(A3.rain);
  A3.calf=faMake(w,g,'baleia',{sc:.42});A3.calfS=ctSpout(A3.calf.g);
  A3.pod=[1,.9,.95].map(sc=>{const a=faMake(w,g,'baleia',{sc});a.sp=ctSpout(a.g);a.sc=sc;return a});
  A3.tur=faMake(w,g,'tartaruga',{sc:1.7});
  A3.dol=[0,1,2,3].map(()=>faMake(w,g,'golfinho',{sc:1}));A3.baby=faMake(w,g,'golfinho',{sc:.55});
  const swim=(A,x,y,z,ry,now,sp=1.1)=>{A.g.position.set(x,y,z);A.g.rotation.y=ry;A.g.rotation.x=0;if(A.P.cauda)A.P.cauda.rotation.x=Math.sin(now*sp+(A.ph||0))*.3};
  const breathe=(A,sp,sc,f)=>{const s=f<.3?Math.sin(f/.3*PI):0;A.g.position.y=-.5*sc+.45*sc*s;A.g.rotation.x=f<.3?-Math.cos(f/.3*PI)*.18:0;const b=f>.1&&f<.22?(f-.1)/.12:0;sp.set(sc,b)};
  A3.anim=(i,k,t,now)=>{const e=ctE(k);let shake=0;
   A3.fl.forEach((c,j)=>{c.scale.set(1+.15*Math.sin(now*11+j),1+.3*Math.sin(now*13+j*2),1)});A3.fire.intensity=2.2+Math.sin(now*17)*.4+Math.sin(now*7)*.3;A3.sparks.position.y=(now*.6)%.8;
   A3.vo.bow(.12+Math.sin(now*1.6)*.08);A3.kids.forEach((c,j)=>c.bow(i===7?.55+.1*k:.05+Math.sin(now*.7+j)*.05));
   A3.rain.material.opacity=i===1?.7:0;A3.moon.visible=i===0||i===7;A3.rain.position.y=-((now*24)%30);
   const hide=A=>{A.g.visible=false};const show=A=>{A.g.visible=true};
   [A3.calf,A3.tur,A3.baby,...A3.pod,...A3.dol].forEach(hide);
   if(i===1){show(A3.calf);swim(A3.calf,Math.sin(now*.4)*1.2,-.2+Math.sin(now*1.4)*.25,160,now*.15,now);A3.calf.g.rotation.z=Math.sin(now*1.1)*.18;breathe(A3.calf,A3.calfS,.42,(now/6)%1);shake=Math.random()<.01?.3:0;
    const lt=(now%5.2)<.12;hemiFlash=lt?1.4:0}
   else if(i===2){show(A3.calf);show(A3.tur);const z=lerp(160,150,k);swim(A3.calf,0,-.6,z,PI,now);breathe(A3.calf,A3.calfS,.42,(now/7)%1);
    swim(A3.tur,lerp(7,3.4,Math.min(1,k*2)),-.35+Math.sin(now*.7)*.05,z-lerp(-4,1.4,Math.min(1,k*2)),PI+(k<.5?-.9:0),now);const P=A3.tur.P,q=Math.sin(now*1.6);if(P.nadE){P.nadE.rotation.y=q*.55;P.nadD.rotation.y=-q*.55}}
   else if(i===3){show(A3.calf);show(A3.tur);const z=lerp(150,132,k);swim(A3.calf,0,-.6,z,PI,now);breathe(A3.calf,A3.calfS,.42,(now/7)%1);swim(A3.tur,3.4,-.35,z+1.4,PI,now);
    A3.dol.forEach((d,j)=>{show(d);const f=(now*.5+j*.27)%1,air=f<.6,q=air?f/.6:0,lat=(j%2?1:-1)*(2.4+j*.6);d.g.position.set(lat,air?Math.sin(q*PI)*1.6-.2:-.3,z-3-j*1.6-(now*2%3));d.g.rotation.y=PI;d.g.rotation.x=air?-Math.cos(q*PI)*.8:0;if(d.P.cauda)d.P.cauda.rotation.x=Math.sin(now*7+j)*.35})}
   else if(i===4||i===5){show(A3.calf);const zc=i===4?lerp(126,122,k):lerp(118,98,k);
    A3.pod.forEach((p,j)=>{show(p);const ox=[-7,7,0][j],oz=[0,1.5,-5][j];let ry=PI;let x=ox,z=zc+oz;
     if(i===4){const turn=Math.min(1,k*1.6);x=lerp(ox*2.2,ox,turn);z=lerp(zc-18+oz,zc+oz-6,turn);ry=lerp(PI*.0+(ox>0?-.6:.6),PI,turn)}
     swim(p,x,0,z,ry,now,.9);breathe(p,p.sp,p.sc,((now+j*2.3)/(i===5?9:11))%1);if(i===5){const f=(now/9)%1;breathe(p,p.sp,p.sc,f)}});
    swim(A3.calf,0,-.5,zc-(i===4?0:1),PI,now,1.4);breathe(A3.calf,A3.calfS,.42,i===5?(now/9)%1:(now/7)%1)}
   else if(i===6){const z=lerp(84,66,k);show(A3.calf);swim(A3.calf,0,0,z,PI,now);A3.calf.g.scale.setScalar(2);breathe(A3.calf,A3.calfS,.84,(now/8)%1);
    show(A3.baby);const turn=Math.min(1,k*1.8);swim(A3.baby,lerp(7,3,turn),0,z-lerp(-2,1.5,turn),PI+(1-turn)*-1.2,now,4);{const f=(now*.55)%1,air=f<.5,q=air?f/.5:0;A3.baby.g.position.y=air?Math.sin(q*PI)*1.1-.15:-.25;A3.baby.g.rotation.x=air?-Math.cos(q*PI)*.8:0}}
   else if(i===7){A3.pod.forEach((p,j)=>{show(p);swim(p,[8,20,14][j],0,[22,28,34][j]+Math.sin(now*.05+j)*2,PI*.5,now,.8);breathe(p,p.sp,p.sc,((now+j*3)/8)%1)});show(A3.calf);swim(A3.calf,12,0,26,PI*.5,now);breathe(A3.calf,A3.calfS,.42,((now+1.4)/8)%1)}
   if(i!==6)A3.calf.g.scale.setScalar(1);
   return shake}}
 let hemiFlash=0;
 const SEA=[A1,A2,A3];
 /* ---------- player ---------- */
 const ui=document.createElement('div');ui.id='conto';ui.hidden=true;ui.innerHTML=`<div class="ct-cap"><div class="ct-h"><span class="ct-t"></span><span class="ct-n"></span></div><p class="ct-txt" aria-live="polite"></p><div class="ct-bar"><button class="ct-b" data-a="prev" aria-label="Cena anterior"><svg viewBox="0 0 24 24"><path d="M15 5 8 12l7 7"/></svg></button><button class="ct-b ct-play" data-a="play" aria-label="Pausar"><svg viewBox="0 0 24 24"><path class="pa" d="M8 5v14M16 5v14"/><path class="pl" d="M8 5l11 7-11 7z"/></svg></button><button class="ct-b" data-a="next" aria-label="Próxima cena"><svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></button><div class="ct-dots"></div></div></div>`;
 document.body.appendChild(ui);const $t=ui.querySelector('.ct-txt'),$h=ui.querySelector('.ct-t'),$n=ui.querySelector('.ct-n'),$d=ui.querySelector('.ct-dots'),$p=ui.querySelector('.ct-play');
 const CT={c:0,i:0,t:0,play:true};w.CT=CT;
 const setEnv=n=>{const v=CT_ENV[n];s.background.set(v.bg);s.fog.color.set(v.fog[0]);s.fog.near=v.fog[1];s.fog.far=v.fog[2];hemi.color.set(v.hemi[0]);hemi.groundColor.set(v.hemi[1]);hemi.userData.i=v.hemi[2];sun.color.set(v.sun[0]);sun.intensity=v.sun[1];sun.userData.p=v.sun[2];seaM.color.set(v.sea);glint.material.opacity=/noite|fogueira|tempestade|batalha/.test(n)?.18:.5};
 const shotUI=()=>{const T=CONTOS[CT.c],S=T.shots[CT.i];$h.textContent=T.t+' · '+T.ano;$n.textContent=(CT.i+1)+' / '+T.shots.length;$t.classList.add('fade');setTimeout(()=>{$t.textContent=S.txt;$t.classList.remove('fade')},260);setEnv(S.env);
  $d.innerHTML=T.shots.map((_,j)=>`<i class="${j<CT.i?'ok':''}"><b></b></i>`).join('');CT.bar=$d.children[CT.i].firstChild};
 const setPlay=v=>{CT.play=v;$p.classList.toggle('paused',!v);$p.setAttribute('aria-label',v?'Pausar':'Continuar');controls.enabled=!v};
 const startTale=c=>{CT.c=c;CT.i=0;CT.t=0;G.forEach((g,j)=>g.visible=j===c);shotUI();setPlay(true);fly=null;
  CONTOS.forEach((T,j)=>{const b=cur&&cur.actEls&&cur.actEls['ct'+j];if(b)b.setAttribute('aria-pressed',String(j===c))})};
 const step=d=>{const T=CONTOS[CT.c];const n=CT.i+d;if(n<0)return;if(n>=T.shots.length){setPlay(false);CT.t=T.shots[CT.i].d;return}CT.i=n;CT.t=0;shotUI();if(!CT.play)setPlay(true)};
 ui.querySelector('[data-a=prev]').onclick=()=>step(-1);ui.querySelector('[data-a=next]').onclick=()=>step(1);
 $p.onclick=()=>{const T=CONTOS[CT.c];if(!CT.play&&CT.i===T.shots.length-1&&CT.t>=T.shots[CT.i].d){startTale(CT.c);return}setPlay(!CT.play)};
 EL.conto=id=>{const c=Math.max(0,CONTOS.findIndex(x=>x.id===id));if(cur&&cur.id==='contos')startTale(c);else go('contos',{then:()=>startTale(c)})};
 w.acts=CONTOS.map((T,j)=>({id:'ct'+j,l:T.t,pressed:j===0,f:()=>startTale(j)}));
 const onKey=e=>{if(e.target.closest&&e.target.closest('input,textarea'))return;if(e.key==='ArrowRight')step(1);else if(e.key==='ArrowLeft')step(-1);else if(e.key===' '){e.preventDefault();$p.click()}};
 w.enter=()=>{ui.hidden=false;addEventListener('keydown',onKey);startTale(CT.c||0)};
 w.leave=()=>{ui.hidden=true;removeEventListener('keydown',onKey);controls.enabled=true};
 const cp=V(),ctg=V();
 w.update=(dt,now)=>{const T=CONTOS[CT.c],S=T.shots[CT.i];if(CT.play){CT.t+=dt;if(CT.t>=S.d){if(CT.i<T.shots.length-1){CT.i++;CT.t=0;shotUI()}else{CT.t=S.d;setPlay(false)}}}
  const S2=T.shots[CT.i],k=Math.min(1,CT.t/S2.d);if(CT.bar)CT.bar.style.width=(k*100)+'%';
  const shake=SEA[CT.c].anim(CT.i,k,CT.t,now)||0;
  hemi.intensity=(hemi.userData.i||.7)+hemiFlash;hemiFlash*=.85;const sp=sun.userData.p;if(sp){const c=CT.c===0?[0,0,-20]:CT.c===1?[-6,0,0]:[0,0,CT.i===0||CT.i===7?0:130];sun.position.set(c[0]+sp[0],sp[1],c[2]+sp[2]);sun.target.position.set(...c)}
  glint.position.z=CT.c===2&&CT.i>0&&CT.i<7?60:0;
  if(CT.play){const e=ctE(k);cp.set(...ctL(S2.c0[0],S2.c1[0],e));ctg.set(...ctL(S2.c0[1],S2.c1[1],e));if(shake){cp.x+=rr(-shake,shake);cp.y+=rr(-shake,shake)}camera.position.copy(cp);controls.target.copy(ctg);camera.lookAt(ctg)}};
}});
