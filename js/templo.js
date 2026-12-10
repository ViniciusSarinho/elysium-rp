/* o pátio do Templo do Ciclo: o mesmo nas duas cenas (no Templo, cada parte tem explicação; na Vila, tudo leva ao Templo) */
function stTemplo(w,s,o={}){const HOT=o.lite?(()=>({})):hot,PICK=o.lite?((w,g)=>pick(w,g,"go-santuario")):pick;
 const stoneC=std('#a29d94',{roughness:.9,flatShading:true}),stoneD=std('#7d786f',{roughness:.95,flatShading:true}),woodD=std('#5a3a28',{roughness:.85}),tile=std('#2f3440',{flatShading:true,roughness:.7});
 // caminho de pedra
 s.add(inst(new THREE.BoxGeometry(1,1,1),std('#ffffff',{roughness:.95}),44,(o,i)=>{const z=44-i*1.15;o.position.set(rr(-.15,.15),.06,z);o.scale.set(rr(3.2,4),.12,1);o.rotation.y=rr(-.05,.05);return any(['#b5afa4','#a8a296','#c2bcb0'])}));
 // a Árvore-Avó
 const bark=std('#5a4232',{roughness:.95});const T=group(s,[0,0,-26]);T.add(mesh(new THREE.CylinderGeometry(5.5,9.5,40,16),bark,[0,20,0]));
 for(let k=0;k<11;k++){const a=k/11*TAU+.2,L=rr(18,26);T.add(tube([[Math.cos(a)*5,7,Math.sin(a)*5],[Math.cos(a)*11,2.5,Math.sin(a)*11],[Math.cos(a)*L*.75,.3,Math.sin(a)*L*.75],[Math.cos(a+.1)*L,-.6,Math.sin(a+.1)*L]],rr(1.2,1.8),bark,28))}
 for(let k=0;k<8;k++){const a=k/8*TAU+.3;T.add(tube([[0,32,0],[Math.cos(a)*10,40,Math.sin(a)*10],[Math.cos(a)*19,44,Math.sin(a)*19]],1.3,bark,16))}
 [[0,54,0,16],[14,47,5,11],[-13,48,-4,12],[4,60,-6,11],[-8,45,12,10],[10,51,-12,10],[-15,53,8,9],[16,44,-8,9],[0,46,15,10]].forEach(([a,b,c,r],k)=>T.add(mesh(new THREE.IcosahedronGeometry(r,1),std(['#2f6b52','#3a7a5a','#2a5f48'][k%3],{flatShading:true}),[a,b,c])));
 const oldT=[...T.children];// a árvore de código; sai quando a do Blender chega
 {const rope=new THREE.Mesh(new THREE.TorusGeometry(7.4,.6,10,64),std('#d9c27a',{roughness:.9}));rope.rotation.x=PI/2;rope.position.y=11;T.add(rope);
  for(let k=0;k<14;k++){const a=k/14*TAU;const sd=mesh(new THREE.PlaneGeometry(.7,1.8),std('#f4f1ea',{side:THREE.DoubleSide,emissive:'#ffffff',emissiveIntensity:.15}),[Math.cos(a)*7.6,9.6,Math.sin(a)*7.6],false);sd.rotation.y=-a+PI/2;T.add(sd)}}
 T.add(pts(260,()=>{const a=rnd()*TAU,d=rr(4,20);return[Math.cos(a)*d,rr(36,58),Math.sin(a)*d,any(['#ffd27f','#ffe9a8','#9fe6ff'])]},1.8,{opacity:.95}));
 T.add(pts(120,()=>{const a=rnd()*TAU,y=rr(2,30),r=9.5-y*.1;return[Math.cos(a)*r,y,Math.sin(a)*r,'#7fffb0']},.9,{opacity:.8}));
 PICK(w,T,'arvore');HOT(w,{id:'arvore',name:'Árvore-Avó',at:anchor(T,0,64,0),cam:[34,-14,60],lore:'ciclo'});
 vlGLB('templo_arvore').then(G=>{if(!G.templo_tronco)return;oldT.forEach(o=>T.remove(o));w.picks=w.picks.filter(m=>!oldT.includes(m));const a1=G.templo_tronco.clone(),a2=G.templo_copa.clone();T.add(a1,a2);PICK(w,a1,'arvore');PICK(w,a2,'arvore')}).catch(e=>console.warn('árvore do templo do Blender não carregou',e));
 w.leaves=pts(220,()=>[rr(-26,26),rr(0,46),rr(-46,6),any(['#e7a6c2','#9fd88a','#ffd27f'])],1.1,{opacity:.85});s.add(w.leaves);
 // os sete Assentos dos Guardiões, em arco entre as raízes
 w.seat=[];w.seatPos=[];SEATS.forEach(([n,c],k)=>{const a=PI*.16+k*(PI*.68)/6,r=17,x=Math.cos(a)*r,z=-26+Math.sin(a)*r;const sg=group(s,[x,0,z]);sg.lookAt(0,0,8);w.seatPos.push(V(x,0,z));
  sg.add(mesh(new THREE.CylinderGeometry(2.2,2.5,.6,8),stoneD,[0,.3,0]),mesh(new THREE.BoxGeometry(2.6,1.2,2),stoneC,[0,1.2,.2]),mesh(new THREE.BoxGeometry(2.8,5.2,.9),stoneC,[0,3.2,-.9]),mesh(new THREE.ConeGeometry(1.6,1.2,4).rotateY(PI/4),stoneD,[0,6.3,-.9]));
  if(k===3)sg.add(mesh(new THREE.BoxGeometry(2.4,.2,.95),std('#c8a670',{metalness:.8,roughness:.3}),[0,5,-.9]));
  const em=new THREE.MeshStandardMaterial({color:'#222',emissive:c,emissiveIntensity:0});sg.add(mesh(new THREE.CircleGeometry(.7,32),em,[0,4,-.44],false));sg.add(mesh(new THREE.TorusGeometry(.78,.08,6,32),std(c,{metalness:.4}),[0,4,-.42],false));
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.5,1.3,40,16,1,true),addM(c,0,{side:THREE.DoubleSide}));beam.position.y=21;sg.add(beam);w.seat.push({em,beam,g:sg});PICK(w,sg,'seat'+k);
  HOT(w,{id:'seat'+k,name:'Assento '+ART[k]+' '+n,at:anchor(sg,0,7.6,0),cam:[x*.25,7,17],show:()=>!!selId&&(selId==='assentos'||selId.startsWith('seat')),f:()=>{const on=EL.occ[k];showInfo({t:'Assento '+ART[k]+' '+n,sub:on?'Ocupado':'Vago',cat:'Os sete Assentos',body:`<p>${SEATINFO[k]}</p><p class="mute">${on?'A pedra acende com a cor do assento enquanto o Guardião vive.':'Sem Guardião, a pedra fica apagada até a ilha escolher alguém.'}</p>`,rel:['guardioes','chamado'],acts:[{l:on?'Marcar como vago':'Marcar como ocupado',f:()=>{EL.occ[k]=!EL.occ[k];EL.saveOcc();selectHot('seat'+k)}}]})}})});
 // a pedra que explica os assentos
 {const g=group(s,[-8,0,2],.35);g.add(mesh(new THREE.BoxGeometry(5.6,.6,1.8),stoneD,[0,.3,0]));const tx=steleTex('OS SETE ASSENTOS',SEATS.map(([n,c],k)=>({t:'Assento '+ART[k]+' '+n,c})),{gap:62});
  g.add(mesh(new THREE.BoxGeometry(4.6,6,.7),stoneC,[0,3.6,0]));g.add(mesh(new THREE.PlaneGeometry(4.2,5.4),new THREE.MeshStandardMaterial({map:tx,roughness:.9}),[0,3.7,.36],false));PICK(w,g,'assentos');
  HOT(w,{id:'assentos',name:'Os sete Assentos',at:[0,8,-14],cam:[20,26,52],f:()=>showInfo({t:'Os sete Assentos',sub:'Os lugares dos Guardiões, entre as raízes',cat:'Religião',body:'<p>Sete pedras em arco entre as raízes da Árvore-Avó, uma para cada Face. A pedra acende com a cor do assento enquanto o seu Guardião vive; sem Guardião, fica apagada até a ilha escolher alguém. A Pedra dos Assentos, ao lado, traz os sete nomes gravados.</p><p class="mute">Escolha um assento abaixo para ver de perto.</p>',rel:['guardioes','chamado'],acts:SEATS.map(([n],k)=>({l:n+(EL.occ[k]?' ●':''),f:()=>selectHot('seat'+k)}))})})}
 // Pavilhão do Sopro e a Pedra do Sopro
 {const P=group(s,[0,0,10]);[[-4.6,-4.6],[4.6,-4.6],[-4.6,4.6],[4.6,4.6]].forEach(([x,z])=>P.add(mesh(new THREE.CylinderGeometry(.35,.42,6.4,10),std('#8a2f2a',{roughness:.7}),[x,3.2,z])));
  // telhado curvo de dois andares, com as pontas viradas para cima
  P.add(mesh(new THREE.BoxGeometry(11,.5,11),woodD,[0,6.6,0]));const tileD=tile.clone();tileD.side=THREE.DoubleSide;
  P.add(mesh(tpRoof(7.6,2.7,1.1),tileD,[0,6.85,0]),mesh(new THREE.BoxGeometry(4.6,1.3,4.6),woodD,[0,9.5,0]),mesh(new THREE.BoxGeometry(4.9,.25,4.9),std('#8a2f2a',{roughness:.7}),[0,10.1,0]),mesh(tpRoof(4.3,2.5,.7),tileD,[0,10.2,0]));
  P.add(mesh(new THREE.CylinderGeometry(.22,.22,1.4,8),std('#c8a670',{metalness:.6}),[0,13.1,0]),mesh(new THREE.SphereGeometry(.34,12,8),std('#c8a670',{metalness:.6,roughness:.35}),[0,13.9,0]));
  // lanternas penduradas nos quatro cantos do beiral
  {const hm=winMat('#fff1cf','#ffc46b',2.2);hm.userData.k=1.6;w.win.push(hm);[[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([a,b])=>{const x=a*6.7,z=b*6.7;P.add(mesh(new THREE.CylinderGeometry(.02,.02,.9,4),woodD,[x,7.25,z],false),mesh(new THREE.CylinderGeometry(.28,.28,.62,8),hm,[x,6.75,z],false),mesh(new THREE.CylinderGeometry(.32,.32,.08,8),woodD,[x,7.08,z],false),mesh(new THREE.CylinderGeometry(.32,.32,.08,8),woodD,[x,6.42,z],false))})}
  P.add(mesh(new THREE.CylinderGeometry(6.6,7,.5,24),std('#b5afa4'),[0,.25,0]));
  const pd=group(P);pd.add(mesh(new THREE.CylinderGeometry(2.6,3,1,9),stoneC,[0,1,0]));const rune=new THREE.Mesh(new THREE.TorusGeometry(3.6,.12,6,64),glowM('#7fd8ff',1.6));rune.rotation.x=-PI/2;rune.position.y=.55;pd.add(rune);w.rune=rune;
  w.baby=mesh(new THREE.SphereGeometry(.27,14,10),std('#f1e6d6',{emissive:'#fff2c0',emissiveIntensity:0}),[0,1.75,0]);w.baby.scale.set(1.5,.8,.8);w.baby.visible=false;s.add(w.baby);
  PICK(w,P,'pedra');HOT(w,{id:'pedra',name:'Pavilhão do Sopro',at:anchor(P,0,15,0),cam:[10,1,14],near:200,lore:'primeiro-sopro'})}
 // Bacia do Orvalho
 {const g=group(s,[-9,0,22]);g.add(mesh(new THREE.CylinderGeometry(1.6,1.3,1.4,12),stoneC,[0,.7,0]));const wt=new THREE.Mesh(new THREE.CircleGeometry(1.35,24),waterMat('#3fa6c8'));wt.rotation.x=-PI/2;wt.position.y=1.42;g.add(wt);w.water.push(wt.material);
  const sp=tube([[2.6,2.6,0],[1.6,2.4,0],[.6,1.9,0]],.12,std('#7a9a4a'),10);g.add(sp);g.add(mesh(new THREE.CylinderGeometry(.14,.14,2.6,6),std('#7a9a4a'),[2.6,1.3,0]));w.drip=pts(12,()=>[.6,rr(1.4,1.9),0,'#cfefff'],.6,{opacity:.9});g.add(w.drip);w.basin=g;PICK(w,g,'bacia');
  HOT(w,{id:'bacia',name:'Bacia do Orvalho',at:anchor(g,0,4.4,0),cam:[6,5,9],near:70,info:{t:'Bacia do Orvalho',sub:'A água das folhas da Árvore-Avó',cat:'Religião',body:'<p>Uma bacia de pedra que recebe, por um cano de bambu, a água que escorre das folhas da Árvore-Avó. Quem entra no templo lava as mãos aqui. No Primeiro Sopro, o Ouvinte molha os pés do bebê com essa água antes de deitá-lo na pedra.</p>',rel:['primeiro-sopro','templo']}})}
 // lanternas de pedra ao longo do caminho
 const lantM=winMat('#fff1cf','#ffc46b',2.2);lantM.userData.k=1.6;w.win.push(lantM);[20,27,34].forEach(z=>[-4.4,4.4].forEach(x=>{const l=group(s,[x,0,z]);l.add(mesh(new THREE.CylinderGeometry(.3,.45,1.6,8),stoneC,[0,.8,0]),mesh(new THREE.BoxGeometry(1.1,.9,1.1),lantM,[0,2,0],false),mesh(new THREE.ConeGeometry(1,.7,4).rotateY(PI/4),stoneD,[0,2.8,0]))}));
 // Portal da Espiral e a Pedra dos Tabus
 {const p=group(s,[0,0,42]);const st=std('#d9d4c7',{roughness:.7});p.add(mesh(new THREE.CylinderGeometry(.8,1,12,16),st,[-7,6,0]),mesh(new THREE.CylinderGeometry(.8,1,12,16),st,[7,6,0]),mesh(new THREE.BoxGeometry(19,1.2,1.6),st,[0,12.4,0]),mesh(new THREE.BoxGeometry(16,.8,1.2),st,[0,10.2,0]));
  const sp=spiralGlyph(2.2,glowM('#7fd8ff',2.4),.13);sp.position.y=6.6;p.add(sp);w.spiral=sp;PICK(w,p,'portal');HOT(w,{id:'portal',name:'Portal da Espiral',at:anchor(p,0,15,0),cam:[0,4,24],near:240,lore:'simbolos'})}
 {const g=group(s,[10,0,38],-.5);g.add(mesh(new THREE.BoxGeometry(3.4,4.6,.7),stoneC,[0,2.3,0]));g.add(mesh(new THREE.PlaneGeometry(3,4.1),new THREE.MeshStandardMaterial({map:steleTex('O QUE NUNCA SE FAZ',['Queimar um corpo','Caçar na Lua Azul','Dar rosto à Mãe-Ilha','Levar terra do templo','Gritar no Poço'],{gap:84}),roughness:.9}),[0,2.4,.36],false));
  PICK(w,g,'tabus');HOT(w,{id:'tabus',name:'Pedra dos Tabus',at:anchor(g,0,6.2,0),cam:[-4,0,8],near:70,lore:'tabus'})}
 // Muro dos Chegados: pedras de muitas terras assentadas a seco num arco raso, sob um telhadinho de cedro, com corda de papéis, nichos acesos e a tigela das pedras da ilha
 {const m=group(s,[-27,0,10],.9),R=14,A0=.6,H=3.1,PAL=['#9c8a74','#5e6268','#b8b2a6','#a07264','#66786c','#7a5e50','#525c70','#b9a27a','#767670','#8c9884','#8e7c88','#a8955f','#4c4a46','#c2b8a4'],P=(a,r,y)=>[Math.sin(a)*r,y,R-Math.cos(a)*r],ST=[],GL=[];
  // pedras em fiadas: cada uma de uma terra, largura e cor próprias
  for(let row=0,y=0;row<6;row++){const h=rr(.42,.58);let a=-A0+(row%2?.03:0);while(a<A0){const wd=rr(.55,1.15),da=wd/R;if(a+da>A0+.01)break;const glow=Math.random()<.035&&row>0&&row<5;(glow?GL:ST).push([a+da/2,y+h/2,wd-.06,h-.05,rr(.75,.95),any(PAL)]);a+=da}y+=h;if(row===5)m.userData.top=y}
  const top=m.userData.top,box=new THREE.BoxGeometry(1,1,1);
  const place=(o,d,r)=>{const[a,y,wd,h,dp]=d;o.position.set(...P(a,R+rr(-.06,.06),y));o.rotation.set(rr(-.05,.05),-a+rr(-.04,.04),rr(-.05,.05));o.scale.set(wd,h,dp)};
  const rock=new THREE.DodecahedronGeometry(.62,0);m.add(inst(rock,std('#ffffff',{flatShading:true,roughness:.95}),ST.length,(o,i)=>{place(o,ST[i]);o.scale.x*=1.12;o.scale.y*=1.18;o.rotation.z+=rr(-.25,.25);const c=new THREE.Color(ST[i][5]);c.offsetHSL(0,rr(-.05,0),rr(-.06,.05));return c}));
  // núcleo escuro (argamassa seca) atrás das pedras, para não ver o céu pelas frestas
  m.add(inst(box,std('#3a3732',{roughness:1}),24,(o,i)=>{const a=-A0+(i+.5)/24*A0*2;o.position.set(...P(a,R+.35,top/2));o.rotation.y=-a;o.scale.set(R*A0*2/24+.05,top,.5)}));
  // pedras recém-chegadas: brilham de leve, como quem ainda está se acostumando
  w.newSt=[];GL.forEach(d=>{const g=mesh(rock,glowM(any(['#9fe0ff','#ffd98a','#d4b8ff']),1.2),[0,0,0],false);place(g,d);g.scale.x*=1.1;g.scale.y*=1.15;g.position.z-=0;m.add(g);w.newSt.push(g)});
  // capeamento: lajes + musgo, e um telhadinho de cedro de duas águas correndo o arco
  const cedar=std('#5b3b2a',{roughness:.8,flatShading:true}),shg=std('#40302a',{roughness:.75,flatShading:true}),moss=std('#4f7a3e',{roughness:1,flatShading:true}),N=14;
  m.add(inst(box,stoneD,N,(o,i)=>{const a=-A0+(i+.5)/N*A0*2;o.position.set(...P(a,R+.1,top+.1));o.rotation.y=-a;o.scale.set(R*A0*2/N+.08,.2,1.25)}));
  m.add(inst(box,moss,N*2,(o,i)=>{const a=-A0+(i/2+.25)/N*A0*2+rr(-.01,.01);o.position.set(...P(a,R+rr(-.4,.5),top+.24));o.rotation.y=-a+rr(-.3,.3);o.scale.set(rr(.5,1),.14,rr(.3,.6))}));
  const NP=5;for(let k=0;k<NP;k++){const a=-A0+.02+k/(NP-1)*(A0*2-.04);[-.75,1.05].forEach(off=>{const p=mesh(new THREE.BoxGeometry(.2,top+1.1,.2),cedar,P(a,R+off,(top+1.1)/2));p.rotation.y=-a;m.add(p)})}
  [[-1,.38],[1,-.38]].forEach(([sd,tilt])=>m.add(inst(box,shg,N,(o,i)=>{const a=-A0-.03+(i+.5)/N*(A0*2+.06);o.position.set(...P(a,R+.15+sd*.62,top+1.12));o.rotation.order='YXZ';o.rotation.set(tilt,-a,0);o.scale.set(R*(A0*2+.06)/N+.1,.1,1.45)})));
  m.add(inst(box,cedar,N,(o,i)=>{const a=-A0-.03+(i+.5)/N*(A0*2+.06);o.position.set(...P(a,R+.15,top+1.36));o.rotation.y=-a;o.scale.set(R*(A0*2+.06)/N+.1,.16,.2)}));
  // corda com tiras de papel claras, na face de quem chega
  {const pts=[];for(let i=0;i<=40;i++){const a=-A0+i/40*A0*2,sag=Math.sin(((i%10)/10)*PI)*.18;pts.push(V(...P(a,R-.62,top+.55-sag)))}
   m.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),120,.045,5),std('#c9b48a',{roughness:1}),[0,0,0],false));
   const pap=std('#f4f0e6',{side:THREE.DoubleSide,roughness:.9,emissive:'#fff6e0',emissiveIntensity:.08});m.add(inst(new THREE.PlaneGeometry(.16,.5),pap,20,(o,i)=>{const a=-A0+(i+.5)/20*A0*2,sag=Math.sin((((i*2+1)%10)/10)*PI)*.18;o.position.set(...P(a,R-.64,top+.25-sag));o.rotation.y=-a;o.rotation.z=rr(-.08,.08)},false))}
  // três nichos com lamparina; à noite, acendem
  const nm=winMat('#fff1cf','#ffc46b',2.2);nm.userData.k=1.5;w.win.push(nm);[-.435,-.145,.145,.435].forEach(a=>{const g=group(m,P(a,R-.5,1.55),-a);g.add(mesh(new THREE.BoxGeometry(1.15,1,.12),std('#2b2620'),[0,0,0],false),mesh(new THREE.BoxGeometry(1.35,.14,.5),stoneC,[0,-.55,.12]),mesh(new THREE.BoxGeometry(1.35,.14,.5),stoneC,[0,.55,.12]),mesh(new THREE.BoxGeometry(.32,.42,.32),nm,[0,-.27,.12],false))});
  // placa, tigela das pedras da ilha, banco e canteiro na frente
  const sign=canvasTex(512,170,(c,W,H)=>{c.fillStyle='#3e2616';c.fillRect(0,0,W,H);c.strokeStyle='#8a6a3a';c.lineWidth=6;c.strokeRect(8,8,W-16,H-16);c.fillStyle='#e8c87e';c.textAlign='center';c.font='600 38px Marcellus, serif';c.fillText('MURO DOS CHEGADOS',W/2,68);c.font='italic 24px Georgia, serif';c.fillStyle='#e0d2ae';c.fillText('traga uma pedra da sua terra;',W/2,112);c.fillText('leve uma pedra da ilha em troca',W/2,142)});
  const sg=group(m,[-3.3,0,4.3],.12);sg.add(mesh(new THREE.BoxGeometry(.16,1.9,.16),cedar,[-1.1,.95,0]),mesh(new THREE.BoxGeometry(.16,1.9,.16),cedar,[1.1,.95,0]));const sm=new THREE.MeshStandardMaterial({map:sign,roughness:.9});sm.userData.noTx=1;sg.add(mesh(new THREE.BoxGeometry(2.5,.88,.08),cedar,[0,1.5,-.03]),mesh(new THREE.PlaneGeometry(2.4,.8),sm,[0,1.5,.02],false));
  const bw=group(m,[2.6,0,3.6]);bw.add(mesh(new THREE.CylinderGeometry(.95,.7,.8,14),stoneC,[0,.4,0]),mesh(new THREE.CylinderGeometry(.82,.82,.08,14),std('#3a3630'),[0,.78,0],false));
  bw.add(inst(new THREE.SphereGeometry(.17,10,8),std('#e8f0ee',{emissive:'#7fd8ff',emissiveIntensity:.35,roughness:.5}),12,(o,i)=>{const a=i/12*TAU,r=i%2?.55:.25;o.position.set(Math.cos(a)*r,.86,Math.sin(a)*r);o.scale.set(1,.55,.8)},false));
  m.add(mesh(new THREE.BoxGeometry(2.6,.35,.8),cedar,[5.4,.62,4.4]).rotateY(-.3),mesh(new THREE.BoxGeometry(.4,.45,.6),stoneD,[4.5,.22,4.65]),mesh(new THREE.BoxGeometry(.4,.45,.6),stoneD,[6.3,.22,4.1]));
  m.add(inst(new THREE.IcosahedronGeometry(1,0),std('#ffffff',{flatShading:true}),46,(o,i)=>{const a=rr(-A0,A0);o.position.set(...P(a,R-rr(.7,1.6),.12));o.scale.set(rr(.22,.45),rr(.18,.34),rr(.22,.45));return any(['#4f7a3e','#5a8a4a','#4f7a3e','#e7a6c2','#ffe08a','#9fd0ff'])},false));
  PICK(w,m,'muro');const ca=Math.cos(.9),sa=Math.sin(.9),lc=[0,2.2,12.5];HOT(w,{id:'muro',name:'Muro dos Chegados',at:anchor(m,0,top+1.9,1),look:anchor(m,0,1.9,1),cam:[lc[0]*ca+lc[2]*sa,lc[1],-lc[0]*sa+lc[2]*ca],near:80,lore:'acolhida'})}
 // Casa dos Ouvintes, com o arquivo das correntes de fé
 {const g=group(s,[24,0,14],-.9);g.add(mesh(new THREE.BoxGeometry(9,.6,7),stoneD,[0,.3,0]),mesh(new THREE.BoxGeometry(7,4,5),std('#7a5a3e'),[0,2.6,-.4]),mesh(new THREE.ConeGeometry(6.4,2.6,4).rotateY(PI/4),tile,[0,5.9,-.4]));
  const lm=winMat('#ffe7a8','#ffd27f',2);w.win.push(lm);g.add(mesh(new THREE.BoxGeometry(1.6,2.4,.2),lm,[0,1.8,2.15],false));[-3,3].forEach(x=>g.add(mesh(new THREE.CylinderGeometry(.16,.16,4,6),woodD,[x,2.2,2.9])));
  const ar=group(g,[3.9,0,1.6]);ar.add(mesh(new THREE.BoxGeometry(1.6,3,1),woodD,[0,1.8,0]));for(let k=0;k<9;k++)ar.add(mesh(new THREE.CylinderGeometry(.12,.12,.9,8).rotateZ(PI/2),std(any(['#efe4c8','#d9c4a0','#c9a7ff'])),[0,.9+Math.floor(k/3)*.8,-.3+(k%3)*.3]));PICK(w,g,'clero');PICK(w,ar,'seitas');
  HOT(w,{id:'clero',name:'Casa dos Ouvintes',at:anchor(g,0,8.6,0),cam:[-10,4,9],near:110,lore:'clero',acts:[{l:'Abrir o arquivo das correntes',f:()=>selectHot('seitas')}]});
  HOT(w,{id:'seitas',name:'Arquivo das correntes',at:anchor(ar,0,4.4,0),cam:[-5.5,2,4.5],near:40,lore:'seitas'})}
 // lago das carpas
 {const g=group(s,[-22,0,30]);const lk=new THREE.Mesh(new THREE.CircleGeometry(5,32),waterMat('#2f8aa6'));lk.rotation.x=-PI/2;lk.position.y=.1;lk.scale.set(1.4,1,1);g.add(lk);w.water.push(lk.material);g.add(inst(new THREE.DodecahedronGeometry(.8,0),stoneD,12,(o,i)=>{const a=i/12*TAU;o.position.set(Math.cos(a)*7,.3,Math.sin(a)*5.2);o.scale.set(1,.5,1)}));
  w.koi=[0,1,2,3,4].map(k=>{const f=mesh(new THREE.SphereGeometry(.3,10,6),std(any(['#ff8a2a','#ffffff','#e05a3a']),{emissive:'#552200',emissiveIntensity:.3}),null,false);f.scale.set(2.2,.5,.8);g.add(f);return f})}
 // trilhas de pedras soltas, do caminho principal até cada lugar do pátio
 {const S=[];[[[-1.8,26],[-5,25.6],[-8.4,25.2]],[[2,24],[8,21.4],[14,18.8],[20.4,16.6]],[[-2,21.4],[-6,21.2],[-9.8,19.8],[-13,16.8],[-17,14.8],[-20.5,13.6],[-23.4,12.8]],[[-12,19],[-14.8,21.6],[-18,23]],[[1.8,38.4],[5,39.6],[8.2,40.2]],[[7.6,18.6],[8.8,10],[8.6,2.5],[4,-1.8]],[[-9.4,12.6],[-11.8,4.5],[-11.8,-3],[-4,-3.6]]].forEach(L=>{const cv=new THREE.CatmullRomCurve3(L.map(([x,z])=>V(x,0,z))),n=Math.max(2,Math.round(cv.getLength()/1.05));for(let i=0;i<=n;i++){const q=cv.getPointAt(i/n);S.push([q.x+rr(-.15,.15),q.z+rr(-.15,.15)])}});
  s.add(inst(new THREE.CylinderGeometry(1,1,1,7),std('#ffffff',{roughness:.95,flatShading:true}),S.length,(o,i)=>{o.position.set(S[i][0],.05,S[i][1]);o.scale.set(rr(.42,.58),.1,rr(.38,.52));o.rotation.y=rnd()*TAU;return any(['#b5afa4','#a8a296','#c2bcb0','#9d978c'])}))}
 // mesa baixa das promessas, ao lado do pavilhão
 {const g=group(s,[-7.4,0,18.2],.25);g.add(mesh(new THREE.BoxGeometry(2.4,.14,1),woodD,[0,.9,0]));[[-1,-.38],[1,-.38],[-1,.38],[1,.38]].forEach(([x,z])=>g.add(mesh(new THREE.BoxGeometry(.12,.84,.12),woodD,[x,.42,z])));
  g.add(inst(new THREE.DodecahedronGeometry(.1,0),std('#ffffff',{flatShading:true,roughness:.8}),26,(o,i)=>{o.position.set(rr(-1.05,1.05),1.02,rr(-.38,.38));o.scale.set(1,.6,1);o.rotation.y=rnd()*TAU;return any(['#9a948a','#b8b2a6','#7d776f','#a07264','#66786c'])},false));
  PICK(w,g,'oferenda');HOT(w,{id:'oferenda',name:'Mesa das promessas',at:anchor(g,0,2.6,0),cam:[-3,2.5,4],near:50,info:{t:'Mesa das promessas',sub:'Onde se pousa a pedra enquanto se reza',cat:'Religião',body:'<p>Uma mesa baixa de madeira ao lado do Pavilhão do Sopro. Quem vem ao templo tira do bolso a sua Pedra de Promessa e a deixa aqui enquanto reza; na saída, pega a pedra de volta. Ninguém toca na pedra de outra pessoa.</p>',rel:['promessa','templo']}})}
 // canteiros de flores nas bases das lanternas e nos cantos do pavilhão
 {const F=[];[[-4.4,20],[4.4,20],[-4.4,27],[4.4,27],[-4.4,34],[4.4,34],[-7.4,2.6],[7.2,2.6],[-7.4,17.4],[6.4,17.6]].forEach(([x,z])=>{for(let i=0;i<14;i++){const a=rnd()*TAU,d=rr(.6,1.4);F.push([x+Math.cos(a)*d,z+Math.sin(a)*d])}});
  s.add(inst(new THREE.SphereGeometry(.13,6,4),std('#ffffff',{roughness:.8}),F.length,(o,i)=>{o.position.set(F[i][0],.16,F[i][1]);o.scale.set(1,rr(.7,1.2),1);return any(['#e7a6c2','#ffe08a','#c6a8ff','#ffffff','#f2a6c8'])},false));
  s.add(inst(new THREE.IcosahedronGeometry(1,0),std('#ffffff',{flatShading:true,roughness:1}),F.length>>1,(o,i)=>{const p=F[i*2];o.position.set(p[0],.1,p[1]);o.scale.set(rr(.25,.45),rr(.15,.3),rr(.25,.45));return any(['#4f7a3e','#5a8a4a','#3f6a3a'])},false))}
 // vagalumes que só aparecem à noite
 w.ffT=pts(220,()=>{const a=rnd()*TAU,k=Math.sqrt(rnd());return[Math.cos(a)*40*k,rr(.6,5),6+Math.sin(a)*56*k,any(['#d6ff8a','#fff2a8'])]},.9,{opacity:0});s.add(w.ffT);
 // o que se move sozinho no pátio (as duas cenas chamam isto a cada quadro)
 w.tplUp=(dt,now,wind=.4)=>{w.spiral.rotation.z+=dt*.4;
  if(w.newSt)w.newSt.forEach((g,k)=>g.material.emissiveIntensity=1+Math.sin(now*1.3+k*1.7)*.6);
  w.drip.position.y=-((now*1.5)%1)*.6;w.koi.forEach((f,k)=>{const a=now*(.3+k*.05)+k*1.3;f.position.set(Math.cos(a)*4.4,.2,Math.sin(a)*3);f.rotation.y=-a-PI/2});
  {const p=w.leaves.geometry.attributes.position;for(let i=0;i<p.count;i++){let y=p.getY(i)-dt*(1+i%3*.4),x=p.getX(i)+dt*wind;if(y<0){y=46;x=rr(-26,26)}p.setY(i,y);p.setX(i,x)}p.needsUpdate=true}
  const fs=w.FX?w.FX.seat:-1;SEATS.forEach((d,k)=>{const on=EL.occ[k]||fs===k,S=w.seat[k];S.em.emissiveIntensity+=((on?2.6:0)-S.em.emissiveIntensity)*.08;S.beam.material.opacity+=((on?(fs===k?.4:.14):0)-S.beam.material.opacity)*.08});
  const nt=w.rig?w.rig.night:0;w.ffT.material.opacity=nt*.85*(.75+.25*Math.sin(now*2.3));w.ffT.position.y=Math.sin(now*.5)*.3}
}
/* telhado de templo: base quadrada, caimento côncavo e pontas viradas para cima */
function tpRoof(R,H,lift){const g=new THREE.ConeGeometry(R,H,32,8,true),p=g.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z);if(r<1e-5){p.setY(i,H);continue}const th=Math.atan2(x,z),t=Math.min(1,r/R),sq=1/Math.max(Math.abs(Math.cos(th)),Math.abs(Math.sin(th)));
  p.setX(i,x*sq);p.setZ(i,z*sq);p.setY(i,H*Math.pow(1-t,1.8)+lift*Math.pow(t,3)*Math.pow(Math.abs(Math.sin(2*th)),3))}
 g.computeVertexNormals();return g}
/* casa grande de madeira, pedra e vidro (a dos Fuujin é a maior); fica de frente para look [x,z] */
function stTimber(w,par,x,z,sc,sign,look){const y=stH(x,z),g=group(par,[x,y,z]);g.lookAt(look[0],y,look[1]);g.scale.setScalar(sc);
 const lw=new THREE.MeshStandardMaterial({map:plankTex('#9a6640',18,.35),roughness:.85}),stn=std('#8d877e',{roughness:.95,flatShading:true}),dk=std('#3e2616'),sl=std('#39404a',{roughness:.7,flatShading:true});
 const gw=winMat('#cfe4ff','#ffcf8a',1.05,{roughness:.1,metalness:.3});w.win.push(gw);
 g.add(mesh(new THREE.BoxGeometry(14.6,3,10.6),stn,[0,-.5,0]),mesh(new THREE.BoxGeometry(14,7,10),lw,[0,4.5,0]),mesh(gableGeo(16.4,5.6,11.8),sl,[0,8,0]),mesh(gableGeo(13.4,4.7,.2),gw,[0,8.15,5.95],false),mesh(new THREE.BoxGeometry(.3,4.6,.3),dk,[0,10.4,6.1]),mesh(new THREE.BoxGeometry(13.4,.3,.3),dk,[0,10.2,6.1]));
 [[-7,5],[7,5],[-7,-5],[7,-5]].forEach(([a,b])=>g.add(mesh(new THREE.BoxGeometry(.6,7.2,.6),dk,[a,4.6,b])));g.add(mesh(new THREE.BoxGeometry(14.2,.4,.4),dk,[0,8.05,5.1]));
 [-4.2,4.2].forEach(a=>{g.add(mesh(new THREE.BoxGeometry(3.4,3.6,.2),gw,[a,4.4,5.05],false));g.add(mesh(new THREE.BoxGeometry(.2,3.6,.3),dk,[a,4.4,5.12]))});g.add(mesh(new THREE.BoxGeometry(2,3.4,.2),gw,[0,2.7,5.05],false));
 [-4.2,0,4.2].forEach(a=>g.add(mesh(new THREE.BoxGeometry(2.4,2.4,.2),gw,[7.05,4.6,a],false).rotateY(PI/2)));
 g.add(mesh(new THREE.BoxGeometry(14,.4,4),std('#7a5232'),[0,1.1,7]),mesh(new THREE.BoxGeometry(14.8,.3,4.6),dk,[0,5.4,7.3]));[-6.6,-2.2,2.2,6.6].forEach(a=>g.add(mesh(new THREE.BoxGeometry(.35,4.2,.35),dk,[a,3.3,8.9])));
 g.add(mesh(new THREE.BoxGeometry(1.8,8,1.8),stn,[4.6,10,-2]));g.add(mesh(new THREE.BoxGeometry(6.4,5.2,7.4),lw,[-9.8,3.6,-1]),mesh(gableGeo(7.6,2.8,8.2),sl,[-9.8,6.2,-1]));g.add(mesh(new THREE.BoxGeometry(2.6,2.2,.2),gw,[-9.8,3.6,2.75],false));
 g.add(mesh(new THREE.SphereGeometry(.35,10,8),glowM('#ffd27f',2.2),[-3,4.6,8.6],false));
 if(sign){const tx=canvasTex(512,128,(c,W2,H2)=>{c.fillStyle='#3e2616';c.fillRect(0,0,W2,H2);c.fillStyle='#e2c07a';c.font='700 64px Marcellus, serif';c.textAlign='center';c.fillText(sign,W2/2,86)});g.add(mesh(new THREE.PlaneGeometry(4,1),new THREE.MeshStandardMaterial({map:tx}),[0,5.9,9.62],false))}
 g.updateMatrixWorld(true);g.userData.chim=g.localToWorld(V(4.6,14.2,-2));return g}

/* ===== gente com tarefas =====
 cada pessoa segue uma fila de passos: {p:[x,z]} anda até o ponto; {w:seg} para ali fazendo algo
 (face: para onde olha, k: ajoelhar, arm: braço, osc: braço indo e vindo, sit: sentada). Quando a fila acaba, plan() monta outra. */
function npcProp(k){const g=new THREE.Group(),wd=std('#7a5a3e',{roughness:.9});
 if(k==='vassoura')g.add(mesh(new THREE.CylinderGeometry(.03,.03,1.5,5),wd,[0,-.2,0]),mesh(new THREE.ConeGeometry(.2,.45,8),std('#c9a85a',{roughness:1}),[0,-1.05,0]));
 if(k==='vara'){g.add(mesh(new THREE.CylinderGeometry(.025,.03,2.6,5),wd,[0,1.3,0]),mesh(new THREE.BoxGeometry(.04,.04,.5),wd,[0,2.56,.22]));const m=winMat('#fff1cf','#ffc46b',2.2);m.emissiveIntensity=1.6;g.add(mesh(new THREE.CylinderGeometry(.13,.13,.3,8),m,[0,2.28,.44],false))}
 if(k==='cesto')g.add(mesh(new THREE.CylinderGeometry(.2,.15,.24,10),std('#a8864f',{roughness:1}),[0,-.12,.06]),mesh(new THREE.TorusGeometry(.17,.02,4,12,PI),std('#8a6a3a'),[0,0,.06]));
 if(k==='livro')g.add(mesh(new THREE.BoxGeometry(.3,.05,.22),std('#6a3a2a'),[0,-.02,.1]));
 if(k==='machado')g.add(mesh(new THREE.CylinderGeometry(.03,.03,.9,5),wd,[0,-.3,0]),mesh(new THREE.BoxGeometry(.04,.22,.26),std('#8a8f96',{metalness:.6,roughness:.4}),[0,-.7,.12]));
 return g}
function npcDress(f,o){const b=f.userData.b;
 if(o.robe)b.add(mesh(new THREE.ConeGeometry(.52,1.45,16,1,true),std(o.c,{side:THREE.DoubleSide,roughness:.85}),[0,.78,0]));
 if(o.stole)b.add(mesh(new THREE.TorusGeometry(.3,.05,6,20).rotateX(PI/2.3),std(o.stole,{emissive:o.stole,emissiveIntensity:.5}),[0,1.45,.02],false));
 if(o.hat==='palha')b.add(mesh(new THREE.ConeGeometry(.52,.24,18),std('#d8bd7a',{roughness:1}),[0,2.1,0]));
 if(o.hat==='lenco')b.add(mesh(new THREE.SphereGeometry(.21,12,8,0,TAU,0,PI*.6),std(o.hatc||'#c85a4a'),[0,1.88,-.01],false));
 if(o.apron)b.add(mesh(new THREE.PlaneGeometry(.44,.66),std(o.apron,{side:THREE.DoubleSide,roughness:1}),[0,1.0,.32],false));
 if(o.sash)b.add(mesh(new THREE.TorusGeometry(.3,.05,6,20).rotateX(PI/2),std(o.sash),[0,1.2,0],false));
 return f}
function npcCrew(par,defs,h){const g=group(par),L=defs.map(d=>{const f=npcDress(pessoa(d),d);g.add(f);const u=f.userData;u.sp0=d.sp||1.3;u.sp=u.sp0;u.q=d.q0||[];u.plan=d.plan;
  if(d.prop){const p=npcProp(d.prop);if(d.prop==='vara'){p.position.set(.44,0,.1);u.b.add(p)}else{p.position.y=-.62;u.arms[d.prop==='cesto'?0:1].add(p)}}
  if(d.at)f.position.set(d.at[0],0,d.at[1]);if(d.face!=null)f.rotation.y=d.face;if(d.hidden)f.visible=false;return f});
 const tk=(f,dt,now)=>{const u=f.userData;let t=u.q[0];if(!t){u.q=u.plan(f)||[];t=u.q[0];if(!t)return}
  const arm=()=>(t.arm||0)+(t.osc?Math.sin(now*t.osc)*(t.amp||.15):0);
  if(t.p){if(!u.tgt||u.tgt.x!==t.p[0]||u.tgt.z!==t.p[1])u.tgt=V(t.p[0],0,t.p[1]);u.sp=t.sp||u.sp0;u.face=null;u.kT=0;u.sit=0;u.armT=arm();if(Math.hypot(f.position.x-t.p[0],f.position.z-t.p[1])<.1)u.q.shift()}
  else{if(t.el==null){t.el=0;if(t.at)f.position.set(t.at[0],0,t.at[1]);if(t.fn)t.fn(f)}u.tgt=null;if(t.face!=null)u.face=t.face;u.kT=t.k||0;u.sit=t.sit||0;u.armT=arm();t.el+=dt;if(t.el>=(t.w||0))u.q.shift()}
  if(f.visible){stepPessoa(f,dt);if(h)f.position.y=h(f.position.x,f.position.z);if(u.sit){u.legs.forEach(l=>{l.rotation.x=-1.45;l.scale.y=1});u.b.position.y=0}}};
 return{g,L,update(dt,now){dt=Math.min(dt,.1);L.forEach(f=>tk(f,dt,now))}}}
const npcJ=(x,z,j=.35)=>[x+rr(-j,j),z+rr(-j,j)],npcShow=f=>{f.visible=true},npcHide=f=>{f.visible=false};
/* quem trabalha e quem visita o Templo do Ciclo */
function stCrew(w,s){const HUB=[-12,17];
 const muroP=()=>{const xl=rr(-1.5,1.2),zl=2.4;return[-27+xl*.6216+zl*.7833,10-xl*.7833+zl*.6216]};
 const STOP={
  bacia:()=>[{p:npcJ(-12,24,.2)},{p:npcJ(-9.2,24.5,.15)},{w:rr(3,5),face:PI,arm:.55,osc:5,amp:.08},{p:npcJ(-12,23,.2)}],
  mesa:()=>[{p:npcJ(-10.2,19.8,.15)},{p:npcJ(-7.4,19.6,.2)},{w:rr(3,5),face:PI,arm:.5},{p:npcJ(-10.2,19.8,.15)}],
  pav:()=>[{p:npcJ(-9.4,13,.2)},{p:npcJ(-8.9,10,.5)},{w:rr(4,6),face:PI/2,k:.45},{p:npcJ(-9.4,13,.2)}],
  arvore:()=>[{p:[-9.4,12.6]},{p:[-11.8,4.5]},{p:[-11.8,-3]},{p:[rr(-4,-1),-3.6]},{w:rr(4,7),face:PI,k:.7,arm:.3},{p:[-11.8,-3]},{p:[-11.8,4.5]},{p:[-9.4,12.6]}],
  muro:()=>[{p:npcJ(-17,14.8,.3)},{p:muroP()},{w:rr(3,5),face:-2.24,arm:.6},{p:npcJ(-17,14.8,.3)}],
  lago:()=>[{p:npcJ(-14.8,21.6,.3)},{p:npcJ(-19.5,22.8,.4)},{w:rr(4,7),face:rr(-.4,.4)},{p:npcJ(-14.8,21.6,.3)}]};
 // visitantes: entram pelo Portal, lavam as mãos, visitam alguns lugares e saem pelo Portal
 const visita=f=>{const x0=rr(-1,1),L=[{at:[x0,62],fn:npcShow},{p:[x0,46]}];
  if(rnd()<.3)L.push({p:npcJ(4,40,.2)},{p:npcJ(8.4,40.6,.15)},{w:rr(3,5),face:2.64},{p:npcJ(3,35,.3)});
  L.push({p:npcJ(1,30,.3)},{p:npcJ(...HUB,.4)});['bacia','mesa','pav','arvore','muro','lago'].forEach((k,i)=>{if(i===0||rnd()<.5)L.push(...STOP[k]())});
  L.push({p:npcJ(...HUB,.4)},{p:npcJ(-12,25,.3)},{p:npcJ(-7,30.5,.3)},{p:npcJ(-1,38,.3)},{p:[rr(-1,1),47]},{p:[0,62]},{w:rr(4,16),fn:npcHide});return L};
 const D=[];for(let i=0;i<5;i++)D.push({sc:rr(.92,1.05),sash:rnd()<.5?any(['#c8a670','#7fd8ff','#e7a6c2']):null,hat:rnd()<.25?'lenco':null,hatc:any(['#c85a4a','#e2c07a','#5a7ab0']),hidden:1,q0:[{w:i*7+rr(0,3),fn:npcHide}],plan:visita,sp:rr(1.1,1.4)});
 // Aprendiz que varre o caminho de pedra
 const sw={arm:.25,osc:5,amp:.12,sp:.55};D.push({c:'#efe8d8',robe:1,hat:'palha',prop:'vassoura',at:[.7,40],sp:1.2,plan:()=>[{p:[.7,21],...sw},{p:[5,19.4]},{p:[7.8,17.8]},{p:[8.8,10],...sw},{p:[8.6,2.5],...sw},{p:[4,-1.8],...sw},{w:4,face:PI,arm:.1},{p:[8.6,2.5]},{p:[8.8,10]},{p:[7.8,17.8]},{p:[5,19.4]},{p:[-.7,21]},{p:[-.7,40],...sw},{w:5,face:0,arm:.05},{p:[.7,40]}]});
 // Aprendiz que acende as lanternas do caminho
 const lt=(x,z)=>[{p:[x,z]},{w:2.4,face:x>0?PI/2:-PI/2,arm:1}];D.push({c:'#efe8d8',robe:1,stole:'#e2c07a',prop:'vara',at:[19.5,19.5],sp:1.1,plan:()=>[{w:rr(10,16),face:-PI/2},{p:[14,18.8]},{p:[5,21]},...lt(3,20),...lt(3,27),...lt(3,34),...lt(-3,34),...lt(-3,27),...lt(-3,20),{p:[2,23]},{p:[8,21.4]},{p:[14,18.8]},{p:[19.5,19.5]}]});
 // jardineira da vila nos canteiros junto da mureta
 const E=a=>[Math.cos(a)*46*.8,6+Math.sin(a)*62*.8];D.push({c:'#4f6f3f',hat:'palha',apron:'#c9b48a',prop:'cesto',at:E(-.3),sp:1,plan:()=>[-.55,-.3,-.05,.2].sort(()=>rnd()-.5).flatMap(a=>[{p:E(a)},{w:rr(6,10),face:Math.atan2(Math.cos(a),Math.sin(a)),k:.9,arm:.45,osc:2,amp:.1}])});
 // dois Ouvintes: um reza no pavilhão e cuida dos assentos; o outro recebe quem chega no Portal
 const seatWp=k=>{const p=w.seatPos[k],d=p.clone().sub(V(0,0,-26)).setY(0).normalize();return{p:[p.x+d.x*3.6,p.z+d.z*3.6],face:Math.atan2(-d.x,-d.z)}};
 D.push({c:'#efe8d8',hc:'#c9c4bc',robe:1,stole:'#7fd8ff',at:[21.4,16.1],sp:1,plan:()=>{const k=rr(0,3)|0,S=seatWp(k);return[{p:[14,18.8]},{p:[9,13]},{p:[8.9,10]},{w:rr(8,12),face:-PI/2,arm:.6},{p:[8.6,2.5]},{p:[10,-3]},{p:S.p},{w:rr(5,8),face:S.face,arm:.35,osc:3,amp:.15},{p:[10,-3]},{p:[8.6,2.5]},{p:[9,13]},{p:[14,18.8]},{p:[21.4,16.1]},{w:rr(5,9),face:-.9}]}});
 D.push({c:'#efe8d8',hc:'#3a2416',robe:1,stole:'#7fd8ff',at:[-3.2,39.5],sp:.9,plan:()=>[{w:rr(7,11),face:.15},{w:1.6,face:.15,k:.3},{p:[-3.4,36.6]},{w:rr(6,9),face:.5},{p:[-3.2,39.5]}]});
 // arquivista lendo na varanda da Casa dos Ouvintes
 D.push({c:'#6a4aa8',robe:1,hc:'#d9d4cc',prop:'livro',at:[20,14.75],sp:.8,plan:()=>[{w:rr(10,16),face:-.9,arm:.45},{p:[24.3,18.7]},{w:rr(5,7),face:2.24,arm:.6,osc:1.2,amp:.1},{p:[20,14.75]}]});
 // crianças correndo no gramado ao lado da casa
 [0,1].forEach(j=>D.push({sc:.62,at:[24+j*3,30],sp:3,plan:()=>[...Array(5)].map(()=>{const a=rnd()*TAU;return{p:[24+Math.cos(a)*6,30+Math.sin(a)*4],sp:rr(2.8,3.4)}}).concat([{w:rr(1,2.5),k:.15}])}));
 // avó sentada no banco do Muro dos Chegados, que às vezes levanta para tocar nas pedras
 D.push({c:'#a8323e',hc:'#d9d4cc',sc:.95,at:[-20.2,8.5],face:.6,sp:.7,plan:()=>[{at:[-20.2,8.5],w:rr(25,40),face:.6,sit:1},{p:[-19.4,11.4]},{p:muroP()},{w:5,face:-2.24,arm:.55},{p:[-19.4,11.4]},{p:[-20.2,8.5]}]});
 // quem alimenta as carpas do lago
 D.push({c:'#2f5f9a',hat:'lenco',hatc:'#e2c07a',at:[-13.8,30],sp:.9,plan:()=>[{w:rr(10,16),face:-PI/2,k:.8,arm:.55,osc:1.2,amp:.2},{p:[-14.2,36]},{p:[-22,36.8]},{w:rr(10,16),face:PI,k:.8,arm:.55,osc:1.2,amp:.2},{p:[-14.2,36]},{p:[-13.8,30]}]});
 return npcCrew(s,D)}
/* gente da vila: famílias que vão ao Templo pelo Portal, quem volta dele, crianças na praça, lenhador no moinho e lavadeira no rio */
function vlCrew(w,s){const X=w.vx,D=[];const P=X.praca;
 const ida=()=>[{at:npcJ(P[0]-2,P[1]+3,1.5),fn:npcShow},{p:npcJ(-17,77,.6)},{p:npcJ(-6,68,.5)},{p:npcJ(1,60,.5)},{p:[rr(-1,1),48]},{p:[0,43]},{w:rr(6,18),fn:npcHide}];
 const volta=()=>[{at:[rr(-1,1),44],fn:npcShow},{p:[rr(-1,1),52]},{p:npcJ(1,60,.5)},{p:npcJ(-6,68,.5)},{p:npcJ(-17,77,.6)},{p:npcJ(P[0]-3,P[1]+4,1)},{p:npcJ(-45,98,1)},{p:npcJ(-66,104,1)},{w:rr(6,18),fn:npcHide}];
 for(let i=0;i<5;i++)D.push({sc:rr(.92,1.05),sash:rnd()<.5?any(['#c8a670','#7fd8ff']):null,hat:rnd()<.3?'lenco':null,hatc:any(['#c85a4a','#e2c07a']),hidden:1,q0:[{w:i*6+rr(0,3),fn:npcHide}],plan:i<3?ida:volta});
 [0,1].forEach(j=>D.push({sc:.62,at:[P[0]+4,P[1]+j*2],sp:3,plan:()=>[...Array(5)].map(()=>{const a=rnd()*TAU;return{p:[P[0]+Math.cos(a)*5.2,P[1]+Math.sin(a)*5.2],sp:rr(2.8,3.4)}}).concat([{w:rr(1,2.5),k:.15}])}));
 const m=w.vxh.moinho.localToWorld(V(9,0,11));D.push({c:'#4f6f3f',hat:'palha',prop:'machado',at:[m.x,m.z],plan:()=>[{w:rr(6,9),face:w.vxh.moinho.rotation.y,arm:.8,osc:5,amp:.55},{w:3,arm:0}]});
 {const q=RIV.P.reduce((b,p)=>Math.hypot(p.x+75,p.z-125)<Math.hypot(b.x+75,b.z-125)?p:b,RIV.P[0]);D.push({c:'#d0567e',hat:'lenco',hatc:'#efe8d8',at:[q.x,q.z-11.6],plan:()=>[{w:rr(12,18),face:0,k:.9,arm:.5,osc:3,amp:.15},{w:3,face:0}]})}
 const c=w.vxh.casa.localToWorld(V(-3,0,10.8));D.push({c:'#a8323e',apron:'#efe8d8',prop:'vassoura',at:[c.x,c.z],sp:.6,plan:()=>{const a=w.vxh.casa.localToWorld(V(-5.5,0,10.8)),b=w.vxh.casa.localToWorld(V(5.5,0,10.8));return[{p:[a.x,a.z],arm:.25,osc:5,amp:.12},{p:[b.x,b.z],arm:.25,osc:5,amp:.12},{w:4}]}});
 D.push(...vlCrew2(w));return npcCrew(s,D,stH)}
