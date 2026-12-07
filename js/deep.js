/* Mar e profundezas: ilhotas, Talassa, o elevador, Érebo, as sete camadas e a Elisita. */

/* ================= AS TRÊS ILHOTAS ================= */
EL.def('ilhotas',{title:'As Três Ilhotas',parent:'ilha',kana:'みっつのゆび',sub:'Os dedos da pata',desc:'Ao norte da ilha principal, três ilhas pequenas onde a adaptação quase não reage. Hotaru-jima tem bambuzais e lanternas, Shiro-jima tem árvores brancas e cervos-espírito, Kaze-jima tem penhascos e raias que planam no vento.',lore:'ilhotas',seed:81,
build(w){const s=w.scene;s.fog=new THREE.Fog('#d6e8f2',160,700);w.min=20;w.max=170;w.home={p:[0,60,110],t:[0,4,-6]};w.polar=[.2,PI*.45];w.bound=[0,0,40];w.water=[];w.bloom=.6;
 const rig=skyRig(w,{R:800,shadow:70,D:200});const wm=waterMat('#3a9ec2',{opacity:.86});w.water.push(wm);const sea=new THREE.Mesh(new THREE.PlaneGeometry(3000,3000),wm);sea.rotation.x=-PI/2;s.add(sea);
 backdrop(s,520,{h0:10,h1:28,cols:['#9aaab8','#a8b8c4']});
 const isle=(x,z,r,c1,c2,hf)=>{const g=group(s,[x,0,z]);const geo=new THREE.CylinderGeometry(r,r*1.3,6,48,6);const p=geo.attributes.position;for(let i=0;i<p.count;i++){const px=p.getX(i),pz=p.getZ(i),py=p.getY(i);if(py>2.9){const d=Math.hypot(px,pz)/r;p.setY(i,py+(1-d*d)*hf*(.7+.6*fbm(px*.2+x,pz*.2,3)))}}geo.computeVertexNormals();
  const top=mesh(geo,std(c1,{flatShading:true}),[0,-1.6,0]);g.add(top);const sand=new THREE.Mesh(new THREE.RingGeometry(r*.92,r*1.32,48).rotateX(-PI/2),std('#e6d6a6'));sand.position.y=.2;g.add(sand);return g};
 // Hotaru-jima
 const H=isle(-40,10,15,'#5f9c4b','#4f8f45',4);{H.add(inst(new THREE.CylinderGeometry(.12,.16,1,5),std('#86c35a'),160,(o,i)=>{const a=rnd()*TAU,d=rr(5,13),l=rr(6,11);o.position.set(Math.cos(a)*d,3+l/2,Math.sin(a)*d);o.scale.set(1,l,1);o.rotation.set(rr(-.08,.08),0,rr(-.08,.08))}));
  const pond=new THREE.Mesh(new THREE.CircleGeometry(4,32).rotateX(-PI/2),waterMat('#2a6a7a'));pond.position.set(-1,4.4,2);H.add(pond);w.water.push(pond.material);
  w.koi=pts(14,()=>[0,0,0,'#ffb36b'],1.6,{opacity:1});w.koi.position.set(-1,4.6,2);H.add(w.koi);
  const pv=group(H,[4,4.3,-3]);pv.add(mesh(new THREE.BoxGeometry(3.4,2,3),std('#8a5a3a'),[0,1,0]));pv.add(mesh(new THREE.ConeGeometry(3.2,1.8,4),std('#3d2a20'),[0,2.9,0]).rotateY(PI/4));
  const lan=pts(40,()=>{const a=rnd()*TAU,d=rr(3,13);return[Math.cos(a)*d,rr(5.5,8),Math.sin(a)*d,'#ffcf7a']},1.4,{opacity:.9});H.add(lan);w.hFF=pts(260,()=>{const a=rnd()*TAU,d=rr(0,16);return[Math.cos(a)*d,rr(4,12),Math.sin(a)*d,'#d6ff8a']},1.2,{opacity:0});H.add(w.hFF);
  pick(w,H,'hotaru');hot(w,{id:'hotaru',name:'Hotaru-jima',at:anchor(H,0,16,0),cam:[-10,14,30],info:{t:'Hotaru-jima',sub:'A ilha dos vagalumes',cat:'Lugares',body:'<p>O dedo oeste da pata. Bambuzais densos, lanternas de papel penduradas pelos monges e um lago onde nadam as <b>Carpas-Lanterna</b>, peixes que brilham em laranja quando alguém se aproxima em silêncio.</p><p>À noite o ar se enche de vagalumes. É o lugar preferido dos Ouvintes para retiros de Escuta e para pedidos de casamento: uma Flor-de-Lua deixada no lago na Lua Azul é uma promessa para a vida.</p>',rel:['escuta','costumes']}});
  hot(w,{id:'koi',name:'Carpas-Lanterna',at:anchor(H,-1,7,2),cam:[0,8,10],near:90,info:{t:'Carpas-Lanterna',sub:'Fauna das ilhotas · Classe I',cat:'Lugares',body:'<p>Carpas gordas e lentas que brilham quando sentem calma ao redor e apagam com qualquer grito. As crianças da ilha aprendem a Escuta tentando fazer as carpas acenderem.</p>'}})}
 // Shiro-jima
 const S2=isle(0,-26,17,'#d9e4dc','#c9d6cf',5);{S2.add(inst(new THREE.IcosahedronGeometry(1,1),std('#f4f1ea',{flatShading:true}),26,(o,i)=>{const a=rnd()*TAU,d=rr(4,14),q=rr(1.6,2.6);o.position.set(Math.cos(a)*d,5+q*1.6,Math.sin(a)*d);o.scale.set(q,q*1.3,q)}));
  S2.add(inst(new THREE.CylinderGeometry(.2,.3,4,6),std('#e8e4dc'),26,(o,i)=>{const a=rnd()*TAU,d=rr(4,14);o.position.set(Math.cos(a)*d,4.5,Math.sin(a)*d)}));
  const mist=pts(500,()=>{const a=rnd()*TAU,d=rr(0,24);return[Math.cos(a)*d,rr(3,7),Math.sin(a)*d,'#ffffff']},3.6,{opacity:.18,blending:THREE.NormalBlending});S2.add(mist);w.mist=mist;
  w.deer=[0,1,2].map(k=>{const c=creature('deer','#f4fbff');c.g.scale.setScalar(.8);S2.add(c.g);c.k=k;c.g.children.forEach(m=>{if(m.material&&m.material.emissive){}});return c});
  const gate=group(S2,[0,0,22]);const gm=std('#e8e4dc');gate.add(mesh(new THREE.CylinderGeometry(.45,.5,9,10),gm,[-3,4,0]),mesh(new THREE.CylinderGeometry(.45,.5,9,10),gm,[3,4,0]),mesh(new THREE.BoxGeometry(8.4,.7,1),gm,[0,8.6,0]));const gl=spiralGlyph(1.4,glowM('#c9a7ff',2.2),.12);gl.position.y=5.6;gate.add(gl);w.sgl=gl;
  pick(w,S2,'shiro');hot(w,{id:'shiro',name:'Shiro-jima',at:anchor(S2,0,18,0),cam:[0,14,34],info:{t:'Shiro-jima',sub:'A ilha do Véu',cat:'Lugares',body:'<p>O dedo do meio, coberto de árvores de casca branca e de uma névoa que nunca se dissipa. Os <b>Cervos-do-Véu</b> andam devagar entre as árvores, com chifres que brilham como gelo.</p><p>Na frente da ilha, um portal de pedra fica dentro d\'água. Os Ouvintes dizem que é ali que os mortos "atravessam" antes de voltar como plantas, ventos ou criaturas sem medo. Visitantes de luto vêm de barco e deixam pétalas na água.</p>',rel:['devolucao','faces','ciclo']}});
  hot(w,{id:'deer',name:'Cervos-do-Véu',at:anchor(S2,6,10,4),cam:[6,6,12],near:90,info:{t:'Cervos-do-Véu',sub:'Fauna das ilhotas · Classe I',cat:'Lugares',body:'<p>Cervos brancos que não fogem de ninguém em luto. Dizem que se aproximam de quem perdeu alguém recentemente e que, às vezes, carregam o jeito de andar da pessoa que se foi.</p>'}})}
 // Kaze-jima
 const K=isle(42,8,15,'#8a9a6a','#7a8a5a',7);{K.add(inst(new THREE.DodecahedronGeometry(1,0),std('#9a8f84',{flatShading:true}),30,(o,i)=>{const a=rnd()*TAU,d=rr(10,16);o.position.set(Math.cos(a)*d,rr(1,5),Math.sin(a)*d);o.scale.set(rr(2,3.5),rr(3,7),rr(2,3.5))}));
  const arch=new THREE.Mesh(new THREE.TorusGeometry(6,1.6,8,24,PI),std('#9a8f84',{flatShading:true}));arch.position.set(14,-1,-6);arch.rotation.y=.9;K.add(arch);
  const fr=group(K,[0,8,0]);fr.add(mesh(new THREE.BoxGeometry(6,.3,.3),std('#6b4a32'),[0,4,0]),mesh(new THREE.BoxGeometry(.3,4,.3),std('#6b4a32'),[-3,2,0]),mesh(new THREE.BoxGeometry(.3,4,.3),std('#6b4a32'),[3,2,0]));w.chimes=[];for(let k=0;k<7;k++){const c=group(fr,[-2.4+k*.8,4,0]);c.add(mesh(new THREE.CylinderGeometry(.08,.08,1+k%3*.4,6),std('#d7b35a',{metalness:.55,roughness:.3}),[0,-.8,0]));w.chimes.push(c)}
  w.rays=[0,1,2,3,4].map(k=>{const c=creature('ray',['#9fe6ff','#f0b8d8','#c9f6ff'][k%3]);c.g.scale.setScalar(1.4);s.add(c.g);c.k=k;return c});
  pick(w,K,'kaze');hot(w,{id:'kaze',name:'Kaze-jima',at:anchor(K,0,20,0),cam:[14,14,30],info:{t:'Kaze-jima',sub:'A ilha do vento',cat:'Lugares',body:'<p>O dedo leste: penhascos, um arco de pedra aberto pelo mar e um vento que nunca para. Os sinos de vento no topo foram pendurados pelos primeiros Ouvintes; cada sino tem o nome de um Guardião do passado.</p><p>As <b>Raias-de-Vento</b>, que na Camada III planam entre os corais, aqui sobem para a superfície e brincam nas correntes. Jovens da Academia vêm para aprender a montá-las.</p>',rel:['camada2','guardioes']}});
  hot(w,{id:'rays',name:'Raias-de-Vento',at:anchor(K,0,26,0),cam:[0,6,14],near:110,info:{t:'Raias-de-Vento',sub:'Fauna das ilhotas · Classe I',cat:'Érebo',body:'<p>Cardumes que planam no ar. São a mesma espécie da Camada III, mas as da superfície são menores e mais curiosas. Servem de montaria para quem consegue domá-las.</p>',rel:['camada2']}})}
 hot(w,{id:'calma',name:'Por que aqui é calmo',at:[0,6,20],cam:[0,20,40],info:{t:'A calma das ilhotas',sub:'Onde a ilha descansa',cat:'Fundamentos',body:'<p>Nas ilhotas a adaptação quase não reage. Os Ouvintes dizem que são os "dedos" da Mãe-Ilha, partes que tocam o mundo sem desconfiar dele. Os cientistas notam que a Restituição ali é mais lenta, como se a ilha poupasse energia.</p><p>Por isso as ilhotas são usadas para retiros, curas, lua de mel e para receber visitantes ilustres que não podem entrar na ilha principal.</p>',rel:['mae-ilha','restituicao']}});
 w.boats=[0,1,2].map(k=>{const b=group(s);b.add(mesh(new THREE.BoxGeometry(3,.8,1.2),std(['#c0392b','#f4f1ea','#2f6fa8'][k]),[0,.3,0]));b.add(mesh(new THREE.CylinderGeometry(.06,.06,3,6),std('#6b4a32'),[0,1.8,0]));b.add(mesh(new THREE.PlaneGeometry(1.6,2.2),std('#f4f1ea',{side:THREE.DoubleSide}),[.4,2,0],false));return b});
 w.onSky=(d,nt,L)=>{w.hFF.material.opacity=Math.max(nt*.8,L)};
 w.acts=[{l:'Vista geral',icon:'map',f:goHome},{l:'Hotaru-jima',f:()=>selectHot('hotaru')},{l:'Shiro-jima',f:()=>selectHot('shiro')},{l:'Kaze-jima',f:()=>selectHot('kaze')},{l:'Voltar à ilha',icon:'up',f:()=>go('ilha')}];
 w.update=(dt,now)=>{const kp=w.koi.geometry.attributes.position;for(let i=0;i<14;i++){const a=now*(.3+i%3*.1)+i;kp.setXYZ(i,Math.cos(a)*(1+i%4*.7),0,Math.sin(a)*(1+i%4*.7))}kp.needsUpdate=true;w.koi.material.size=1.2+Math.sin(now*2)*.3;
  w.deer.forEach(c=>{const a=now*.06+c.k*2.1,r=7+c.k*2;c.g.position.set(Math.cos(a)*r,4.6,Math.sin(a)*r);c.g.rotation.y=-a-PI/2;c.anim(now*.5)});w.mist.rotation.y+=dt*.02;w.sgl.rotation.z+=dt*.3;
  w.chimes.forEach((c,k)=>c.rotation.z=Math.sin(now*2+k)*.25);
  w.rays.forEach(c=>{const a=now*.25+c.k*1.3,r=16+c.k*3;c.g.position.set(42+Math.cos(a)*r,18+c.k*2+Math.sin(now+c.k)*2,8+Math.sin(a)*r);c.g.rotation.y=-a-PI;c.anim(now+c.k)});
  w.boats.forEach((b,k)=>{const a=now*.05+k*2.1;b.position.set(Math.cos(a)*(30+k*8),.2,Math.sin(a)*(26+k*6)+4);b.rotation.y=-a-PI/2})};
}});

/* ================= TALASSA ================= */
EL.def('talassa',{title:'Talassa',parent:'ilha',kana:'タラッサ',sub:'A Cidade d\'Água',desc:'Uma cidade de plataformas flutuantes fora da muralha, ligada à ilha só pela Ponte-Selo. Embaixadas de dezenas de países, a Bolsa de Elisita, os cais e os observatórios da Lua Azul. Use "Entrar pela Ponte-Selo" para chegar como um visitante.',lore:'talassa',seed:91,
build(w){const s=w.scene;s.fog=new THREE.Fog('#cfe3f0',200,900);w.min=16;w.max=210;w.home={p:[30,70,120],t:[10,6,0]};w.polar=[.2,PI*.46];w.bound=[10,0,60];w.water=[];w.bloom=.55;w.pan=true;
 const rig=skyRig(w,{R:900,shadow:90,D:260});const wm=waterMat('#1f7aa6',{opacity:.9});w.water.push(wm);const sea=new THREE.Mesh(new THREE.PlaneGeometry(4000,4000),wm);sea.rotation.x=-PI/2;s.add(sea);
 // a ilha ao longe e a muralha
 {const far=mesh(new THREE.SphereGeometry(120,32,16),std('#5f8f5a',{flatShading:true}),[-330,-70,-220],false);far.scale.y=.6;s.add(far);s.add(mesh(new THREE.ConeGeometry(70,90,8),std('#7b8f86',{flatShading:true}),[-300,20,-300],false));
  const wl=mesh(new THREE.BoxGeometry(420,6,3),std('#b9c0cc'),[-150,3,-80],false);wl.rotation.y=.6;s.add(wl)}
 const plat=std('#e8eff2',{roughness:.5}),deck=std('#c9d3d8',{roughness:.6});const glass=winMat('#c5e6f2','#8fe3ff',1.3,{metalness:.35,roughness:.18});w.win.push(glass);
 const platform=(x,z,r,h=1.6)=>{const g=group(s,[x,0,z]);g.add(mesh(new THREE.CylinderGeometry(r,r*1.02,h,48),plat,[0,h/2,0]));g.add(mesh(new THREE.TorusGeometry(r,.25,6,64),std('#f4b400',{emissive:'#ffb300',emissiveIntensity:.2}),[0,h,0]).rotateX(PI/2));return g};
 // Ponte-Selo vindo da ilha
 {const a=V(-160,0,-60),b=V(-22,0,-6);const L=a.distanceTo(b),ang=-Math.atan2(b.z-a.z,b.x-a.x);const br=group(s,[(a.x+b.x)/2,0,(a.z+b.z)/2],ang);
  br.add(mesh(new THREE.BoxGeometry(L,1.2,7),std('#e7e9ee',{roughness:.5}),[0,4,0]));[-3.3,3.3].forEach(z=>br.add(mesh(new THREE.BoxGeometry(L,.9,.25),std('#b9c0cc'),[0,5,z])));
  for(let k=0;k<12;k++)br.add(mesh(new THREE.CylinderGeometry(.6,.8,5,8),std('#d9dbe0'),[-L/2+8+k*(L-16)/11,1.2,0]));
  const lm=lampPosts(br,Array.from({length:10},(_,k)=>[-L/2+6+k*(L-12)/9,k%2?3:-3]).map(([x,z])=>[x,z]));lm.userData.k=1;w.win.push(lm);br.children.slice(-20).forEach(c=>c.position.y+=4.6);
  const st=group(br,[L/2-26,4.6,0]);st.add(mesh(new THREE.BoxGeometry(12,7,11),std('#dfe5ea'),[0,3.5,0]));st.add(mesh(new THREE.BoxGeometry(12.6,.6,11.6),std('#3a4a6a'),[0,7.2,0]));
  w.scan=[];for(let k=0;k<3;k++){const r=new THREE.Mesh(new THREE.TorusGeometry(2.6,.2,8,40),glowM('#7fd8ff',2));r.position.set(-8-k*5,2.8,0);r.rotation.y=PI/2;st.add(r);w.scan.push(r)}
  pick(w,st,'ponte');hot(w,{id:'ponte',name:'Ponte-Selo',at:anchor(st,0,11,0),cam:[-14,10,20],lore:'ponte-selo'});w.brA=a;w.brB=b;w.br=br;
  w.visitors=walkers(br,14,i=>({c:[rr(-L/2+10,L/2-10),0],r:rr(1,2),e:.1,a:rnd()*TAU,s:rr(.02,.05),y:4.6}))}
 // praça central e a Bolsa de Elisita
 const C0=platform(0,0,20);{const b=group(C0,[0,1.6,0]);b.add(mesh(new THREE.CylinderGeometry(9,10,8,8),glass,[0,4,0]));b.add(mesh(new THREE.ConeGeometry(10,6,8),std('#e8eff2'),[0,11,0]));const cr=mesh(new THREE.OctahedronGeometry(2.6,0),glowM('#ff7ad9',1.8),[0,20,0],false);cr.scale.y=1.8;b.add(cr);w.cr=cr;
  const ring=new THREE.Mesh(new THREE.TorusGeometry(5,.15,6,60),glowM('#ff7ad9',1.4));ring.position.y=20;ring.rotation.x=PI/2;b.add(ring);w.cring=ring;pick(w,b,'bolsa');hot(w,{id:'bolsa',name:'Bolsa de Elisita',at:anchor(b,0,26,0),cam:[10,8,26],lore:'elisita',hint:'O mercado dos cristais'})}
 // Anel das Embaixadas
 {const R=38;const ring=new THREE.Mesh(new THREE.TorusGeometry(R,3.2,8,120),deck);ring.rotation.x=PI/2;ring.position.y=1;ring.scale.z=.35;s.add(ring);
  const FL=[['#bc002d','#ffffff'],['#003478','#ffffff'],['#de2910','#ffde00'],['#0055a4','#ef4135'],['#000000','#dd0000'],['#012169','#c8102e'],['#009246','#ce2b37'],['#c60b1e','#ffc400'],['#3c3b6e','#b22234'],['#0038a8','#ce1126'],['#007a3d','#ffffff'],['#d52b1e','#ffffff'],['#ff9933','#138808'],['#006aa7','#fecc00']];
  FL.forEach((f,k)=>{const a=k/FL.length*TAU,x=Math.cos(a)*R,z=Math.sin(a)*R;const g=group(s,[x,1.6,z]);g.lookAt(0,1.6,0);const h=rr(5,9);g.add(mesh(new THREE.BoxGeometry(4.6,h,4),k%3?glass:std('#efe8d8'),[0,h/2,0]));g.add(mesh(new THREE.CylinderGeometry(.06,.06,4,6),std('#888'),[2.6,h+2,0]));
   const tx=canvasTex(64,40,(c,W,H)=>{c.fillStyle=f[0];c.fillRect(0,0,W,H);c.fillStyle=f[1];k%2?c.fillRect(0,H/2,W,H/2):c.fillRect(W/3,0,W/3,H)});const fl=mesh(new THREE.PlaneGeometry(1.8,1.1),new THREE.MeshStandardMaterial({map:tx,side:THREE.DoubleSide}),[3.5,h+3.3,0],false);g.add(fl);(w.flags=w.flags||[]).push(fl)});
  [0,1,2,3].forEach(k=>{const a=k/4*TAU+PI/4;const p=group(s,[Math.cos(a)*29,0,Math.sin(a)*29],-a);p.add(mesh(new THREE.BoxGeometry(18,.8,3),deck,[0,1.4,0]))});
  pick(w,ring,'emb');hot(w,{id:'emb',name:'Anel das Embaixadas',at:[R*Math.cos(1),9,R*Math.sin(1)],cam:[12,10,24],info:{t:'Anel das Embaixadas',sub:'O mundo inteiro em um círculo',cat:'Lugares',body:'<p>Dezenas de países e corporações mantêm sedes num anel flutuante em volta da praça central. Antigos inimigos que viraram armistícios ficam lado a lado. É aqui que o Generalato de Comércio e Relações negocia vistos, pesquisas conjuntas e a cota de Elisita de cada país.</p><p>Desde o ataque, todas as embaixadas passam por varreduras Faro mensais.</p>',rel:['talassa','defesas','generalatos']}})}
 // Anexo de Pesquisa
 {const A=platform(66,-30,13);for(let k=0;k<3;k++)A.add(mesh(new THREE.SphereGeometry(rr(3.4,5),24,14,0,TAU,0,PI/2),glass,[Math.cos(k*2.1)*5,1.6,Math.sin(k*2.1)*5]));pick(w,A,'anexo');
  hot(w,{id:'anexo',name:'Anexo de Pesquisa',at:anchor(A,0,10,0),cam:[10,10,22],info:{t:'Anexo de Pesquisa',sub:'Ciência estrangeira sob vigilância',cat:'Tecnologia',body:'<p>Laboratórios para cientistas de fora, que podem estudar amostras de Érebo sem pisar na ilha. Tudo o que entra passa pela Ponte-Selo; tudo o que sai é registrado. É aqui que a "energia anômala" da Elisita é medida pelos melhores equipamentos do mundo, e ninguém consegue explicá-la.</p>',rel:['elisita','restituicao']}})}
 // cais e estaleiros
 {const P=platform(30,52,15);for(let k=0;k<4;k++)P.add(mesh(new THREE.BoxGeometry(2,1,22),deck,[-9+k*6,1.2,18]));
  const cr=group(P,[10,1.6,8]);cr.add(mesh(new THREE.BoxGeometry(1,18,1),std('#f4b400'),[0,9,0]),mesh(new THREE.BoxGeometry(14,1,1),std('#f4b400'),[-5,18,0]));w.crane=cr;
  pick(w,P,'cais');hot(w,{id:'cais',name:'Cais e estaleiros',at:anchor(P,0,12,10),cam:[18,12,30],info:{t:'Cais de Talassa',sub:'O porto do mundo',cat:'Lugares',body:'<p>Todo navio que chega a Elysium atraca aqui. Pilotos elisianos sobem a bordo ainda em mar aberto para guiar a travessia pelas águas das criaturas. Cargueiros trazem máquinas e levam Elisita; balsas trazem turistas nas épocas de abertura; iates trazem magnatas e famílias nobres.</p>',rel:['regiao','talassa']}})}
 // mirante da Lua Azul
 {const g=group(s,[-30,0,40]);g.add(mesh(new THREE.CylinderGeometry(1.4,2.4,34,10),std('#e8eff2'),[0,17,0]));const deckR=mesh(new THREE.CylinderGeometry(7,6,2,24),glass,[0,34,0]);g.add(deckR);g.add(mesh(new THREE.CylinderGeometry(3,3,1.6,20),plat,[0,.8,0]));
  pick(w,g,'mirante');hot(w,{id:'mirante',name:'Mirante da Lua',at:anchor(g,0,40,0),cam:[14,4,24],lore:'festival',acts:[{l:'Ver a Lua Azul daqui',f:()=>setLua(true)}]})}
 // o lado sombrio
 {const g=platform(-46,-26,8,1);const rl=pts(30,()=>{const a=rnd()*TAU,d=rr(1,7);return[Math.cos(a)*d,rr(2.4,4),Math.sin(a)*d,'#ff4a4a']},1.2,{opacity:.9});g.add(rl);for(let k=0;k<5;k++)g.add(mesh(new THREE.BoxGeometry(2.2,2.2,2.2),std('#3a3040'),[rr(-5,5),2.1,rr(-5,5)]));
  pick(w,g,'sombras');hot(w,{id:'sombras',name:'Mercado das Sombras',at:anchor(g,0,8,0),cam:[-10,8,16],info:{t:'O lado sombrio de Talassa',sub:'Contrabando, giros carregados e espionagem',cat:'Lugares',body:'<p>Nas plataformas de serviço, longe das câmeras do Anel, funciona o mercado que ninguém admite. Elisita desviada, peças de Giro com núcleo de cristal (os <b>giros carregados</b>, proibidos), relíquias de Érebo sem licença e informação vendida a quem pagar.</p><p>A Inteligência sabe que a Liga já comprou aqui. Não sabe o quê.</p>',rel:['giros-regras','ganchos','defesas']}})}
 // pontes entre plataformas
 [[20,0,66,-30],[14,14,30,52],[-14,14,-30,40],[-18,-8,-46,-26]].forEach(([x1,z1,x2,z2])=>{const L=Math.hypot(x2-x1,z2-z1);const b=mesh(new THREE.BoxGeometry(L,.8,3),deck,[(x1+x2)/2,1.4,(z1+z2)/2]);b.rotation.y=-Math.atan2(z2-z1,x2-x1);s.add(b)});
 // navios
 const ship=(col,sc)=>{const g=group(s);g.add(mesh(new THREE.BoxGeometry(12*sc,2.4*sc,3.4*sc),std(col),[0,1*sc,0]));g.add(mesh(new THREE.BoxGeometry(3*sc,3*sc,3*sc),std('#f4f1ea'),[-3.5*sc,3.4*sc,0]));for(let k=0;k<3;k++)g.add(mesh(new THREE.BoxGeometry(2*sc,1.6*sc,2.8*sc),std(any(['#c0392b','#2f6fa8','#e0b04a','#4f6f3f'])),[k*2.4*sc,2.9*sc,0]));return g};
 w.ships=[ship('#3a4a6a',1.4),ship('#8a2f2f',1.1),ship('#2f5a4a',1.2),ship('#ffffff',.6),ship('#ffffff',.5)];w.ships.forEach((sh,k)=>sh.userData={t:k/5,r:90+k*14});
 w.people=walkers(s,40,i=>({c:[0,0],r:rr(8,18),a:rnd()*TAU,s:rr(.05,.1)*(rnd()<.5?-1:1),y:1.6}));
 w.ringPeople=walkers(s,30,i=>({c:[0,0],r:38+rr(-1.4,1.4),a:rnd()*TAU,s:rr(.02,.04)*(rnd()<.5?-1:1),y:1.6}));
 hot(w,{id:'talassa',name:'Talassa',at:[0,34,0],cam:[30,30,60],lore:'talassa',near:260});
 const enter=()=>{const a=w.brA,b=w.brB;const d=b.clone().sub(a).normalize();flyPath([{p:[a.x-d.x*20,9,a.z-d.z*20],t:[a.x+d.x*20,6,a.z+d.z*20],d:1.4},{p:[a.x+d.x*80,8.6,a.z+d.z*80],t:[a.x+d.x*130,7,a.z+d.z*130],d:4,f:()=>showInfo('ponte-selo')},{p:[b.x+4,12,b.z+18],t:[0,10,0],d:3},{p:[20,40,70],t:[0,8,0],d:3,f:()=>showInfo('talassa')}])};
 w.acts=[{l:'Entrar pela Ponte-Selo',icon:'play',cls:'gold',f:enter},{l:'Vista geral',icon:'map',f:goHome},{l:'Voltar à ilha',icon:'up',f:()=>go('ilha')}];
 w.update=(dt,now)=>{w.people.update(now);w.ringPeople.update(now);w.visitors.update(now);w.cr.rotation.y+=dt*.6;w.cring.rotation.z+=dt*.4;w.scan.forEach((r,k)=>r.material.emissiveIntensity=1.5+Math.sin(now*4+k)*.8);w.crane.rotation.y=Math.sin(now*.2)*.8;
  w.flags.forEach((f,k)=>f.rotation.y=Math.sin(now*2+k)*.25);
  w.ships.forEach((sh,k)=>{const u=sh.userData;u.t=(u.t+dt*.006)%1;const a=u.t*TAU;sh.position.set(30+Math.cos(a)*u.r,.1,30+Math.sin(a)*u.r*.6);sh.rotation.y=-a-PI/2})};
}});

/* ================= O POÇO CENTRAL ================= */
const LAYER_Y=i=>-36-i*54;
const V2=(x,y)=>new THREE.Vector2(x,y);
const CLS={I:1,II:1.3,III:1.65,IV:2.1,V:2.6,'V?':2};
function fallTex(){const t=canvasTex(64,256,(g,W,H)=>{for(let y=0;y<H;y+=3){g.fillStyle=`rgba(235,250,255,${.25+Math.random()*.6})`;g.fillRect(Math.random()*W,y,Math.random()*W*.5,2)}});t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
function mistTex(){return canvasTex(256,256,(g,W,H)=>{const gr=g.createRadialGradient(W/2,H/2,W*.12,W/2,H/2,W/2);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.62,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,W,H)})}
/* parede do abismo: rocha em terraços, com a cor de cada profundidade */
function abyssWall(s,R,y0,y1,colAt,o={}){const H=y0-y1;const geo=new THREE.CylinderGeometry(R,R,H,o.seg||110,o.rows||90,true);const p=geo.attributes.position,col=new Float32Array(p.count*3),cc=new THREE.Color();
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=p.getY(i)+(y0+y1)/2;const a=Math.atan2(z,x);const ter=Math.pow(Math.abs(Math.sin(y*.12)),8);const n=fbm(a*3.2+7,y*.03,4);const r=1-(n-.5)*.2-ter*.06;p.setX(i,x*r);p.setZ(i,z*r);cc.set(colAt(y));cc.multiplyScalar(.55+.7*n+ter*.35);col.set([cc.r,cc.g,cc.b],i*3)}
 geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.computeVertexNormals();const m=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.BackSide,roughness:1,flatShading:true});const w=mesh(geo,m,[0,(y0+y1)/2,0],false);w.receiveShadow=false;s.add(w);return w}
/* bordas de pedra saindo da parede */
function abyssLedges(s,R,y0,y1,n,colAt){s.add(inst(new THREE.BoxGeometry(1,1,1),std('#ffffff',{flatShading:true,roughness:1}),n,o=>{const a=rnd()*TAU,y=rr(y1,y0),r=R-rr(3,9);o.position.set(Math.cos(a)*r,y,Math.sin(a)*r);o.rotation.y=-a;o.scale.set(rr(4,9),rr(1.2,2.6),rr(10,28));return colAt(y)},false))}
/* raízes que atravessam o vazio, sem cruzar o centro */
function abyssRoots(s,R,y0,y1,n,col){const m=std(col,{roughness:1});for(let k=0;k<n;k++){const a=rnd()*TAU,b=a+rr(.9,1.5),y=rr(y1,y0),sag=rr(6,18);const A=[Math.cos(a)*R,y,Math.sin(a)*R],B=[Math.cos(b)*R,y+rr(-8,8),Math.sin(b)*R],M=[(A[0]+B[0])*.47,y-sag,(A[2]+B[2])*.47];
 s.add(tube([A,[lerp(A[0],M[0],.55),lerp(A[1],M[1],.75),lerp(A[2],M[2],.55)],M,[lerp(B[0],M[0],.55),lerp(B[1],M[1],.75),lerp(B[2],M[2],.55)],B],rr(.7,1.9),m,36))}}
/* cascatas que caem das bordas */
function abyssFalls(s,R,list,tex){return list.map(([a,y,h,wd])=>{const m=new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:.7,side:THREE.DoubleSide,depthWrite:false});const f=new THREE.Mesh(new THREE.PlaneGeometry(wd,h),m);f.position.set(Math.cos(a)*(R-4),y-h/2,Math.sin(a)*(R-4));f.lookAt(0,y-h/2,0);s.add(f);
 const sp=pts(60,()=>[f.position.x*rr(.93,1),y-h+rr(0,4),f.position.z*rr(.93,1),'#ffffff'],1.2,{opacity:.45});s.add(sp);return f})}
/* laje de rocha com fundo irregular (ilhas e camadas) */
function slab(r0,r1,col,o={}){const prof=o.solid?[V2(0,0),V2(r1,0),V2(r1+1.2,-1.6),V2(r1-1,-6),V2(r1*.72,-10),V2(r1*.35,-13),V2(0,-14)]:[V2(r0,0),V2(r1,0),V2(r1+1.4,-1.6),V2(r1-.6,-6),V2(r1*.78,-11),V2((r0+r1)*.42,-15),V2(r0+1,-8),V2(r0,-1)];
 const geo=new THREE.LatheGeometry(prof,o.seg||80);const p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(y<-.5){const a=Math.atan2(z,x),n=fbm(a*4+y*.1,y*.15+3,3);const k=1+(n-.5)*.22;p.setX(i,x*k);p.setZ(i,z*k);p.setY(i,y*(1+(n-.5)*.5))}}geo.computeVertexNormals();
 const m=std(col,{flatShading:true,roughness:1});m.userData.tx=1;return mesh(geo,m,null,false)}
function stalactites(par,R0,R1,y,n,col){par.add(inst(new THREE.ConeGeometry(1,1,6),std(col,{flatShading:true,roughness:1}),n,o=>{const a=rnd()*TAU,r=rr(R0,R1),h=rr(3,10);o.position.set(Math.cos(a)*r,y-h/2,Math.sin(a)*r);o.rotation.x=PI;o.scale.set(rr(.8,2),h,rr(.8,2))},false))}
/* água e lava dos biomas não podem cobrir a doca central */
function holeOut(t,r0){t.children.slice().forEach(c=>{if(c.isMesh&&c.geometry.type==='CircleGeometry'){const P=c.geometry.parameters;c.geometry=new THREE.RingGeometry(r0,P.radius,P.segments,1,P.thetaStart,P.thetaLength);c.position.y=Math.min(c.position.y,.45)}})}
const crInfo=(c,where)=>({t:c[0],sub:'Classe '+c[1]+' · '+where,cat:'Érebo',body:EL.prancha(c[0],1)+`<p>${c[2]}</p><table class="classes"><tr><th>Classe</th><th>Quem enfrenta</th></tr><tr${c[1]==='I'?' class="on"':''}><td>I · Fauna</td><td>Civil treinado</td></tr><tr${c[1]==='II'?' class="on"':''}><td>II · Predador</td><td>Grau Caule em diante</td></tr><tr${c[1]==='III'?' class="on"':''}><td>III · Dominante</td><td>Esquadrões, Grau Copa+</td></tr><tr${c[1]==='IV'?' class="on"':''}><td>IV · Calamidade</td><td>Capitães, heróis de elite</td></tr><tr${c[1].startsWith('V')?' class="on"':''}><td>V · Ancião</td><td>Guardiões ou vários Generais</td></tr></table><p class="mute">Em Érebo, usar o mesmo truque duas vezes contra a mesma espécie é pedir para morrer.</p>`,rel:[where.startsWith('Camada')?'camada'+EL.LAYERS.findIndex(L=>L.cr.includes(c)):'erebo','erebo']});

EL.def('elevador',{title:'Poço Central',parent:'arcadia',kana:'ちゅうおうのいど',sub:'O elevador que desce a Érebo',desc:'A cabine desce pelo meio de um abismo aberto. Em cada parada, uma ilha de terra suspensa mostra os dois biomas da camada e as criaturas que vivem nela. Escolha a parada na barra de baixo; "Sair do Poço" leva de volta à capital.',lore:'pocos',seed:101,
build(w){const s=w.scene;const top=C('#a9d2ec');s.background=top.clone();s.fog=new THREE.Fog(top.clone(),80,270);w.min=14;w.max=130;w.home={p:[46,20,54],t:[0,5,0]};w.polar=[.08,PI*.82];w.bloom=.8;
 const hemi=new THREE.HemisphereLight(0xdfe9ff,0x40301c,.85);s.add(hemi);w.hemi=hemi;const key=new THREE.DirectionalLight(0xfff4e0,.75);key.position.set(40,80,30);s.add(key);const cl=new THREE.PointLight(0xbfe8ff,1.2,50,1.6);s.add(cl);
 const bot=LAYER_Y(5)-70,R=120;
 const colAt=y=>{if(y>-14)return'#8a7a66';const f=clamp((-y-14)/54,0,5.99),i=Math.floor(f);return mixc(EL.LAYERS[i].side,EL.LAYERS[i+1].side,f-i)};
 abyssWall(s,R,40,bot,colAt);abyssLedges(s,R,20,bot+20,300,colAt);abyssRoots(s,R-6,-24,bot+40,16,'#3a2e22');
 const ft=fallTex();w.fallT=ft;abyssFalls(s,R,[[.6,14,80,8],[2.3,-58,96,10],[3.7,-150,84,7],[4.5,-200,110,11],[5.5,-270,80,8],[1.3,-320,70,7]],ft);
 const mt=mistTex();EL.LAYERS.slice(0,6).forEach((d,i)=>{const mm=new THREE.Mesh(new THREE.PlaneGeometry(R*2.2,R*2.2),new THREE.MeshBasicMaterial({map:mt,color:d.sky[1],transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide}));mm.rotation.x=-PI/2;mm.position.y=LAYER_Y(i)+27;s.add(mm)});
 const dust=pts(1000,()=>{const a=rnd()*TAU,r=rr(12,R-8);return[Math.cos(a)*r,rr(bot,30),Math.sin(a)*r,rnd()<.5?'#ffffff':'#ffe2b0']},.7,{opacity:.5});s.add(dust);w.dust=dust;
 // torre treliçada do elevador
 const fr=std('#c9ced8',{metalness:.45,roughness:.35}),H=40-bot;
 [0,1,2,3].forEach(k=>{const a=k/4*TAU+PI/4;s.add(mesh(new THREE.BoxGeometry(.7,H,.7),fr,[Math.cos(a)*4.2,40-H/2,Math.sin(a)*4.2],false))});
 const nb=Math.floor(H/6)*4;s.add(inst(new THREE.BoxGeometry(.22,1,.22),fr,nb,(o,j)=>{const k=j%4,lv=Math.floor(j/4),a=k/4*TAU+PI/4,b=(k+1)/4*TAU+PI/4,y=40-lv*6-3;const A=V(Math.cos(a)*4.2,y-3,Math.sin(a)*4.2),B=V(Math.cos(b)*4.2,y+3,Math.sin(b)*4.2);o.position.copy(A).add(B).multiplyScalar(.5);o.scale.y=A.distanceTo(B);o.quaternion.setFromUnitVectors(V(0,1,0),B.clone().sub(A).normalize())},false));
 // cabine de vidro
 const cab=group(s);const cm=std('#e9edf2',{metalness:.5,roughness:.3});cab.add(mesh(new THREE.CylinderGeometry(3.1,3.1,.5,28),cm,[0,0,0]),mesh(new THREE.CylinderGeometry(3.1,2.5,.9,28),cm,[0,6.4,0]));
 for(let k=0;k<8;k++){const a=k/8*TAU;cab.add(mesh(new THREE.BoxGeometry(.18,6,.18),cm,[Math.cos(a)*3,3,Math.sin(a)*3]))}
 cab.add(mesh(new THREE.CylinderGeometry(2.95,2.95,5.6,28,1,true),new THREE.MeshStandardMaterial({color:'#bfe8ff',transparent:true,opacity:.16,side:THREE.DoubleSide,roughness:.05}),[0,3,0],false));
 const cr2=new THREE.Mesh(new THREE.TorusGeometry(3.15,.14,6,48),glowM('#ffd27f',2));cr2.rotation.x=PI/2;cr2.position.y=.3;cab.add(cr2);cab.add(mesh(new THREE.CylinderGeometry(.1,.1,40,6),std('#2a2a30'),[0,26.8,0],false));
 w.cabPeople=walkers(cab,4,i=>({c:[0,0],r:1.4,a:i*PI/2,s:.0001,y:.3}));w.cab=cab;
 // paradas: superfície + seis ilhas suspensas
 w.stops=[{y:0,n:'Superfície',d:'Nova Arcádia'}];EL.LAYERS.slice(0,6).forEach((d,i)=>w.stops.push({y:LAYER_Y(i),n:'Camada '+d.n,d:d.name,i}));
 const signTex=(st,c)=>canvasTex(512,160,(g,W,Hh)=>{g.fillStyle='rgba(6,10,30,.9)';g.fillRect(0,0,W,Hh);g.strokeStyle=c;g.lineWidth=5;g.strokeRect(6,6,W-12,Hh-12);g.fillStyle=c;g.font='700 30px Figtree';g.fillText(st.n.toUpperCase(),28,58);g.fillStyle='#fff';g.font='400 42px Marcellus';g.fillText(st.d,28,120)});
 const at=st=>()=>Math.abs(w.cy-st.y)<2&&!w.moving;
 w.fauna=[];w.isl=[];
 w.stops.forEach((st,k)=>{const g=group(s,[0,st.y,0]);w.isl.push(g);
  g.add(mesh(new THREE.CylinderGeometry(9.2,9.2,1,48),std('#8a8f98',{metalness:.3,roughness:.6}),[0,.1,0]));const rail=new THREE.Mesh(new THREE.TorusGeometry(9.2,.12,6,64),std('#2f3442',{metalness:.5}));rail.rotation.x=PI/2;rail.position.y=1.7;g.add(rail);
  for(let j=0;j<16;j++){const a=j/16*TAU+.2;g.add(mesh(new THREE.CylinderGeometry(.08,.08,1.2,5),std('#2f3442'),[Math.cos(a)*9.2,1.1,Math.sin(a)*9.2],false))}
  const sc=k?EL.LAYERS[k-1].A[1]:'#e2c07a';const sign=mesh(new THREE.PlaneGeometry(9,2.8),new THREE.MeshBasicMaterial({map:signTex(st,mixc(sc,'#ffffff',.35)),transparent:true,side:THREE.DoubleSide}),[7,5,7.4],false);sign.lookAt(14,5,14.8);g.add(sign);
  if(!k){g.add(mesh(new THREE.CylinderGeometry(30,27,5,72,1,true),std('#8a7a66',{side:THREE.DoubleSide,flatShading:true}),[0,-2,0],false));const ring=new THREE.Mesh(new THREE.RingGeometry(9.2,30,72),std('#6f9a52'));ring.rotation.x=-PI/2;ring.position.y=.05;g.add(ring);lampPosts(g,[[12,0],[-12,0],[0,12],[0,-12]]);
   const sh=new THREE.Mesh(new THREE.CylinderGeometry(22,30,180,32,1,true),addM('#fff6d8',.05,{side:THREE.DoubleSide,depthWrite:false}));sh.position.y=-70;s.add(sh);
   door(w,'arcadia',anchor(g,-8,8,8),{name:'Nova Arcádia',verb:'Sair em',show:at(st)});return}
  const i=k-1,d=EL.LAYERS[i];
  // ilha anelar: rocha embaixo, dois biomas em cima
  g.add(slab(9.3,38,d.side));[d.A,d.B].forEach((b,h)=>{const r=new THREE.Mesh(new THREE.RingGeometry(9.3,38.6,72,2,h*PI,PI),std(b[1],{roughness:.9}));r.rotation.x=-PI/2;r.position.y=.12;r.receiveShadow=true;g.add(r)});
  stalactites(g,14,34,-8,26,shade(d.side,.8));
  const tp=group(g,[0,.1,0]);const hp=side=>{const a=(rnd()+side)*PI,r=rr(13,35);return[r*Math.cos(a),-r*Math.sin(a)]};biome(i,tp,hp,.95,w);holeOut(tp,9.6);
  const pl=new THREE.PointLight(C(d.sky[1]),1.1,70,1.6);pl.position.y=14;g.add(pl);
  // criaturas da camada vivendo na ilha
  d.cr.forEach((c,j)=>{const cr=fauna(c[0],c[4]);const sc2=(CLS[c[1]]||1)*.75;cr.g.scale.setScalar(sc2);g.add(cr.g);
   const F={cr,g:cr.g,stop:k,ph:rnd()*TAU,r:cr.air?rr(24,34):rr(15,30),sp:(cr.air?.12:.07)*(j%2?1:-1),y:cr.air?rr(12,22):.15,side:j%2};
   if(c[0]==='O Ajoelhado'||c[0]==='Vigias de Pedra'){F.r=0;F.fix=[-22+j*5,24]}
   w.fauna.push(F);pick(w,cr.g,'f'+k+'-'+j);hot(w,{id:'f'+k+'-'+j,name:c[0],at:anchor(cr.g,0,cr.air?2.5:5,0),cam:[8*sc2,5*sc2,12*sc2],near:90,show:at(st),info:crInfo(c,'Camada '+d.n+' · '+d.name)})});
  hot(w,{id:'sobre'+i,name:'Camada '+d.n+' · '+d.name,at:anchor(g,7,8.5,7.4),cam:[16,8,22],lore:'camada'+i,show:at(st)});
  door(w,'camada'+i,anchor(g,-8,8,8),{name:'Camada '+d.n,verb:'Sair na',show:at(st)})});
 hot(w,{id:'poco',name:'O Poço Central',at:anchor(cab,0,9,0),cam:[16,6,20],lore:'pocos',nofly:true,near:60});
 w.cy=0;w.ty=0;w.moving=false;
 const goStop=k=>{if(w.ty===w.stops[k].y&&!w.moving)return;w.ty=w.stops[k].y;w.moving=true;closePanel();$('#hint').classList.remove('on');Object.values(cur.actEls).forEach(b=>b.classList.remove('on'));if(cur.actEls['s'+k])cur.actEls['s'+k].classList.add('on')};w.goStop=goStop;
 w.acts=[{l:'Sair do Poço',icon:'up',cls:'gold',f:()=>go('arcadia')},{text:'Parar em:'},...w.stops.map((st,k)=>({id:'s'+k,l:k?EL.LAYERS[k-1].n:'Topo',f:()=>goStop(k)})),{l:'Corte de Érebo',icon:'map',f:()=>go('erebo')}];
 w.enter=o=>{const k=o&&o.stop!=null?o.stop:0;const sh=w.stops[k].y-(w.home.p[1]-20);w.cy=w.ty=w.stops[k].y;w.moving=false;w.cab.position.y=w.cy;w.home.p[1]=20+w.cy;w.home.t[1]=5+w.cy;camera.position.y+=sh;controls.target.y+=sh;if(fly){fly.p1.y+=sh;fly.t1.y+=sh;fly.p0.y+=sh;fly.t0.y+=sh}setTimeout(()=>{if(cur===w&&cur.actEls['s'+k])cur.actEls['s'+k].classList.add('on')},50)};
 const tgt=new THREE.Color(),tmp=new THREE.Color();
 w.update=(dt,now)=>{w.cabPeople.update(now);const prev=w.cy;const d=w.ty-w.cy;
  if(Math.abs(d)>.02){w.cy+=clamp(d*1.4,-48,48)*dt+Math.sign(d)*Math.min(Math.abs(d),dt*3)}
  else if(w.moving){w.cy=w.ty;w.moving=false;const st=w.stops.find(x=>x.y===w.ty);if(st&&st.i!=null){const L=EL.LAYERS[st.i];EL.toast('Camada '+L.n+' · '+L.name,`${L.A[0]} e ${L.B[0]}. Clique nas criaturas para ver a prancha de cada uma.`)}}
  const dy=w.cy-prev;w.cab.position.y=w.cy;w.home.p[1]=20+w.cy;w.home.t[1]=5+w.cy;camera.position.y+=dy;controls.target.y+=dy;if(fly){fly.p1.y+=dy;fly.t1.y+=dy}cl.position.set(0,w.cy+4,0);
  // a cor do ar muda com a profundidade
  const f=clamp((-w.cy-6)/54,0,5.99);if(-w.cy<6)tgt.copy(top);else{const i=Math.floor(f),u=f-i;tgt.set(mixc(EL.LAYERS[i].sky[0],EL.LAYERS[i].sky[1],.32));if(i<5)tgt.lerp(tmp.set(mixc(EL.LAYERS[i+1].sky[0],EL.LAYERS[i+1].sky[1],.32)),sstep(.55,1,u));if(f<1)tgt.lerp(top,1-sstep(0,.5,f))}
  s.background.lerp(tgt,.08);s.fog.color.copy(s.background);hemi.color.lerp(tmp.copy(tgt).lerp(C('#ffffff'),.55),.05);
  w.isl.forEach((g,k)=>g.visible=Math.abs(w.cy-w.stops[k].y)<95);
  w.fauna.forEach(F=>{if(!w.isl[F.stop].visible)return;const walk=!!F.r;F.cr.anim(now+F.ph,walk||F.cr.air);if(F.r){const a=now*F.sp+F.ph;F.g.position.set(Math.cos(a)*F.r,F.y+(F.cr.air?Math.sin(now+F.ph)*1.5:0),Math.sin(a)*F.r);F.g.rotation.y=-a+(F.sp>0?-PI/2:PI/2)}else{F.g.position.set(F.fix[0],0,F.fix[1]);F.g.rotation.y=PI/2}});
  w.fallT.offset.y-=dt*1.2;w.dust.rotation.y+=dt*.01;if(w.flames)w.flames.forEach((f2,k)=>f2.scale.set(1+.15*Math.sin(now*9+k),1+.35*Math.sin(now*13+k*2),1));if(w.float)w.float.forEach((r,k)=>r.position.y+=Math.sin(now*.8+k)*.01)};
}});

/* ================= ÉREBO: o corte ================= */
EL.def('erebo',{title:'Érebo',parent:'elevador',kana:'エレボス',sub:'O mundo oco · sete camadas',desc:'As sete camadas sob a ilha, como um abismo em degraus, iluminadas pelo Coração Cristalino. Cada disco mostra os dois biomas e duas criaturas da camada, em pedestais. Clique em "Explorar" para descer até uma camada.',lore:'erebo',seed:111,
build(w){const s=w.scene;s.background=C('#070a1a');s.fog=new THREE.FogExp2('#070a1a',.0024);w.min=20;w.max=520;w.home={p:[200,30,225],t:[0,-78,0]};w.polar=[.1,PI*.85];w.bloom=1;
 s.add(new THREE.AmbientLight(0x6070a0,.6));const hl=new THREE.DirectionalLight(0xbfd7ff,.85);hl.position.set(80,60,100);s.add(hl);
 const coreL=new THREE.PointLight(0xdff6ff,2.2,300,1.5);s.add(coreL);w.layers=[];w.gap=30;w.split=true;
 const hp=side=>{const a=(rnd()+side)*PI,r=Math.sqrt(rnd())*31+1.5;return[r*Math.cos(a),-r*Math.sin(a)]};
 const OPEN=.78;// abertura da parede voltada para a câmera
 const surf=group(s);surf.add(slab(0,36,'#5a4a3a',{solid:true}));const gr=new THREE.Mesh(new THREE.CircleGeometry(36,72).rotateX(-PI/2),std('#4f7a3f'));gr.position.y=.1;surf.add(gr);
 surf.add(inst(new THREE.ConeGeometry(1,1,6),std('#2e6b3f',{flatShading:true}),90,o=>{const[x,z]=hp(Math.round(rnd()));o.position.set(x,1.8,z);o.scale.set(1.2,3.5,1.2)}));surf.add(mesh(new THREE.CylinderGeometry(5,7,4,32),std('#cfd2d6'),[0,2,0]));w.surf=surf;
 const ft=fallTex();w.fallT=ft;w.statues=[];
 EL.LAYERS.forEach((d,i)=>{const lg=group(s);const sl=slab(0,36,d.side,{solid:true});lg.add(sl);
  [d.A,d.B].forEach((b,k)=>{const c=new THREE.Mesh(new THREE.CircleGeometry(36,64,k*PI,PI),std(b[1],{roughness:.9}));c.rotation.x=-PI/2;c.position.y=.1;c.receiveShadow=true;lg.add(c)});
  const wall=new THREE.Mesh(new THREE.CylinderGeometry(37,37,13,72,1,true,OPEN+1.15,TAU-2.3),std(shade(d.side,1.1),{side:THREE.DoubleSide,roughness:1,flatShading:true}));wall.position.y=6.3;lg.add(wall);
  lg.add(mesh(new THREE.TorusGeometry(37,.35,6,72,TAU-2.3),glowM(d.sky[1],.8),[0,12.8,0],false).rotateX(PI/2).rotateZ(-(OPEN+1.15)+PI/2));
  stalactites(lg,6,30,-9,40,shade(d.side,.85));
  const top=group(lg,[0,.1,0]);biome(i,top,hp,1,w);
  // cascata caindo da borda de trás
  if(i<5){const m=new THREE.MeshBasicMaterial({map:ft,transparent:true,opacity:.6,side:THREE.DoubleSide,depthWrite:false});const f=new THREE.Mesh(new THREE.PlaneGeometry(6,24),m);const a=OPEN+PI;f.position.set(Math.sin(a)*36.5,-12,Math.cos(a)*36.5);f.lookAt(0,-12,0);lg.add(f)}
  // duas criaturas em pedestais na borda da frente
  d.cr.slice(0,2).forEach((c,j)=>{const a=OPEN+(j?.42:-.42),x=Math.sin(a)*28,z=Math.cos(a)*28;const ped=group(lg,[x,0,z]);ped.add(mesh(new THREE.CylinderGeometry(3.2,3.8,1.4,8),std('#d9d2c2',{roughness:.6}),[0,.7,0]));ped.add(mesh(new THREE.TorusGeometry(3.4,.12,6,32).rotateX(PI/2),glowM(d.sky[1],1.4),[0,1.4,0],false));
   const cr=fauna(c[0],c[4]);const sc=Math.min(1.25,(CLS[c[1]]||1)*.55);cr.g.scale.setScalar(sc);cr.g.position.y=1.4+(cr.air?3:0);cr.g.rotation.y=a+PI/2;ped.add(cr.g);w.statues.push({cr,ph:rnd()*TAU});
   pick(w,ped,'st'+i+'-'+j);hot(w,{id:'st'+i+'-'+j,name:c[0],at:anchor(ped,0,8,0),cam:[8,5,12],near:150,show:()=>w.split,info:crInfo(c,'Camada '+d.n+' · '+d.name)})});
  pick(w,sl,'go-camada'+i);w.layers.push({g:lg,side:sl.material});
  door(w,'camada'+i,anchor(lg,Math.sin(OPEN+1.5)*40,4,Math.cos(OPEN+1.5)*40),{name:d.n+' · '+d.name,verb:'Explorar'})});
 const core=new THREE.Mesh(new THREE.IcosahedronGeometry(8,1),new THREE.MeshStandardMaterial({color:'#ffffff',emissive:'#c9f2ff',emissiveIntensity:2.4,roughness:.1,flatShading:true}));s.add(core);w.core=core;
 const lance=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,1,16,1,true),addM('#e8fbff',.42));lance.geometry.translate(0,.5,0);s.add(lance);
 const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,1,12),glowM('#ff9461',2.2));shaft.geometry.translate(0,-.5,0);s.add(shaft);
 const motes=pts(700,()=>[rr(-60,60),rr(-200,30),rr(-60,60),rnd()<.5?'#7fd8ff':'#ffd2a8'],.7,{opacity:.5});s.add(motes);
 hot(w,{id:'core',name:'Coração Cristalino',at:anchor(core,0,10,0),cam:[30,6,40],info:{t:'Coração Cristalino',sub:'O sol de Érebo',cat:'Érebo',body:'<p>Um núcleo de cristal no fundo de tudo, que pulsa como um sol interno. A luz sobe pelas <b>Lanças de Luz</b>, colunas de cristal que atravessam as camadas. O dia e a noite de Érebo seguem esses pulsos.</p>',rel:['erebo','camada6']}});
 w.acts=[{id:'split',l:'Juntar camadas',pressed:true,f:b=>{w.split=!w.split;b.setAttribute('aria-pressed',w.split);b.querySelector('span').textContent=w.split?'Juntar camadas':'Separar camadas'}},{l:'Classes de criaturas',f:()=>showInfo('erebo')},{l:'Vista geral',icon:'map',f:goHome},{l:'Voltar ao elevador',icon:'up',f:()=>go('elevador')}];
 w.update=(dt,now)=>{const tg=w.split?30:12;w.gap+=(tg-w.gap)*Math.min(1,dt*3.2);surf.position.y=w.gap+1;
  w.layers.forEach((l,i)=>{l.g.position.y=-i*w.gap;const on=hoverId==='go-camada'+i;l.side.emissive=l.side.emissive||new THREE.Color();l.side.emissive.set(EL.LAYERS[i].sky[1]);l.side.emissiveIntensity+=((on?.3:0)-l.side.emissiveIntensity)*.15});
  const k=clamp((w.gap-12)/18,0,1);w.statues.forEach((S,j)=>{S.cr.g.visible=k>.3;S.cr.anim(now+S.ph,S.cr.air)});
  const coreY=-6*w.gap-22;core.position.y=coreY;core.rotation.y+=dt*.25;core.rotation.x+=dt*.1;core.material.emissiveIntensity=2.2+.6*Math.sin(now*1.4);coreL.position.set(0,coreY,0);
  lance.position.set(-9,coreY,8);lance.scale.y=-coreY+2;shaft.position.set(5,surf.position.y+4,9);shaft.scale.y=surf.position.y+4-(-5*w.gap+3);w.fallT.offset.y-=dt*1.2;
  if(w.flames)w.flames.forEach((f,k2)=>{f.scale.set(1+.15*Math.sin(now*9+k2),1+.35*Math.sin(now*13+k2*2),1)});if(w.float)w.float.forEach((r,k2)=>{r.position.y+=Math.sin(now*.8+k2)*.01});motes.rotation.y+=dt*.02};
}});

/* biomas de cada camada (usado no corte e nos dioramas, k = escala) */
function biome(i,t,hp,k,w){const S=v=>v*k;
 if(i===0){t.add(inst(new THREE.ConeGeometry(1,1,7),std('#2f7a46',{flatShading:true}),Math.round(80*k),o=>{const[x,z]=hp(0);const s=rr(.9,1.6)*k;o.position.set(x,s*1.8,z);o.scale.set(s,s*3.6,s)}));
  const tr=group(t,[S(-6),0,S(-14)]);tr.add(mesh(new THREE.CylinderGeometry(S(1.6),S(2.8),S(14),10),std('#5b4334'),[0,S(7),0]));tr.add(mesh(new THREE.IcosahedronGeometry(S(6),1),std('#3f8f5f',{flatShading:true}),[0,S(15),0]));
  t.add(inst(new THREE.ConeGeometry(.4,1,4),std('#d9b45a'),Math.round(220*k),o=>{const[x,z]=hp(1);o.position.set(x,.5*k,z);o.scale.set(k,rr(.8,1.6)*k,k)},false));
  t.add(inst(new THREE.BoxGeometry(1,1,1),std('#a58d6a',{flatShading:true}),9,o=>{const[x,z]=hp(1);o.position.set(x,S(2),z);o.rotation.set(rr(-.6,.6),rnd()*PI,rr(.3,.8));o.scale.set(S(rr(1.5,3)),S(rr(5,9)),S(rr(1.5,3)))}))}
 if(i===1){const wt=new THREE.Mesh(new THREE.CircleGeometry(S(33),48,0,PI),std('#3a6a5a',{transparent:true,opacity:.75,roughness:.1}));wt.rotation.x=-PI/2;wt.position.y=.25;if(k>1)wt.rotation.z=PI/2;t.add(wt);
  t.add(inst(new THREE.CylinderGeometry(.3,.5,1,6),std('#3b2b24'),Math.round(45*k),o=>{const[x,z]=hp(0);o.position.set(x,S(2.5),z);o.scale.set(k,S(5),k)}));
  t.add(inst(new THREE.IcosahedronGeometry(1,0),std('#c0392b',{flatShading:true}),Math.round(45*k),o=>{const[x,z]=hp(0);o.position.set(x,S(5.5),z);o.scale.setScalar(S(rr(1.6,2.6)))}));
  t.add(inst(new THREE.BoxGeometry(1,1,1),std('#c06a3e',{flatShading:true}),Math.round(26*k),o=>{const[x,z]=hp(1);const h=S(rr(4,11));o.position.set(x,h/2,z);o.rotation.y=rnd()*PI;o.scale.set(S(rr(3,6)),h,S(rr(3,6)))}))}
 if(i===2){t.add(inst(new THREE.TorusKnotGeometry(.8,.35,48,8),std('#f29cc6',{roughness:.6}),Math.round(36*k),o=>{const[x,z]=hp(0);o.position.set(x,S(rr(1,3)),z);o.scale.setScalar(S(rr(.8,1.6)));o.rotation.set(rnd(),rnd(),rnd())}));
  w.float=w.float||[];for(let j=0;j<5;j++){const[x,z]=hp(0);const r=mesh(new THREE.DodecahedronGeometry(S(rr(2,3.5)),0),std('#8a6a8a',{flatShading:true}),[x,S(rr(9,14)),z]);r.add(mesh(new THREE.IcosahedronGeometry(S(1.4),0),std('#e48ab8',{flatShading:true}),[0,S(2),0]));t.add(r);w.float.push(r)}
  t.add(inst(new THREE.CylinderGeometry(.35,.5,1,8),std('#e9e3f2'),Math.round(40*k),o=>{const[x,z]=hp(1);const h=S(rr(3,8));o.position.set(x,h/2,z);o.scale.set(k,h,k)}));
  t.add(inst(new THREE.SphereGeometry(1,16,8,0,TAU,0,PI/2),glowM('#4fe3ff',1.3),Math.round(40*k),o=>{const[x,z]=hp(1);o.position.set(x,S(rr(3,8)),z);o.scale.set(S(rr(1.6,3)),S(1.2),S(rr(1.6,3)));return rnd()<.5?'#ffffff':'#7dffb0'}))}
 if(i===3){const wt=new THREE.Mesh(new THREE.CircleGeometry(S(33),48,0,PI),std('#38b4e8',{transparent:true,opacity:.55,roughness:.05,metalness:.1,emissive:'#0a4f7a',emissiveIntensity:.5}));wt.rotation.x=-PI/2;wt.position.y=S(2.2)*(k>1?.3:1);if(k>1)wt.rotation.z=PI/2;t.add(wt);
  t.add(inst(new THREE.ConeGeometry(.6,1,6),std('#ffffff'),Math.round(70*k),o=>{const[x,z]=hp(0);o.position.set(x,S(.8),z);o.scale.set(S(rr(.8,1.6)),S(rr(1,2.5)),S(rr(.8,1.6)));return['#ff8fb1','#7fe0d0','#f7d06b','#a78bfa'][Math.floor(rnd()*4)]}));
  t.add(inst(new THREE.ConeGeometry(1,1,5),std('#dceeff',{roughness:.2,metalness:.1,emissive:'#5fb6ff',emissiveIntensity:.25}),Math.round(55*k),o=>{const[x,z]=hp(1);const h=S(rr(4,15));o.position.set(x,h/2,z);o.scale.set(S(rr(1.2,2.6)),h,S(rr(1.2,2.6)))}))}
 if(i===4){t.add(inst(new THREE.TorusGeometry(3,.3,6,20,PI),std('#e8e0cc'),Math.round(40*k),o=>{const[x,z]=hp(0);o.position.set(x,0,z);o.rotation.y=rnd()*PI;o.scale.setScalar(S(rr(.7,1.6)))}));
  t.add(inst(new THREE.CylinderGeometry(.25,.25,2.4,6),std('#f5f2ea'),Math.round(120*k),o=>{const[x,z]=hp(1);o.position.set(x,S(.3),z);o.rotation.set(PI/2,0,rnd()*TAU);o.scale.setScalar(k)}));
  t.add(pts(Math.round(220*k),()=>{const[x,z]=hp(0);return[x,S(rr(.5,6)),z,'#9adf6a']},3.2*k,{opacity:.35}))}
 if(i===5){const lava=new THREE.Mesh(new THREE.CircleGeometry(S(33),48,0,PI),glowM('#ff5a1f',1.6));lava.rotation.x=-PI/2;lava.position.y=.15;if(k>1)lava.rotation.z=PI/2;t.add(lava);
  t.add(inst(new THREE.CylinderGeometry(1,1,1,6),std('#2a2426',{flatShading:true}),Math.round(60*k),o=>{const[x,z]=hp(0);const h=S(rr(1,6));o.position.set(x,h/2,z);o.scale.set(S(rr(1.2,2)),h,S(rr(1.2,2)))}));
  t.add(inst(new THREE.OctahedronGeometry(1,0),new THREE.MeshStandardMaterial({color:'#ffe6ff',emissive:'#ff7ad9',emissiveIntensity:1.6,roughness:.1}),Math.round(24*k),o=>{const[x,z]=hp(0);o.position.set(x,S(rr(3,6)),z);o.rotation.set(rr(-.4,.4),rnd(),rr(-.4,.4));o.scale.set(S(rr(.8,1.4)),S(rr(3,6)),S(rr(.8,1.4)))}));
  const tp=group(t,k>1?[S(14),0,0]:[0,0,15]);if(k>1)tp.rotation.y=-PI/2;[0,1,2].forEach(j=>tp.add(mesh(new THREE.BoxGeometry(22-j*5,1,10-j*2),std('#6b5a4a'),[0,.5+j,-j*1.5])));
  const lab=new THREE.Mesh(new THREE.RingGeometry(3,6,48,3),std('#c8a670',{emissive:'#ff9a3c',emissiveIntensity:.4}));lab.rotation.x=-PI/2;lab.position.set(-12,.12,4);tp.add(lab);
  w.flames=w.flames||[];for(let j=0;j<8;j++){const x=-10+j%4*6.6,z=j<4?-3:3;tp.add(mesh(new THREE.CylinderGeometry(.8,1,8,10),std('#8a7560'),[x,4,z]));const f=mesh(new THREE.ConeGeometry(1,3.2,12),glowM('#ffb347',3),[x,9.5,z],false);tp.add(f);w.flames.push(f)}}
 if(i===6){t.add(pts(Math.round(1400*k),()=>{const[x,z]=hp(1);return[x,.4,z,rnd()<.8?'#ffffff':'#bfefff']},.9*k,{opacity:.95}));
  t.add(inst(new THREE.IcosahedronGeometry(1,0),std('#ffffff',{flatShading:true}),Math.round(30*k),o=>{const[x,z]=hp(0);o.position.set(x,S(rr(.5,2)),z);o.scale.setScalar(S(rr(1.5,3.5)));return['#2f7a46','#c09a45','#e48ab8','#dceeff','#ff6a2a','#38b4e8'][Math.floor(rnd()*6)]}))}
}

/* ================= AS SETE CAMADAS (dioramas) ================= */
EL.LAYERS.forEach((d,i)=>{
EL.def('camada'+i,{title:'Camada '+d.n+': '+d.name,short:'Camada '+d.n,parent:'erebo',kana:'だい'+['いち','に','さん','よん','ご','ろく','なな'][i]+'そう',sub:d.depth+' de profundidade',desc:`À esquerda, ${d.A[0]}; à direita, ${d.B[0]}. As paredes sobem até sumir na névoa, como um abismo em degraus. Clique nas criaturas para ver a prancha de cada uma.`,lore:'camada'+i,seed:200+i,
build(w){const s=w.scene;const sky=d.sky;s.background=C(sky[0]);s.fog=new THREE.Fog(sky[0],80,300);w.min=16;w.max=92;w.home={p:[0,40,80],t:[0,8,0]};w.polar=[.15,PI*.48];w.bloom=.8;w.bound=[0,0,40];
 s.add(new THREE.HemisphereLight(C(sky[1]),C(sky[0]),.9));const dl=new THREE.DirectionalLight(C(sky[1]),.8);dl.position.set(-30,80,20);dl.castShadow=true;dl.shadow.mapSize.set(1024,1024);Object.assign(dl.shadow.camera,{left:-60,right:60,top:60,bottom:-60});s.add(dl);
 // chão dividido entre os dois biomas
 groundDisc(s,66,d.A[1],d.B[1],{f:.05,col:(c,x,z)=>{c.set(x<0?d.A[1]:d.B[1]).multiplyScalar(.75+.4*fbm(x*.1,z*.1,3));const e=Math.abs(x);if(e<4)c.lerp(C(d.side),1-e/4)},h:(x,z)=>(fbm(x*.06,z*.06,3)-.5)*2+sstep(54,66,Math.hypot(x,z))*10});
 // paredes do abismo em terraços, subindo até a névoa
 const R=106,colAt=y=>mixc(d.side,sky[0],clamp(y/170,0,.7));abyssWall(s,R,190,-6,colAt,{seg:90,rows:70});abyssLedges(s,R,170,6,140,colAt);
 abyssRoots(s,R-6,40,140,7,shade(d.side,.6));const ft=fallTex();w.fallT=ft;abyssFalls(s,R,[[2.2,120,120,9],[3.4,80,80,6],[4.6,150,148,12]],ft);
 const mt=mistTex();[40,90].forEach((y,k)=>{const mm=new THREE.Mesh(new THREE.PlaneGeometry(R*2.4,R*2.4),new THREE.MeshBasicMaterial({map:mt,color:sky[1],transparent:true,opacity:.18,depthWrite:false,side:THREE.DoubleSide}));mm.rotation.x=-PI/2;mm.position.y=y;s.add(mm)});
 // o cabo do elevador sumindo para cima e a Lança de Luz
 if(i<6)s.add(mesh(new THREE.CylinderGeometry(.4,.4,200,6),std('#2a2a30'),[40,100,-34],false));
 const lance=new THREE.Mesh(new THREE.CylinderGeometry(3,4,220,24,1,true),addM(C(sky[1]),.22,{side:THREE.DoubleSide}));lance.position.set(-24,100,-46);s.add(lance);const ll=new THREE.PointLight(C(sky[1]),1.6,140,1.4);ll.position.set(-24,30,-40);s.add(ll);w.ll=ll;
 const motes=pts(600,()=>[rr(-80,80),rr(2,90),rr(-80,80),sky[1]],.9,{opacity:.6});s.add(motes);w.motes=motes;
 // biomas
 const RR=50,hp=side=>{const a=rnd()*PI+side*PI+PI/2,r=Math.sqrt(rnd())*(RR-6)+5;return[Math.cos(a)*r,Math.sin(a)*r]};w.k=1.5;
 const t=group(s);biome(i,t,hp,1.5,w);
 // Camada VII: o Coração e o campo de flores
 if(i===6){const core=new THREE.Mesh(new THREE.IcosahedronGeometry(14,1),new THREE.MeshStandardMaterial({color:'#fff',emissive:'#c9f2ff',emissiveIntensity:2.4,flatShading:true}));core.position.set(0,64,-30);s.add(core);w.core=core}
 // posto avançado (marks[2] descreve o posto)
 if(i<6){const p=group(s,[6,0,30],-.3);p.add(mesh(new THREE.BoxGeometry(8,4,6),std('#6f7684'),[0,2,0]),mesh(new THREE.CylinderGeometry(1.2,1.4,9,8),std('#8a919c'),[3.6,4.5,-2.4]));const lm=winMat('#ffe7a8','#ffd27f',2);lm.userData.k=1;p.add(mesh(new THREE.BoxGeometry(5,1,.2),lm,[0,2.4,3.05],false));lm.emissiveIntensity=2;
  p.add(mesh(new THREE.CylinderGeometry(.06,.06,5,6),std('#888'),[-3,6.5,0]));p.add(mesh(new THREE.PlaneGeometry(2,1.2),std('#e2c07a',{side:THREE.DoubleSide}),[-2,8.4,0],false));{const pl=new THREE.PointLight(0xffd27f,1,20);pl.position.set(0,6,4);p.add(pl)}
  const mk=d.marks[2];pick(w,p,'posto');hot(w,{id:'posto',name:d.post,at:anchor(p,0,11,0),cam:[8,6,14],info:{t:d.post,sub:'Posto avançado da Camada '+d.n,cat:'Érebo',body:`<p>${mk&&mk[0]===d.post?mk[1]:'Base de apoio para expedições: alojamento, enfermaria, rádio por cabo até a superfície e um depósito de suprimentos.'}</p><p>${i===5?'O <b>Forte Brasa</b> é o último posto: abaixo dele não há elevador e ninguém garante o resgate.':'O elevador do Poço Central para aqui. A Licença de Descida é conferida na saída.'}</p>`,rel:['erebo','ascensao']}})}
 // marcos da camada
 const MK=[[-34,-22],[34,-22],[-18,40]];d.marks.slice(0,i<6?2:3).forEach((m,j)=>{const[x,z]=MK[j];const g=group(s,[x,0,z]);g.add(mesh(new THREE.CylinderGeometry(.18,.24,7,6),std('#3a3a40'),[0,3.5,0]));const fl=mesh(new THREE.OctahedronGeometry(.7,0),glowM(sky[1],2.2),[0,7.6,0],false);g.add(fl);(w.beacons=w.beacons||[]).push(fl);
  hot(w,{id:'m'+j,name:m[0],at:anchor(g,0,9,0),cam:[10,8,18],info:{t:m[0],sub:'Marco da Camada '+d.n+' · '+d.name,cat:'Érebo',body:`<p>${m[1]}</p>`,rel:['camada'+i]}})});
 // criaturas
 w.cr=[];d.cr.forEach((c,j)=>{const[n,cl]=c;const side=j%2;const cr=fauna(n,c[4]);const sc=CLS[cl]||1;cr.g.scale.setScalar(sc);s.add(cr.g);
  const[x,z]=hp(side);cr.c=[x*.7,z*.7];cr.r=cr.air?rr(16,26):rr(4,9);cr.sp=(cr.air?rr(.12,.2):rr(.06,.12))*(j%2?1:-1);cr.ph=rnd()*TAU;cr.y=cr.air?rr(18,30):(i===3&&side===0?1.2:0);if(n==='O Ajoelhado'||n==='Vigias de Pedra'){cr.r=0;cr.c=[-14+j*5,26]}
  w.cr.push(cr);pick(w,cr.g,'cr'+j);hot(w,{id:'cr'+j,name:n,at:anchor(cr.g,0,cr.air?3:5,0),cam:[8*sc,5*sc,12*sc],info:crInfo(c,'Camada '+d.n+' · '+(side?d.B[0]:d.A[0]))})});
 const bio=(b)=>({t:b[0],sub:'Camada '+d.n+' · '+d.name,cat:'Érebo',body:`<p>${b[2]}</p>${b[3]?`<p class="ref">Referência: ${b[3]}</p>`:''}`,rel:['camada'+i]});
 hot(w,{id:'bA',name:d.A[0],at:[-30,14,0],cam:[-10,16,40],info:bio(d.A)});hot(w,{id:'bB',name:d.B[0],at:[30,14,0],cam:[10,16,40],info:bio(d.B)});
 if(i===6)hot(w,{id:'amago',name:'O Coração Cristalino',at:[0,80,-30],cam:[0,-20,60],info:{t:'O Âmago',sub:'Ninguém voltou com relatos completos',cat:'Érebo',body:'<p>Todos os biomas de cima misturados e mudando de lugar, e sob o Coração Cristalino um campo calmo de flores luminosas, sem vento e sem medo.</p><p>Deixe em aberto para um grande arco: a mente da Mãe-Ilha, o destino dos Primeiros e a origem das individualidades. O sétimo assento de Guardião, o do Âmago, foi ocupado uma única vez, no século XIX.</p>',rel:['primeiros','guardioes','ganchos']}});
 // portas
 if(i<6)door(w,'elevador',[30,10,40],{name:'Poço Central',verb:'Voltar ao',opt:{stop:i+1}});
 if(i<6)door(w,'camada'+(i+1),[0,6,-44],{name:'Camada '+EL.LAYERS[i+1].n,verb:'Descer à'});
 if(i>0)door(w,'camada'+(i-1),[-44,10,24],{name:'Camada '+EL.LAYERS[i-1].n,verb:'Subir à'});
 w.acts=[{l:'Vista geral',icon:'map',f:goHome},{l:d.A[0],f:()=>selectHot('bA')},{l:d.B[0],f:()=>selectHot('bB')},{l:'Corte de Érebo',icon:'map',f:()=>go('erebo')},...(i<6?[{l:'Voltar ao elevador',icon:'up',cls:'gold',f:()=>go('elevador',{stop:i+1})}]:[{l:'Subir à Camada VI',icon:'up',cls:'gold',f:()=>go('camada5')}])];
 w.update=(dt,now)=>{w.cr.forEach(c=>{const walk=!!c.r;c.anim(now+c.ph,walk||c.air);if(c.r){const a=now*c.sp+c.ph;c.g.position.set(c.c[0]+Math.cos(a)*c.r,c.y+(c.air?Math.sin(now+c.ph)*2:0),c.c[1]+Math.sin(a)*c.r);c.g.rotation.y=-a+(c.sp>0?-PI/2:PI/2)}else{c.g.position.set(c.c[0],0,c.c[1]);c.g.rotation.y=PI/2}});
  w.fallT.offset.y-=dt*1.2;w.motes.rotation.y+=dt*.02;w.ll.intensity=1.4+Math.sin(now*.7)*.4;if(w.beacons)w.beacons.forEach((b,k)=>{b.rotation.y+=dt;b.position.y=7.6+Math.sin(now*1.5+k)*.3});if(w.flames)w.flames.forEach((f,k)=>f.scale.set(1+.15*Math.sin(now*9+k),1+.35*Math.sin(now*13+k*2),1));if(w.float)w.float.forEach((r,k)=>r.position.y+=Math.sin(now*.8+k)*.015);if(w.core){w.core.rotation.y+=dt*.2;w.core.material.emissiveIntensity=2.2+.6*Math.sin(now*1.4)}};
}})});

/* ================= ELISITA E MICÉLIO ================= */
EL.def('elisita',{title:'Torre de Pesquisa',parent:'arcadia',kana:'エリサイト',sub:'Elisita e o Micélio',desc:'O laboratório onde a Elisita é estudada e de onde o Micélio, o mundo digital da ilha, é mantido. O cristal rosa no centro, os cofres-Raiz, as Hifas e o Bosque flutuando acima.',lore:'micelio',seed:121,
build(w){const s=w.scene;s.background=C('#0a0714');s.fog=new THREE.FogExp2('#0a0714',.009);w.min=10;w.max=170;w.home={p:[10,40,82],t:[0,9,0]};w.bloom=1.05;
 s.add(new THREE.HemisphereLight(0x9a7aff,0x301010,.5));const lava=new THREE.PointLight(0xff6a2a,1.5,90);lava.position.set(0,-2,0);s.add(lava);const cl=new THREE.PointLight(0xff8fe0,2.2,70);cl.position.set(0,8,0);s.add(cl);
 s.add(mesh(new THREE.CircleGeometry(80,64).rotateX(-PI/2),std('#1a1418'),null,false));
 s.add(inst(new THREE.CylinderGeometry(1,1,1,6),std('#2a2226',{flatShading:true}),160,o=>{const a=rnd()*TAU,d=rr(30,60),h=rr(.5,7)*(d/60);o.position.set(Math.cos(a)*d,h/2,Math.sin(a)*d);o.scale.set(rr(1.4,2.4),h,rr(1.4,2.4))}));
 const crys=group(s);const cm=new THREE.MeshStandardMaterial({color:'#ffe9ff',emissive:'#b13dff',emissiveIntensity:1.1,roughness:.08,metalness:.1,transparent:true,opacity:.92,flatShading:true});
 for(let k=0;k<13;k++){const c=mesh(new THREE.OctahedronGeometry(1,0),cm,[rr(-3,3),0,rr(-3,3)]);const h=k?rr(3,7):11;c.scale.set(rr(1,1.6),h,rr(1,1.6));c.position.y=h*.7;c.rotation.set(k?rr(-.5,.5):0,rnd()*PI,k?rr(-.5,.5):0);crys.add(c)}
 pick(w,crys,'elisita');hot(w,{id:'elisita',name:'Elisita',at:anchor(crys,0,18,0),cam:[14,12,26],lore:'elisita'});
 const nodes=[0,1,2,3].map(k=>{const a=k/4*TAU+.4;return V(Math.cos(a)*24,3,Math.sin(a)*24)});const vaults=group(s);
 nodes.forEach(n=>{const v=group(vaults,[n.x,n.y,n.z]);v.add(mesh(new THREE.BoxGeometry(5,5,5),std('#20263a',{metalness:.55,roughness:.3})));v.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(5.05,5.05,5.05)),new THREE.LineBasicMaterial({color:'#7fd8ff'})));const c=mesh(new THREE.OctahedronGeometry(1,0),cm);c.scale.set(1,2,1);v.add(c)});
 pick(w,vaults,'raizes');hot(w,{id:'raizes',name:'Raízes',at:[nodes[0].x,9,nodes[0].z],cam:[nodes[0].x*.5,10,nodes[0].z*.5+10],lore:'micelio'});
 const bos=group(s,[0,24,0]);const wm=new THREE.MeshBasicMaterial({color:'#7fd8ff',wireframe:true,transparent:true,opacity:.55});for(let k=0;k<40;k++){const a=rnd()*TAU,d=Math.sqrt(rnd())*12,h=rr(2,5);const c=new THREE.Mesh(new THREE.ConeGeometry(h*.35,h,6),wm);c.position.set(Math.cos(a)*d,h/2,Math.sin(a)*d);bos.add(c)}const ring=new THREE.Mesh(new THREE.TorusGeometry(13,.12,6,96),glowM('#7fd8ff',2));ring.rotation.x=PI/2;bos.add(ring);
 pick(w,bos,'bosque');hot(w,{id:'bosque',name:'O Bosque',at:anchor(bos,0,8,0),cam:[0,30,34],info:{t:'O Bosque',sub:'O espaço imersivo do Micélio',cat:'Tecnologia',body:'<p>O mundo digital da ilha se chama <b>Micélio</b>, inspirado nas redes de fungos que ligam florestas inteiras. O Bosque é a parte imersiva, acessada por visores, lentes ou implantes neurais.</p><p>Gancho: alguns usuários veem no Bosque coisas que ninguém programou.</p>',rel:['micelio','enxertos']}});
 w.curves=[];const hm=glowM('#2fb8ff',.75);const lines=group(s);
 const addC=(a,b,lift)=>{const m=a.clone().add(b).multiplyScalar(.5);m.y+=lift;const c=new THREE.QuadraticBezierCurve3(a,m,b);w.curves.push(c);lines.add(new THREE.Mesh(new THREE.TubeGeometry(c,40,.12,6,false),hm))};
 nodes.forEach((n,i)=>{addC(V(0,1,0),n,4);addC(n,nodes[(i+1)%4],6);addC(n,V(0,24,0),2)});
 pick(w,lines,'hifas');hot(w,{id:'hifas',name:'Hifas',at:[nodes[1].x*.5,8,nodes[1].z*.5],cam:[nodes[1].x*.4,14,nodes[1].z*.4+14],lore:'micelio'});
 w.pulses=[];const pg=new THREE.SphereGeometry(.35,12,8),pmM=glowM('#ffffff',3);for(let k=0;k<30;k++){const sp=new THREE.Mesh(pg,pmM);sp.userData={c:k%w.curves.length,t:rnd(),sp:rr(.15,.35)};s.add(sp);w.pulses.push(sp)}
 w.spores=[];const spg=group(s);for(let k=0;k<7;k++){const r=new THREE.Mesh(new THREE.TorusGeometry(.8,.12,8,24),glowM('#ffd36b',2));r.userData.a=k/7*TAU;spg.add(r);w.spores.push(r)}
 pick(w,spg,'esporos');hot(w,{id:'esporos',name:'Esporos',at:[nodes[2].x,12,nodes[2].z],cam:[nodes[2].x*.4,12,nodes[2].z*.4+8],lore:'micelio'});
 {const g=group(s,[-30,0,-4]);g.add(mesh(new THREE.CylinderGeometry(1.6,1.6,.4,20),std('#c9cfd8'),[0,.2,0]));const arm=mesh(new THREE.BoxGeometry(.5,4,.5),std('#9aa2b2',{metalness:.5}),[0,2.2,0]);g.add(arm);g.add(mesh(new THREE.SphereGeometry(.6,12,8),std('#c8a670',{metalness:.5}),[0,4.4,0]));g.add(mesh(new THREE.BoxGeometry(.3,2.6,.3),glowM('#ff7ad9',1.4),[.6,3,0],false));
  pick(w,g,'enx');hot(w,{id:'enx',name:'Enxertos e a Fusão',at:anchor(g,0,7,0),cam:[6,6,12],lore:'enxertos'})}
 w.boost=0;w.acts=[{l:'Enviar pulso pelo Micélio',icon:'play',f:()=>{w.boost=1}},{l:'Vista geral',icon:'map',f:goHome},{l:'Voltar à capital',icon:'up',f:()=>go('arcadia')}];
 w.update=(dt,now)=>{cm.emissiveIntensity=.9+.35*Math.sin(now*1.3)+w.boost*1.5;cl.intensity=2+w.boost*3;w.boost=Math.max(0,w.boost-dt*.5);bos.rotation.y+=dt*.08;
  w.pulses.forEach(sp=>{const u=sp.userData;u.t+=dt*u.sp*(1+w.boost*4);if(u.t>1){u.t=0;u.c=Math.floor(Math.random()*w.curves.length)}sp.position.copy(w.curves[u.c].getPointAt(u.t))});
  w.spores.forEach((r,k)=>{const a=r.userData.a+now*.6;r.position.set(nodes[2].x+Math.cos(a)*4.5,5+Math.sin(now+k)*1.5,nodes[2].z+Math.sin(a)*4.5);r.rotation.x=now+k;r.rotation.y=now*.7})};
}});
