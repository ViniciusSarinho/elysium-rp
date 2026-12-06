/* Mar e profundezas: ilhotas, Talassa, o elevador, Érebo, as sete camadas e a Elisita. */

/* criaturas estilizadas (originais, montadas com formas simples) */
function creature(type,col,o={}){const g=new THREE.Group(),m=std(col,{flatShading:true,roughness:.7}),dk=std(new THREE.Color(col).multiplyScalar(.6),{flatShading:true});let anim=()=>{};
 const leg=(x,z,h,r=.18)=>{const l=mesh(new THREE.CylinderGeometry(r,r*.8,h,6),dk,[x,h/2,z]);g.add(l);return l};
 if(type==='quad'||type==='deer'){const b=mesh(new THREE.SphereGeometry(1,14,10),m,[0,1.7,0]);b.scale.set(1.5,.85,.8);g.add(b);const hd=mesh(new THREE.SphereGeometry(.55,12,8),m,[1.55,2.25,0]);hd.scale.set(1.3,.9,.8);g.add(hd);
  const ls=[leg(.9,.45,1.3),leg(.9,-.45,1.3),leg(-.9,.45,1.3),leg(-.9,-.45,1.3)];g.add(mesh(new THREE.ConeGeometry(.2,1.3,6),dk,[-1.7,1.9,0]).rotateZ(PI/2.6));
  if(type==='deer'){[1,-1].forEach(s=>{g.add(tube([[1.6,2.7,.2*s],[1.5,3.4,.5*s],[1.2,3.9,.7*s],[1.5,4.3,.9*s]],.06,glowM('#bfe8ff',1.6),12))})}
  else g.add(mesh(new THREE.ConeGeometry(.18,.6,6),dk,[1.8,2.8,.2]),mesh(new THREE.ConeGeometry(.18,.6,6),dk,[1.8,2.8,-.2]));
  anim=t=>{ls.forEach((l,i)=>l.rotation.z=Math.sin(t*5+i*PI/2)*.35);hd.rotation.z=Math.sin(t*.8)*.1}}
 else if(type==='raptor'){const b=mesh(new THREE.SphereGeometry(1,12,8),m,[0,2,0]);b.scale.set(1.3,.7,.6);b.rotation.z=.25;g.add(b);
  const hd=mesh(new THREE.SphereGeometry(.45,10,8),m,[1.4,2.8,0]);hd.scale.set(1.6,.8,.8);g.add(hd);g.add(mesh(new THREE.ConeGeometry(.35,2.4,6),dk,[-1.9,1.8,0]).rotateZ(PI/2.1));const ls=[leg(.1,.3,1.6,.15),leg(.1,-.3,1.6,.15)];anim=t=>{ls[0].rotation.z=Math.sin(t*7)*.5;ls[1].rotation.z=-Math.sin(t*7)*.5;hd.rotation.y=Math.sin(t)*.3}}
 else if(type==='wyvern'||type==='flyer'){const b=mesh(new THREE.SphereGeometry(1,12,8),m,[0,0,0]);b.scale.set(1.8,.6,.6);g.add(b);g.add(mesh(new THREE.SphereGeometry(.45,10,8),m,[2,.4,0]));g.add(mesh(new THREE.ConeGeometry(.3,2.6,6),dk,[-2.4,0,0]).rotateZ(PI/2));
  const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute([.8,0,0,-.8,0,0,0,0,type==='flyer'?3:4.6,.8,0,0,0,0,type==='flyer'?3:4.6,1.6,0,3.2],3));wg.computeVertexNormals();const wm=std(col,{side:THREE.DoubleSide,flatShading:true});
  const l=new THREE.Mesh(wg,wm),r=new THREE.Mesh(wg,wm);r.scale.z=-1;g.add(l,r);anim=t=>{const f=Math.sin(t*(type==='flyer'?9:3.5))*.6;l.rotation.x=f;r.rotation.x=-f}}
 else if(type==='serpent'){const segs=[];for(let k=0;k<10;k++){const s=mesh(new THREE.SphereGeometry(.7-k*.04,10,8),k?m:dk,[-k*1.1,.7,0]);g.add(s);segs.push(s)}anim=t=>{segs.forEach((s,k)=>{s.position.z=Math.sin(t*2-k*.6)*.9;s.position.y=.7+Math.max(0,Math.sin(t*1.3-k*.4))*.5})}}
 else if(type==='blob'){const b=mesh(new THREE.SphereGeometry(1,16,12),m,[0,1,0]);g.add(b);[.35,-.35].forEach(z=>g.add(mesh(new THREE.SphereGeometry(.16,8,6),basicM('#111'),[.85,1.3,z],false)));anim=t=>{const k=1+Math.sin(t*3)*.08;b.scale.set(1/k,k,1/k)}}
 else if(type==='ray'){const b=mesh(new THREE.OctahedronGeometry(1,0),std(col,{flatShading:true,emissive:col,emissiveIntensity:.25}),[0,0,0]);b.scale.set(1.4,.18,2.2);g.add(b);g.add(mesh(new THREE.ConeGeometry(.08,2.6,4),dk,[-2.2,0,0]).rotateZ(PI/2));anim=t=>{b.scale.z=2.2+Math.sin(t*3)*.3;b.rotation.x=Math.sin(t*3)*.15}}
 else if(type==='jelly'){const b=mesh(new THREE.SphereGeometry(1.4,16,10,0,TAU,0,PI/2),std(col,{transparent:true,opacity:.6,emissive:col,emissiveIntensity:.6}),[0,0,0],false);g.add(b);for(let k=0;k<8;k++){const a=k/8*TAU;g.add(tube([[Math.cos(a),0,Math.sin(a)],[Math.cos(a)*.8,-1.5,Math.sin(a)*.8],[Math.cos(a)*1.1,-3,Math.sin(a)*1.1]],.04,glowM(col,1.2),10))}anim=t=>{b.scale.set(1+Math.sin(t*2)*.1,1-Math.sin(t*2)*.1,1+Math.sin(t*2)*.1)}}
 else if(type==='fish'){const b=mesh(new THREE.SphereGeometry(.6,10,8),m,[0,0,0]);b.scale.set(1.6,.7,.5);g.add(b);const tl=mesh(new THREE.ConeGeometry(.4,.8,4),dk,[-1.1,0,0]);tl.rotation.z=PI/2;g.add(tl);anim=t=>{tl.rotation.y=Math.sin(t*8)*.5}}
 else if(type==='golem'){g.add(mesh(new THREE.BoxGeometry(1.6,1.8,1.2),m,[0,1.6,0]),mesh(new THREE.BoxGeometry(.9,.9,.9),m,[.1,3,0]),mesh(new THREE.BoxGeometry(.5,1.6,.5),dk,[.8,1.2,.5]),mesh(new THREE.BoxGeometry(.5,1.6,.5),dk,[.8,1.2,-.5]),mesh(new THREE.BoxGeometry(1.2,.6,.9),dk,[0,.3,0]));if(o.kneel)g.rotation.z=-.3;
  g.add(mesh(new THREE.SphereGeometry(.12,8,6),glowM('#ffb347',3),[.55,3.1,.2],false),mesh(new THREE.SphereGeometry(.12,8,6),glowM('#ffb347',3),[.55,3.1,-.2],false));anim=t=>{}}
 g.traverse(c=>{if(c.isMesh)c.castShadow=true});return{g,anim}}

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
  hot(w,{id:'anexo',name:'Anexo de Pesquisa',at:anchor(A,0,10,0),cam:[10,10,22],info:{t:'Anexo de Pesquisa',sub:'Ciência estrangeira sob vigilância',cat:'Tecnologia',body:'<p>Laboratórios para cientistas de fora, que podem estudar amostras de Érebo sem pisar na ilha. Tudo o que entra passa pela Ponte-Selo; tudo o que sai é registrado. É aqui que a "energia anômala" da Elisita é medida pelos melhores equipamentos do mundo, e ninguém consegue explicá-la.</p>',rel:['elisita','chi']}})}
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

/* ================= O ELEVADOR (Poço Central) ================= */
const LAYER_Y=i=>-30-i*46;
EL.def('elevador',{title:'Poço Central',parent:'arcadia',kana:'ちゅうおうのいど',sub:'O elevador que desce a Érebo',desc:'Uma cabine blindada que desce pelo Poço Central até a Camada VI, parando nos postos avançados. Escolha uma parada embaixo e saia na camada. Abaixo da VI, só a pé.',lore:'pocos',seed:101,
build(w){const s=w.scene;s.background=C('#05060e');s.fog=new THREE.Fog('#05060e',40,160);w.min=10;w.max=60;w.home={p:[22,14,26],t:[0,4,0]};w.polar=[.15,PI*.85];w.bloom=1;
 s.add(new THREE.HemisphereLight(0x8090c0,0x201010,.5));const cl=new THREE.PointLight(0xbfe8ff,1.6,40,1.6);s.add(cl);
 // eixo com estratos coloridos
 const H=-LAYER_Y(6)+60;const geo=new THREE.CylinderGeometry(14,14,H,48,140,true);const p=geo.attributes.position,col=new Float32Array(p.count*3),cc=new THREE.Color();
 for(let i=0;i<p.count;i++){const y=p.getY(i)+(-H/2+10);const depth=-y;let li=Math.floor((depth-30+23)/46);li=clamp(li,-1,6);cc.set(li<0?'#6a5a48':EL.LAYERS[li].side);cc.multiplyScalar(.7+.5*vn(p.getX(i)*.3+y*.05,p.getZ(i)*.3));const r=1+(vn(y*.3,Math.atan2(p.getZ(i),p.getX(i))*3)-.5)*.12;p.setX(i,p.getX(i)*r);p.setZ(i,p.getZ(i)*r);col.set([cc.r,cc.g,cc.b],i*3)}
 geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.computeVertexNormals();const shaft=mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.BackSide,roughness:1,flatShading:true}),[0,-H/2+10,0],false);s.add(shaft);
 // trilhos e a cabine
 const rail=std('#9aa2b2',{metalness:.5,roughness:.35});[0,1,2,3].forEach(k=>{const a=k/4*TAU+PI/4;s.add(mesh(new THREE.BoxGeometry(.5,H,.5),rail,[Math.cos(a)*3.6,-H/2+10,Math.sin(a)*3.6],false))});
 const cab=group(s,[0,0,0]);const cm=std('#dfe6ee',{metalness:.45,roughness:.3});cab.add(mesh(new THREE.CylinderGeometry(3,3,.6,20),cm,[0,0,0]),mesh(new THREE.CylinderGeometry(3,3,.6,20),cm,[0,6,0]));
 for(let k=0;k<6;k++){const a=k/6*TAU;cab.add(mesh(new THREE.BoxGeometry(.25,6,.25),cm,[Math.cos(a)*2.9,3,Math.sin(a)*2.9]))}cab.add(mesh(new THREE.CylinderGeometry(2.9,2.9,5.4,20,1,true),new THREE.MeshStandardMaterial({color:'#bfe8ff',transparent:true,opacity:.18,side:THREE.DoubleSide,roughness:.05}),[0,3,0],false));
 cab.add(mesh(new THREE.TorusGeometry(3,.12,6,40).rotateX(PI/2),glowM('#7fd8ff',2),[0,.35,0],false));w.cabPeople=walkers(cab,4,i=>({c:[0,0],r:1.2,a:i*PI/2,s:.0001,y:.3}));w.cab=cab;
 // paradas
 w.stops=[{y:0,n:'Superfície',d:'Nova Arcádia'}];EL.LAYERS.slice(0,6).forEach((d,i)=>w.stops.push({y:LAYER_Y(i),n:'Camada '+d.n,d:d.name+' · '+d.post,i}));
 w.stops.forEach((st,k)=>{const g=group(s,[0,st.y,0]);g.add(mesh(new THREE.RingGeometry(4,10,40).rotateX(-PI/2),std('#5a5f6a',{side:THREE.DoubleSide}),[0,-.3,0]));const ring=new THREE.Mesh(new THREE.TorusGeometry(10,.25,8,60),glowM(k?EL.LAYERS[k-1].A[1]:'#ffd27f',2));ring.rotation.x=PI/2;g.add(ring);
  const tx=canvasTex(512,160,(c,W,Hh)=>{c.fillStyle='rgba(6,10,30,.85)';c.fillRect(0,0,W,Hh);c.strokeStyle='#e2c07a';c.lineWidth=4;c.strokeRect(6,6,W-12,Hh-12);c.fillStyle='#e2c07a';c.font='700 30px Figtree';c.fillText(st.n.toUpperCase(),28,58);c.fillStyle='#fff';c.font='400 34px Marcellus';c.fillText(st.d,28,112)});
  const sign=mesh(new THREE.PlaneGeometry(9,2.8),new THREE.MeshBasicMaterial({map:tx,transparent:true,side:THREE.DoubleSide}),[-7.5,4,-6],false);sign.lookAt(0,4,0);g.add(sign);
  if(k){const lc=C(EL.LAYERS[k-1].A[1]);g.add(pts(120,()=>{const a=rnd()*TAU,d=rr(10,13.5);return[Math.cos(a)*d,rr(-6,10),Math.sin(a)*d,'#'+lc.getHexString()]},1.4,{opacity:.7}));
   const pl=new THREE.PointLight(lc,1.2,40,1.8);pl.position.y=4;g.add(pl);
   door(w,'camada'+(k-1),anchor(g,7,7,7),{name:'Camada '+EL.LAYERS[k-1].n,verb:'Sair na',show:()=>Math.abs(w.cy-st.y)<1&&!w.moving})}});
 door(w,'arcadia',anchor(s,7,7,7),{name:'Nova Arcádia',verb:'Sair em',show:()=>Math.abs(w.cy)<1&&!w.moving});
 hot(w,{id:'poco',name:'O Poço Central',at:anchor(cab,0,8.5,0),cam:[16,6,20],lore:'pocos',nofly:true});
 w.cy=0;w.ty=0;w.moving=false;
 const goStop=k=>{w.ty=w.stops[k].y;w.moving=true;closePanel();Object.values(cur.actEls).forEach(b=>b.classList.remove('on'));if(cur.actEls['s'+k])cur.actEls['s'+k].classList.add('on')};
 w.acts=[{text:'Parar em:'},...w.stops.map((st,k)=>({id:'s'+k,l:k?EL.LAYERS[k-1].n:'Topo',f:()=>goStop(k)})),{l:'Ver o corte de Érebo',icon:'map',f:()=>go('erebo')}];
 w.enter=o=>{const k=o&&o.stop!=null?o.stop:0;w.cy=w.ty=w.stops[k].y;w.moving=false;w.cab.position.y=w.cy;camera.position.y+=w.cy;controls.target.y+=w.cy;if(fly){fly.p1.y+=w.cy;fly.t1.y+=w.cy;fly.p0.y+=w.cy;fly.t0.y+=w.cy}};
 w.update=(dt,now)=>{w.cabPeople.update(now);const prev=w.cy;const d=w.ty-w.cy;if(Math.abs(d)>.02){w.cy+=clamp(d*1.2,-26,26)*dt+Math.sign(d)*Math.min(Math.abs(d),dt*3)}else if(w.moving){w.cy=w.ty;w.moving=false;const st=w.stops.find(x=>x.y===w.ty);if(st&&st.i!=null)showInfo('camada'+st.i)}
  const dy=w.cy-prev;w.cab.position.y=w.cy;camera.position.y+=dy;controls.target.y+=dy;if(fly){fly.p1.y+=dy;fly.t1.y+=dy};cl.position.set(0,w.cy+4,0)};
}});

/* ================= ÉREBO: o corte ================= */
EL.def('erebo',{title:'Érebo',parent:'elevador',kana:'エレボス',sub:'O mundo oco · sete camadas',desc:'O corte das sete camadas sob a ilha, iluminadas pelo Coração Cristalino. Clique em uma camada para explorá-la de perto. A linha laranja é o Poço Central; a coluna branca, uma Lança de Luz.',lore:'erebo',seed:111,
build(w){const s=w.scene;s.background=C('#050816');s.fog=new THREE.FogExp2('#050816',.0028);w.min=20;w.max=420;w.home={p:[175,-10,195],t:[0,-60,0]};w.polar=[.1,PI*.85];w.bloom=1.05;
 s.add(new THREE.AmbientLight(0x6070a0,.55));const hl=new THREE.DirectionalLight(0xbfd7ff,.8);hl.position.set(80,60,100);s.add(hl);
 const coreL=new THREE.PointLight(0xdff6ff,2.2,260,1.6);s.add(coreL);w.layers=[];w.gap=21;w.split=true;
 const hp=side=>{const a=(rnd()+side)*PI,r=Math.sqrt(rnd())*31+1.5;return[r*Math.cos(a),-r*Math.sin(a)]};
 const surf=group(s);surf.add(mesh(new THREE.CylinderGeometry(36,36,3,72),std('#3f6b3a'),null,false));surf.add(inst(new THREE.ConeGeometry(1,1,6),std('#2e6b3f',{flatShading:true}),90,o=>{const[x,z]=hp(Math.round(rnd()));o.position.set(x,2.6,z);o.scale.set(1.2,3.5,1.2)}));surf.add(mesh(new THREE.CylinderGeometry(5,7,4,32),std('#cfd2d6'),[0,3,0]));w.surf=surf;
 EL.LAYERS.forEach((d,i)=>{const lg=group(s);const side=std(d.side,{roughness:.95,emissive:d.side,emissiveIntensity:0});lg.add(mesh(new THREE.CylinderGeometry(36,36,5,72),side,null,false));
  [d.A,d.B].forEach((b,k)=>{const c=new THREE.Mesh(new THREE.CircleGeometry(35.8,64,k*PI,PI),std(b[1],{roughness:.9}));c.rotation.x=-PI/2;c.position.y=2.52;c.receiveShadow=true;lg.add(c)});
  const top=group(lg,[0,2.5,0]);biome(i,top,hp,1,w);pick(w,lg,'go-camada'+i);w.layers.push({g:lg,side});
  door(w,'camada'+i,anchor(lg,37,4,0),{name:d.n+' · '+d.name,verb:'Explorar'})});
 const core=new THREE.Mesh(new THREE.IcosahedronGeometry(8,1),new THREE.MeshStandardMaterial({color:'#ffffff',emissive:'#c9f2ff',emissiveIntensity:2.4,roughness:.1,flatShading:true}));s.add(core);w.core=core;
 const lance=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,1,16,1,true),addM('#e8fbff',.42));lance.geometry.translate(0,.5,0);s.add(lance);
 const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,1,12),glowM('#ff9461',2.2));shaft.geometry.translate(0,-.5,0);s.add(shaft);
 const motes=pts(600,()=>[rr(-60,60),rr(-140,20),rr(-60,60),rnd()<.5?'#7fd8ff':'#ffd2a8'],.7,{opacity:.5});s.add(motes);
 hot(w,{id:'core',name:'Coração Cristalino',at:anchor(core,0,10,0),cam:[30,6,40],info:{t:'Coração Cristalino',sub:'O sol de Érebo',cat:'Érebo',body:'<p>Um núcleo de cristal no fundo de tudo, que pulsa como um sol interno. A luz sobe pelas <b>Lanças de Luz</b>, colunas de cristal que atravessam as camadas. O dia e a noite de Érebo seguem esses pulsos.</p>',rel:['erebo','camada6']}});
 w.acts=[{id:'split',l:'Juntar camadas',pressed:true,f:b=>{w.split=!w.split;b.setAttribute('aria-pressed',w.split);b.querySelector('span').textContent=w.split?'Juntar camadas':'Separar camadas'}},{l:'Classes de criaturas',f:()=>showInfo('erebo')},{l:'Vista geral',icon:'map',f:goHome},{l:'Voltar ao elevador',icon:'up',f:()=>go('elevador')}];
 w.update=(dt,now)=>{const tg=w.split?21:9;w.gap+=(tg-w.gap)*Math.min(1,dt*3.2);surf.position.y=w.gap+1;
  w.layers.forEach((l,i)=>{l.g.position.y=-i*w.gap;const on=hoverId==='go-camada'+i;l.side.emissiveIntensity+=((on?.35:0)-l.side.emissiveIntensity)*.15});
  const coreY=-6*w.gap-14;core.position.y=coreY;core.rotation.y+=dt*.25;core.rotation.x+=dt*.1;core.material.emissiveIntensity=2.2+.6*Math.sin(now*1.4);coreL.position.set(0,coreY,0);
  lance.position.set(-9,coreY,8);lance.scale.y=-coreY+2;shaft.position.set(5,surf.position.y+4,9);shaft.scale.y=surf.position.y+4-(-5*w.gap+3);
  if(w.flames)w.flames.forEach((f,k)=>{f.scale.set(1+.15*Math.sin(now*9+k),1+.35*Math.sin(now*13+k*2),1)});if(w.float)w.float.forEach((r,k)=>{r.position.y+=Math.sin(now*.8+k)*.01});motes.rotation.y+=dt*.02};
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
const CLS={I:1,II:1.5,III:2.2,IV:3,V:4,'V?':3};
EL.LAYERS.forEach((d,i)=>{
EL.def('camada'+i,{title:'Camada '+d.n+': '+d.name,short:'Camada '+d.n,parent:'erebo',kana:'だい'+['いち','に','さん','よん','ご','ろく','なな'][i]+'そう',sub:d.depth+' de profundidade',desc:`À esquerda, ${d.A[0]}; à direita, ${d.B[0]}. Posto avançado: ${d.post}. Inspiração: ${d.insp}.`,lore:'camada'+i,seed:200+i,
build(w){const s=w.scene;const sky=d.sky;s.background=C(sky[0]);s.fog=new THREE.Fog(sky[0],70,230);w.min=16;w.max=120;w.home={p:[0,48,96],t:[0,6,0]};w.polar=[.2,PI*.47];w.bloom=.8;w.bound=[0,0,40];
 s.add(new THREE.HemisphereLight(C(sky[1]),C(sky[0]),.85));const dl=new THREE.DirectionalLight(C(sky[1]),.8);dl.position.set(-30,80,20);dl.castShadow=true;dl.shadow.mapSize.set(1024,1024);Object.assign(dl.shadow.camera,{left:-60,right:60,top:60,bottom:-60});s.add(dl);
 // chão dividido entre os dois biomas
 groundDisc(s,64,d.A[1],d.B[1],{f:.05,col:(c,x,z)=>{c.set(x<0?d.A[1]:d.B[1]).multiplyScalar(.75+.4*fbm(x*.1,z*.1,3));const e=Math.abs(x);if(e<4)c.lerp(C(d.side),1-e/4)},h:(x,z)=>(fbm(x*.06,z*.06,3)-.5)*2+sstep(52,64,Math.hypot(x,z))*12});
 // teto da caverna com estalactites e a Lança de Luz
 const roof=new THREE.Mesh(new THREE.SphereGeometry(110,40,16,0,TAU,0,PI/2),std(d.side,{side:THREE.BackSide,roughness:1,flatShading:true}));roof.position.y=-10;roof.scale.y=.75;s.add(roof);
 s.add(inst(new THREE.ConeGeometry(1,1,6),std(d.side,{flatShading:true}),90,(o,j)=>{const a=rnd()*TAU,r=rr(20,95),h=rr(6,22);o.position.set(Math.cos(a)*r,70-r*.35-h/2,Math.sin(a)*r);o.rotation.x=PI;o.scale.set(rr(1.5,4),h,rr(1.5,4))},false));
 const lance=new THREE.Mesh(new THREE.CylinderGeometry(3,4,120,24,1,true),addM(C(sky[1]),.22,{side:THREE.DoubleSide}));lance.position.set(-24,40,-46);s.add(lance);const ll=new THREE.PointLight(C(sky[1]),1.6,140,1.4);ll.position.set(-24,30,-40);s.add(ll);w.ll=ll;
 const motes=pts(500,()=>[rr(-70,70),rr(2,50),rr(-70,70),sky[1]],.9,{opacity:.6});s.add(motes);w.motes=motes;
 // biomas
 const R=50,hp=side=>{const a=rnd()*PI+side*PI+PI/2,r=Math.sqrt(rnd())*(R-6)+5;return[Math.cos(a)*r,Math.sin(a)*r]};w.k=1.5;
 const t=group(s);biome(i,t,hp,1.5,w);
 // Camada VII: o Coração e o campo de flores
 if(i===6){const core=new THREE.Mesh(new THREE.IcosahedronGeometry(14,1),new THREE.MeshStandardMaterial({color:'#fff',emissive:'#c9f2ff',emissiveIntensity:2.4,flatShading:true}));core.position.set(0,64,-30);s.add(core);w.core=core}
 // posto avançado
 if(i<6){const p=group(s,[6,0,30],-.3);p.add(mesh(new THREE.BoxGeometry(8,4,6),std('#6f7684'),[0,2,0]),mesh(new THREE.CylinderGeometry(1.2,1.4,9,8),std('#8a919c'),[3.6,4.5,-2.4]));const lm=winMat('#ffe7a8','#ffd27f',2);lm.userData.k=1;p.add(mesh(new THREE.BoxGeometry(5,1,.2),lm,[0,2.4,3.05],false));lm.emissiveIntensity=2;
  p.add(mesh(new THREE.CylinderGeometry(.06,.06,5,6),std('#888'),[-3,6.5,0]));p.add(mesh(new THREE.PlaneGeometry(2,1.2),std('#e2c07a',{side:THREE.DoubleSide}),[-2,8.4,0],false));{const pl=new THREE.PointLight(0xffd27f,1,20);pl.position.set(0,6,4);p.add(pl)}
  pick(w,p,'posto');hot(w,{id:'posto',name:d.post,at:anchor(p,0,11,0),cam:[8,6,14],info:{t:d.post,sub:'Posto avançado da Camada '+d.n,cat:'Érebo',body:`<p>Base de apoio para expedições: alojamento, enfermaria, rádio por cabo até a superfície e um depósito de suprimentos que a ilha, curiosamente, nunca deixa estragar.</p><p>${i===5?'O <b>Forte Brasa</b> é o último posto: abaixo dele não há elevador e ninguém garante o resgate.':'O elevador do Poço Central para aqui. A Licença de Descida é conferida na saída.'}</p>`,rel:['erebo','ascensao']}})}
 // criaturas
 w.cr=[];d.cr.forEach((c,j)=>{const[n,cl,desc,type,col]=c;const side=j%2;const air=type==='wyvern'||type==='flyer'||type==='ray'||type==='jelly';const cr=creature(type,col,{kneel:n==='O Ajoelhado'});const sc=CLS[cl]||1;cr.g.scale.setScalar(sc*(air?1.3:1));s.add(cr.g);
  const[x,z]=hp(side);cr.c=[x*.7,z*.7];cr.r=air?rr(16,26):rr(3,8);cr.air=air;cr.sp=air?rr(.12,.2):rr(.08,.16);cr.ph=rnd()*TAU;cr.y=air?rr(22,34):(type==='fish'?2:(i===3&&side===0?1.2:0));if(n==='O Ajoelhado'||n==='Vigias de Pedra'){cr.r=0;cr.c=[-14+j*4,26]}
  w.cr.push(cr);pick(w,cr.g,'cr'+j);hot(w,{id:'cr'+j,name:n,at:anchor(cr.g,0,air?3:4.6,0),cam:[8*sc,5*sc,12*sc],nofly:false,info:{t:n,sub:'Classe '+cl+' · '+(side?d.B[0]:d.A[0]),cat:'Érebo',body:`<p>${desc}</p><table><tr><th>Classe</th><th>Quem enfrenta</th></tr><tr><td>I · Fauna</td><td>Civil treinado</td></tr><tr><td>II · Predador</td><td>Grau Caule em diante</td></tr><tr><td>III · Dominante</td><td>Esquadrões, Grau Copa+</td></tr><tr><td>IV · Calamidade</td><td>Capitães, heróis de elite</td></tr><tr><td>V · Ancião</td><td>Guardiões ou vários Generais</td></tr></table><p class="mute">Lembre: em Érebo, usar o mesmo truque duas vezes contra a mesma espécie é pedir para morrer.</p>`,rel:['camada'+i,'erebo']}})});
 hot(w,{id:'bA',name:d.A[0],at:[-30,14,0],cam:[-10,16,40],info:{t:d.A[0],sub:'Camada '+d.n+' · '+d.name,cat:'Érebo',body:`<p>${d.A[2]}</p>`,rel:['camada'+i]}});
 hot(w,{id:'bB',name:d.B[0],at:[30,14,0],cam:[10,16,40],info:{t:d.B[0],sub:'Camada '+d.n+' · '+d.name,cat:'Érebo',body:`<p>${d.B[2]}</p>`,rel:['camada'+i]}});
 if(i===6)hot(w,{id:'amago',name:'O Coração Cristalino',at:[0,80,-30],cam:[0,-20,60],info:{t:'O Âmago',sub:'Ninguém voltou com relatos completos',cat:'Érebo',body:'<p>Todos os biomas de cima misturados e mudando de lugar, e sob o Coração Cristalino um campo calmo de flores luminosas, sem vento e sem medo.</p><p>Deixe em aberto para um grande arco: a mente da Mãe-Ilha, o destino dos Primeiros e a origem das individualidades. O sétimo assento de Guardião, o do Âmago, foi ocupado uma única vez, no século XIX.</p>',rel:['primeiros','guardioes','ganchos']}});
 // portas
 if(i<6)door(w,'elevador',[18,8,30],{name:'Poço Central',verb:'Voltar ao',opt:{stop:i+1}});
 if(i<6)door(w,'camada'+(i+1),[0,6,-44],{name:'Camada '+EL.LAYERS[i+1].n,verb:'Descer à'});
 if(i>0)door(w,'camada'+(i-1),[-44,10,24],{name:'Camada '+EL.LAYERS[i-1].n,verb:'Subir à'});
 w.acts=[{l:'Vista geral',icon:'map',f:goHome},{l:d.A[0],f:()=>selectHot('bA')},{l:d.B[0],f:()=>selectHot('bB')},{l:'Ver o corte de Érebo',icon:'up',f:()=>go('erebo')}];
 w.update=(dt,now)=>{w.cr.forEach((c,j)=>{c.anim(now+j);if(c.r){const a=now*c.sp+c.ph;c.g.position.set(c.c[0]+Math.cos(a)*c.r,c.y+(c.air?Math.sin(now+j)*2:0),c.c[1]+Math.sin(a)*c.r);c.g.rotation.y=-a-PI/2}else{c.g.position.set(c.c[0],0,c.c[1]);c.g.rotation.y=PI/2}});
  w.motes.rotation.y+=dt*.02;w.ll.intensity=1.4+Math.sin(now*.7)*.4;if(w.flames)w.flames.forEach((f,k)=>f.scale.set(1+.15*Math.sin(now*9+k),1+.35*Math.sin(now*13+k*2),1));if(w.float)w.float.forEach((r,k)=>r.position.y+=Math.sin(now*.8+k)*.015);if(w.core){w.core.rotation.y+=dt*.2;w.core.material.emissiveIntensity=2.2+.6*Math.sin(now*1.4)}};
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
