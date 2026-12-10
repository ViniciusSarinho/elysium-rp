/* ================= SALA DE AULA (Academia Amaranto) ================= */
/* A turma do Capitão Gilgamesh. Os alunos vêm de EL.ELENCO (js/elenco.js), em estilo anime (models/turma.glb).
   Cada um tem a sua carteira em SALA_MAPA (fileira de frente para trás, coluna da janela para a porta).
   null = carteira com fita rosa, guardada para os próximos; 'kowai' = o lugar vazio da Kowai. */
const SALA_MAPA=[['hera','himawari','zhuo','akai','libelle','diane'],['kowai','gura','hideki','isan','rosalina','sarah'],['yennefer','noah','nika','mirulian','zofia','ludovic'],['fishe','dorian','busshu','yasashi',null,null]];
EL.def('sala',{title:'Sala de Aula',short:'Sala',parent:'colegio',kana:'教室',sub:'A turma do Capitão Gilgamesh',desc:'Uma sala do segundo andar, com janelas para o pátio da Amaranteira. A turma de destaque da Amaranto assiste à aula do Capitão Gilgamesh. Use "Fazer a chamada" para conhecer cada aluno.',lore:'academia',seed:73,
build(w){const s=w.scene;s.background=C('#efe6d6');s.fog=new THREE.Fog('#efe6d6',40,90);w.min=1.4;w.max=16;w.home={p:[9.6,5.5,7.4],t:[-2.5,.4,-1.8]};w.polar=[.2,PI*.47];w.bloom=.35;w.bound=[0,0,11];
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
  g.fillStyle='#f4f1e6';g.font='400 52px "Shippori Mincho B1", serif';g.fillText('Aula de hoje',60,90);g.font='italic 400 64px "Bodoni Moda", serif';g.fillText('Ver antes de agir',60,170);
  g.font='500 36px Figtree';['1. Ler o corpo de quem luta','2. Prever o segundo golpe','3. Parar antes do limite'].forEach((t,k)=>g.fillText(t,70,250+k*58));
  g.strokeStyle='rgba(244,241,230,.85)';g.lineWidth=4;g.beginPath();g.arc(1000,230,120,0,TAU);g.stroke();g.setLineDash([10,12]);g.beginPath();g.arc(1000,230,175,0,TAU);g.stroke();g.setLineDash([]);
  for(let k=0;k<8;k++){const a=k/8*TAU;g.beginPath();g.moveTo(1000+Math.cos(a)*40,230+Math.sin(a)*40);g.lineTo(1000+Math.cos(a)*110,230+Math.sin(a)*110);g.stroke()}
  g.fillStyle='#f2a6c6';g.font='600 30px Figtree';g.fillText('dez segundos',1170,120);g.fillStyle='#f4f1e6';g.font='500 30px Figtree';g.fillText('Prova da Raiz, sexta',1060,440);
  g.strokeStyle='#e2c07a';g.lineWidth=3;g.strokeRect(1040,405,330,50)});
 const qm=new THREE.MeshStandardMaterial({map:qb,roughness:.9});qm.userData.noTx=1;const quadro=mesh(new THREE.PlaneGeometry(9,2.95),qm,[0,2.75,-Z+.2],false);s.add(quadro);
 s.add(mesh(new THREE.BoxGeometry(9.4,.12,.25),woodL,[0,1.22,-Z+.25],false),mesh(new THREE.BoxGeometry(9.4,3.3,.1),woodL,[0,2.75,-Z+.13],false));
 pick(w,quadro,'quadro');
 hot(w,{id:'quadro',name:'O quadro de hoje',at:[0,4.6,-Z+.6],cam:[0,.6,7],near:40,info:{t:'Ver antes de agir',sub:'A aula do Capitão Gilgamesh',cat:'Sala de Aula',body:'<p>Gilgamesh enxerga dez segundos à frente, e a aula dele é ensinar a turma a fazer o mesmo sem dom nenhum. Ler o corpo de quem luta, prever o segundo golpe e parar antes do limite.</p><p class="mute">Sexta-feira tem Prova da Raiz no Anfiteatro.</p>'}});
 {const g=group(s,[0,0,-Z+2.6]);g.add(mesh(new THREE.BoxGeometry(3.2,.12,1.3),wood,[0,.95,0]),mesh(new THREE.BoxGeometry(3,.9,.08),wood,[0,.48,-.55]),mesh(new THREE.BoxGeometry(.1,.9,1.2),wood,[-1.5,.48,0]),mesh(new THREE.BoxGeometry(.1,.9,1.2),wood,[1.5,.48,0]));
  g.add(inst(new THREE.BoxGeometry(.5,.12,.7),std('#ffffff'),5,(o,i)=>{o.position.set(-1.1,1.07+i*.12,0);o.rotation.y=rr(-.2,.2);return any(['#6b2f2a','#2f4a6b','#3f5a3a','#7a5a2a','#e2c07a'])},false));
  g.add(mesh(new THREE.SphereGeometry(.12,10,8),std('#c0392b'),[.9,1.13,.1],false))}
 /* paredes laterais e do fundo: armários, quadro de destaques, estante e estandarte */
 s.add(inst(new THREE.BoxGeometry(.6,1.9,.9),std('#ffffff',{map:arcTex('arc_madeira')}),8,(o,i)=>{o.position.set(X-.5,.95,-Z+1.2+i*.95);return ['#2f5f9a','#a8406e','#3f7f5f','#e2c07a'][i%4]},false));
 const E=EL.ELENCO,TUR=E.turma;
 const mural=canvasTex(1000,620,(g,W,Hh)=>{g.fillStyle='#c8a070';g.fillRect(0,0,W,Hh);for(let i=0;i<500;i++){g.fillStyle=`rgba(90,60,30,${Math.random()*.12})`;g.fillRect(Math.random()*W,Math.random()*Hh,2,2)}
  g.fillStyle='#2a2018';g.font='400 46px "Shippori Mincho B1", serif';g.textAlign='center';g.fillText('A turma da Amaranto',W/2,62);
  const L=TUR.concat([E.ausente]);L.forEach((c,k)=>{const col=k%4,row=k/4|0,x=40+col*235,y=96+row*84;g.save();g.translate(x+105,y+34);g.rotate(rr(-.04,.04));g.fillStyle=c===E.ausente?'#efe6d2':'#fbf8f1';g.fillRect(-105,-32,210,66);
   g.fillStyle=c.cor;g.fillRect(-105,-32,10,66);g.fillStyle='#1b1612';g.font='700 21px Figtree';g.textAlign='left';g.fillText(c.nome.split(' ')[0],-84,-4);g.fillStyle='#a3201f';g.font='italic 500 16px "Bodoni Moda", serif';g.fillText(c===E.ausente?'volte logo':c.dom.slice(0,22),-84,20);
   g.fillStyle='#e05a3a';g.beginPath();g.arc(0,-32,5,0,TAU);g.fill();g.restore()})});
 const mm=new THREE.MeshStandardMaterial({map:mural,roughness:.9});mm.userData.noTx=1;const mu=mesh(new THREE.PlaneGeometry(5.6,3.47),mm,[X-.2,3.2,4],false);mu.rotation.y=-PI/2;s.add(mu);pick(w,mu,'destaques');
 hot(w,{id:'destaques',name:'Mural da turma',at:[X-.4,5.2,4],cam:[-6,.4,0],near:40,info:{t:'A turma da Amaranto',sub:'O mural da sala',cat:'Sala de Aula',body:'<p>Cada aluno desta sala entrou aqui por algo que fez lá fora, numa descida a Érebo, num torneio ou na noite da invasão. O nome vai para o mural no primeiro dia, com o dom embaixo.</p><p>O cartão da Kowai continua lá. A turma escreveu embaixo que ela volte logo.</p>'}});
 s.add(mesh(new THREE.BoxGeometry(6,3.4,.6),std('#7a5a3a',{map:arcTex('arc_madeira')}),[-4,1.7,Z-.45]));s.add(inst(new THREE.BoxGeometry(.22,.75,.5),std('#ffffff'),48,(o,i)=>{o.position.set(-6.6+(i%16)*.33,.55+(i/16|0)*1.05,Z-.5);return any(['#6b2f2a','#2f4a6b','#3f5a3a','#7a5a2a','#e2c07a','#c9a7ff'])},false));
 {const ban=canvasTex(256,640,(g,W,Hh)=>{g.fillStyle='#8a2f5c';g.fillRect(0,0,W,Hh);g.strokeStyle='rgba(255,240,220,.8)';g.lineWidth=5;g.strokeRect(12,12,W-24,Hh-80);g.fillStyle='#fff3e6';g.textAlign='center';g.font='700 46px "Shippori Mincho B1", serif';['ア','マ','ラ','ン','ト'].forEach((c,k)=>g.fillText(c,W/2,120+k*80));
   g.fillStyle='#f2a6c6';for(let k=0;k<6;k++){g.beginPath();g.ellipse(W/2+Math.cos(k/6*TAU)*30,560+Math.sin(k/6*TAU)*30,22,12,k/6*TAU,0,TAU);g.fill()}});
  const bm=mesh(new THREE.PlaneGeometry(1.4,3.5),new THREE.MeshStandardMaterial({map:ban,side:THREE.DoubleSide,roughness:.9}),[4,3.4,Z-.25],false);bm.rotation.y=PI;s.add(bm)}
 /* luminárias pendentes e ventiladores de teto */

 for(let i=0;i<6;i++){const x=-6+(i%3)*6,z=-3+(i/3|0)*6;s.add(mesh(new THREE.CylinderGeometry(.015,.015,1.2,4),dark,[x,H-.6,z],false),mesh(new THREE.ConeGeometry(.45,.35,16,1,true),std('#2f3442',{side:THREE.DoubleSide}),[x,H-1.3,z],false),mesh(new THREE.SphereGeometry(.16,10,8),glowM('#ffe7b0',1.4),[x,H-1.42,z],false))}
 w.fans=[-4,4].map(x=>{const g=group(s,[x,H-.5,0]);g.add(mesh(new THREE.CylinderGeometry(.18,.18,.2,12),steel,[0,0,0],false));for(let b=0;b<4;b++){const bl=mesh(new THREE.BoxGeometry(1.6,.03,.32),woodL,[Math.cos(b*PI/2)*.9,-.05,Math.sin(b*PI/2)*.9],false);bl.rotation.y=-b*PI/2;g.add(bl)}return g});
 /* carteiras: 6 colunas, 4 fileiras, viradas para o quadro */
 const COLS=[-8.7,-5.2,-1.75,1.75,5.2,8.7],ROWS=[-2.2,.7,3.6,6.3];
 const desk=(x,z,res)=>{const g=group(s,[x,0,z]);g.add(mesh(new THREE.BoxGeometry(1.5,.08,.85),woodL,[0,.78,-.35]));g.add(mesh(new THREE.BoxGeometry(1.4,.32,.75),std('#5a4636'),[0,.6,-.35]));
  [[-.68,-.72],[.68,-.72],[-.68,.02],[.68,.02]].forEach(([dx,dz])=>g.add(mesh(new THREE.CylinderGeometry(.03,.03,.76,6),steel,[dx,.38,dz-.35],false)));
  const ch=group(g,[0,0,.45]);ch.add(mesh(new THREE.BoxGeometry(.62,.06,.55),woodL,[0,.48,0]),mesh(new THREE.BoxGeometry(.62,.5,.05),woodL,[0,.78,.27]));[[-.27,-.24],[.27,-.24],[-.27,.24],[.27,.24]].forEach(([dx,dz])=>ch.add(mesh(new THREE.CylinderGeometry(.022,.022,.48,6),steel,[dx,.24,dz],false)));
  if(res){const rb=new THREE.Mesh(new THREE.TorusGeometry(.16,.035,6,20),std('#e05a8a',{emissive:'#e05a8a',emissiveIntensity:.3}));rb.position.set(0,.86,.72);g.add(rb)}
  else g.add(mesh(new THREE.BoxGeometry(.42,.03,.3),std(any(['#fbf8f1','#e2c07a','#cfe6ff'])),[rr(-.4,.4),.83,-.4],false).rotateY(rr(-.3,.3)));return g};
 /* a turma sentada; cada aluno tem um jeito de ficar na carteira */
 const fx=EL.domFx(w);w.people=[];w.order=[];const anc={};
 const JEITO=[t=>({}),t=>({bracoD:[-1.05,0,-.12],antebracoD:[-1.15+Math.sin(t*9)*.05],cabeca:[.32,0,0],tronco:[.1,0,0]}),t=>({bracoE:[-.95,0,.35],antebracoE:[-2.1],cabeca:[.05,0,.18]}),t=>({bracoE:[-.25,0,.2],bracoD:[-.25,0,-.2],tronco:[-.1,0,0],cabeca:[-.05,Math.sin(t*.5)*.5,0]})];
 SALA_MAPA.forEach((row,r)=>row.forEach((id,c)=>{const x=COLS[c],z=ROWS[r];desk(x,z,id===null);if(!id)return;
  if(id==='kowai'){kowaiDesk(w,x,z);return}
  const ch=E.byId[id];if(!ch)return;const A=TOON.make(s,'turma',id,{onReady:A=>pick(w,A.m,'p-'+id)});A.g.position.set(x,-.05,z+.5);A.g.rotation.y=PI;A.g.scale.setScalar(1.12);A.jeito=JEITO[(r*6+c)*7%4];w.people.push(A);
  const a=anchor(s,x,1.85,z+.5),lk=anchor(s,x,1.2,z+.4);anc[id]=a;w.order.push('p-'+id);
  hot(w,{id:'p-'+id,name:ch.nome.split(' ')[0],at:a,look:lk,cam:[x<0?.9:-.9,.55,-2.4],near:4.6,info:EL.fichaElenco(ch,'A turma'),acts:[{l:'Próximo da chamada',f:()=>chamada()}],f:()=>fx.show(a,ch,1.9)})}));
 hot(w,{id:'reservados',name:'Lugares reservados',at:[COLS[4]+.8,1.6,ROWS[3]],cam:[-2,2.4,4],near:14,info:{t:'Lugares reservados',sub:'As carteiras com fita rosa',cat:'Sala de Aula',body:'<p>Quando um aluno de destaque chega à turma, o capitão amarra uma fita rosa na cadeira dele uma semana antes. Estas duas ainda esperam os próximos.</p>'}});
 /* o professor no quadro */
 const G=E.prof,prof=TOON.make(s,'turma',G.id,{onReady:A=>pick(w,A.m,'p-'+G.id)});prof.g.position.set(3.1,0,-Z+1.7);prof.g.scale.setScalar(1.12);w.prof=prof;const pa=anchor(s,3.1,2.4,-Z+1.7);w.order.unshift('p-'+G.id);
 hot(w,{id:'p-'+G.id,name:'Gilgamesh',at:pa,cam:[-.6,.1,2.8],near:12,info:EL.fichaElenco(G,'Professor'),acts:[{l:'Próximo da chamada',f:()=>chamada()}],f:()=>fx.show(pa,G,2.2)});
 /* saída */
 door(w,'colegio',[X-.4,3.2,-5.6],{name:'Salão da Academia',verb:'Voltar ao',cam:[-6,1,2]});s.add(mesh(new THREE.BoxGeometry(.12,3,1.8),std('#8a6040',{map:arcTex('arc_madeira')}),[X-.2,1.5,-5.6],false));
 /* a chamada: passa por cada pessoa da turma, uma de cada vez */
 let ci=-1;const chamada=()=>{ci=(ci+1)%w.order.length;selectHot(w.order[ci])};
 const lista=()=>{const b=c=>`<button type="button" data-hot="p-${c.id}" style="--ec:${c.cor}"><i></i>${c.nome}</button>`;
  showInfo({t:'A turma',sub:'Academia Amaranto',cat:'Sala de Aula',body:`<p>Toque num nome para ir até a carteira.</p><div class="elf-lista"><h4>Professor</h4>${b(G)}<h4>Alunos</h4>${TUR.map(b).join('')}</div>`})};
 w.acts=[{l:'Fazer a chamada',icon:'play',cls:'gold',f:chamada},{l:'Lista da turma',f:lista},{l:'O quadro',f:()=>selectHot('quadro')},{l:'Vista geral',icon:'map',f:goHome},{l:'Voltar ao Salão',icon:'up',f:()=>go('colegio')}];
 const SIT=TOON.sit({bracoE:[-.55,0,.12],antebracoE:[-.95],bracoD:[-.55,0,-.12],antebracoD:[-.95]});
 w.update=(dt,now)=>{w.fans.forEach((f,k)=>f.rotation.y+=dt*(2.2+k*.3));beams.forEach((b,k)=>b.material.opacity=.05+.02*Math.sin(now*.6+k));
  const p=w.dust.geometry.attributes.position;for(let i=0;i<p.count;i++){let y=p.getY(i)+Math.sin(now*.5+i)*.002-dt*.03;if(y<.4)y=4.5;p.setY(i,y)}p.needsUpdate=true;
  w.people.forEach(A=>{A.pose(Object.assign({},SIT,A.jeito(now+A.ph)));A.update(dt);EL.extraSway(A,now)});
  // Gilgamesh vira para o quadro e aponta de tempos em tempos; no resto, fala com a turma
  const q=(now%14)/14,lk=q<.22?1:0;prof.g.rotation.y+=((lk?-2.3:Math.sin(now*.3)*.35)-prof.g.rotation.y)*Math.min(1,dt*3);
  prof.pose(lk?{bracoD:[-2.3,0,-.35],antebracoD:[-.15],cabeca:[-.12,0,0]}:{bracoE:[-.35+Math.sin(now*1.7)*.25,0,.15],antebracoE:[-1+Math.sin(now*1.7)*.3],bracoD:[0,0,-.12],antebracoD:[-.2]});prof.update(dt);
  if(!selId||!/^p-/.test(selId))fx.hide();fx.update(now)};
}});
/* o lugar da Kowai: máscara, bandagens, a plaquinha dela e as flores que o Busshu deixa todo dia */
function kowaiDesk(w,x,z){const s=w.scene,g=group(s,[x,0,z]),K=EL.ELENCO.ausente;
 const msk=new THREE.Mesh(new THREE.SphereGeometry(.13,16,10,0,TAU,0,PI/2),std('#f2eee6',{side:THREE.DoubleSide}));msk.rotation.x=-PI/2-.25;msk.position.set(-.35,.86,-.3);msk.scale.set(1,1,.55);g.add(msk);
 g.add(mesh(new THREE.CylinderGeometry(.06,.06,.08,12).rotateZ(PI/2),std('#efe6d4'),[-.05,.86,-.48],false));
 const pl=canvasTex(256,160,(c,W,H)=>{c.fillStyle='#fbf8f1';c.fillRect(0,0,W,H);c.strokeStyle='#2a2018';c.lineWidth=6;c.strokeRect(6,6,W-12,H-12);c.fillStyle='#2a2018';c.font='600 30px Figtree';c.textAlign='center';c.fillText('Guardei',W/2,64);c.fillText('o seu lugar',W/2,104);c.fillStyle='#e05a8a';c.font='28px serif';c.fillText('♥',W/2,140)});
 const sg=mesh(new THREE.PlaneGeometry(.42,.26),new THREE.MeshStandardMaterial({map:pl,roughness:.9}),[.25,.97,-.55],false);sg.rotation.x=-.35;g.add(sg);
 for(let k=0;k<5;k++){const f=mesh(new THREE.IcosahedronGeometry(.045,0),std(['#f2a6c6','#ffd86a','#ffffff','#e47aa6','#c8a0e8'][k]),[.05+Math.cos(k)*.08,.88+k%2*.03,-.15+Math.sin(k)*.06],false);g.add(f)}
 g.add(mesh(new THREE.CylinderGeometry(.006,.006,.2,4).rotateZ(PI/2),std('#5f9c4b'),[.05,.84,-.15],false));
 const sun=new THREE.Mesh(new THREE.CircleGeometry(.9,24).rotateX(-PI/2),addM('#fff1cc',.12,{depthWrite:false}));sun.position.set(0,.84,-.35);sun.scale.set(.8,1,.45);g.add(sun);
 pick(w,g,'kowai');
 hot(w,{id:'kowai',name:'O lugar da Kowai',at:[x,1.3,z-.2],cam:[.7,1.5,-2.1],near:16,info:Object.assign(EL.fichaElenco(K,'A turma'),{sub:'O lugar vazio perto da janela'}),f:()=>{}})}
