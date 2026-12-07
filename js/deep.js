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
/* bandeiras simplificadas das nações parceiras */
function flagTex(code){return canvasTex(96,64,(g,W,H)=>{const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},O=(c,x,y,r)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
 const H3=(a,b,c)=>{R(a,0,0,W,H/3);R(b,0,H/3,W,H/3+1);R(c,0,H*2/3,W,H/3)},V3=(a,b,c)=>{R(a,0,0,W/3,H);R(b,W/3,0,W/3+1,H);R(c,W*2/3,0,W/3,H)};
 const star=(c,x,y,r)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,q=i%2?r*.42:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.fill()};
 ({JP:()=>{R('#fff',0,0,W,H);O('#bc002d',W/2,H/2,15)},KR:()=>{R('#fff',0,0,W,H);O('#cd2e3a',W/2,H/2,13);g.fillStyle='#0047a0';g.beginPath();g.arc(W/2,H/2,13,0,PI);g.fill();[[16,12],[80,12],[16,52],[80,52]].forEach(([x,y])=>R('#111',x-6,y-5,12,10))},
  CN:()=>{R('#de2910',0,0,W,H);star('#ffde00',20,18,10);[[36,8],[42,16],[42,26],[36,33]].forEach(([x,y])=>star('#ffde00',x,y,3.4))},IN:()=>{H3('#ff9933','#fff','#138808');O('#000080',W/2,H/2,7);O('#fff',W/2,H/2,5)},
  SG:()=>{R('#ef3340',0,0,W,H/2);R('#fff',0,H/2,W,H/2);O('#fff',20,16,9);O('#ef3340',24,16,8)},PH:()=>{R('#0038a8',0,0,W,H/2);R('#ce1126',0,H/2,W,H/2);g.fillStyle='#fff';g.beginPath();g.moveTo(0,0);g.lineTo(42,H/2);g.lineTo(0,H);g.fill();O('#fcd116',13,H/2,6)},
  ID:()=>{R('#ce1126',0,0,W,H/2);R('#fff',0,H/2,W,H/2)},AU:()=>{R('#012169',0,0,W,H);R('#fff',0,13,44,6);R('#fff',19,0,6,32);R('#c8102e',0,14.5,44,3);R('#c8102e',20.5,0,3,32);star('#fff',24,48,7);[[70,14],[80,30],[64,38],[72,52]].forEach(([x,y])=>star('#fff',x,y,4))},
  NZ:()=>{R('#012169',0,0,W,H);R('#fff',0,13,44,6);R('#fff',19,0,6,32);R('#c8102e',0,14.5,44,3);R('#c8102e',20.5,0,3,32);[[70,16],[80,30],[64,34],[72,50]].forEach(([x,y])=>star('#c8102e',x,y,4.5))},
  US:()=>{for(let i=0;i<13;i++)R(i%2?'#fff':'#b22234',0,i*H/13,W,H/13+1);R('#3c3b6e',0,0,40,H*7/13);for(let i=0;i<20;i++)O('#fff',5+(i%5)*7.5,4+Math.floor(i/5)*8,1.3)},
  CA:()=>{R('#d52b1e',0,0,W,H);R('#fff',24,0,48,H);star('#d52b1e',48,33,14)},MX:()=>{V3('#006847','#fff','#ce1126');O('#8a5a2a',W/2,H/2,8)},
  BR:()=>{R('#009c3b',0,0,W,H);g.fillStyle='#ffdf00';g.beginPath();g.moveTo(W/2,6);g.lineTo(W-8,H/2);g.lineTo(W/2,H-6);g.lineTo(8,H/2);g.fill();O('#002776',W/2,H/2,13)},
  CL:()=>{R('#fff',0,0,W,H/2);R('#d52b1e',0,H/2,W,H/2);R('#0039a6',0,0,32,H/2);star('#fff',16,16,8)},FR:()=>V3('#0055a4','#fff','#ef4135'),IT:()=>V3('#009246','#fff','#ce2b37'),
  GB:()=>{R('#012169',0,0,W,H);g.strokeStyle='#fff';g.lineWidth=12;g.beginPath();g.moveTo(0,0);g.lineTo(W,H);g.moveTo(W,0);g.lineTo(0,H);g.stroke();g.strokeStyle='#c8102e';g.lineWidth=4;g.stroke();R('#fff',0,H/2-9,W,18);R('#fff',W/2-9,0,18,H);R('#c8102e',0,H/2-5,W,10);R('#c8102e',W/2-5,0,10,H)},
  DE:()=>H3('#000','#dd0000','#ffce00'),ES:()=>{R('#c60b1e',0,0,W,H);R('#ffc400',0,H/4,W,H/2)},NO:()=>{R('#ba0c2f',0,0,W,H);R('#fff',26,0,16,H);R('#fff',0,24,W,16);R('#00205b',30,0,8,H);R('#00205b',0,28,W,8)},
  RU:()=>H3('#fff','#0039a6','#d52b1e'),AE:()=>{H3('#00732f','#fff','#000');R('#ff0000',0,0,26,H)},UA:()=>{R('#2a8a3a',0,0,W,H);R('#fff',0,H*.38,W,H*.24);O('#e2c07a',W/2,H/2,10)}}[code]||(()=>R('#888',0,0,W,H)))();
 g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=2;g.strokeRect(1,1,W-2,H-2)})}
/* geometrias de telhado em escala 1 (ocupam -0,5 a 0,5) */
const ROOF={pyr:()=>new THREE.ConeGeometry(.71,1,4).rotateY(PI/4),gable:()=>new THREE.CylinderGeometry(.5,.5,1,3).rotateY(PI/2).rotateZ(PI/2).scale(1,1.333,1.155).translate(0,-.1667,0),dome:()=>new THREE.SphereGeometry(.5,16,8,0,TAU,0,PI/2).scale(1,2,1).translate(0,-.5,0),flat:()=>new THREE.BoxGeometry(1,1,1)};
/* cascos de navio: planta com proa em ponta, extrudada para cima */
function hullGeo(L,B,H){const sh=new THREE.Shape();sh.moveTo(-L/2,-B/2);sh.lineTo(L/2-B*.9,-B/2);sh.quadraticCurveTo(L/2,-B*.2,L/2,0);sh.quadraticCurveTo(L/2,B*.2,L/2-B*.9,B/2);sh.lineTo(-L/2,B/2);sh.lineTo(-L/2,-B/2);return new THREE.ExtrudeGeometry(sh,{depth:H,bevelEnabled:false}).rotateX(-PI/2)}
function shipModel(kind,col){const g=new THREE.Group(),W=std('#f4f2ec'),dk=std('#2a3142',{metalness:.4});
 const hull=(L,B,H,c,band)=>{g.add(mesh(hullGeo(L,B,H),std(c,{roughness:.5}),[0,0,0]));if(band)g.add(mesh(hullGeo(L*.995,B*1.01,H*.35),std(band),[0,-.01,0],false))};
 if(kind==='cruzeiro'){hull(36,7,3.4,'#f4f2ec','#1e3a6a');const ww=canvasTex(256,32,(c,Wd,Hd)=>{c.fillStyle='#f4f2ec';c.fillRect(0,0,Wd,Hd);c.fillStyle='#24476e';for(let x=4;x<Wd;x+=10)c.fillRect(x,10,6,12)});ww.wrapS=THREE.RepeatWrapping;ww.repeat.x=3;
  const dm=new THREE.MeshStandardMaterial({map:ww,roughness:.5,emissive:'#ffd9a0',emissiveIntensity:0});dm.userData.k=.8;g.userData.win=dm;[[30,6.4,0],[27,5.8,2],[23,5.2,4],[17,4.4,6]].forEach(([l,b,y],k)=>g.add(mesh(new THREE.BoxGeometry(l,2,b),dm,[-2-k*.6,3.4+y,0])));
  [-6,-11].forEach(x=>{g.add(mesh(new THREE.CylinderGeometry(1,1.2,3.6,14),std('#c0392b'),[x,13.4,0]));g.add(mesh(new THREE.CylinderGeometry(1.02,1.02,.8,14),dk,[x,15,0]))});
  for(let k=0;k<6;k++)[-1,1].forEach(sd=>g.add(mesh(new THREE.BoxGeometry(2,.8,.9),std('#ff8a2a'),[-12+k*4.2,5.6,sd*3.6])));g.add(mesh(new THREE.BoxGeometry(6,.3,4),std('#3fa6c8'),[6,11.5,0]))}
 else if(kind==='carga'){hull(38,7.4,3,col||'#7a2a2a','#2a2a30');g.add(mesh(new THREE.BoxGeometry(6,8,6.6),W,[-14,7,0]));g.add(mesh(new THREE.BoxGeometry(6.4,.8,7.4),dk,[-14,11.3,0]));g.add(mesh(new THREE.CylinderGeometry(.6,.7,3,10),dk,[-16,12.6,0]));
  g.add(inst(new THREE.BoxGeometry(4.4,1.8,2),std('#ffffff',{roughness:.7}),36,(o,i)=>{o.position.set(-8+(i%6)*4.6,4+Math.floor(i/18)*1.9,-2.2+Math.floor((i%18)/6)*2.2);return any(['#c0392b','#2f6fa8','#e0b04a','#3a8a5a','#e07a2a','#8a8a92'])}))}
 else if(kind==='pesca'){hull(9,2.8,1.4,col||'#2f6fa8','#f4f2ec');g.add(mesh(new THREE.BoxGeometry(2.4,1.8,2),W,[-1.6,2.3,0]));g.add(mesh(new THREE.CylinderGeometry(.08,.08,5,6),dk,[1.2,3.8,0]));const bm=mesh(new THREE.CylinderGeometry(.06,.06,4,6),dk,[2.6,4.6,0]);bm.rotation.z=-1;g.add(bm);
  g.add(mesh(new THREE.ConeGeometry(1.2,2.4,8,1,true),new THREE.MeshBasicMaterial({color:'#e8e2cc',wireframe:true,transparent:true,opacity:.5}),[3.6,2.6,0],false));g.add(mesh(new THREE.BoxGeometry(.8,.6,.8),std('#ff8a2a'),[0,1.7,1]))}
 else if(kind==='patrulha'){hull(13,3.4,1.6,'#5a6272','#2a3142');g.add(mesh(new THREE.BoxGeometry(4,2,3),std('#6a7282',{metalness:.4}),[-1,2.6,0]));g.add(mesh(new THREE.BoxGeometry(4.1,.4,3.1),glowM('#7fd8ff',1.4),[-1,2.2,0],false));
  g.add(mesh(new THREE.CylinderGeometry(.08,.08,3,6),dk,[-2,4.8,0]));const rd=mesh(new THREE.BoxGeometry(1.6,.2,.3),dk,[-2,6.3,0]);g.add(rd);g.userData.radar=rd;const tu=group(g,[3.2,1.8,0]);tu.add(mesh(new THREE.CylinderGeometry(.6,.7,.6,10),dk),mesh(new THREE.CylinderGeometry(.12,.12,2,6).rotateZ(PI/2),dk,[1,.2,0]))}
 else if(kind==='arpao'){hull(22,5,2.4,'#4a5262','#22283a');g.add(mesh(new THREE.BoxGeometry(6,4,4.4),std('#6a7282'),[-5,4.4,0]));g.add(mesh(new THREE.CylinderGeometry(.12,.12,5,6),dk,[-6,8.6,0]));const dish=mesh(new THREE.SphereGeometry(1.2,12,6,0,TAU,0,PI/2),std('#cfd6e2',{side:THREE.DoubleSide}),[-6,10.8,0]);dish.rotation.z=PI/2;g.add(dish);g.userData.radar=dish;
  const hp=group(g,[8,3,0]);hp.add(mesh(new THREE.CylinderGeometry(.9,1,.8,12),dk),mesh(new THREE.CylinderGeometry(.25,.3,4,8).rotateZ(-PI/2+.3),std('#b9c0cc',{metalness:.7}),[1.6,.8,0]),mesh(new THREE.ConeGeometry(.35,.9,8).rotateZ(-PI/2+.3),std('#e0b04a',{metalness:.6}),[3.6,1.4,0]))}
 else{hull(11,3,1.4,'#ffffff','#2a3142');g.add(mesh(new THREE.BoxGeometry(5,1.4,2.6),std('#ffffff'),[-.6,2.1,0]));g.add(mesh(new THREE.BoxGeometry(5.1,.6,2.7),std('#1a2a3a',{metalness:.6}),[-.6,2.2,0]))}
 g.traverse(m=>{if(m.isMesh)m.castShadow=true});return g}
/* pessoas andando em linha reta (pontes e passarelas) */
function lineWalkers(par,n,x0,x1,y,lanes){const body=new THREE.InstancedMesh(new THREE.CylinderGeometry(.24,.36,1.25,7),std('#ffffff'),n),head=new THREE.InstancedMesh(new THREE.SphereGeometry(.25,10,8),std('#ffffff'),n);const d=[];
 for(let i=0;i<n;i++){const dir=rnd()<.6?1:-1;d.push({u:rnd(),z:any(lanes)*dir+rr(-.2,.2),dir,s:rr(.012,.02)});body.setColorAt(i,C(any(CLOTH)));head.setColorAt(i,C(any(SKIN)))}par.add(body,head);const o=new THREE.Object3D();
 return{update(t,dt){d.forEach((p,i)=>{p.u=(p.u+dt*p.s+1)%1;const x=p.dir>0?lerp(x0,x1,p.u):lerp(x1,x0,p.u);o.position.set(x,y+.62+Math.abs(Math.sin(t*7+i))*.06,p.z);o.rotation.set(0,p.dir>0?0:PI,0);o.updateMatrix();body.setMatrixAt(i,o.matrix);o.position.y+=.86;o.updateMatrix();head.setMatrixAt(i,o.matrix)});body.instanceMatrix.needsUpdate=true;head.instanceMatrix.needsUpdate=true}}}
EL.def('talassa',{title:'Talassa',parent:'ilha',kana:'タラッサ',sub:'A Cidade d\'Água',desc:'Uma cidade flutuante de anéis fora da muralha, ligada à ilha só pela Ponte-Selo. No centro, a Bolsa de Elisita; em volta, o Anel das Embaixadas, o Anel dos Bairros (um bairro para cada região do mundo), o Anel do Trabalho e os portos de cruzeiros, carga, pesca e da Guarda das Marés. Use "Entrar pela Ponte-Selo" para chegar como um visitante.',lore:'talassa',seed:91,
build(w){const s=w.scene;s.fog=new THREE.Fog('#cfe3f0',320,1300);w.min=16;w.max=430;w.home={p:[70,200,300],t:[0,0,10]};w.polar=[.15,PI*.46];w.bound=[0,0,170];w.water=[];w.bloom=.5;w.pan=true;
 const rig=skyRig(w,{R:1300,shadow:150,D:400});const wm=waterMat('#1f7aa6',{opacity:.9});w.water.push(wm);const sea=new THREE.Mesh(new THREE.PlaneGeometry(5000,5000),wm);sea.rotation.x=-PI/2;s.add(sea);
 const P=(a,r,y=0)=>[Math.cos(a)*r,y,Math.sin(a)*r];const TB=Math.atan2(-60,-160);const DIR=V(Math.cos(TB),0,Math.sin(TB)),PERP=V(-DIR.z,0,DIR.x);
 const deck=std('#e3eaee',{roughness:.6}),deck2=std('#cdd6db',{roughness:.7}),gold=std('#f4b400',{emissive:'#ffb300',emissiveIntensity:.25});const glass=winMat('#c5e6f2','#8fe3ff',1.3,{metalness:.35,roughness:.18});w.win.push(glass);
 const ringDeck=(r0,r1,h=1.6,m=deck)=>{const g=new THREE.LatheGeometry([V2(r0,0),V2(r1,0),V2(r1,h),V2(r0,h),V2(r0,0)],128);s.add(mesh(g,m,null,false).translateY(-.4));const t=new THREE.Mesh(new THREE.TorusGeometry(r1,.3,6,160),gold);t.rotation.x=PI/2;t.position.y=h-.4;s.add(t)};
 const DY=1.2;
 // a ilha ao longe e a muralha, aberta para a ponte
 {const far=mesh(new THREE.SphereGeometry(150,32,16),std('#5f8f5a',{flatShading:true}),[DIR.x*470-PERP.x*60,-80,DIR.z*470-PERP.z*60],false);far.scale.y=.6;s.add(far);s.add(mesh(new THREE.ConeGeometry(80,100,8),std('#7b8f86',{flatShading:true}),[DIR.x*520+PERP.x*90,20,DIR.z*520+PERP.z*90],false));
  [-1,1].forEach(k=>{const c=DIR.clone().multiplyScalar(250).add(PERP.clone().multiplyScalar(k*126));const wl=mesh(new THREE.BoxGeometry(240,7,3.4),std('#b9c0cc'),[c.x,3,c.z],false);wl.rotation.y=-Math.atan2(PERP.z,PERP.x);s.add(wl);
   const tw=mesh(new THREE.CylinderGeometry(2.6,3,14,10),std('#c9cfd8'),[DIR.x*250+PERP.x*k*7,5,DIR.z*250+PERP.z*k*7],false);s.add(tw)})}
 // Ponte-Selo com o posto de triagem: o caminho passa por dentro
 {const b=DIR.clone().multiplyScalar(107),a=DIR.clone().multiplyScalar(310);const L=a.distanceTo(b),ang=-Math.atan2(b.z-a.z,b.x-a.x);const br=group(s,[(a.x+b.x)/2,0,(a.z+b.z)/2],ang);
  br.add(mesh(new THREE.BoxGeometry(L,1.2,7),std('#e7e9ee',{roughness:.5}),[0,4,0]));[-3.3,3.3].forEach(z=>br.add(mesh(new THREE.BoxGeometry(L,.9,.25),std('#b9c0cc'),[0,5,z])));
  for(let k=0;k<16;k++)br.add(mesh(new THREE.CylinderGeometry(.7,.9,5,8),std('#d9dbe0'),[-L/2+8+k*(L-16)/15,1.2,0]));
  const lm=lampPosts(br,Array.from({length:14},(_,k)=>[-L/2+6+k*(L-12)/13,k%2?3:-3]));lm.userData.k=1;w.win.push(lm);br.children.slice(-28).forEach(c=>c.position.y+=4.6);
  const sx=L/2-24,st=group(br,[sx,4.6,0]);const wallM=std('#dfe5ea'),roofM=std('#2f3f5f',{metalness:.4});
  st.add(mesh(new THREE.BoxGeometry(16,.6,18),deck2,[0,-.3,0]));[-1,1].forEach(k=>{st.add(mesh(new THREE.BoxGeometry(14,6,4.2),wallM,[0,3,k*6.6]));st.add(mesh(new THREE.BoxGeometry(14.2,1.4,.3),glass,[0,3.4,k*4.45]))});
  st.add(mesh(new THREE.BoxGeometry(15,1.2,18),roofM,[0,6.6,0]));st.add(mesh(new THREE.BoxGeometry(15,.3,9),glowM('#cfefff',.9),[0,5.95,0],false));
  w.scan=[];for(let k=0;k<3;k++){const r=new THREE.Mesh(new THREE.TorusGeometry(3,.16,8,40),glowM('#7fd8ff',2));r.position.set(-4+k*4,3,0);r.rotation.y=PI/2;st.add(r);w.scan.push(r)}
  [[-9,-1.8],[-9,1.8]].forEach(([x,z])=>st.add(mesh(new THREE.BoxGeometry(.4,1.1,1.4),std('#3a4a6a'),[x,.55,z])));
  pick(w,st,'ponte');hot(w,{id:'ponte',name:'Ponte-Selo · Triagem',at:anchor(st,0,10,0),cam:[-14,8,22],lore:'ponte-selo'});w.brA=a;w.brB=b;
  w.visitors=lineWalkers(br,40,-L/2+6,L/2,4.6,[-1.8,-.7,.7,1.8])}
 // praça central e a Bolsa de Elisita
 ringDeck(0,21);{const b=group(s,[0,DY,0]);b.add(mesh(new THREE.CylinderGeometry(9,10,8,8),glass,[0,4,0]));b.add(mesh(new THREE.ConeGeometry(10,6,8),std('#e8eff2'),[0,11,0]));const cr=mesh(new THREE.OctahedronGeometry(2.6,0),glowM('#ff7ad9',1.8),[0,20,0],false);cr.scale.y=1.8;b.add(cr);w.cr=cr;
  const ring=new THREE.Mesh(new THREE.TorusGeometry(5,.15,6,60),glowM('#ff7ad9',1.4));ring.position.y=20;ring.rotation.x=PI/2;b.add(ring);w.cring=ring;pick(w,b,'bolsa');hot(w,{id:'bolsa',name:'Bolsa de Elisita',at:anchor(b,0,26,0),cam:[12,10,28],lore:'elisita',hint:'O mercado dos cristais'})}
 // passarelas radiais (uma segue a ponte até o centro)
 [0,1,2,3].forEach(k=>{const a=TB+k*PI/2;const m=mesh(new THREE.BoxGeometry(88,.8,5),deck2,[Math.cos(a)*64,DY-.2,Math.sin(a)*64],false);m.rotation.y=-a;s.add(m)});
 const spokeNear=(a,r,pad)=>[0,1,2,3].some(k=>{let d=Math.abs(((a-(TB+k*PI/2))%TAU+TAU*1.5)%TAU-PI);return d*r<pad});
 // Anel das Embaixadas
 ringDeck(32,44);const NAT=[['JP','Japão'],['KR','Coreia do Sul'],['CN','China'],['IN','Índia'],['SG','Singapura'],['PH','Filipinas'],['ID','Indonésia'],['AU','Austrália'],['NZ','Nova Zelândia'],['US','Estados Unidos'],['CA','Canadá'],['MX','México'],['BR','Brasil'],['CL','Chile'],['FR','França'],['GB','Reino Unido'],['DE','Alemanha'],['IT','Itália'],['ES','Espanha'],['NO','Noruega'],['RU','Rússia'],['AE','Emirados Árabes'],['UA','União Africana']];
 w.flags=[];NAT.forEach(([c],k)=>{let a=TB+.2+k/NAT.length*TAU;if(spokeNear(a,38,4.5))a+=.15;const g=group(s,P(a,38,DY));g.lookAt(0,DY,0);const h=c==='JP'?11:rr(5,9);
  g.add(mesh(new THREE.BoxGeometry(5.2,h,4.4),k%3?glass:std('#efe8d8'),[0,h/2,0]));g.add(mesh(new THREE.BoxGeometry(5.6,.5,4.8),std('#3a4a6a'),[0,h+.25,0]));g.add(mesh(new THREE.CylinderGeometry(.06,.06,4,6),std('#888'),[2.9,h+2,1.5]));
  const fl=mesh(new THREE.PlaneGeometry(2.4,1.6),new THREE.MeshStandardMaterial({map:flagTex(c),side:THREE.DoubleSide}),[2.9+1.2,h+3.2,1.5],false);g.add(fl);w.flags.push(fl)});
 {const a=TB+1.1;hot(w,{id:'emb',name:'Anel das Embaixadas',at:P(a,38,14),cam:[Math.cos(a)*30,24,Math.sin(a)*30+20],info:{t:'Anel das Embaixadas',sub:'Vinte e três nações em um círculo',cat:'Lugares',body:'<p>Cada nação parceira tem uma sede no anel em volta da praça central, com a bandeira na cobertura. Antigos rivais que assinaram armistícios ficam lado a lado. É aqui que o Generalato de Comércio e Relações negocia vistos, pesquisas conjuntas e a cota de Elisita de cada país.</p><p>Desde o ataque, todas as embaixadas passam por varreduras Faro mensais.</p>',rel:['nacoes','talassa','generalatos']}})}
 // Anel dos Bairros: um bairro para cada região do mundo
 ringDeck(56,80);const DIST=[
  {id:'b-japao',n:'Bairro do Sol Nascente',sub:'Japão',body:'<p>Casas baixas de madeira clara e telhado escuro, jardins de pedra e uma pagode de cinco andares no meio. Mora aqui a maior parte dos funcionários japoneses: diplomatas, militares da defesa externa e as famílias do Delegado.</p>',cols:['#efe4d0','#e2d2b6','#7a5a3e'],roof:'pyr',rc:['#3a3a48','#2f3440'],h:[3,6],lm:'pagode'},
  {id:'b-lotus',n:'Bairro dos Lótus',sub:'China, Coreia do Sul, Índia e Singapura',body:'<p>Torres de vidro misturadas a casas de telhado verde e vermelho, mercados noturnos de comida de rua e a Torre do Lótus, sede das empresas de tecnologia e farmácia. É o bairro mais movimentado à noite.</p>',cols:['#f0e6d8','#e8d0b0','#d9c4a8'],roof:'gable',rc:['#2f7a5a','#b0302a','#3a5a8a'],h:[4,8],tw:9,lm:'lotus'},
  {id:'b-pacifico',n:'Bairro das Correntes',sub:'Filipinas, Indonésia, Austrália, Nova Zelândia e Chile',body:'<p>Casas sobre palafitas na borda do anel, telhados de palha, coqueiros em vasos gigantes e decks de mergulho. Os vizinhos do Pacífico trazem tripulações, biólogos marinhos e as melhores festas de barco da Lua Azul.</p>',cols:['#d8b887','#e9d7b0','#c9a878'],roof:'pyr',rc:['#9a7a4a','#a8864f'],h:[2.6,4],palm:1},
  {id:'b-americas',n:'Bairro das Américas',sub:'Estados Unidos, Canadá, México e Brasil',body:'<p>Prédios de vidro dos investidores e das agências de heróis ao lado de casas coloridas com murais, hortas no telhado e uma quadra onde se joga de tudo. O mercado de domingo junta comida mexicana, brasileira e o café da manhã americano.</p>',cols:['#f2c14e','#5fb0d8','#e86a5a','#7fc97f','#f4f1ea'],roof:'flat',rc:['#5f9c4b','#6faa52'],h:[3,6],tw:10,lm:'praca'},
  {id:'b-europa',n:'Bairro do Velho Mundo',sub:'França, Reino Unido, Alemanha, Itália, Espanha, Noruega e Rússia',body:'<p>Sobrados de fachadas coloridas e telhados íngremes, uma torre de relógio, cafés, livrarias e o Instituto Elisíos, a casa cultural francesa mais antiga da cidade. Escolas de esgrima europeias mantêm salões de treino aqui.</p>',cols:['#e8c9a0','#c96a5a','#8fb0c9','#f0e0b0','#a9c98a'],roof:'gable',rc:['#6a3a2a','#3a3f4a','#7a4a3a'],h:[5,8],lm:'relogio'},
  {id:'b-golfo',n:'Bairro das Dunas',sub:'Emirados Árabes e União Africana',body:'<p>Casas brancas e cor de areia com cúpulas, pátios internos com fontes e a Torre-Vela, financiada pelos fundos do Golfo que ajudaram a construir os anéis novos. A União Africana mantém aqui o escritório de bolsas e de energia limpa.</p>',cols:['#f2ead8','#e2cfa8','#f4f1ea'],roof:'dome',rc:['#f4f1ea','#e2c07a'],h:[3,5],lm:'vela'}];
 const roofGeo={};Object.keys(ROOF).forEach(k=>roofGeo[k]=ROOF[k]());const palms=[];
 DIST.forEach((D,di)=>{const a0=TB+PI/6+di*PI/3-PI/6,a1=a0+PI/3,ac=(a0+a1)/2;const list=[],towers=[];
  [60,65.5,71,76.5].forEach((r,ri)=>{const step=6.4/r;for(let a=a0+.05;a<a1-.05;a+=step){if(spokeNear(a,r,6))continue;if(Math.hypot(Math.cos(a)*r-Math.cos(ac)*68,Math.sin(a)*r-Math.sin(ac)*68)<8)continue;
   const x=Math.cos(a)*r,z=Math.sin(a)*r;if(D.tw&&rnd()<.2&&ri%2){towers.push([x,z,rr(12,D.tw*2.4)]);continue}const h=rr(...D.h),wd=rr(3.2,4.6);list.push({x,z,w:wd,d:rr(3,4),h,ry:-a,c:any(D.cols),rc:any(D.rc),rh:D.roof==='flat'?.5:D.roof==='dome'?wd*.5:rr(1.4,2.2)});if(D.palm&&rnd()<.6)palms.push([x+rr(-2,2),z+rr(-2,2)])}});
  s.add(inst(new THREE.BoxGeometry(1,1,1),std('#ffffff',{roughness:.8}),list.length,(o,i)=>{const b=list[i];o.position.set(b.x,DY+b.h/2,b.z);o.rotation.y=b.ry;o.scale.set(b.w,b.h,b.d);return b.c}));
  s.add(inst(roofGeo[D.roof],std('#ffffff',{roughness:.7,flatShading:D.roof!=='dome'}),list.length,(o,i)=>{const b=list[i];o.position.set(b.x,DY+b.h+b.rh/2,b.z);o.rotation.y=b.ry;o.scale.set(b.w*(D.roof==='dome'?.8:1.1),b.rh,b.d*(D.roof==='dome'?.8:1.1));return b.rc}));
  if(towers.length)s.add(inst(new THREE.BoxGeometry(1,1,1),glass,towers.length,(o,i)=>{const[x,z,h]=towers[i];o.position.set(x,DY+h/2,z);o.rotation.y=-Math.atan2(z,x);o.scale.set(4.4,h,4.4)},true));
  const lc=P(ac,68,DY),L=group(s,lc);L.lookAt(0,DY,0);
  if(D.lm==='pagode'){for(let k=0;k<5;k++){const sz=4.6-k*.65;L.add(mesh(new THREE.BoxGeometry(sz*.7,2,sz*.7),std('#b0302a'),[0,1+k*2.6,0]));L.add(mesh(new THREE.ConeGeometry(sz*.85,1.1,4).rotateY(PI/4),std('#2f3440',{flatShading:true}),[0,2.5+k*2.6,0]))}L.add(mesh(new THREE.CylinderGeometry(.08,.08,3,6),gold,[0,15.6,0]))}
  if(D.lm==='lotus'){L.add(mesh(new THREE.CylinderGeometry(2.6,3.4,30,12),glass,[0,15,0]));for(let k=0;k<8;k++){const p=mesh(new THREE.SphereGeometry(2.4,12,8,0,PI*.5,0,PI/2),glowM('#ff8ac9',1.1),[0,30,0],false);p.rotation.set(-.5,k*TAU/8,0);L.add(p)}}
  if(D.lm==='praca'){L.add(mesh(new THREE.BoxGeometry(14,.3,9),std('#3f8a5a'),[0,.15,0]));L.add(mesh(new THREE.BoxGeometry(12,.05,7),std('#e9e4d8'),[0,.32,0]));L.add(mesh(new THREE.BoxGeometry(11.6,.06,6.6),std('#3f8a5a'),[0,.36,0]))}
  if(D.lm==='relogio'){L.add(mesh(new THREE.BoxGeometry(3.4,18,3.4),std('#c9b08a'),[0,9,0]));L.add(mesh(new THREE.ConeGeometry(2.8,5,4).rotateY(PI/4),std('#3f5a4a'),[0,20.5,0]));L.add(mesh(new THREE.CircleGeometry(1.1,24),std('#f4f1ea',{emissive:'#ffe7a8',emissiveIntensity:.3}),[0,15,1.75],false))}
  if(D.lm==='vela'){const sh=new THREE.Shape();sh.moveTo(0,0);sh.quadraticCurveTo(7,10,0,34);sh.lineTo(-1.2,34);sh.lineTo(-1.2,0);L.add(mesh(new THREE.ExtrudeGeometry(sh,{depth:3,bevelEnabled:false}).translate(0,0,-1.5),glass,[0,0,0]))}
  pick(w,L,D.id);hot(w,{id:D.id,name:D.n,at:anchor(L,0,D.lm==='lotus'||D.lm==='vela'?36:22,0),cam:[Math.cos(ac)*34,26,Math.sin(ac)*34],near:360,info:{t:D.n,sub:D.sub,cat:'Talassa',body:D.body,rel:['nacoes','talassa']}})});
 if(palms.length){s.add(inst(new THREE.CylinderGeometry(.15,.22,6,6),std('#8a6a48'),palms.length,(o,i)=>{o.position.set(palms[i][0],DY+3,palms[i][1]);o.rotation.z=rr(-.15,.15)}));s.add(inst(new THREE.ConeGeometry(2.2,1.2,7),std('#3f8f45',{flatShading:true}),palms.length,(o,i)=>{o.position.set(palms[i][0],DY+6.2,palms[i][1])}))}
 // Anel do Trabalho: escritórios, escola, hospital, mercado e o Anexo
 ringDeck(90,110);const SP={anexo:TB+.55,escola:TB+1.5,hospital:TB+2.35,mercado:TB+3.3,mirante:TB+5.6};const busy=Object.values(SP);
 const off=[];for(let a=TB;a<TB+TAU;a+=.085){if(spokeNear(a,100,7)||busy.some(b=>Math.abs(((a-b)%TAU+TAU*1.5)%TAU-PI)<.13))continue;[95,104].forEach(r=>{if(rnd()<.8)off.push([Math.cos(a)*r,Math.sin(a)*r,rr(4,11),-a])})}
 s.add(inst(new THREE.BoxGeometry(1,1,1),glass,off.length,(o,i)=>{const[x,z,h,ry]=off[i];o.position.set(x,DY+h/2,z);o.rotation.y=ry;o.scale.set(rr(5,7),h,rr(4,6))}));
 s.add(inst(new THREE.BoxGeometry(1,1,1),std('#5f9c4b',{roughness:1}),off.length,(o,i)=>{const[x,z,h,ry]=off[i];o.position.set(x,DY+h+.3,z);o.rotation.y=ry;o.scale.set(4.6,.6,3.6)}));
 {const A=group(s,P(SP.anexo,100,DY));for(let k=0;k<3;k++)A.add(mesh(new THREE.SphereGeometry(rr(3.4,5),24,14,0,TAU,0,PI/2),glass,[Math.cos(k*2.1)*5,0,Math.sin(k*2.1)*5]));pick(w,A,'anexo');
  hot(w,{id:'anexo',name:'Anexo de Pesquisa',at:anchor(A,0,10,0),cam:[14,14,24],near:360,info:{t:'Anexo de Pesquisa',sub:'Ciência estrangeira sob vigilância',cat:'Tecnologia',body:'<p>Laboratórios para cientistas de fora, que estudam amostras de Érebo sem pisar na ilha. Tudo o que entra passa pela Ponte-Selo; tudo o que sai é registrado e revisado pela Torre de Pesquisa. É aqui que a "energia anômala" da Elisita é medida pelos melhores equipamentos do mundo, e ninguém consegue explicá-la.</p>',rel:['torre','elisita','nacoes']}})}
 {const E=group(s,P(SP.escola,100,DY));E.lookAt(0,DY,0);const ew=std('#f1e9ec');E.add(mesh(new THREE.BoxGeometry(16,6,5),ew,[0,3,-4]),mesh(new THREE.BoxGeometry(5,6,9),ew,[-6,3,2]),mesh(new THREE.BoxGeometry(5,6,9),ew,[6,3,2]));E.add(mesh(new THREE.BoxGeometry(16.6,.5,5.6),std('#3a5a8a'),[0,6.2,-4]));
  E.add(mesh(new THREE.BoxGeometry(7,.1,6),std('#c96a4a'),[0,.06,3]));const ec=std('#ffffff');E.add(mesh(new THREE.BoxGeometry(6,.06,.12),ec,[0,.14,3]));pick(w,E,'escola');
  hot(w,{id:'escola',name:'Escola Internacional',at:anchor(E,0,10,0),cam:[Math.cos(SP.escola)*30,18,Math.sin(SP.escola)*30],near:360,info:{t:'Escola Internacional de Talassa',sub:'Para os filhos de quem mora fora da muralha',cat:'Talassa',body:'<p>Uma escola em três línguas (japonês, inglês e francês) para os filhos de diplomatas e trabalhadores estrangeiros. Os alunos têm aulas sobre a ilha com Ouvintes convidados e podem fazer o exame da Academia Amaranto como "passantes".</p>',rel:['academia','nacoes']}})}
 {const H=group(s,P(SP.hospital,100,DY));H.lookAt(0,DY,0);H.add(mesh(new THREE.BoxGeometry(14,10,8),std('#f4f6f8'),[0,5,-2]),mesh(new THREE.BoxGeometry(8,6,6),std('#e9eef2'),[0,3,4]));H.add(mesh(new THREE.BoxGeometry(14.4,.6,8.4),std('#5f9c4b'),[0,10.3,-2]));
  const leaf=new THREE.Mesh(new THREE.CircleGeometry(1.6,5),glowM('#5fe0b0',1.6));leaf.position.set(0,8,2.05);H.add(leaf);H.add(mesh(new THREE.CylinderGeometry(3,3,.2,24),std('#e0b04a'),[0,10.8,-2]));pick(w,H,'hospital');
  hot(w,{id:'hospital',name:'Hospital das Marés',at:anchor(H,0,14,0),cam:[Math.cos(SP.hospital)*30,18,Math.sin(SP.hospital)*30],near:360,info:{t:'Hospital das Marés',sub:'O hospital de Talassa',cat:'Talassa',body:'<p>Atende moradores, turistas e tripulações. Tem heliponto, uma ala de quarentena para quem chega do mar aberto e médicos treinados na Ala Médica da Torre de Pesquisa. Feridos graves de Érebo nunca vêm para cá: ficam na ilha.</p>',rel:['lab-med','talassa']}})}
 {const M=group(s,P(SP.mercado,100,DY));M.lookAt(0,DY,0);for(let k=0;k<12;k++){const x=(k%4-1.5)*4,z=(Math.floor(k/4)-1)*4.4;M.add(mesh(new THREE.BoxGeometry(3,2,2.6),std('#c9b08a'),[x,1,z]));const aw=mesh(new THREE.BoxGeometry(3.6,.2,3.2),std(any(['#e86a5a','#f2c14e','#5fb0d8','#7fc97f','#ff8ac9'])),[x,2.4,z]);aw.rotation.x=.18;M.add(aw)}pick(w,M,'mercado');
  hot(w,{id:'mercado',name:'Mercado do Porto',at:anchor(M,0,8,0),cam:[Math.cos(SP.mercado)*28,16,Math.sin(SP.mercado)*28],near:360,info:{t:'Mercado do Porto',sub:'Comida, peixe e lembranças',cat:'Talassa',body:'<p>Barracas de toalhas coloridas onde se vende o peixe do leilão da manhã, comida de todos os bairros, artesanato elisiano licenciado e peças de Giro para turistas. Toda mercadoria passa pela fiscalização da Bolsa: nada de Elisita, relíquias ou peças com cristal.</p>',rel:['portos','giros']}})}
 {const g=group(s,P(SP.mirante,100,DY));g.add(mesh(new THREE.CylinderGeometry(1.4,2.4,34,10),std('#e8eff2'),[0,17,0]));g.add(mesh(new THREE.CylinderGeometry(7,6,2,24),glass,[0,34,0]));g.add(mesh(new THREE.CylinderGeometry(3,3,1.6,20),deck,[0,.8,0]));
  pick(w,g,'mirante');hot(w,{id:'mirante',name:'Mirante da Lua',at:anchor(g,0,40,0),cam:[14,4,24],near:360,lore:'festival',acts:[{l:'Ver a Lua Azul daqui',f:()=>setLua(true)}]})}
 {const a=TB+4.4;hot(w,{id:'trabalho',name:'Anel do Trabalho',at:P(a,100,22),cam:[Math.cos(a)*40,40,Math.sin(a)*40+30],info:{t:'Anel do Trabalho',sub:'Onde Talassa ganha a vida',cat:'Talassa',body:'<p>O anel externo é feito de escritórios com jardim na cobertura: bancos que operam a Bolsa, seguradoras marítimas, agências de turismo, empresas de tecnologia e as sedes das agências de heróis estrangeiras (que só atuam dentro de Talassa). Também ficam aqui a Escola Internacional, o Hospital das Marés, o Mercado do Porto e o Anexo de Pesquisa.</p>',rel:['talassa','nacoes','portos']}})}
 // portos
 const pier=(a,len,wd,mat=deck2)=>{const g=group(s,P(a,108,0),-a);g.add(mesh(new THREE.BoxGeometry(len,1.2,wd),mat,[len/2,DY-.4,0]));for(let k=0;k<len/8;k++)[-1,1].forEach(sd=>g.add(mesh(new THREE.CylinderGeometry(.45,.5,3,8),std('#8a8f98'),[4+k*8,-.6,sd*(wd/2-.6)])));return g};
 const dock=(par,kind,x,z,ry=0,col)=>{const sh=shipModel(kind,col);sh.position.set(x,0,z);sh.rotation.y=ry;par.add(sh);return sh};
 const A_CRZ=TB+PI+.55,A_CRG=TB+PI+1.25,A_PES=TB+PI+2.05,A_GRD=TB+PI-.75;
 {const g=pier(A_CRZ,46,9);const tm=group(g,[14,DY,0]);tm.add(mesh(new THREE.BoxGeometry(20,6,7.6),glass,[0,3,0]));const wave=mesh(new THREE.CylinderGeometry(6,6,22,24,1,false,0,PI).rotateZ(PI/2),std('#f4f6f8',{side:THREE.DoubleSide}),[0,6,0]);wave.scale.set(1,.5,1);tm.add(wave);
  dock(g,'cruzeiro',26,-11,PI);pick(w,g,'cruzeiros');hot(w,{id:'cruzeiros',name:'Terminal de Cruzeiros',at:anchor(g,20,24,-6),cam:[30,30,50],near:420,info:{t:'Terminal de Cruzeiros',sub:'A porta dos turistas',cat:'Talassa',body:'<p>Nas épocas de abertura, navios de cruzeiro param fora da zona das criaturas e pilotos elisianos sobem a bordo para a travessia final. Os turistas passam pela triagem do terminal e ficam em Talassa; só quem tem visto de Convidado sobe a ponte com escolta.</p>',rel:['portos','ponte-selo']}})}
 {const g=pier(A_CRG,52,26);g.add(inst(new THREE.BoxGeometry(5,2.2,2.4),std('#ffffff',{roughness:.7}),60,(o,i)=>{o.position.set(10+(i%5)*6,DY+1.3+Math.floor(i/30)*2.3,-8+Math.floor((i%30)/5)*2.7);return any(['#c0392b','#2f6fa8','#e0b04a','#3a8a5a','#e07a2a','#8a8a92'])}));
  w.cranes=[];for(let k=0;k<3;k++){const c=group(g,[12+k*14,DY,13]);const y=std('#f4b400');[-3,3].forEach(x=>{c.add(mesh(new THREE.BoxGeometry(.8,18,.8),y,[x,9,-2]),mesh(new THREE.BoxGeometry(.8,18,.8),y,[x,9,2]))});c.add(mesh(new THREE.BoxGeometry(7,1,1),y,[0,18,0]).rotateY(PI/2));const boom=group(c,[0,18,0]);boom.add(mesh(new THREE.BoxGeometry(1,1,26),y,[0,0,-6]));const hk=mesh(new THREE.BoxGeometry(1.4,.6,1.4),std('#2a3142'),[0,-6,-10]);boom.add(hk);w.cranes.push({hk,ph:k*2})}
  dock(g,'carga',28,22,0,'#7a2a2a');pick(w,g,'carga');hot(w,{id:'carga',name:'Porto de Carga',at:anchor(g,26,24,0),cam:[30,34,50],near:420,info:{t:'Porto de Carga',sub:'O que entra e o que sai',cat:'Talassa',body:'<p>Guindastes e pilhas de contêineres. Entram máquinas, remédios, tecidos e alimentos que a ilha não produz; sai Elisita, em cofres lacrados pela Bolsa, e madeira de manejo. Cada contêiner é aberto e escaneado antes de subir a ponte.</p>',rel:['portos','elisita']}})}
 {const g=pier(A_PES,30,7);for(let k=0;k<4;k++)g.add(mesh(new THREE.BoxGeometry(3,1,14),deck2,[8+k*7,DY-.4,k%2?10:-10]));const mk=group(g,[4,DY,0]);mk.add(mesh(new THREE.BoxGeometry(10,3,5),std('#c9b08a'),[0,1.5,0]));mk.add(mesh(new THREE.BoxGeometry(11,.4,6.4),std('#2f6fa8'),[0,3.2,0]).rotateX(.08));
  [[11,-11,PI/2],[18,11,-PI/2],[25,-11,PI/2],[32,11,-PI/2]].forEach(([x,z,r],k)=>dock(g,'pesca',x+3,z,r,any(['#2f6fa8','#c0392b','#e0b04a','#3a8a5a'])));pick(w,g,'pesca');
  hot(w,{id:'pesca',name:'Cais dos Pescadores',at:anchor(g,16,14,0),cam:[24,24,40],near:420,info:{t:'Cais dos Pescadores',sub:'O leilão do amanhecer',cat:'Talassa',body:'<p>Só tripulações elisianas pescam fora da Muralha, porque só elas sabem ler as águas das criaturas. Os barcos saem antes do sol e voltam para o leilão do amanhecer, que abastece a ilha e os restaurantes dos bairros. Cada barco leva um emissor sonoro e uma rede que se solta sozinha se algo grande puxar.</p>',rel:['portos','regiao']}})}
 {const g=pier(A_GRD,44,12,std('#8a929e'));g.add(mesh(new THREE.BoxGeometry(14,8,10),std('#6a7282'),[10,DY+4,0]),mesh(new THREE.BoxGeometry(14.4,.6,10.4),std('#3a4252'),[10,DY+8.3,0]));const rt=group(g,[22,DY,0]);rt.add(mesh(new THREE.CylinderGeometry(1,1.6,16,8),std('#9aa2b2'),[0,8,0]));const dish=group(rt,[0,16.6,0]);dish.add(mesh(new THREE.BoxGeometry(6,.4,1),std('#cfd6e2'),[0,0,0]));w.radar=dish;
  w.docked=[dock(g,'patrulha',14,-10,0),dock(g,'patrulha',30,-10,0),dock(g,'arpao',26,12,PI)];pick(w,g,'guarda');
  hot(w,{id:'guarda',name:'Base da Guarda das Marés',at:anchor(g,16,20,0),cam:[30,30,46],near:420,info:{t:'Guarda das Marés',sub:'A frota que protege Talassa',cat:'Talassa',body:'<p>A base da frota do Generalato das Marés. Lanchas de patrulha rodam a cidade dia e noite; os navios-arpão levam redes sônicas e arpões com cabo para afastar criaturas grandes sem matá-las. Uma linha de boias de sonar cerca Talassa e avisa quando algo se aproxima, criatura ou invasor.</p><p>Depois do ataque da Liga, a Guarda ganhou drones aéreos e um radar ligado à Rede Âncora.</p>',rel:['portos','defesas']}})}
 // boias de sonar
 {const n=40,bu=[];for(let k=0;k<n;k++)bu.push(k/n*TAU);s.add(inst(new THREE.CylinderGeometry(.6,.9,1.6,8),std('#e05a3a'),n,(o,i)=>{o.position.set(Math.cos(bu[i])*190,.5,Math.sin(bu[i])*190)}));w.buoy=pts(n,i=>[Math.cos(bu[i])*190,1.8,Math.sin(bu[i])*190,'#ff5a4a'],2.2,{opacity:.9});s.add(w.buoy)}
 // navios em movimento
 w.moving=[];const mv=(kind,f,col)=>{const sh=shipModel(kind,col);s.add(sh);w.moving.push({sh,f});return sh};
 mv('cruzeiro',(t)=>{const a=t*.012;return[Math.cos(a)*330,Math.sin(a)*250,a]});
 mv('carga',(t)=>{const a=-t*.01+2;return[Math.cos(a)*280,Math.sin(a)*300,a+PI]},'#2f5a7a');mv('carga',(t)=>{const a=t*.008+4;return[Math.cos(a)*360,Math.sin(a)*330,a]},'#3a5a3a');
 for(let k=0;k<6;k++){const a0=A_PES+rr(-.3,.3),ph=k*1.3;mv('pesca',(t)=>{const u=(Math.sin(t*.05+ph)*.5+.5);const r=130+u*120;return[Math.cos(a0+Math.sin(ph)*.2)*r,Math.sin(a0+Math.sin(ph)*.2)*r,(Math.cos(t*.05+ph)>0?a0:a0+PI)-PI/2]},any(['#2f6fa8','#c0392b','#e0b04a','#3a8a5a']))}
 for(let k=0;k<4;k++){const ph=k*TAU/4;mv('patrulha',(t)=>{const a=t*.05+ph;return[Math.cos(a)*158,Math.sin(a)*158,a]})}
 mv('arpao',(t)=>{const a=-t*.025;return[Math.cos(a)*215,Math.sin(a)*215,a+PI]});mv('iate',(t)=>{const a=t*.03+1;return[Math.cos(a)*135,Math.sin(a)*120,a]});
 // pessoas
 w.people=walkers(s,40,i=>({c:[0,0],r:rr(10,19),a:rnd()*TAU,s:rr(.05,.1)*(rnd()<.5?-1:1),y:DY}));
 w.ringPeople=walkers(s,90,i=>{const R=any([[38,3],[68,9],[100,6]]);return{c:[0,0],r:R[0]+rr(-R[1],R[1]),a:rnd()*TAU,s:rr(.008,.025)*(rnd()<.5?-1:1),y:DY}});
 hot(w,{id:'talassa',name:'Talassa',at:[0,40,0],cam:[40,60,90],lore:'talassa',near:520});
 const enter=()=>{const a=w.brA,b=w.brB,d=b.clone().sub(a).normalize();const g=b.clone().sub(d.clone().multiplyScalar(24));
  flyPath([{p:[a.x-d.x*20,12,a.z-d.z*20],t:[a.x+d.x*30,7,a.z+d.z*30],d:1.4},{p:[g.x-d.x*40,8.2,g.z-d.z*40],t:[g.x,7.6,g.z],d:4,f:()=>showInfo('ponte-selo')},{p:[g.x+d.x*10,7.6,g.z+d.z*10],t:[g.x+d.x*40,6,g.z+d.z*40],d:2.6},{p:[b.x*.55,16,b.z*.55+12],t:[0,8,0],d:2.6},{p:[40,60,110],t:[0,4,0],d:3,f:()=>showInfo('talassa')}])};

 w.acts=[{l:'Entrar pela Ponte-Selo',icon:'play',cls:'gold',f:enter},{l:'Passeio pelos anéis',icon:'play',f:()=>{const ids=['emb',...DIST.map(D=>D.id),'trabalho','cruzeiros','carga','pesca','guarda'];let i=0;const nx=()=>{if(i>=ids.length||cur!==w)return;selectHot(ids[i++]);w.tourT=setTimeout(nx,4200)};clearTimeout(w.tourT);nx()}},{l:'Vista geral',icon:'map',f:()=>{clearTimeout(w.tourT);goHome()}},{l:'Voltar à ilha',icon:'up',f:()=>go('ilha')}];
 w.leave=()=>clearTimeout(w.tourT);
 w.update=(dt,now)=>{w.people.update(now);w.ringPeople.update(now);w.visitors.update(now,dt);w.cr.rotation.y+=dt*.6;w.cring.rotation.z+=dt*.4;w.scan.forEach((r,k)=>r.material.emissiveIntensity=1.5+Math.sin(now*4+k)*.8);
  w.flags.forEach((f,k)=>f.rotation.y=Math.sin(now*2+k)*.25);w.radar.rotation.y+=dt*1.4;w.buoy.material.opacity=.4+.5*(Math.sin(now*3)>.6?1:0);
  w.cranes.forEach(c=>{c.hk.position.y=-6+Math.sin(now*.5+c.ph)*4});
  w.moving.forEach(m=>{const[x,z,a]=m.f(now);m.sh.position.set(x,Math.sin(now*1.2+x)*.15,z);m.sh.rotation.y=-a-PI/2;if(m.sh.userData.radar)m.sh.userData.radar.rotation.y=now*2});
  w.docked.forEach(d=>{if(d.userData.radar)d.userData.radar.rotation.y=now*2})};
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

/* ================= TORRE DE PESQUISA ================= */
/* placa de neon que sempre olha para a câmera */
function neonSign(t,col,w=13){const tx=canvasTex(512,112,(g,W,H)=>{g.fillStyle='rgba(8,10,24,.82)';g.fillRect(0,0,W,H);g.strokeStyle=col;g.lineWidth=4;g.strokeRect(5,5,W-10,H-10);g.fillStyle=col;g.font='700 40px Figtree, Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';g.shadowColor=col;g.shadowBlur=12;g.fillText(t.toUpperCase(),W/2,H/2+2)});
 const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthWrite:false,toneMapped:false}));sp.scale.set(w,w*112/512,1);return sp}
const LABS=[
 ['lab-bio','Bioteca de Érebo','#5fe0b0'],['lab-flora','Estufa da Restituição','#8fe36b'],['lab-arsenal','Arsenal','#ff7a52'],['lab-eng','Oficina de Engenharia','#ffd36b'],
 ['lab-med','Ala Médica','#7fd8ff'],['lab-estratos','Sala dos Estratos','#c9a7ff'],['lab-mares','Tanque das Marés','#3fb0ff'],['lab-ceu','Observatório','#a9b8ff']];
EL.def('elisita',{title:'Torre de Pesquisa',parent:'arcadia',kana:'けんきゅうとう',sub:'O centro de ciência da ilha',desc:'O centro de ciência de Elysium. No meio, o cristal de Elisita e, acima dele, o Bosque do Micélio; em volta, oito laboratórios: Bioteca, Estufa, Arsenal, Engenharia, Ala Médica, Estratos, Marés e Observatório. Use "Passeio pelos laboratórios" para conhecer todos.',lore:'torre',seed:121,
build(w){const s=w.scene;s.background=C('#080a14');s.fog=new THREE.FogExp2('#080a14',.0055);w.min=8;w.max=150;w.home={p:[0,66,98],t:[0,4,0]};w.bloom=.85;w.polar=[.12,PI*.47];w.water=[];
 s.add(new THREE.HemisphereLight(0xc8d4ff,0x1a1020,.8));const key=new THREE.DirectionalLight(0xffffff,.6);key.position.set(30,80,40);s.add(key);
 const cl=new THREE.PointLight(0xff8fe0,2.4,60);cl.position.set(0,8,0);s.add(cl);
 // piso, anéis e a parede da torre
 const ft=canvasTex(512,512,(g,W,H)=>{g.fillStyle='#151a2a';g.fillRect(0,0,W,H);g.strokeStyle='rgba(120,170,255,.16)';g.lineWidth=2;for(let i=0;i<=W;i+=32){g.beginPath();g.moveTo(i,0);g.lineTo(i,H);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(W,i);g.stroke()}});ft.wrapS=ft.wrapT=THREE.RepeatWrapping;ft.repeat.set(8,8);
 const floor=mesh(new THREE.CircleGeometry(60,96).rotateX(-PI/2),new THREE.MeshStandardMaterial({map:ft,roughness:.55,metalness:.35}),null,false);floor.receiveShadow=true;s.add(floor);
 [11,31.5,53.5].forEach(r=>{const m=new THREE.Mesh(new THREE.RingGeometry(r,r+.22,128).rotateX(-PI/2),glowM('#3fb8ff',1.1));m.position.y=.04;s.add(m)});
 const wt=canvasTex(1024,256,(g,W,H)=>{g.fillStyle='#161b2e';g.fillRect(0,0,W,H);for(let x=0;x<W;x+=64){g.fillStyle='rgba(127,216,255,.3)';g.fillRect(x+30,0,3,H)}for(let y=40;y<H;y+=72){g.fillStyle='rgba(255,255,255,.07)';g.fillRect(0,y,W,4)}});wt.wrapS=THREE.RepeatWrapping;wt.repeat.x=6;
 const wall=new THREE.Mesh(new THREE.CylinderGeometry(58,58,64,96,1,true),new THREE.MeshStandardMaterial({map:wt,side:THREE.BackSide,roughness:.7,emissive:'#0b1430',emissiveIntensity:.7}));wall.position.y=32;s.add(wall);
 // núcleo de Elisita
 const core=group(s);core.add(mesh(new THREE.CylinderGeometry(8,9,1.2,48),std('#2a3048',{metalness:.6,roughness:.3}),[0,.6,0]));
 const rail=new THREE.Mesh(new THREE.TorusGeometry(9.4,.14,6,80),glowM('#ff7ad9',1.6));rail.rotation.x=PI/2;rail.position.y=2.2;core.add(rail);core.add(inst(new THREE.CylinderGeometry(.1,.1,2,6),std('#8a90a8',{metalness:.6}),24,(o,i)=>{const a=i/24*TAU;o.position.set(Math.cos(a)*9.4,1.2,Math.sin(a)*9.4)}));
 const crys=group(core,[0,1.2,0]);const cm=new THREE.MeshStandardMaterial({color:'#ffe9ff',emissive:'#b13dff',emissiveIntensity:1.1,roughness:.08,metalness:.1,transparent:true,opacity:.92,flatShading:true});
 for(let k=0;k<13;k++){const c=mesh(new THREE.OctahedronGeometry(1,0),cm,[rr(-2.6,2.6),0,rr(-2.6,2.6)]);const h=k?rr(2.6,6):10;c.scale.set(rr(.9,1.4),h,rr(.9,1.4));c.position.y=h*.7;c.rotation.set(k?rr(-.5,.5):0,rnd()*PI,k?rr(-.5,.5):0);crys.add(c)}
 pick(w,crys,'elisita');hot(w,{id:'elisita',name:'Núcleo de Elisita',at:anchor(crys,0,16,0),cam:[14,4,24],lore:'elisita'});
 // Micélio: Raízes (cofres), Hifas, Bosque e Esporos
 const nodes=[0,1,2,3].map(k=>{const a=k/4*TAU+.4;return V(Math.cos(a)*16,2.2,Math.sin(a)*16)});const vaults=group(s);
 nodes.forEach(n=>{const v=group(vaults,[n.x,n.y,n.z]);v.add(mesh(new THREE.BoxGeometry(3.6,3.6,3.6),std('#20263a',{metalness:.55,roughness:.3})));v.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(3.65,3.65,3.65)),new THREE.LineBasicMaterial({color:'#7fd8ff'})));const c=mesh(new THREE.OctahedronGeometry(.8,0),cm);c.scale.set(1,1.8,1);v.add(c)});
 pick(w,vaults,'raizes');hot(w,{id:'raizes',name:'Micélio: as Raízes',at:[nodes[0].x,6,nodes[0].z],cam:[nodes[0].x*.6,8,nodes[0].z*.6+12],lore:'micelio'});
 const bos=group(s,[0,30,0]);const wm=new THREE.MeshBasicMaterial({color:'#7fd8ff',wireframe:true,transparent:true,opacity:.5});for(let k=0;k<44;k++){const a=rnd()*TAU,d=Math.sqrt(rnd())*12,h=rr(2,5);const c=new THREE.Mesh(new THREE.ConeGeometry(h*.35,h,6),wm);c.position.set(Math.cos(a)*d,h/2,Math.sin(a)*d);bos.add(c)}
 const bring=new THREE.Mesh(new THREE.TorusGeometry(13,.12,6,96),glowM('#7fd8ff',2));bring.rotation.x=PI/2;bos.add(bring);bos.add(mesh(new THREE.CircleGeometry(13,64).rotateX(-PI/2),addM('#2fb8ff',.08,{side:THREE.DoubleSide}),null,false));
 pick(w,bos,'bosque');hot(w,{id:'bosque',name:'O Bosque do Micélio',at:anchor(bos,0,8,0),cam:[0,22,34],info:{t:'O Bosque',sub:'O espaço imersivo do Micélio',cat:'Tecnologia',body:'<p>O mundo digital da ilha se chama <b>Micélio</b>, inspirado nas redes de fungos que ligam florestas inteiras. O Bosque é a parte imersiva, acessada por visores, lentes ou implantes neurais. Na torre, ele aparece como uma floresta de luz girando sobre o cristal.</p><p>Gancho: alguns usuários veem no Bosque coisas que ninguém programou.</p>',rel:['micelio','torre']}});
 w.curves=[];const hm=glowM('#2fb8ff',.75);const lines=group(s);
 const addC=(a,b,lift)=>{const m=a.clone().add(b).multiplyScalar(.5);m.y+=lift;const c=new THREE.QuadraticBezierCurve3(a,m,b);w.curves.push(c);lines.add(new THREE.Mesh(new THREE.TubeGeometry(c,40,.1,6,false),hm))};
 nodes.forEach((n,i)=>{addC(V(0,1.5,0),n,3);addC(n,nodes[(i+1)%4],5);addC(n,V(0,30,0),2)});
 w.pulses=[];const pg=new THREE.SphereGeometry(.3,12,8),pmM=glowM('#ffffff',3);for(let k=0;k<30;k++){const sp=new THREE.Mesh(pg,pmM);sp.userData={c:k%w.curves.length,t:rnd(),sp:rr(.15,.35)};s.add(sp);w.pulses.push(sp)}
 w.spores=[];const spg=group(s);for(let k=0;k<7;k++){const r=new THREE.Mesh(new THREE.TorusGeometry(.6,.1,8,24),glowM('#ffd36b',2));r.userData.a=k/7*TAU;spg.add(r);w.spores.push(r)}
 // os oito laboratórios
 const dk=std('#2a2f42',{metalness:.65,roughness:.35}),met=std('#a3acc0',{metalness:.85,roughness:.25}),glass=new THREE.MeshStandardMaterial({color:'#c8f4ff',transparent:true,opacity:.16,roughness:.05,metalness:.2,depthWrite:false,side:THREE.DoubleSide});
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
 w.labs=[];LABS.forEach(([id,name,col],k)=>{const a=PI/2+k*TAU/8;const P=[Math.cos(a)*43,0,-Math.sin(a)*43];const g=group(s,P);g.lookAt(0,0,0);
  const fl=new THREE.Mesh(new THREE.RingGeometry(32.5,53.4,24,1,a-PI/8+.012,PI/4-.024).rotateX(-PI/2),std(C(col).multiplyScalar(.18).getStyle(),{emissive:col,emissiveIntensity:.06,roughness:.6,metalness:.3}));fl.position.y=.03;s.add(fl);
  const div=a-PI/8;const pane=mesh(new THREE.BoxGeometry(20,5,.15),glass,[Math.cos(div)*43,2.5,-Math.sin(div)*43],false);pane.rotation.y=div;s.add(pane);s.add(mesh(new THREE.BoxGeometry(20,.18,.3),glowM('#7fd8ff',1.2),[Math.cos(div)*43,5,-Math.sin(div)*43],false).rotateY(div));
  const lt=new THREE.PointLight(col,.9,26,2);lt.position.set(0,9,2);g.add(lt);
  const gi=group(g);gi.scale.setScalar(1.3);B[k](gi);const sg=neonSign(name,col,16);sg.position.set(0,14.5,-6);g.add(sg);pick(w,g,id);
  hot(w,{id,name,at:anchor(g,0,9,0),cam:[-Math.cos(a)*17,11,Math.sin(a)*17],lore:id});w.labs.push({id,a})});
 // pesquisadores
 w.people=walkers(s,34,i=>({c:[0,0],r:rr(22,29),a:rnd()*TAU,s:rr(.03,.07)*(rnd()<.5?-1:1)}));
 const tour=()=>{const st=w.labs.map(L=>{const P=V(Math.cos(L.a)*43,8,-Math.sin(L.a)*43);return{p:[P.x-Math.cos(L.a)*17,19,P.z+Math.sin(L.a)*17],t:[P.x,5,P.z],d:2.2,wait:2600,f:()=>showInfo(L.id)}});
  flyPath([{p:[0,40,52],t:[0,10,0],d:2,wait:1800,f:()=>showInfo('torre')},...st,{p:[0,28,32],t:[0,22,0],d:2.4,f:()=>showInfo('micelio')}])};
 w.boost=0;w.acts=[{l:'Passeio pelos laboratórios',icon:'play',cls:'gold',f:tour},{l:'Pulso no Micélio',icon:'play',f:()=>{w.boost=1}},{l:'Vista geral',icon:'map',f:goHome},{l:'Voltar à capital',icon:'up',f:()=>go('arcadia')}];
 w.update=(dt,now)=>{w.people.update(now);cm.emissiveIntensity=.9+.35*Math.sin(now*1.3)+w.boost*1.5;cl.intensity=2.2+w.boost*3;w.boost=Math.max(0,w.boost-dt*.5);bos.rotation.y+=dt*.08;rail.material.emissiveIntensity=1.3+Math.sin(now*2)*.4;
  w.pulses.forEach(sp=>{const u=sp.userData;u.t+=dt*u.sp*(1+w.boost*4);if(u.t>1){u.t=0;u.c=Math.floor(Math.random()*w.curves.length)}sp.position.copy(w.curves[u.c].getPointAt(u.t))});
  w.spores.forEach((r,k)=>{const a=r.userData.a+now*.6;r.position.set(nodes[2].x+Math.cos(a)*3.4,4+Math.sin(now+k),nodes[2].z+Math.sin(a)*3.4);r.rotation.x=now+k;r.rotation.y=now*.7});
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
