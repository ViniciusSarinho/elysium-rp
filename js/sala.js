/* ================= SALA DE AULA (Academia Amaranto) ================= */
/* A turma dos alunos de destaque. Cada aluno de EL.CAST tem a sua carteira, e o dom aparece em volta dela
   (ondas na água, ar parado, casco, linha reta, bússola). A professora dá aula de controle do dom no quadro.
   Carteiras com fita rosa estão reservadas para os próximos alunos de destaque: para pôr alguém ali,
   acrescente o aluno em js/cast.js e o id dele em SALA_LUGARES. */
const SALA_LUGARES={aurelie:[0,0],iara:[3,0],ren:[1,1],tomas:[2,2],bento:[4,2]};
const SALA_PROF='celeste';
EL.def('sala',{title:'Sala de Aula',short:'Sala',parent:'colegio',kana:'教室',sub:'A turma dos alunos de destaque',desc:'Uma sala do segundo andar, com janelas para o pátio da Amaranteira. Cada aluno de destaque tem a sua carteira, e o dom de cada um aparece em volta dela. Use "Fazer a chamada" para conhecer a turma um por um.',lore:'academia',seed:73,
build(w){const s=w.scene;s.background=C('#efe6d6');s.fog=new THREE.Fog('#efe6d6',40,90);w.min=2.5;w.max=12;w.home={p:[1.2,4.3,7.3],t:[0,1.4,-3]};w.polar=[.2,PI*.47];w.bloom=.35;w.bound=[0,0,5];
 s.add(new THREE.HemisphereLight(0xfff6e8,0x6a5a48,.62));const sun=new THREE.DirectionalLight(0xffe7c4,1.05);sun.position.set(-30,22,8);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:1,far:80});s.add(sun);
 const X=12,Z=8,H=6;const madeira=arcTex('arc_madeira',6,4),reboco=arcTex('arc_reboco',3,1);
 const wood=std('#9a6a42',{roughness:.6,map:arcTex('arc_madeira')}),woodL=std('#c99a62',{roughness:.6,map:arcTex('arc_madeira')}),wall=std('#f1e8d8',{roughness:.9,map:reboco}),dark=std('#2a2622'),steel=std('#b8c2cf',{metalness:.55,roughness:.3});
 /* piso, paredes, rodapé de madeira e teto */
 const fl=mesh(new THREE.PlaneGeometry(X*2,Z*2).rotateX(-PI/2),std('#d6ad78',{roughness:.55,map:madeira}),[0,0,0],false);fl.receiveShadow=true;s.add(fl);
 // paredes só com a face de dentro: se a câmera sair da sala, continua vendo a turma
 [[0,-Z,X*2,0],[0,Z,X*2,PI],[X,0,Z*2,-PI/2]].forEach(([x,z,L,r])=>{const m=mesh(new THREE.PlaneGeometry(L,H),wall,[x,H/2,z],false);m.rotation.y=r;s.add(m)});
 [[0,-Z+.17,X*2,0],[0,Z-.17,X*2,0],[X-.17,0,Z*2,PI/2]].forEach(([x,z,L,r])=>{const b=mesh(new THREE.BoxGeometry(L,1.1,.06),wood,[x,.55,z],false);b.rotation.y=r;s.add(b)});
 s.add(mesh(new THREE.PlaneGeometry(X*2,Z*2).rotateX(PI/2),std('#f6f0e4',{roughness:.95}),[0,H,0],false));
 for(let k=0;k<5;k++)s.add(mesh(new THREE.BoxGeometry(.25,.35,Z*2),woodL,[-X+2+k*5,H-.17,0],false));
 /* parede das janelas (esquerda): o pátio da Amaranteira lá fora e a luz entrando */
 const out=canvasTex(1024,320,(g,W,Hh)=>{const gr=g.createLinearGradient(0,0,0,Hh);gr.addColorStop(0,'#8fc6ec');gr.addColorStop(.7,'#e8f3f8');g.fillStyle=gr;g.fillRect(0,0,W,Hh);
  g.fillStyle='#a9c79a';g.beginPath();g.moveTo(0,Hh*.72);for(let x=0;x<=W;x+=32)g.lineTo(x,Hh*.66+Math.sin(x*.012)*14);g.lineTo(W,Hh);g.lineTo(0,Hh);g.fill();
  g.fillStyle='#d8cfc0';g.fillRect(W*.62,Hh*.2,46,Hh*.5);g.fillStyle='#6faa52';for(let y=Hh*.22;y<Hh*.68;y+=22)g.fillRect(W*.62-6,y,58,7);
  for(let k=0;k<9;k++){const x=40+k*118+Math.random()*30,y=Hh*.62;g.fillStyle='#6b4a3a';g.fillRect(x-4,y,8,Hh*.2);g.fillStyle=k%3?'#f2a6c6':'#e47aa6';for(let j=0;j<6;j++){g.beginPath();g.arc(x+rr(-26,26),y-rr(4,34),rr(16,26),0,TAU);g.fill()}}
  g.fillStyle='#d9cdb8';g.fillRect(0,Hh*.86,W,Hh*.14)});
 const outM=new THREE.MeshBasicMaterial({map:out});const view=mesh(new THREE.PlaneGeometry(Z*2,H*.9),outM,[-X-2.2,H*.5,0],false);view.rotation.y=PI/2;s.add(view);
 s.add(mesh(new THREE.BoxGeometry(.3,1.1,Z*2),wall,[-X,.55,0]),mesh(new THREE.BoxGeometry(.3,.7,Z*2),wall,[-X,H-.35,0]));
 for(let k=0;k<=4;k++)s.add(mesh(new THREE.BoxGeometry(.32,H,.5),wall,[-X,H/2,-Z+k*4]));
 for(let k=0;k<4;k++){const z=-Z+2+k*4;s.add(mesh(new THREE.BoxGeometry(.12,.1,3.5),woodL,[-X+.05,3.2,z],false),mesh(new THREE.BoxGeometry(.12,4.2,.1),woodL,[-X+.05,3.2,z],false));
  s.add(mesh(new THREE.BoxGeometry(.5,.08,3.5),woodL,[-X+.2,1.12,z],false));
  // vasos na janela
  const pot=group(s,[-X+.3,1.16,z+rr(-1,1)]);pot.add(mesh(new THREE.CylinderGeometry(.18,.14,.3,10),std('#b5583a'),[0,.15,0]));pot.add(mesh(new THREE.IcosahedronGeometry(.26,1),std('#5f9c4b',{flatShading:true}),[0,.45,0]))}
 const beams=[];for(let k=0;k<4;k++){const b=new THREE.Mesh(new THREE.PlaneGeometry(3.2,10),addM('#fff1cc',.06,{side:THREE.DoubleSide,depthWrite:false}));b.position.set(-X+4.2,2.6,-Z+2+k*4);b.rotation.set(0,PI/2,-.95);s.add(b);beams.push(b)}
 w.dust=pts(160,()=>[rr(-X+1,-X+9),rr(.5,4.5),rr(-Z+1,Z-1),'#fff3d6'],.06,{opacity:.7});s.add(w.dust);
 /* frente: quadro-negro, mesa da professora, cátedra */
 const qb=canvasTex(1400,460,(g,W,Hh)=>{g.fillStyle='#1f3a30';g.fillRect(0,0,W,Hh);for(let i=0;i<1400;i++){g.fillStyle=`rgba(255,255,255,${Math.random()*.04})`;g.fillRect(Math.random()*W,Math.random()*Hh,rr(10,60),rr(1,3))}
  g.fillStyle='#f4f1e6';g.font='400 52px "Shippori Mincho B1", serif';g.fillText('Aula de hoje',60,90);g.font='italic 400 64px "Bodoni Moda", serif';g.fillText('O dom e o fôlego',60,170);
  g.font='500 36px Figtree';['1. Respirar antes de soltar','2. Medir o raio','3. Parar antes do limite'].forEach((t,k)=>g.fillText(t,70,250+k*58));
  g.strokeStyle='rgba(244,241,230,.85)';g.lineWidth=4;g.beginPath();g.arc(1000,230,120,0,TAU);g.stroke();g.setLineDash([10,12]);g.beginPath();g.arc(1000,230,175,0,TAU);g.stroke();g.setLineDash([]);
  for(let k=0;k<8;k++){const a=k/8*TAU;g.beginPath();g.moveTo(1000+Math.cos(a)*40,230+Math.sin(a)*40);g.lineTo(1000+Math.cos(a)*110,230+Math.sin(a)*110);g.stroke()}
  g.fillStyle='#f2a6c6';g.font='600 30px Figtree';g.fillText('o seu raio',1180,120);g.fillStyle='#f4f1e6';g.font='500 30px Figtree';g.fillText('Prova da Raiz, sexta',1060,440);
  g.strokeStyle='#e2c07a';g.lineWidth=3;g.strokeRect(1040,405,330,50)});
 const qm=new THREE.MeshStandardMaterial({map:qb,roughness:.9});qm.userData.noTx=1;const quadro=mesh(new THREE.PlaneGeometry(9,2.95),qm,[0,2.75,-Z+.2],false);s.add(quadro);
 s.add(mesh(new THREE.BoxGeometry(9.4,.12,.25),woodL,[0,1.22,-Z+.25],false),mesh(new THREE.BoxGeometry(9.4,3.3,.1),woodL,[0,2.75,-Z+.13],false));
 pick(w,quadro,'quadro');
 hot(w,{id:'quadro',name:'O quadro de hoje',at:[0,4.6,-Z+.6],cam:[0,.6,7],near:40,info:{t:'Aula de controle do dom',sub:'O dom e o fôlego',cat:'Sala de Aula',body:'<p>Toda turma de destaque passa por esta aula, não importa o Grau. A professora desenha no quadro o raio de cada um, a distância até onde o dom chega sem cansar o corpo, e a turma treina parar antes do limite.</p><p>Três regras ficam escritas o ano inteiro. Respirar antes de soltar, medir o raio, parar antes do limite.</p><p class="mute">Sexta-feira tem Prova da Raiz no Anfiteatro.</p>'}});
 {const g=group(s,[0,0,-Z+2.6]);g.add(mesh(new THREE.BoxGeometry(3.2,.12,1.3),wood,[0,.95,0]),mesh(new THREE.BoxGeometry(3,.9,.08),wood,[0,.48,-.55]),mesh(new THREE.BoxGeometry(.1,.9,1.2),wood,[-1.5,.48,0]),mesh(new THREE.BoxGeometry(.1,.9,1.2),wood,[1.5,.48,0]));
  g.add(inst(new THREE.BoxGeometry(.5,.12,.7),std('#ffffff'),5,(o,i)=>{o.position.set(-1.1,1.07+i*.12,0);o.rotation.y=rr(-.2,.2);return any(['#6b2f2a','#2f4a6b','#3f5a3a','#7a5a2a','#e2c07a'])},false));
  g.add(mesh(new THREE.SphereGeometry(.12,10,8),std('#c0392b'),[.9,1.13,.1],false))}
 /* paredes laterais e do fundo: armários, quadro de destaques, estante e estandarte */
 s.add(inst(new THREE.BoxGeometry(.6,1.9,.9),std('#ffffff',{map:arcTex('arc_madeira')}),8,(o,i)=>{o.position.set(X-.5,.95,-Z+1.2+i*.95);return ['#2f5f9a','#a8406e','#3f7f5f','#e2c07a'][i%4]},false));
 const CAST=EL.CAST||[],SC=EL.SCHOOLS.concat(EL.ARTS||[]),studs=CAST.filter(c=>c.papel!=='professor'&&SALA_LUGARES[c.id]);
 const mural=canvasTex(900,560,(g,W,Hh)=>{g.fillStyle='#c8a070';g.fillRect(0,0,W,Hh);for(let i=0;i<500;i++){g.fillStyle=`rgba(90,60,30,${Math.random()*.12})`;g.fillRect(Math.random()*W,Math.random()*Hh,2,2)}
  g.fillStyle='#2a2018';g.font='400 46px "Shippori Mincho B1", serif';g.textAlign='center';g.fillText('Quem se destacou na ilha',W/2,64);
  studs.forEach((c,k)=>{const x=70+(k%3)*270,y=100+(k/3|0)*220,col=(SC.find(z=>z.id===c.de)||{}).color||'#8a2f5c';g.save();g.translate(x+100,y+90);g.rotate(rr(-.05,.05));g.fillStyle='#fbf8f1';g.fillRect(-110,-90,220,190);
   g.fillStyle=col;g.fillRect(-96,-76,192,100);g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.arc(0,-26,30,0,TAU);g.fill();g.fillRect(-36,4,72,20);
   g.fillStyle='#1b1612';g.font='700 24px Figtree';g.fillText(c.nome.split(' ')[0],0,58);g.fillStyle='#a3201f';g.font='italic 500 20px "Bodoni Moda", serif';g.fillText(c.dom[0],0,86);g.fillStyle='#e05a3a';g.beginPath();g.arc(0,-86,7,0,TAU);g.fill();g.restore()});
  for(let k=studs.length;k<6;k++){const x=70+(k%3)*270,y=100+(k/3|0)*220;g.strokeStyle='rgba(42,32,24,.5)';g.setLineDash([8,8]);g.lineWidth=3;g.strokeRect(x-10,y,220,190);g.setLineDash([]);g.fillStyle='rgba(42,32,24,.6)';g.font='italic 500 22px "Bodoni Moda", serif';g.fillText('em breve',x+100,y+100)}});
 const mm=new THREE.MeshStandardMaterial({map:mural,roughness:.9});mm.userData.noTx=1;const mu=mesh(new THREE.PlaneGeometry(5.6,3.5),mm,[X-.2,3.2,4],false);mu.rotation.y=-PI/2;s.add(mu);pick(w,mu,'destaques');
 hot(w,{id:'destaques',name:'Quem se destacou na ilha',at:[X-.4,5.2,4],cam:[-6,.4,0],near:40,info:{t:'Quem se destacou na ilha',sub:'O mural da turma',cat:'Sala de Aula',body:'<p>Cada aluno desta sala entrou aqui por algo que fez lá fora, numa descida a Érebo, num torneio, numa noite de Lua Azul. A foto vai para o mural no primeiro dia, e a turma escreve embaixo o nome do dom.</p><p>Os quadros tracejados esperam os próximos.</p>'}});
 s.add(mesh(new THREE.BoxGeometry(6,3.4,.6),std('#7a5a3a',{map:arcTex('arc_madeira')}),[-4,1.7,Z-.45]));s.add(inst(new THREE.BoxGeometry(.22,.75,.5),std('#ffffff'),48,(o,i)=>{o.position.set(-6.6+(i%16)*.33,.55+(i/16|0)*1.05,Z-.5);return any(['#6b2f2a','#2f4a6b','#3f5a3a','#7a5a2a','#e2c07a','#c9a7ff'])},false));
 {const ban=canvasTex(256,640,(g,W,Hh)=>{g.fillStyle='#8a2f5c';g.fillRect(0,0,W,Hh);g.strokeStyle='rgba(255,240,220,.8)';g.lineWidth=5;g.strokeRect(12,12,W-24,Hh-80);g.fillStyle='#fff3e6';g.textAlign='center';g.font='700 46px "Shippori Mincho B1", serif';['ア','マ','ラ','ン','ト'].forEach((c,k)=>g.fillText(c,W/2,120+k*80));
   g.fillStyle='#f2a6c6';for(let k=0;k<6;k++){g.beginPath();g.ellipse(W/2+Math.cos(k/6*TAU)*30,560+Math.sin(k/6*TAU)*30,22,12,k/6*TAU,0,TAU);g.fill()}});
  const bm=mesh(new THREE.PlaneGeometry(1.4,3.5),new THREE.MeshStandardMaterial({map:ban,side:THREE.DoubleSide,roughness:.9}),[4,3.4,Z-.25],false);bm.rotation.y=PI;s.add(bm)}
 /* luminárias pendentes e ventiladores de teto */

 for(let i=0;i<6;i++){const x=-6+(i%3)*6,z=-3+(i/3|0)*6;s.add(mesh(new THREE.CylinderGeometry(.015,.015,1.2,4),dark,[x,H-.6,z],false),mesh(new THREE.ConeGeometry(.45,.35,16,1,true),std('#2f3442',{side:THREE.DoubleSide}),[x,H-1.3,z],false),mesh(new THREE.SphereGeometry(.16,10,8),glowM('#ffe7b0',1.4),[x,H-1.42,z],false))}
 w.fans=[-4,4].map(x=>{const g=group(s,[x,H-.5,0]);g.add(mesh(new THREE.CylinderGeometry(.18,.18,.2,12),steel,[0,0,0],false));for(let b=0;b<4;b++){const bl=mesh(new THREE.BoxGeometry(1.6,.03,.32),woodL,[Math.cos(b*PI/2)*.9,-.05,Math.sin(b*PI/2)*.9],false);bl.rotation.y=-b*PI/2;g.add(bl)}return g});
 /* carteiras: 5 colunas, 4 fileiras, viradas para o quadro */
 const COLS=[-7.6,-3.8,0,3.8,7.6],ROWS=[-2.2,.7,3.6,6.3];const deskAt=(c,r)=>[COLS[c],0,ROWS[r]];
 const used={};Object.entries(SALA_LUGARES).forEach(([id,[c,r]])=>used[c+','+r]=id);
 const SALA_RES_LIST=[[1,0],[2,1],[0,3],[3,3],[4,1]];const seatsSit=[];
 const desk=(c,r,res)=>{const[x,,z]=deskAt(c,r);const g=group(s,[x,0,z]);g.add(mesh(new THREE.BoxGeometry(1.5,.08,.85),woodL,[0,.78,-.35]));g.add(mesh(new THREE.BoxGeometry(1.4,.32,.75),std('#5a4636'),[0,.6,-.35]));
  [[-.68,-.72],[.68,-.72],[-.68,.02],[.68,.02]].forEach(([dx,dz])=>g.add(mesh(new THREE.CylinderGeometry(.03,.03,.76,6),steel,[dx,.38,dz-.35],false)));
  const ch=group(g,[0,0,.45]);ch.add(mesh(new THREE.BoxGeometry(.62,.06,.55),woodL,[0,.48,0]),mesh(new THREE.BoxGeometry(.62,.5,.05),woodL,[0,.78,.27]));[[-.27,-.24],[.27,-.24],[-.27,.24],[.27,.24]].forEach(([dx,dz])=>ch.add(mesh(new THREE.CylinderGeometry(.022,.022,.48,6),steel,[dx,.24,dz],false)));
  if(res){const rb=new THREE.Mesh(new THREE.TorusGeometry(.16,.035,6,20),std('#e05a8a',{emissive:'#e05a8a',emissiveIntensity:.3}));rb.position.set(0,.86,.72);g.add(rb);g.add(mesh(new THREE.BoxGeometry(.4,.02,.28),std('#fbf8f1'),[.3,.83,-.3],false))}
  else g.add(mesh(new THREE.BoxGeometry(.42,.03,.3),std(any(['#fbf8f1','#e2c07a','#cfe6ff'])),[rr(-.4,.4),.83,-.4],false).rotateY(rr(-.3,.3)));return g};
 for(let c=0;c<5;c++)for(let r=0;r<4;r++){const id=used[c+','+r],res=SALA_RES_LIST.some(([a,b])=>a===c&&b===r);desk(c,r,res&&!id);if(!id&&!res)seatsSit.push(deskAt(c,r))}
 hot(w,{id:'reservados',name:'Lugares reservados',at:[COLS[1],2,ROWS[0]+.4],cam:[3,3,6],near:30,info:{t:'Lugares reservados',sub:'As carteiras com fita rosa',cat:'Sala de Aula',body:'<p>Quando um aluno de destaque chega à turma, a professora amarra uma fita rosa na cadeira dele uma semana antes. As carteiras com fita ainda esperam os próximos alunos.</p>'}});
 /* a turma: colegas sentados e os alunos de destaque em pé ao lado das carteiras */
 const UNI={top:['#1f2a4a','#26305a','#f4eef0','#7a2a4f'],low:['#1f2a4a','#2a2f3f','#3b3046']};
 w.sit=walkers(s,seatsSit.length,i=>{const[x,,z]=seatsSit[i];return{c:[x,z+.45],r:.0001,a:0,s:0,yaw:PI,y:-.03,sit:1}},{pal:UNI});
 w.fx=[];w.order=[];
 studs.forEach(c=>{const[cc,rr2]=SALA_LUGARES[c.id];const[x,,z]=deskAt(cc,rr2);const p=[x+1.05,0,z+.35],ry=-.35;castPlace(w,c,p,ry,{cam:[2.6,1.4,4.2],near:30});w.order.push('p-'+c.id);
  const col=(SC.find(q=>q.id===c.de)||{}).color||'#ffd48a';domFx(w,c.id,[x,0,z],col)});
 const prof=CAST.find(c=>c.id===SALA_PROF);if(prof){castPlace(w,prof,[-2.2,0,-Z+2.3],.15,{cam:[1.2,1.4,4.6],near:30});w.order.unshift('p-'+prof.id)}
 /* saída */
 door(w,'colegio',[X-.4,3.2,-5.6],{name:'Salão da Academia',verb:'Voltar ao',cam:[-6,1,2]});s.add(mesh(new THREE.BoxGeometry(.12,3,1.8),std('#8a6040',{map:arcTex('arc_madeira')}),[X-.2,1.5,-5.6],false));
 /* a chamada: passa por cada pessoa da turma, uma de cada vez */
 let ci=-1;const chamada=()=>{ci=(ci+1)%w.order.length;selectHot(w.order[ci])};
 w.acts=[{l:'Fazer a chamada',icon:'play',cls:'gold',f:chamada},{l:'O quadro',f:()=>selectHot('quadro')},{l:'Mural da turma',f:()=>selectHot('destaques')},{l:'Vista geral',icon:'map',f:goHome},{l:'Voltar ao Salão',icon:'up',f:()=>go('colegio')}];
 w.update=(dt,now)=>{w.sit.update(now);w.fans.forEach((f,k)=>f.rotation.y+=dt*(2.2+k*.3));beams.forEach((b,k)=>b.material.opacity=.05+.02*Math.sin(now*.6+k));
  const p=w.dust.geometry.attributes.position;for(let i=0;i<p.count;i++){let y=p.getY(i)+Math.sin(now*.5+i)*.002-dt*.03;if(y<.4)y=4.5;p.setY(i,y)}p.needsUpdate=true;w.fx.forEach(f=>f(dt,now))};
}});
/* o dom de cada aluno em volta da carteira */
function domFx(w,id,[x,,z],col){const s=w.scene,g=group(s,[x,0,z]);
 if(id==='ren'){// Leitura de Ondas: um copo d'água com anéis que se abrem, e os anéis passam para o chão
  g.add(mesh(new THREE.CylinderGeometry(.07,.06,.16,12),new THREE.MeshStandardMaterial({color:'#cfefff',transparent:true,opacity:.5}),[-.45,.9,-.25],false));
  const R=[0,1,2,3].map(k=>{const m=new THREE.Mesh(new THREE.RingGeometry(.9,1,48).rotateX(-PI/2),addM(col,.5,{side:THREE.DoubleSide}));m.position.y=.04;g.add(m);return m});
  w.fx.push((dt,t)=>R.forEach((m,k)=>{const q=(t*.35+k/4)%1;m.scale.setScalar(.3+q*2.6);m.material.opacity=.45*(1-q)}))}
 else if(id==='iara'){// Ar Parado: uma bolha onde a poeira e uma folha ficam paradas no ar
  const P=pts(70,()=>{const a=rnd()*TAU,b=rr(-1,1),r=rr(.2,1.2);return[Math.cos(a)*r*Math.sqrt(1-b*b),1.4+b*r,Math.sin(a)*r*Math.sqrt(1-b*b),'#eaf6ff']},.07,{opacity:.9});g.add(P);
  const lf=mesh(new THREE.CircleGeometry(.12,6),std('#6faa52',{side:THREE.DoubleSide}),[.3,1.7,.2],false);lf.rotation.set(.6,.3,.2);g.add(lf);
  const bub=new THREE.Mesh(new THREE.SphereGeometry(1.35,24,16),addM(col,.05,{side:THREE.BackSide}));bub.position.y=1.4;g.add(bub);w.fx.push((dt,t)=>{bub.material.opacity=.04+.03*Math.sin(t*.8)})}
 else if(id==='bento'){// Pele de Casco: placas hexagonais que acendem e somem em volta dele
  const hx=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(.9,1)),new THREE.LineBasicMaterial({color:col,transparent:true,opacity:.6}));hx.position.set(1.05,1.15,.35);hx.scale.set(.7,1.3,.7);g.add(hx);
  w.fx.push((dt,t)=>{const k=Math.max(0,Math.sin(t*1.4));hx.material.opacity=.15+k*.6;hx.rotation.y+=dt*.2})}
 else if(id==='aurelie'){// Linha Reta: um fio de luz esticado da carteira até o quadro
  const L=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,1,6),addM('#ffffff',.6));const a=V(1.05,1.3,.35).add(V(x,0,z)),b=V(0,2.4,-7.7);const d=b.clone().sub(a);L.scale.y=d.length();L.position.copy(a).add(b).multiplyScalar(.5);L.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());s.add(L);
  w.fx.push((dt,t)=>{L.material.opacity=.15+.5*Math.pow(Math.max(0,Math.sin(t*.9)),6)})}
 else if(id==='tomas'){// Bússola: um círculo de dez marcas no chão e uma agulha que acompanha quem passa
  const ring=new THREE.Mesh(new THREE.RingGeometry(1.6,1.66,64).rotateX(-PI/2),addM(col,.55,{side:THREE.DoubleSide}));ring.position.set(1.05,.04,.35);g.add(ring);
  for(let k=0;k<10;k++){const a=k/10*TAU,m=mesh(new THREE.BoxGeometry(.05,.01,.22),glowM(col,1.2),[1.05+Math.cos(a)*1.75,.04,.35+Math.sin(a)*1.75],false);m.rotation.y=-a;g.add(m)}
  const nd=group(g,[1.05,.05,.35]);nd.add(mesh(new THREE.ConeGeometry(.08,1.1,4).rotateZ(-PI/2),glowM('#ffe7a8',1.6),[.55,0,0],false));w.fx.push((dt,t)=>{nd.rotation.y=Math.sin(t*.7)*1.4+t*.2})}
 else{const P=pts(30,()=>[rr(-.8,.8),rr(.9,2),rr(-.8,.8),col],.08,{opacity:.8});g.add(P);w.fx.push((dt,t)=>{P.rotation.y=t*.3})}}
