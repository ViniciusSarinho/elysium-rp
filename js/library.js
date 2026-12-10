/* ================= GRANDE BIBLIOTECA (interior) ================= */
/* três andares de estantes de pedra em volta da Árvore-Mãe, cúpula de vidro, anéis-holograma do acervo do Micélio,
   drones de busca, mesas de leitura, as quatro alas, a Sala Fechada e a Estante das Histórias (livros que abrem no leitor do mangá) */
EL.def('biblioteca',{title:'Grande Biblioteca',parent:'academia',kana:'大図書館',sub:'Uma árvore dentro de uma cúpula de vidro',desc:'Por dentro da Grande Biblioteca: três andares de estantes em volta da Árvore-Mãe, a cúpula de vidro, os anéis-holograma do acervo digital e as quatro alas. Clique nos livros que flutuam na Estante das Histórias para ler contos da Academia e da Via Marcial.',lore:'biblioteca',seed:53,
build(w){const s=w.scene;s.background=C('#bfe0f2');s.fog=new THREE.Fog('#d9cbb2',60,130);w.min=3;w.max=24;w.home={p:[8,8,17],t:[-2,4.5,0]};w.polar=[.1,PI*.52];w.bloom=.35;w.bound=[0,0,13];
 s.add(new THREE.HemisphereLight(0xfff6e4,0x5a4632,.55));const sun=new THREE.DirectionalLight(0xfff0d0,.8);sun.position.set(14,60,10);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-26,right:26,top:26,bottom:-26,near:1,far:120});sun.shadow.bias=-.0006;s.add(sun);
 const warm=new THREE.PointLight(0xffc98a,.9,46,2);warm.position.set(0,5,0);s.add(warm);
 const R=22,stone=std('#d9cdb6',{roughness:.75}),dark=std('#5a3f2c',{roughness:.7}),wood=std('#7a5236',{roughness:.6}),brass=std('#c9a35a',{metalness:.65,roughness:.3}),white=std('#f4efe6',{roughness:.5});
 const TX=(t,o={})=>{const m=new THREE.MeshStandardMaterial(Object.assign({map:t,roughness:.7},o));m.userData.noTx=1;return m};
 /* ---------- piso: pedra clara com raízes em mosaico ---------- */
 const ft=canvasTex(1024,1024,(g,W)=>{const c=W/2;const gr=g.createRadialGradient(c,c,0,c,c,c);gr.addColorStop(0,'#e0d2b6');gr.addColorStop(1,'#b9a585');g.fillStyle=gr;g.fillRect(0,0,W,W);
  g.strokeStyle='rgba(120,95,60,.18)';g.lineWidth=2;for(let r=60;r<c;r+=58){g.beginPath();g.arc(c,c,r,0,TAU);g.stroke()}for(let k=0;k<48;k++){const a=k/48*TAU;g.beginPath();g.moveTo(c+Math.cos(a)*60,c+Math.sin(a)*60);g.lineTo(c+Math.cos(a)*c,c+Math.sin(a)*c);g.stroke()}
  g.strokeStyle='rgba(60,140,110,.55)';g.lineCap='round';for(let k=0;k<14;k++){let a=k/14*TAU,r=70,x=c+Math.cos(a)*r,y=c+Math.sin(a)*r;g.lineWidth=9;g.beginPath();g.moveTo(x,y);for(let j=0;j<16;j++){a+=rr(-.12,.12);r+=24;x=c+Math.cos(a)*r;y=c+Math.sin(a)*r;g.lineTo(x,y);g.lineWidth=Math.max(2,9-j*.5)}g.stroke()}
  g.fillStyle='#b8953f';g.font='700 34px "Shippori Mincho B1", serif';g.textAlign='center';g.fillText('大図書館',c,W-70)});
 const fl=new THREE.Mesh(new THREE.CircleGeometry(R,96).rotateX(-PI/2),TX(ft,{roughness:.6}));fl.receiveShadow=true;s.add(fl);
 /* ---------- parede e três andares de estantes ---------- */
 s.add(mesh(new THREE.CylinderGeometry(R+.6,R+.6,17.6,96,1,true),std('#cbbd9f',{side:THREE.BackSide,roughness:.8}),[0,8.8,0],false));
 // aberturas no térreo: entrada (90°), alas (30°,150°,210°,330°) e a Sala Fechada (270°)
 const GAP=[90,30,150,210,330,270].map(d=>d*PI/180),inGap=a=>GAP.some(g=>{let d=Math.abs(((a-g)%TAU+TAU)%TAU);d=Math.min(d,TAU-d);return d<.12});
 const BK=[],ROWS=[[.35,0],[1.7,0],[3.05,0],[4.4,0],[6.2,1],[7.55,1],[8.9,1],[10.25,1],[12,2],[13.35,2],[14.7,2],[16.05,2]];
 ROWS.forEach(([y,tier])=>{let a=rnd()*.02;while(a<TAU){const w0=rr(.11,.26);const h=rr(.78,1.12);if(!(tier===0&&inGap(a))&&rnd()>.03)BK.push([a,y,w0,h]);a+=(w0+.02)/(R-.35)}});
 s.add(inst(new THREE.BoxGeometry(1,1,.5),std('#ffffff',{roughness:.65}),BK.length,(o,i)=>{const [a,y,w0,h]=BK[i];o.position.set(Math.cos(a)*(R-.35),y+h/2,Math.sin(a)*(R-.35));o.lookAt(0,y+h/2,0);o.scale.set(w0,h,1);return any(['#6b2f2a','#2f4a6b','#3f5a3a','#7a5a2a','#5a2a4a','#8a6a3a','#2a3a4a','#a34a3a','#d9c9a8','#4a3a2a'])},false));
 ROWS.forEach(([y])=>{const sh=mesh(new THREE.RingGeometry(R-.75,R+.6,128).rotateX(-PI/2),wood,[0,y-.02,0],false);s.add(sh)});
 // montantes das estantes
 s.add(inst(new THREE.BoxGeometry(.18,17.2,.8),dark,72,(o,i)=>{const a=i/72*TAU;o.position.set(Math.cos(a)*(R-.3),8.6,Math.sin(a)*(R-.3));o.lookAt(0,8.6,0)},false));
 // sacadas em anel e guarda-corpos de latão
 [5.75,11.55].forEach(y=>{const b=mesh(new THREE.RingGeometry(R-3,R-.4,128).rotateX(-PI/2),std('#b89b72',{side:THREE.DoubleSide,roughness:.6}),[0,y,0],false);s.add(b);s.add(mesh(new THREE.CylinderGeometry(R-2.95,R-2.95,.3,128,1,true),stone,[0,y-.15,0],false));
  const rl=new THREE.Mesh(new THREE.TorusGeometry(R-3,.06,6,160),brass);rl.rotation.x=PI/2;rl.position.y=y+1.05;s.add(rl);
  s.add(inst(new THREE.CylinderGeometry(.04,.04,1.05,6),brass,90,(o,i)=>{const a=i/90*TAU;o.position.set(Math.cos(a)*(R-3),y+.52,Math.sin(a)*(R-3))},false))});
 s.add(mesh(new THREE.CylinderGeometry(R+.6,R-.3,.8,96,1,true),stone,[0,17.4,0],false));
 // elevadores de vidro até as sacadas
 w.lifts=[];[60,120].forEach((d,k)=>{const a=d*PI/180,x=Math.cos(a)*(R-4.6),z=Math.sin(a)*(R-4.6);s.add(mesh(new THREE.CylinderGeometry(1.1,1.1,17,20,1,true),new THREE.MeshStandardMaterial({color:'#d6f2ff',transparent:true,opacity:.22,metalness:.4,roughness:.05,side:THREE.DoubleSide,depthWrite:false}),[x,8.5,z],false));
  const p=mesh(new THREE.CylinderGeometry(1,1,.18,20),glowM('#7fe8d8',1.4),[x,.2,z],false);s.add(p);w.lifts.push({p,k})});
 /* ---------- arcos das alas e a Sala Fechada ---------- */
 const sign=(t1,t2,col)=>canvasTex(512,160,(g,W,H)=>{g.fillStyle='#1a1712';g.fillRect(0,0,W,H);g.strokeStyle=col;g.lineWidth=4;g.strokeRect(8,8,W-16,H-16);g.fillStyle='#f3ead6';g.textAlign='center';g.font='400 44px Marcellus, serif';g.fillText(t1,W/2,72);g.fillStyle=col;g.font='700 30px "Shippori Mincho B1", serif';g.fillText(t2,W/2,124)});
 const ALAS=[['ala-terra',30,'Ala da Terra','大地','#7fbf5f','Botânica, agricultura e ecologia de Érebo','<p>Herbários, mapas das sete Camadas de Érebo e os cadernos de campo de quem desceu para estudar as plantas lá de baixo. Uma estufa pequena no fundo da ala guarda mudas que só crescem com luz de Elisita.</p><p>Os alunos do Grau Ramo fazem aqui a prova escrita sobre as criaturas de cada Camada.</p>'],
  ['ala-corpo',150,'Ala do Corpo','身体','#ff8f8f','Medicina, anatomia e fisiologia das individualidades','<p>Atlas de anatomia, tratados de cura e o maior arquivo da ilha sobre como as individualidades mudam o corpo de quem as tem. Os modelos de esqueleto da sala de estudos se mexem quando alguém pergunta.</p><p>Os Orientadores do Neidō e os médicos da Academia mantêm a ala juntos.</p>'],
  ['ala-povos',210,'Ala dos Povos','人々','#e2c07a','História, línguas, direito e diplomacia','<p>A história de Elysium desde a chegada dos primeiros navios, as atas do Conclave, os tratados com o Japão e os dicionários das línguas faladas na ilha.</p><p>Também é aqui que ficam os <b>Contos da Via Marcial</b> e os <b>Contos da Academia</b>: histórias escritas por alunos e mestres, algumas verdadeiras e outras quase. Os mais pedidos flutuam na Estante das Histórias, no meio do salão.</p>'],
  ['ala-maquinas',330,'Ala das Máquinas','機械','#7fd8ff','Engenharia, Elisita e tecnologia limpa','<p>Projetos de maglev, das turbinas helicoidais e da coroa solar da Torre do Amaranto. Uma vitrine mostra o que acontece com máquinas que poluem em Arcádia: apodrecem, como se a ilha as rejeitasse.</p><p>As mesas têm cristais de Elisita para testar circuitos. Quem queima um, conserta dois.</p>']];
 w.alaG=[];ALAS.forEach(([id,d,t1,t2,col,sub,body])=>{const a=d*PI/180,g=group(s,[Math.cos(a)*(R-.6),0,Math.sin(a)*(R-.6)]);g.lookAt(0,0,0);
  g.add(mesh(new THREE.BoxGeometry(3.6,4.6,.4),std('#2a2018'),[0,2.3,-.6]));g.add(tube([[-1.9,0,0],[-1.9,3.6,0],[-1.2,4.7,0],[0,5.05,0],[1.2,4.7,0],[1.9,3.6,0],[1.9,0,0]],.2,stone,40));
  const gl=mesh(new THREE.PlaneGeometry(3.2,4.2),glowM(col,.55,{transparent:true,opacity:.35}),[0,2.1,-.35],false);g.add(gl);w.alaG.push(gl.material);
  g.add(mesh(new THREE.PlaneGeometry(3.4,1.06),TX(sign(t1,t2,col)),[0,5.65,.05],false));pick(w,g,id);
  hot(w,{id,name:t1,at:anchor(g,0,6.6,0),cam:[Math.cos(a)*-9,3,Math.sin(a)*-9],near:40,info:{t:t1,sub,cat:'Grande Biblioteca',body}})});
 {const a=-PI/2,g=group(s,[0,0,-(R-.7)]);g.lookAt(0,0,0);g.add(mesh(new THREE.CylinderGeometry(3,3,.6,40).rotateX(PI/2),std('#3a3a44',{metalness:.7,roughness:.35}),[0,3.2,-.2]));
  const vr=new THREE.Mesh(new THREE.TorusGeometry(2.6,.12,8,48),glowM('#c9a7ff',2.2));vr.position.set(0,3.2,.15);g.add(vr);w.vault=vr;for(let k=0;k<6;k++){const b=mesh(new THREE.BoxGeometry(.18,2,.12),brass,[0,3.2,.2],false);b.rotation.z=k/6*PI;g.add(b)}
  g.add(mesh(new THREE.PlaneGeometry(3.6,1.12),TX(sign('Sala Fechada','封印室','#c9a7ff')),[0,6.7,.05],false));pick(w,g,'sala-fechada');
  hot(w,{id:'sala-fechada',name:'Sala Fechada',at:anchor(g,0,7.7,0),cam:[0,3,9],near:40,info:{t:'Sala Fechada',sub:'Registros abaixo da Camada V',cat:'Grande Biblioteca',body:'<p>Uma porta redonda de metal escuro com um anel violeta que nunca apaga. Atrás dela ficam os registros das expedições abaixo da <b>Camada V</b> de Érebo: mapas incompletos, relatórios de quem voltou e os nomes de quem não voltou.</p><p>Só entra quem tem Grau Copa ou autorização de um General. Os drones de busca não atravessam a porta; os livros de lá saem só pela mão de um bibliotecário.</p>'}})}
 /* ---------- a Árvore-Mãe ---------- */
 {const T=group(s);T.add(mesh(new THREE.CylinderGeometry(1.3,2.5,30,14),std('#6b4a3a',{flatShading:true}),[0,15,0]));
  for(let k=0;k<9;k++){const a=k/9*TAU+rr(-.2,.2),pp=[];let r=2.4;for(let j=0;j<=10;j++){const aa=a+Math.sin(j*.7+k)*.12;pp.push([Math.cos(aa)*r,Math.max(.08,.9-j*.12),Math.sin(aa)*r]);r+=1.05}T.add(tube(pp,.55,std('#6b4a3a'),40))}
  const leaf=std('#4f9b4d',{flatShading:true});[[0,30,0,7.5],[5.5,27,3,5],[-5.5,28,-2,5.5],[2,34,-4,4.5],[-3,33,4,4.2],[4,24,-4,3.6],[-4.5,23.5,3.5,3.4]].forEach(([x,y,z,r])=>T.add(mesh(new THREE.IcosahedronGeometry(r,1),leaf,[x,y,z])));
  [[1,19,0,1.4],[-1,21,1,1.2]].forEach(([x,y,z,r])=>{const b=tube([[0,y-2,0],[x*3,y,z*3],[x*5.5,y+3,z*4]],.45,std('#6b4a3a'),20);T.add(b)});
  const seeds=pts(140,()=>{const a=rnd()*TAU,r=rr(2,9);return[Math.cos(a)*r,rr(18,30),Math.sin(a)*r,any(['#ffe7a8','#bfffe8','#ffd0e8'])]},.9,{opacity:.95});T.add(seeds);w.seeds=seeds;
  T.add(mesh(new THREE.CylinderGeometry(4,4.4,.5,30),stone,[0,.25,0]));const rg=new THREE.Mesh(new THREE.TorusGeometry(4.2,.08,6,48),glowM('#7fe8d8',1.6));rg.rotation.x=PI/2;rg.position.y=.52;T.add(rg);
  pick(w,T,'arvore');hot(w,{id:'arvore',name:'A Árvore-Mãe',at:[0,16,0],cam:[8,2,12],info:{t:'A Árvore-Mãe',sub:'Mais velha que a Academia',cat:'Grande Biblioteca',body:'<p>A biblioteca foi construída em volta dela, e não o contrário. A árvore já estava aqui quando os fundadores chegaram ao planalto; as raízes descem até encontrar os fios do <b>Micélio</b>, e é por elas que o acervo digital chega até os anéis-holograma.</p><p>As sementes luminosas da copa caem uma vez por ano, na véspera da prova de Grau. Diz a tradição que quem pega uma no ar passa de Grau, e a biblioteca proíbe correr só nesse dia.</p><p>Regra da casa: quem arranca uma folha lava o chão por uma semana.</p>'}})}
 /* ---------- cúpula de vidro, nervuras e feixes de luz ---------- */
 const gl=new THREE.MeshStandardMaterial({color:'#d6f2ff',transparent:true,opacity:.2,metalness:.4,roughness:.05,side:THREE.DoubleSide,depthWrite:false});s.add(mesh(new THREE.SphereGeometry(R+.4,64,24,0,TAU,0,PI/2),gl,[0,17.8,0],false));
 const met=std('#9aa7b8',{metalness:.6,roughness:.3});for(let k=0;k<16;k++){const rib=new THREE.Mesh(new THREE.TorusGeometry(R+.4,.16,5,40,PI/2),met);rib.position.y=17.8;rib.rotation.y=k/16*TAU;s.add(rib)}
 [7,14].forEach(h=>{const r=Math.sqrt((R+.4)**2-h*h),t=new THREE.Mesh(new THREE.TorusGeometry(r,.16,5,90),met);t.rotation.x=PI/2;t.position.y=17.8+h;s.add(t)});
 w.shafts=[];for(let k=0;k<7;k++){const a=k/7*TAU+.3,r=rr(8,13);const c=new THREE.Mesh(new THREE.CylinderGeometry(.9,2.6,26,14,1,true),new THREE.MeshBasicMaterial({color:'#fff3d0',transparent:true,opacity:.035,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));c.position.set(Math.cos(a)*r,13,Math.sin(a)*r);c.rotation.z=.22;c.rotation.y=a;s.add(c);w.shafts.push(c)}
 const dust=pts(260,()=>{const a=rnd()*TAU,r=rr(3,18);return[Math.cos(a)*r,rr(1,17),Math.sin(a)*r,'#fff1cc']},.25,{opacity:.6});s.add(dust);w.dust=dust;
 /* ---------- anéis-holograma do acervo do Micélio e drones de busca ---------- */
 w.rings=[];[[10.5,13.6,'#ffd6e6']].forEach(([r,y,col],j)=>{const g=group(s,[0,y,0]);const n=Math.round(r*2.4);g.add(inst(new THREE.BoxGeometry(1.7,1.15,.05),std('#ffffff',{emissive:col,emissiveIntensity:.3,transparent:true,opacity:.38,depthWrite:false}),n,(o,i)=>{const a=i/n*TAU;o.position.set(Math.cos(a)*r,Math.sin(i*1.7)*.25,Math.sin(a)*r);o.lookAt(0,o.position.y,0);return col},false));
  const t=new THREE.Mesh(new THREE.TorusGeometry(r,.03,4,120),glowM(col,.7));t.rotation.x=PI/2;t.position.y=-.75;g.add(t);w.rings.push([g,j%2?-1:1])});
 w.drones=[];for(let k=0;k<5;k++){const d=group(s);d.add(mesh(new THREE.OctahedronGeometry(.28,0),glowM('#7fd8ff',2.2),null,false));const bk=mesh(new THREE.BoxGeometry(.3,.4,.08),std(any(['#6b2f2a','#2f4a6b','#3f5a3a'])),[0,-.42,0],false);d.add(bk);
  w.drones.push({d,r:rr(5,17),y:rr(3,15),s:rr(.15,.35)*(k%2?1:-1),p:rnd()*TAU,b:rr(.5,1.3)})}
 /* ---------- mesas de leitura e leitores ---------- */
 const TB=[];for(let k=0;k<10;k++){const a=k/10*TAU+PI/10;if(Math.abs(Math.sin(a)-1)<.05)continue;TB.push([Math.cos(a)*15.5,Math.sin(a)*15.5,a])}
 [[-6,10.5,.3],[6,10.5,-.3],[-9,-7,.9],[9,-7,-.9]].forEach(t=>TB.push([t[0],t[1],t[2]]));
 TB.forEach(([x,z,a])=>{const g=group(s,[x,0,z],-a+PI/2);g.add(mesh(new THREE.BoxGeometry(3,.12,1.4),wood,[0,.86,0]));[[-1.3,-.55],[1.3,-.55],[-1.3,.55],[1.3,.55]].forEach(([px,pz])=>g.add(mesh(new THREE.BoxGeometry(.1,.82,.1),dark,[px,.42,pz])));
  [-.8,.8].forEach(px=>{g.add(mesh(new THREE.CylinderGeometry(.04,.06,.5,6),brass,[px,1.15,0]));g.add(mesh(new THREE.SphereGeometry(.13,10,8),glowM('#ffd48a',2),[px,1.42,0],false))});
  g.add(mesh(new THREE.BoxGeometry(.5,.05,.36),std('#efe4cf'),[-.4,.95,.3],false),mesh(new THREE.BoxGeometry(.32,.22,.44),std(any(['#6b2f2a','#2f4a6b'])),[.6,1.03,-.2],false));
  [[-1.1,1.05],[1.1,1.05],[-.3,-1.05]].forEach(([px,pz])=>g.add(mesh(new THREE.BoxGeometry(.5,.08,.5),dark,[px,.5,pz])))});
 const RD=[];TB.forEach(([x,z,a])=>{const ry=-a+PI/2,cs=Math.cos(ry),sn=Math.sin(ry);[[-1.1,1.05],[1.1,1.05],[-.3,-1.05]].forEach(([px,pz])=>{if(rnd()<.3)return;const wx=x+px*cs+pz*sn,wz=z-px*sn+pz*cs,tx=x-wx,tz=z-wz;RD.push([wx,wz,Math.atan2(tx,tz)])})});
 w.readers=walkers(s,RD.length,i=>({c:[RD[i][0],RD[i][1]],r:.0001,a:0,s:0,yaw:RD[i][2],y:.12,sit:1}),{pal:{top:['#1f2a4a','#26305a','#f4eef0','#7a2a4f'],low:['#1f2a4a','#2a2f3f','#3b3046']}});
 w.walk=walkers(s,10,i=>({c:[0,0],r:rr(5.5,11.5),a:rnd()*TAU,s:rr(.05,.09)*(i%2?1:-1)}),{pal:{top:['#1f2a4a','#f4eef0','#7a2a4f','#2f5f9a'],low:['#1f2a4a','#2a2f3f']}});
 w.upper=walkers(s,8,i=>({c:[0,0],r:rr(19.6,20.4),a:rnd()*TAU,s:rr(.02,.04)*(i%2?1:-1),y:i<4?5.75:11.55}),{pal:{top:['#1f2a4a','#f4eef0','#7a2a4f'],low:['#1f2a4a','#2a2f3f']}});
 /* ---------- Estante das Histórias: os livros que se leem como mangá ---------- */
 {const E=group(s,[0,0,8.2]);E.add(mesh(new THREE.CylinderGeometry(2.4,2.7,.7,40),stone,[0,.35,0]));const ar=tube([[-3,0,0],[-3,3.4,0],[-2,5,0],[0,5.6,0],[2,5,0],[3,3.4,0],[3,0,0]],.16,brass,50);E.add(ar);
  E.add(mesh(new THREE.BoxGeometry(1.4,1.1,.7),wood,[0,1.25,0]));const lt=mesh(new THREE.BoxGeometry(1.3,.06,.9),wood,[0,1.85,0]);lt.rotation.x=-.35;E.add(lt);
  const glowR=new THREE.Mesh(new THREE.TorusGeometry(2.55,.06,6,48),glowM('#ffd48a',2));glowR.rotation.x=PI/2;glowR.position.y=.72;E.add(glowR);
  const cover=b=>canvasTex(256,360,(g,W,H)=>{g.fillStyle=b.color;g.fillRect(0,0,W,H);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,0,18,H);g.strokeStyle='#e9d9a8';g.lineWidth=4;g.strokeRect(30,16,W-46,H-32);
   g.fillStyle='#f6efe0';g.textAlign='center';g.font='700 40px "Shippori Mincho B1", serif';g.fillText(b.k,W/2+8,96);g.font='400 26px Marcellus, serif';const wds=b.t.split(' ');let ln='',y=170;wds.forEach(wd=>{if(g.measureText(ln+wd).width>170){g.fillText(ln.trim(),W/2+8,y);y+=32;ln=''}ln+=wd+' '});g.fillText(ln.trim(),W/2+8,y);
   g.fillStyle='#e9d9a8';g.font='500 15px Figtree, sans-serif';g.fillText(b.serie.split('·')[0].trim(),W/2+8,H-40)});
  w.books=[];const BS=EL.BOOKS||[];BS.forEach((b,k)=>{const n=BS.length,a=(k-(n-1)/2)*.62,x=Math.sin(a)*3.4,z=-Math.cos(a)*0+Math.cos(a)*.4,y=3.1+Math.cos(a)*.5;
   const g=group(E,[x,y,z]);g.rotation.y=-a*.6;const pg=std('#f4ecd8');const bm=new THREE.Mesh(new THREE.BoxGeometry(1.15,1.6,.24),[pg,pg,pg,pg,TX(cover(b),{emissive:'#ffffff',emissiveIntensity:.08,emissiveMap:null}),std(b.color)]);bm.castShadow=true;g.add(bm);
   const hl=new THREE.Mesh(new THREE.PlaneGeometry(1.6,2.1),new THREE.MeshBasicMaterial({color:b.color,transparent:true,opacity:.28,blending:THREE.AdditiveBlending,depthWrite:false}));hl.position.z=-.2;g.add(hl);
   w.books.push({g,y,k});pick(w,g,'livro-'+b.id);
   hot(w,{id:'livro-'+b.id,name:b.t,at:anchor(g,0,1.3,0),cam:[x*.4,1.2,6],near:26,hint:b.serie,show:()=>false,info:{t:b.t,sub:b.serie,cat:'Estante das Histórias',body:`<p><i>${b.sub}</i></p><p>${b.sin}</p><p class="mute">${b.ala} · cota ${b.cota}</p>`,acts:[{top:1,l:'Ler o livro',s:b.sub,k:b.k,c:b.color,f:()=>EL.openBook(b.id)}]}})});
  // os Contos da Ilha: três livros grandes de couro na frente da estante; cada um abre o seu conto
  const TALES=[['descoberta','A ilha que olhou de volta','見つけた島','1837','#24405e'],['amargo','O Guardião Amargo','苦い守護者','c. 1855','#3e2452'],['baleias','Ninguém nada sozinho','一人で泳ぐ者はいない','conto das crianças','#1f5452']];
  const tcov=([,t,k,ano,c])=>canvasTex(256,340,(g,W,H)=>{g.fillStyle=c;g.fillRect(0,0,W,H);const gr=g.createRadialGradient(W/2,H*.45,10,W/2,H*.45,W*.8);gr.addColorStop(0,'rgba(255,255,255,.14)');gr.addColorStop(1,'rgba(0,0,0,.35)');g.fillStyle=gr;g.fillRect(0,0,W,H);
   g.strokeStyle='#e2c07a';g.lineWidth=3;g.strokeRect(16,16,W-32,H-32);g.lineWidth=1.5;g.strokeRect(24,24,W-48,H-48);g.fillStyle='#e2c07a';g.textAlign='center';g.font='600 20px "Shippori Mincho B1", serif';g.fillText(k.length>8?k.slice(0,8):k,W/2,70);
   g.font='italic 400 30px "Bodoni Moda", serif';const wd=t.split(' ');let ln='',y=150;wd.forEach(x=>{if(g.measureText(ln+x).width>180){g.fillText(ln.trim(),W/2,y);y+=36;ln=''}ln+=x+' '});g.fillText(ln.trim(),W/2,y);
   g.font='500 14px Figtree, sans-serif';g.fillText('CONTOS DA ILHA',W/2,H-58);g.font='400 14px Figtree, sans-serif';g.fillText(ano,W/2,H-38)});
  TALES.forEach((T,k)=>{const x=(k-1)*1.55,g=group(E,[x,.7,1.95]);g.rotation.y=-(k-1)*.18;const pg=std('#efe3c4'),lea=std(T[4],{roughness:.55});
   g.add(mesh(new THREE.BoxGeometry(.9,.06,.5),brass,[0,.03,0]));const bk=new THREE.Mesh(new THREE.BoxGeometry(.95,1.3,.22),[pg,lea,pg,pg,TX(tcov(T),{emissive:'#ffffff',emissiveIntensity:.06,emissiveMap:null}),lea]);bk.position.set(0,.71,0);bk.rotation.x=-.12;bk.castShadow=true;g.add(bk);
   [-1,1].forEach(sd=>g.add(mesh(new THREE.BoxGeometry(.06,1.32,.24),brass,[sd*.47,.71,-.0])));g.children.slice(-2).forEach(m=>m.rotation.x=-.12);
   const hid='conto-'+T[0];pick(w,g,hid);hot(w,{id:hid,kind:'exit',name:T[1],at:anchor(g,0,1.5,0),show:()=>false,f:()=>EL.conto(T[0])})});
  pick(w,E,'estante');hot(w,{id:'estante',name:'Estante das Histórias',at:anchor(E,0,3.4,0),cam:[4.5,1.2,7.5],near:40,info:{t:'Estante das Histórias',sub:'Contos da Academia e da Via Marcial',cat:'Grande Biblioteca',body:`<p>No meio do salão, diante da Árvore-Mãe, os livros mais pedidos da Ala dos Povos flutuam num arco de latão. São histórias escritas por alunos e mestres sobre a vida na Academia e na Via Marcial, e cada uma se lê como um mangá: prosa e quadros com as técnicas das escolas.</p><p>Na frente da estante ficam os três livros de couro dos <b>Contos da Ilha</b>: histórias contadas rolando a página, em 3D.</p>`,acts:[{top:1,l:'A ilha que olhou de volta',s:'Conto da Ilha · 1837',f:()=>EL.conto('descoberta')},{l:'O Guardião Amargo',s:'Conto da Ilha · c. 1855',f:()=>EL.conto('amargo')},{l:'Ninguém nada sozinho',s:'Conto da Ilha · conto das crianças',f:()=>EL.conto('baleias')}].concat(BS.map(b=>({l:b.t,s:b.serie,f:()=>EL.openBook(b.id)})))}})}
 /* ---------- entrada ---------- */
 {const g=group(s,[0,0,R-.6]);g.lookAt(0,0,0);g.add(tube([[-2.4,0,0],[-2.4,4.2,0],[-1.4,5.6,0],[0,6,0],[1.4,5.6,0],[2.4,4.2,0],[2.4,0,0]],.25,white,40));g.add(mesh(new THREE.PlaneGeometry(4.4,5.6),std('#fff6df',{emissive:'#fff1c8',emissiveIntensity:.25}),[0,2.8,-.4],false));
  door(w,'academia',anchor(g,0,7,0),{name:'Academia Amaranto',verb:'Voltar à',cam:[0,3,-10]})}
 w.acts=[{l:'Estante das Histórias',icon:'play',cls:'gold',f:()=>selectHot('estante')},{l:'Vista geral',icon:'map',f:goHome},{l:'Sala Fechada',f:()=>selectHot('sala-fechada')},{l:'Voltar à Academia',icon:'up',f:()=>go('academia')}];
 const o3=new THREE.Object3D();
 w.update=(dt,now)=>{w.readers.update(now);w.walk.update(now);w.upper.update(now);
  w.rings.forEach(([g,d],k)=>g.rotation.y+=dt*.05*d*(1+k*.3));w.drones.forEach(D=>{const a=now*D.s+D.p;D.d.position.set(Math.cos(a)*D.r,D.y+Math.sin(now*D.b+D.p)*.8,Math.sin(a)*D.r);D.d.rotation.y=-a});
  w.lifts.forEach(L=>{L.p.position.y=.2+(Math.sin(now*.35+L.k*2)*.5+.5)*11.35});w.vault.material.emissiveIntensity=1.6+Math.sin(now*1.4)*.7;
  w.books.forEach(B=>{B.g.position.y=B.y+Math.sin(now*1.1+B.k*1.3)*.12});
  const sp=w.seeds.geometry.attributes.position;for(let i=0;i<sp.count;i++){let y=sp.getY(i)-dt*.25;if(y<.3)y=30;sp.setY(i,y)}sp.needsUpdate=true;
  w.dust.rotation.y+=dt*.01;w.shafts.forEach((c,k)=>c.material.opacity=.03+.015*Math.sin(now*.4+k))};
}});
