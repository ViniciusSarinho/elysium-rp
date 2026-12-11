/* ================= SALÃO DA ACADEMIA (interior do bloco principal) ================= */
/* átrio com a Amaranteira de dentro, mezanino, Sala dos Orientadores, Quadro dos Graus, mural de avisos e cantina. */
const GRAUC={Semente:'#f4f4f4',Raiz:'#8a5a3a',Caule:'#5faa5a',Ramo:'#3f7fd8',Copa:'#c9d0da',Flor:'#ff8fc6',Fruto:'#e2b33a'};
EL.def('colegio',{title:'Salão da Academia',short:'Salão',parent:'academia',kana:'学院の広間',sub:'Por dentro do bloco principal',desc:'O salão do bloco principal da Academia Amaranto, o átrio com a Amaranteira de dentro, o mezanino, a Sala dos Orientadores, o Quadro dos Graus, o mural de avisos e a cantina da Torre-Horta. Daqui se sobe para a Sala de Aula.',lore:'academia',seed:71,
build(w){const s=w.scene;s.background=C('#cfe6f2');s.fog=new THREE.Fog('#e6dccb',70,150);w.min=4;w.max=42;w.home={p:[2,9.5,27],t:[-1,2.5,-1]};w.polar=[.15,PI*.47];w.bloom=.35;w.bound=[0,0,16];
 s.add(new THREE.HemisphereLight(0xfff6e8,0x6a5a48,.6));const sun=new THREE.DirectionalLight(0xfff0d6,.85);sun.position.set(-18,40,22);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-30,right:30,top:30,bottom:-30,near:1,far:120});s.add(sun);
 const X=22,Z=14,H=11,white=std('#f6f2ea',{roughness:.55}),wood=std('#8a6040',{roughness:.6}),dark=std('#3a2a20'),steel=std('#b8c2cf',{metalness:.6,roughness:.3}),leaf=std('#4f8f45',{flatShading:true});
 const TX=(t,o={})=>{const m=new THREE.MeshStandardMaterial(Object.assign({map:t,roughness:.7},o));m.userData.noTx=1;return m};
 const clear=new THREE.MeshStandardMaterial({color:'#d6f2ff',transparent:true,opacity:.22,metalness:.4,roughness:.05,side:THREE.DoubleSide,depthWrite:false});
 /* piso de madeira clara com o círculo do átrio */
 const ft=canvasTex(1024,640,(g,W,Hh)=>{g.fillStyle='#d9bf95';g.fillRect(0,0,W,Hh);for(let y=0;y<Hh;y+=20)for(let x=-(y/20%2)*60;x<W;x+=120){g.fillStyle=`rgba(${120+rr(-20,20)|0},${85+rr(-15,15)|0},50,${rr(.06,.18)})`;g.fillRect(x,y,118,18)}
  g.strokeStyle='#b8953f';g.lineWidth=6;g.beginPath();g.arc(W/2,Hh/2,150,0,TAU);g.stroke();g.lineWidth=2;g.beginPath();g.arc(W/2,Hh/2,170,0,TAU);g.stroke()});
 const fl=mesh(new THREE.PlaneGeometry(X*2,Z*2).rotateX(-PI/2),TX(ft,{roughness:.5}),[0,0,0],false);fl.receiveShadow=true;s.add(fl);
 s.add(mesh(new THREE.BoxGeometry(X*2+4,.4,Z*2+4),std('#c9bfae'),[0,-.21,0],false));
 /* paredes: fundo e laterais com janelas altas; a frente é de vidro (dá para ver de fora) */
 const winM=std('#a9cfdf',{metalness:.45,roughness:.1,emissive:'#fff1d0',emissiveIntensity:.35});
 s.add(mesh(new THREE.BoxGeometry(X*2,H,.5),white,[0,H/2,-Z]));
 [-1,1].forEach(sd=>{s.add(mesh(new THREE.BoxGeometry(.5,H,Z*2),white,[sd*X,H/2,0]));for(let k=0;k<5;k++)s.add(mesh(new THREE.PlaneGeometry(3.4,4.2),winM,[sd*(X-.27),7.6,-10+k*5],false).rotateY(-sd*PI/2))});
 for(let k=0;k<7;k++)s.add(mesh(new THREE.PlaneGeometry(4.2,2.6),winM,[-15+k*5,9.1,-Z+.27],false));
 s.add(mesh(new THREE.BoxGeometry(X*2,1.2,.4),white,[0,.6,Z]));s.add(mesh(new THREE.PlaneGeometry(X*2,H-1.2),clear,[0,H/2+.6,Z],false));
 for(let k=0;k<9;k++)s.add(mesh(new THREE.BoxGeometry(.16,H,.3),white,[-X+k*5.5,H/2,Z]));
 /* teto de vidro com vigas e jardim suspenso */
 for(let k=0;k<9;k++)s.add(mesh(new THREE.BoxGeometry(.3,.5,Z*2),wood,[-X+2.75+k*5.5,H,0]));s.add(mesh(new THREE.PlaneGeometry(X*2,Z*2).rotateX(PI/2),clear,[0,H+.2,0],false));
 s.add(inst(new THREE.IcosahedronGeometry(.6,0),leaf,40,(o,i)=>{o.position.set(-X+2.75+(i%8)*5.5+2.7,H-.7-rnd()*.6,-Z+2+(i/8|0)*6);o.scale.set(1,rr(.8,1.6),1);return any(['#4f8f45','#5fa04f','#e888ad'])},false));
 /* mezanino no fundo, com guarda-corpo de vidro e duas escadas */
 s.add(mesh(new THREE.BoxGeometry(X*2-1,.35,6),std('#e8e0d0'),[0,5,-Z+3.4]));s.add(mesh(new THREE.BoxGeometry(X*2-1,1.1,.06),clear,[0,5.7,-Z+6.4],false));s.add(mesh(new THREE.BoxGeometry(X*2-1,.08,.12),steel,[0,6.26,-Z+6.4]));
 [-1,1].forEach(sd=>{for(let k=0;k<12;k++)s.add(mesh(new THREE.BoxGeometry(.75,.18,1.4),wood,[sd*(21-k*.75),.2+k*.41,-6.9]))});
 // estantes e mesas no mezanino
 s.add(inst(new THREE.BoxGeometry(.6,.9,.3),std('#ffffff'),36,(o,i)=>{o.position.set(-16+(i%18)*1.9,5.65+(i/18|0)*1,-Z+.6);return any(['#6b2f2a','#2f4a6b','#3f5a3a','#7a5a2a'])},false));
 /* Quadro dos Graus na parede do fundo, abaixo do mezanino */
 const gq=canvasTex(1400,420,(g,W,Hh)=>{g.fillStyle='#14182a';g.fillRect(0,0,W,Hh);g.strokeStyle='#b8953f';g.lineWidth=5;g.strokeRect(10,10,W-20,Hh-20);g.fillStyle='#f3ead6';g.textAlign='center';g.font='400 46px Marcellus, serif';g.fillText('Os Sete Graus',W/2,70);
  Object.entries(GRAUC).forEach(([n,c],k)=>{const x=110+k*197;g.fillStyle=c;g.fillRect(x-14,110,28,190);g.fillStyle='#f3ead6';g.font='600 28px Figtree';g.fillText(['I','II','III','IV','V','VI','VII'][k],x,340);g.font='400 30px Marcellus, serif';g.fillText(n,x,380)})});
 const gb=mesh(new THREE.PlaneGeometry(12,3.6),TX(gq,{emissive:'#ffffff',emissiveIntensity:.15,emissiveMap:null}),[0,2.5,-Z+.3],false);s.add(gb);pick(w,gb,'quadro-graus');
 hot(w,{id:'quadro-graus',name:'Quadro dos Graus',at:[0,4.8,-Z+.6],cam:[0,1,10],near:40,lore:'graus'});
 /* átrio: a Amaranteira de dentro, banco circular e feixe de luz */
 {const g=group(s,[0,0,0]);g.add(mesh(new THREE.CylinderGeometry(3,3.2,.55,32),std('#d9d0be'),[0,.27,0]),mesh(new THREE.CylinderGeometry(2.6,2.6,.1,32),std('#5a4030'),[0,.56,0]));
  g.add(mesh(new THREE.CylinderGeometry(.35,.6,4.6,8),std('#6b4a3a'),[0,2.6,0]));[[0,5.6,0,2.2],[1.5,5,.6,1.5],[-1.4,5.2,-.5,1.6],[.4,6.4,-1,1.3]].forEach(([x,y,z,r])=>g.add(mesh(new THREE.IcosahedronGeometry(r,1),std('#e05a8a',{flatShading:true}),[x,y,z])));
  const bn=new THREE.Mesh(new THREE.TorusGeometry(4.3,.3,6,48,PI*1.6),wood);bn.rotation.x=PI/2;bn.rotation.z=PI*.7;bn.position.y=.5;g.add(bn);
  const sh=new THREE.Mesh(new THREE.CylinderGeometry(2.2,3.6,H,20,1,true),new THREE.MeshBasicMaterial({color:'#fff3d0',transparent:true,opacity:.05,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));sh.position.y=H/2;g.add(sh);
  w.pet=pts(60,()=>[rr(-3,3),rr(.6,7),rr(-3,3),'#ff9cc0'],.4,{opacity:.85,blending:THREE.NormalBlending});g.add(w.pet);
  pick(w,g,'atrio');hot(w,{id:'atrio',name:'Átrio da Amaranteira',at:[0,8,0],cam:[6,3,10],near:40,info:{t:'Átrio da Amaranteira',sub:'O coração do bloco principal',cat:'Salão da Academia',body:'<p>Uma muda da Amaranteira do pátio, plantada no meio do salão no ano em que a Academia abriu. O banco em volta é o lugar mais disputado do intervalo. É aqui que as matilhas se reúnem antes das aulas e que os Sementes esperam a Dona Celeste no primeiro dia.</p><p>O teto de vidro tem um jardim suspenso, e a luz cai direto sobre a árvore ao meio-dia.</p>'}})}
 /* piso da ala esquerda e Sala dos Orientadores (direita, com paredes de vidro) */
 {const g=group(s,[-13.5,0,3]);g.add(mesh(new THREE.PlaneGeometry(14,13).rotateX(-PI/2),std('#cdb48c'),[0,.02,0],false));}
 {const g=group(s,[13.5,0,2]);g.add(mesh(new THREE.PlaneGeometry(14,12).rotateX(-PI/2),std('#b8c4cf'),[0,.02,0],false));
  [[-7,0,12,PI/2],[0,-6,14,0]].forEach(([x,z,L,r])=>{const p=mesh(new THREE.BoxGeometry(L,3.2,.08),clear,[x,1.6,z],false);p.rotation.y=r;g.add(p)});
  for(let k=0;k<3;k++){const d=group(g,[-3+k*4,0,-3]);d.add(mesh(new THREE.BoxGeometry(2.4,.1,1.2),wood,[0,.86,0]),mesh(new THREE.BoxGeometry(2.2,.8,.1),dark,[0,.42,-.5]),mesh(new THREE.PlaneGeometry(1.1,.7),glowM('#7fd8ff',.9),[0,1.4,-.45],false))}
  const sg=canvasTex(512,128,(c,W,Hh)=>{c.fillStyle='#1a1712';c.fillRect(0,0,W,Hh);c.fillStyle='#f3ead6';c.textAlign='center';c.font='400 40px Marcellus, serif';c.fillText('Sala dos Orientadores',W/2,62);c.fillStyle='#e2c07a';c.font='700 26px "Shippori Mincho B1", serif';c.fillText('指導室',W/2,104)});
  const sm=mesh(new THREE.PlaneGeometry(4.4,1.1),TX(sg),[0,3.6,-6.1],false);g.add(sm)}
 /* armários dos alunos nas laterais e cantina da Torre-Horta */
 [-1,1].forEach(sd=>s.add(inst(new THREE.BoxGeometry(.9,2.2,.6),std('#ffffff'),12,(o,i)=>{o.position.set(sd*(X-.6),1.1,-10.5+i*.95);o.rotation.y=PI/2;return ['#2f5f9a','#a8406e','#3f7f5f','#e2c07a'][i%4]},false)));
 {const g=group(s,[14,0,11]);g.add(mesh(new THREE.BoxGeometry(7,1.1,1.2),wood,[0,.55,0]),mesh(new THREE.BoxGeometry(7.2,.1,1.4),white,[0,1.15,0]));g.add(inst(new THREE.SphereGeometry(.13,8,6),std('#ffffff'),40,(o,i)=>{o.position.set(-3+(i%20)*.3,1.3,-.2+(i/20|0)*.35);return any(['#e05a3a','#f2c040','#7fbf5f','#ff8fb6'])},false));
  pick(w,g,'cantina');hot(w,{id:'cantina',name:'Cantina',at:anchor(g,0,3,0),cam:[0,3,8],near:40,info:{t:'Cantina da Torre-Horta',sub:'Fruta do sétimo andar e pão da Vila da Raiz',cat:'Salão da Academia',body:'<p>Quase tudo o que se come aqui foi plantado na Torre-Horta pelos próprios alunos. O cardápio muda com o andar que está em colheita. Regra antiga. Quem passa de Grau paga o lanche da matilha.</p>'}})}
 /* mural de avisos holográfico */
 {const av=canvasTex(640,480,(g,W,Hh)=>{g.fillStyle='#0f1a2a';g.fillRect(0,0,W,Hh);g.fillStyle='#7fe8d8';g.font='600 30px Figtree';g.fillText('MURAL DE AVISOS',28,52);g.fillStyle='#e8f6ff';g.font='400 22px Figtree';
   ['• Prova da Raiz, sexta, no Anfiteatro','• Torneio das Matilhas (Ramo), inscrições abertas','• Descida à Camada I, só com Orientador','• Torre-Horta, colheita do 3º andar','• Bosque Vivo, fechado até crescer de novo'].forEach((t,k)=>g.fillText(t,28,110+k*54))});
  const m=mesh(new THREE.PlaneGeometry(3.6,2.7),new THREE.MeshBasicMaterial({map:av,transparent:true,opacity:.92,side:THREE.DoubleSide}),[-X+.4,2.6,8.5],false);m.rotation.y=PI/2;s.add(m);w.mural=m;pick(w,m,'mural');
  hot(w,{id:'mural',name:'Mural de Avisos',at:[-X+.4,4.4,8.5],cam:[8,1,0],near:40,info:{t:'Mural de Avisos',sub:'O que está acontecendo na Academia',cat:'Salão da Academia',body:'<ul><li><b>Prova da Raiz.</b> Sexta-feira, no Anfiteatro. Sementes, tragam o cordão branco.</li><li><b>Torneio das Matilhas (Grau Ramo).</b> Inscrições abertas até o fim do mês.</li><li><b>Descida à Camada I.</b> Só com Orientador e matilha completa.</li><li><b>Torre-Horta.</b> Colheita do terceiro andar. Voluntários ganham fruta.</li><li><b>Bosque Vivo.</b> Fechado até o Micélio terminar de crescer de novo.</li></ul>'}})}
 /* alunos passando e conversando */
 const UNI={top:['#1f2a4a','#26305a','#f4eef0','#7a2a4f'],low:['#1f2a4a','#2a2f3f','#3b3046']};
 w.walk=walkers(s,14,i=>({c:[0,3],r:rr(6,9),e:.7,a:rnd()*TAU,s:rr(.05,.09)*(i%2?1:-1)}),{pal:UNI});
 w.sit=walkers(s,8,i=>{const a=PI*.75+i/8*PI*1.5;return{c:[Math.cos(a)*4.3,Math.sin(a)*4.3],r:.0001,a:0,s:0,yaw:Math.atan2(-Math.cos(a),-Math.sin(a))+PI,y:.12,sit:1}},{pal:UNI});
 w.upper=walkers(s,6,i=>({c:[0,-Z+3.6],r:rr(6,16),e:.1,a:rnd()*TAU,s:rr(.03,.05)*(i%2?1:-1),y:5.18}),{pal:UNI});
 /* entrada */
 door(w,'academia',[0,3.6,Z+1],{name:'Academia Amaranto',verb:'Sair para a',cam:[0,4,14]});
 door(w,'sala',[-10,3.7,-Z+.8],{name:'Sala de Aula',verb:'Entrar na',cam:[0,1.5,9]});s.add(mesh(new THREE.BoxGeometry(2.2,3.3,.2),std('#8a6040',{roughness:.6}),[-10,1.65,-Z+.32],false),mesh(new THREE.BoxGeometry(1.6,.36,.05),std('#e05a8a',{emissive:'#e05a8a',emissiveIntensity:.4}),[-10,3.6,-Z+.45],false));
 w.acts=[{l:'Sala de Aula',icon:'play',cls:'gold',f:()=>go('sala')},{l:'Sala dos Orientadores',f:()=>{closePanel();flyTo(V(8,6,17),V(13,1.5,3))}},{l:'Vista geral',icon:'map',f:goHome},{l:'Quadro dos Graus',f:()=>selectHot('quadro-graus')},{l:'Voltar à Academia',icon:'up',f:()=>go('academia')}];
 w.update=(dt,now)=>{w.walk.update(now);w.sit.update(now);w.upper.update(now);const p=w.pet.geometry.attributes.position;for(let i=0;i<p.count;i++){let y=p.getY(i)-dt*.5;if(y<.6)y=7;p.setY(i,y)}p.needsUpdate=true};
}});
