/* Cultura: a Arena dos Giros (jogável). A Rua das Lâminas e o mangá das escolas estão em blades.js. */

/* ================= ARENA DOS GIROS ================= */
const BR=13,BD=3.2,bowlY=r=>(clamp(r,0,BR)/BR)**2*BD;
const PARTS={coroa:[['lamina','Coroa de Lâminas','Ataque +2',{atk:2}],['dente','Coroa de Dentes','Ataque +1, Defesa +1',{atk:1,def:1}],['lisa','Coroa Lisa','Defesa +1, Fôlego +1',{def:1,sta:1}]],
 disco:[['leve','Disco Leve','Velocidade +2',{spd:2,mass:.85}],['medio','Disco Médio','Equilíbrio',{atk:.5,def:.5,sta:.5,mass:1}],['pesado','Disco Pesado','Defesa +2, Fôlego +1, Velocidade −1',{def:2,sta:1,spd:-1,mass:1.25}]],
 ponta:[['fixa','Ponta Fixa','Defesa +2, quase não sai do lugar',{def:2,grip:1}],['lisa','Ponta Lisa','Velocidade +2, corre pela borda',{spd:2,grip:-1}],['borracha','Ponta de Borracha','Ataque +2, Fôlego −1',{atk:2,sta:-1,grip:.5}]]};
const GCOL=[['Maré','#8d9bb8','#3fd0ff'],['Brasa','#a8836a','#ff8a3d'],['Lua','#9a8fb8','#b28cff'],['Musgo','#8aa08a','#5fe08a']];
const RIVALS=[['Kenta','Matilha do Caule, Liga Escolar'],['Inès','Liga de Talassa'],['Velho Haru','Campeão da Copa da Véspera de 1998'],['Mio','Praça da Vila da Raiz'],['Bastien','Salle Elisíos, nas horas vagas']];
const topName=b=>({lamina:'Corta',dente:'Morde',lisa:'Gira'})[b.coroa]+'-'+({leve:'Vento',medio:'Raiz',pesado:'Rocha'})[b.disco];
function statsOf(b){const s={atk:2,def:2,sta:2,spd:2,mass:1,grip:0};['coroa','disco','ponta'].forEach(k=>{const p=PARTS[k].find(x=>x[0]===b[k]);Object.entries(p[3]).forEach(([q,v])=>{if(q==='mass')s.mass=v;else s[q]=(s[q]||0)+v})});return s}
let auraTex=null;
function makeTop(c1,c2,b){const t=new THREE.Group(),parts={};const metal=std(c1,{metalness:.7,roughness:.22}),dark=std(shade(c1,.45),{metalness:.6,roughness:.35}),acc=std(c2,{metalness:.4,roughness:.25,emissive:c2,emissiveIntensity:.45}),chrome=std('#eef2f8',{metalness:.85,roughness:.12});
 // ponta
 const pt=b.ponta;const P=group(null,[0,.55,0]);
 if(pt==='fixa'){const c=mesh(new THREE.ConeGeometry(.45,1.1,24),chrome);c.rotation.x=PI;P.add(c);P.add(mesh(new THREE.TorusGeometry(.42,.07,8,24).rotateX(PI/2),acc,[0,.35,0]))}
 else if(pt==='lisa'){P.add(mesh(new THREE.SphereGeometry(.55,24,14),chrome));P.add(mesh(new THREE.TorusGeometry(.5,.06,8,24).rotateX(PI/2),acc,[0,.18,0]))}
 else{P.add(mesh(new THREE.CylinderGeometry(.8,.6,1.1,28),std('#24242c',{roughness:.95})));for(let k=0;k<10;k++){const a=k/10*TAU;P.add(mesh(new THREE.BoxGeometry(.12,.9,.18),std('#3a3a44',{roughness:.9}),[Math.cos(a)*.72,0,Math.sin(a)*.72]))}}
 parts.ponta=P;
 // eixo com núcleo de luz
 const E=group(null,[0,1.55,0]);E.add(mesh(new THREE.CylinderGeometry(.42,.55,1,24),dark));E.add(mesh(new THREE.CylinderGeometry(.3,.3,1.04,16),glowM(c2,1.6),null,false));parts.eixo=E;
 // disco torneado com gravações e anel de energia
 const dr=b.disco==='leve'?1.85:b.disco==='pesado'?2.3:2.08,dh=b.disco==='pesado'?.62:b.disco==='leve'?.3:.44;
 const D=group(null,[0,2.25,0]);const prof=[V2(.45,-dh/2),V2(dr-.18,-dh/2),V2(dr,-dh/2+.1),V2(dr+.04,0),V2(dr,dh/2-.1),V2(dr-.18,dh/2),V2(.45,dh/2)];D.add(mesh(new THREE.LatheGeometry(prof,64),metal));
 D.add(mesh(new THREE.TorusGeometry(dr*.66,.05,6,64).rotateX(PI/2),acc,[0,dh/2+.01,0],false));const holes=b.disco==='leve'?8:b.disco==='pesado'?4:6;
 for(let k=0;k<holes;k++){const a=k/holes*TAU;D.add(mesh(new THREE.CircleGeometry(b.disco==='pesado'?.32:.2,16).rotateX(-PI/2),std('#101018'),[Math.cos(a)*dr*.82,dh/2+.012,Math.sin(a)*dr*.82],false))}
 if(b.disco==='pesado')for(let k=0;k<4;k++){const a=(k+.5)/4*TAU;D.add(mesh(new THREE.BoxGeometry(.5,dh+.1,.5),chrome,[Math.cos(a)*dr*.82,0,Math.sin(a)*dr*.82]))}
 const er=new THREE.Mesh(new THREE.TorusGeometry(dr+.08,.07,8,80),glowM(c2,2));er.rotation.x=PI/2;D.add(er);t.userData.er=er;parts.disco=D;
 // coroa
 const Cr=group(null,[0,2.85,0]);
 if(b.coroa==='lisa'){Cr.add(mesh(new THREE.TorusGeometry(1.95,.38,16,64).rotateX(PI/2),acc));Cr.add(mesh(new THREE.TorusGeometry(1.95,.4,4,64).rotateX(PI/2),new THREE.MeshStandardMaterial({color:'#000',wireframe:true,transparent:true,opacity:.25})))}
 else if(b.coroa==='lamina'){Cr.add(mesh(new THREE.CylinderGeometry(1.7,1.8,.42,32),dark));const sh=new THREE.Shape();sh.moveTo(0,-.32);sh.quadraticCurveTo(1.1,-.62,2.05,.08);sh.lineTo(1.72,.3);sh.quadraticCurveTo(.9,.02,0,.32);sh.lineTo(0,-.32);
  const bg=new THREE.ExtrudeGeometry(sh,{depth:.26,bevelEnabled:true,bevelThickness:.05,bevelSize:.05,bevelSegments:2,curveSegments:16});bg.translate(0,0,-.13);bg.rotateX(-PI/2);
  for(let k=0;k<4;k++){const bl=mesh(bg,k%2?metal:chrome);bl.position.set(Math.cos(k/4*TAU)*1.3,0,-Math.sin(k/4*TAU)*1.3);bl.rotation.y=k/4*TAU;Cr.add(bl)}
  Cr.add(mesh(new THREE.TorusGeometry(1.55,.06,6,48).rotateX(PI/2),acc,[0,.24,0],false))}
 else{Cr.add(mesh(new THREE.CylinderGeometry(2.05,1.95,.5,10),dark));const sh=new THREE.Shape();sh.moveTo(0,-.32);sh.lineTo(.85,0);sh.lineTo(0,.32);sh.lineTo(0,-.32);const tg=new THREE.ExtrudeGeometry(sh,{depth:.46,bevelEnabled:true,bevelThickness:.04,bevelSize:.04,bevelSegments:1});tg.translate(0,0,-.23);tg.rotateX(-PI/2);
  for(let k=0;k<10;k++){const a=k/10*TAU;const th=mesh(tg,k%2?chrome:metal);th.position.set(Math.cos(a)*1.95,0,-Math.sin(a)*1.95);th.rotation.y=a+.35;Cr.add(th)}}
 parts.coroa=Cr;
 // topo com gema e espiral
 const T=group(null,[0,3.05,0]);T.add(mesh(new THREE.SphereGeometry(.9,32,14,0,TAU,0,PI/2),chrome));const gem=mesh(new THREE.OctahedronGeometry(.36,0),glowM(c2,2.2),[0,.95,0],false);gem.scale.y=1.4;T.add(gem);
 const gl=spiralGlyph(.6,glowM(c2,1.4),.04);gl.rotation.x=-PI/2;gl.position.y=.55;T.add(gl);parts.topo=T;
 Object.values(parts).forEach(p=>{p.userData.y0=p.position.y;t.add(p)});
 // aura de giro (só aparece rodando)
 if(!auraTex)auraTex=canvasTex(256,256,(g,W)=>{const c=W/2;for(let k=0;k<3;k++){g.save();g.translate(c,c);g.rotate(k*TAU/3);const gr=g.createLinearGradient(0,0,c,0);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(255,255,255,.9)');g.strokeStyle=gr;g.lineWidth=7;g.beginPath();g.arc(0,0,c*.82,0,PI*.55);g.stroke();g.lineWidth=3;g.beginPath();g.arc(0,0,c*.64,.4,PI*.45);g.stroke();g.restore()}});
 const au=new THREE.Mesh(new THREE.PlaneGeometry(6.4,6.4).rotateX(-PI/2),new THREE.MeshBasicMaterial({map:auraTex,color:c2,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));au.position.y=2.3;t.add(au);t.userData.aura=au;
 t.traverse(o=>{if(o.isMesh)o.castShadow=true});return{t,parts}}
// ---- gente da arena (modelada no Blender: tools/blender/build_arena.py) ----
let AR_P=null;
function arGLB(){if(!AR_P)AR_P=(THREE.GLTFLoader?fetch('models/arena.glb?v=2',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}):Promise.reject(new Error('sem GLTFLoader')))
 .then(buf=>new Promise((ok,no)=>new THREE.GLTFLoader().parse(buf,'',ok,no))).then(gl=>{const T={};gl.scene.traverse(o=>{if(o.name)T[o.name]=o});return T});return AR_P}
// pinta a cor de cada vértice: cinza vira tom da peça, o marcador de pele vira pele, o resto (olhos, boca, metal) fica
function arPaint(geo,main,alt){const g=geo.clone(),a=g.attributes.color;if(!a)return g;const n=a.count,is=a.itemSize,arr=a.array,div=a.normalized?(arr instanceof Uint16Array?65535:arr instanceof Uint8Array?255:1):1,out=new Float32Array(n*3),M=C(main),A=C(alt||main);
 for(let i=0;i<n;i++){const r=arr[i*is]/div,gg=arr[i*is+1]/div,b=arr[i*is+2]/div;let R=r,G=gg,Bb=b;if(Math.abs(r-gg)<.03&&Math.abs(gg-b)<.03){R=M.r*r;G=M.g*r;Bb=M.b*r}else if(r>.95){R=A.r;G=A.g;Bb=A.b}out[i*3]=R;out[i*3+1]=G;out[i*3+2]=Bb}
 g.setAttribute('color',new THREE.BufferAttribute(out,3));return g}
const LOOKS={Kenta:{cab:'cab_espetado',ace:'ace_faixa',pele:'#e8c09a',cabelo:'#1a1418',roupa:'#3f7a4a',calca:'#22262e',ac:'#e8e2d0',top:['#8aa08a','#5fe08a']},
 'Inès':{cab:'cab_longo',ace:'ace_capa',pele:'#a8714d',cabelo:'#151018',roupa:'#2a6f86',calca:'#e8e4da',ac:'#123247',top:['#8d9bb8','#3fd0ff']},
 'Velho Haru':{cab:'cab_barba',ace:'ace_chapeu',pele:'#d9a67e',cabelo:'#e4e0d8',roupa:'#4a3a5a',calca:'#2a2430',ac:'#6b5232',top:['#a89a6a','#ffd06a']},
 Mio:{cab:'cab_coque',ace:null,pele:'#f5dcc6',cabelo:'#7a3a1e',roupa:'#d0703a',calca:'#3a3a48',top:['#a8836a','#ff8a3d']},
 Bastien:{cab:'cab_rabo',ace:'ace_capa',pele:'#f0d3b8',cabelo:'#c9a26b',roupa:'#7a1e2e',calca:'#1a1a22',ac:'#e2c07a',top:['#b38fa0','#ff5fa8']}};
const JUIZ={cab:'cab_curto',ace:'ace_bone',pele:'#d9a67e',cabelo:'#2e1f16',roupa:'#efece4',calca:'#1c1c24',ac:'#1c1c24',juiz:1};
// golpe de coroa: uma vez por rodada (mola armada no lançamento)
const SPEC={lamina:['Corte Ascendente','dash',1.8],dente:['Mordida de Ferro','bite',1.3],lisa:['Giro Eterno','heal',1]};
function makeFighter(T,L){const R=new THREE.Group(),mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.05});mat.userData.noTx=1;
 const add=(name,par,piv,main,alt)=>{const s=T[name];if(!s||!s.geometry)return null;const m=new THREE.Mesh(arPaint(s.geometry,main,alt),mat);m.position.copy(s.position).sub(piv);m.castShadow=true;par.add(m);return m};
 const O=V(0,0,0),HIP=V(0,1,0),NECK=V(0,1.78,0),SE=V(.33,1.66,0),SD=V(-.33,1.66,0);
 add('lut_pernas',R,O,L.calca);
 const up=group(R,[0,1,0]);add('lut_tronco',up,HIP,L.roupa);if(L.ace==='ace_capa')add('ace_capa',up,HIP,L.ac);
 const hd=group(up,[0,.78,0]);add('lut_cabeca',hd,NECK,L.pele);add(L.cab,hd,NECK,L.cabelo);if(L.ace&&L.ace!=='ace_capa')add(L.ace,hd,NECK,L.ac);
 const aE=group(up,[.33,.66,0]),aD=group(up,[-.33,.66,0]);add('lut_bracoE',aE,SE,L.roupa,L.pele);add('lut_bracoD',aD,SD,L.roupa,L.pele);
 const lc=L.juiz?null:add('lut_lancador',aD,SD,L.lanc||'#e2c07a');
 R.userData={up,hd,aE,aD,lc,mat,ph:rnd()*9,mode:'idle',t0:0,hype:0,pull:0};R.scale.setScalar(2.1);return R}
function dropFighter(F){if(!F)return;F.traverse(o=>{if(o.isMesh)o.geometry.dispose()});F.parent&&F.parent.remove(F)}

EL.def('giros',{title:'Arena dos Giros',parent:'arcadia',kana:'せんかいごま',sub:'Senkai-goma, o esporte nacional',desc:'Monte seu Giro, aperte Lançar e solte a corda na faixa verde. Na luta, o Golpe de Coroa vale uma vez por rodada (botão ou Espaço). Vence quem fizer 4 pontos.',lore:'giros',seed:141,
build(w){const s=w.scene;s.background=C('#0b0e1e');s.fog=new THREE.Fog('#0b0e1e',90,240);w.min=12;w.max=90;w.home={p:[0,24,34],t:[0,1,0]};w.polar=[.15,PI*.42];w.bloom=.8;w.bound=[0,0,8];
 s.add(new THREE.HemisphereLight(0x9fb8ff,0x1a1420,.6));
 w.spots=[[-30,40,20,0x7fd8ff],[30,40,20,0xff7ab6],[0,44,-30,0xffffff]].map(([x,y,z,c])=>{const l=new THREE.SpotLight(c,1.0,140,.5,.6,1);l.position.set(x,y,z);l.target.position.set(0,0,0);l.castShadow=true;s.add(l,l.target);return l});
 const tl=new THREE.TextureLoader();
 // bacia de aço: textura assada no Blender, projetada de cima
 const prof=[];for(let i=0;i<=24;i++){const r=i/24*BR;prof.push(new THREE.Vector2(r,(r/BR)**2*BD))}prof.push(new THREE.Vector2(BR+1.4,BD+.4),new THREE.Vector2(BR+1.6,-1.4),new THREE.Vector2(.01,-1.4));
 const bgeo=new THREE.LatheGeometry(prof,96);{const P=bgeo.attributes.position,U=bgeo.attributes.uv;for(let i=0;i<P.count;i++)U.setXY(i,P.getX(i)/28+.5,-P.getZ(i)/28+.5)}
 const btx=tl.load('textures/arena_bacia.jpg?v=1');btx.anisotropy=8;
 s.add(mesh(bgeo,std('#7c86aa',{map:btx,metalness:.3,roughness:.5,side:THREE.DoubleSide}),[0,0,0],false));
 [5.83,10.5].forEach(r=>{const t=new THREE.Mesh(new THREE.TorusGeometry(r,.05,6,128),glowM('#5fa8ff',.5));t.rotation.x=-PI/2;t.position.y=(r/BR)**2*BD+.04;s.add(t)});
 const lr=new THREE.Mesh(new THREE.TorusGeometry(BR+1.45,.14,8,96),glowM('#7fd8ff',2));lr.rotation.x=-PI/2;lr.position.y=BD+.45;s.add(lr);w.lrK=0;
 const sp=spiralGlyph(2.2,glowM('#7fd8ff',.9),.08);sp.rotation.x=-PI/2;sp.position.y=.06;s.add(sp);w.bsp=sp;
 // palco de pedra polida com friso dourado (textura do Blender)
 const ptx=tl.load('textures/arena_piso.jpg?v=1');ptx.wrapS=ptx.wrapT=THREE.RepeatWrapping;ptx.repeat.set(6,6);ptx.anisotropy=8;
 s.add(mesh(new THREE.CylinderGeometry(21,22,3,72),std('#d8dcec',{map:ptx,roughness:.45,metalness:.2}),[0,-1.4,0]));
 {const t=new THREE.Mesh(new THREE.TorusGeometry(21,.09,6,128),glowM('#e2c07a',1.2));t.rotation.x=-PI/2;t.position.y=.12;s.add(t)}
 // torres de lançamento (uma para cada lado) e o posto do juiz
 const tower=(x,z,h,col,out)=>{const g=group(s,[x,0,z]);g.add(mesh(new THREE.CylinderGeometry(1.6,1.9,h,8),std('#232a48',{metalness:.4,roughness:.4}),[0,h/2+.1,0]));g.add(mesh(new THREE.CylinderGeometry(1.66,1.66,.12,8),std('#e2c07a',{metalness:.5,roughness:.3}),[0,h+.14,0]));
  const r=new THREE.Mesh(new THREE.TorusGeometry(1.7,.07,6,32),glowM(col,1.6));r.rotation.x=-PI/2;r.position.y=h+.22;g.add(r);
  for(let i=0;i<4;i++){const hh=h*(1-(i+1)/5);g.add(mesh(new THREE.BoxGeometry(1.3,hh,.8),std('#1d2340'),[out[0]*(2.2+i*.8),hh/2+.1,out[1]*(2.2+i*.8)]))}return r};
 w.twA=tower(-18.6,0,3,'#7fd8ff',[-1,0]);w.twB=tower(18.6,0,3,'#ff5fa8',[1,0]);tower(0,-18.6,1.4,'#ffffff',[0,-1]);
 // arquibancadas
 for(let k=0;k<6;k++){const r=26+k*3.2,y=k*1.6-1,m=std(k%2?'#2a2f4a':'#252a42',{side:THREE.DoubleSide});s.add(mesh(new THREE.CylinderGeometry(r,r,1.6,72,1,true),m,[0,y-.2,0]));const top=mesh(new THREE.RingGeometry(r,r+3.25,72),m,[0,y+.6,0]);top.rotation.x=-PI/2;s.add(top)}
 {const t=new THREE.Mesh(new THREE.CylinderGeometry(25.9,25.9,.5,96,1,true),new THREE.MeshBasicMaterial({color:'#2a3a7a',side:THREE.DoubleSide}));t.position.y=-.35;s.add(t);w.led=t}
 // público: posições já; os corpos chegam com o modelo
 const crowd=[];for(let k=0;k<6;k++){const r=26.6+k*3.2;const n=Math.floor(r*3.1);for(let j=0;j<n;j++){const a=(j+(k%2)*.5)/n*TAU;if(Math.abs(a-PI/2)<.34)continue;const x=Math.cos(a)*r,z=Math.sin(a)*r;crowd.push({x,y:k*1.6-.4,z,a,ry:Math.atan2(-x,-z),ph:rnd()*TAU,side:x<0?0:1,team:rnd()<.32,cl:any(CLOTH),stick:rnd()<.18})}}
 const cr={list:crowd,all:0,sd:[0,0],ola:-99,ready:false};w.crowd=cr;
 // torres de luz, telão e estandartes das escolas
 for(let k=0;k<4;k++){const a=k/4*TAU+PI/4;s.add(mesh(new THREE.CylinderGeometry(.35,.5,30,8),std('#2f3442'),[Math.cos(a)*48,15,Math.sin(a)*48]));s.add(mesh(new THREE.BoxGeometry(4,2,1),glowM('#ffffff',2.4),[Math.cos(a)*48,30,Math.sin(a)*48],false))}
 const sbC=document.createElement('canvas');sbC.width=512;sbC.height=192;const sbT=new THREE.CanvasTexture(sbC);const sb=mesh(new THREE.PlaneGeometry(20,7.5),new THREE.MeshBasicMaterial({map:sbT}),[0,18,-44],false);s.add(sb);
 w.board=(a,b,msg)=>{const g=sbC.getContext('2d');g.fillStyle='#050816';g.fillRect(0,0,512,192);g.strokeStyle='#e2c07a';g.lineWidth=6;g.strokeRect(4,4,504,184);g.font='700 22px Figtree';g.fillStyle='#e2c07a';g.textAlign='center';g.fillText('COPA DA VÉSPERA · SENKAI-GOMA',256,40);g.font='400 84px Marcellus';g.fillStyle='#7fd8ff';g.fillText(a,150,132);g.fillStyle='#ff7ab6';g.fillText(b,362,132);g.fillStyle='#fff';g.font='400 40px Marcellus';g.fillText('×',256,124);g.font='600 18px Figtree';g.fillStyle='#cfd4e6';g.fillText(msg||'',256,172);sbT.needsUpdate=true};w.board(0,0,'Monte seu Giro');
 EL.SCHOOLS.forEach((sc,k)=>{const a=PI*1.18+k*.16;const b=mesh(new THREE.PlaneGeometry(2.4,8),std(sc.color,{side:THREE.DoubleSide}),[Math.cos(a)*44,14,Math.sin(a)*44],false);b.lookAt(0,14,0);s.add(b)});
 // efeitos: faíscas, ondas de choque, clarão, confete e rastros de giro
 const NS=180;w.sp=pts(NS,()=>[0,-99,0,'#ffe08a'],1.2,{opacity:1});s.add(w.sp);w.spv=Array.from({length:NS},()=>[0,0,0,0]);let spI=0;
 const spark=(x,y,z,n,cols,pw=1)=>{const P=w.sp.geometry.attributes.position,Cc=w.sp.geometry.attributes.color,cc=new THREE.Color();for(let k=0;k<n;k++){const i=spI++%NS,v=w.spv[i];const a=rnd()*TAU,sp2=rr(4,11)*pw;v[0]=Math.cos(a)*sp2;v[1]=rr(3,10)*pw;v[2]=Math.sin(a)*sp2;v[3]=rr(.35,.8);P.setXYZ(i,x,y,z);cc.set(any(cols));Cc.setXYZ(i,cc.r,cc.g,cc.b)}Cc.needsUpdate=true};
 const shocks=Array.from({length:5},()=>{const m=new THREE.Mesh(new THREE.RingGeometry(.82,1,64).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.visible=false;s.add(m);return m});let shI=0;
 const shock=(x,y,z,col,size)=>{const m=shocks[shI++%shocks.length];m.position.set(x,y,z);m.material.color.set(col);m.userData={t:0,size};m.visible=true};
 const flash=new THREE.PointLight(0xffffff,0,40,2);flash.position.y=4;s.add(flash);
 const NC=240;w.cf=pts(NC,()=>[0,-99,0,'#fff'],.7,{opacity:1,blending:THREE.NormalBlending});s.add(w.cf);w.cfv=Array.from({length:NC},()=>[0,0,0,0]);
 const confetti=cols=>{const P=w.cf.geometry.attributes.position,Cc=w.cf.geometry.attributes.color,cc=new THREE.Color();w.cfv.forEach((v,i)=>{const a=rnd()*TAU,r=rr(0,16);P.setXYZ(i,Math.cos(a)*r,rr(18,30),Math.sin(a)*r);v[0]=rr(-1.5,1.5);v[1]=-rr(3,6);v[2]=rr(-1.5,1.5);v[3]=rr(4,7);cc.set(any(cols));Cc.setXYZ(i,cc.r,cc.g,cc.b)});Cc.needsUpdate=true};
 const mkTrail=()=>{const N=40,g=new THREE.BufferGeometry(),idx=[];for(let i=0;i<N-1;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}g.setIndex(idx);g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*6),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(N*6),3));
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.frustumCulled=false;m.userData={N,H:[],c:new THREE.Color()};s.add(m);return m};
 const trails=[mkTrail(),mkTrail()];
 const upTrail=(tr,x,y,z,on,wd)=>{const u=tr.userData,H=u.H;if(on){H.unshift([x,y,z]);if(H.length>u.N)H.pop()}else if(H.length)H.pop();const P=tr.geometry.attributes.position,Cc=tr.geometry.attributes.color;
  for(let i=0;i<u.N;i++){const p=H[Math.min(i,H.length-1)]||[0,-99,0],q=H[Math.min(i+1,H.length-1)]||p;const dx=q[0]-p[0],dz=q[2]-p[2],l=Math.hypot(dx,dz)||1,ww=(1-i/u.N)*wd,nx=-dz/l*ww,nz=dx/l*ww;P.setXYZ(i*2,p[0]+nx,p[1],p[2]+nz);P.setXYZ(i*2+1,p[0]-nx,p[1],p[2]-nz);const f=i<H.length?Math.pow(1-i/u.N,1.6)*.9:0;Cc.setXYZ(i*2,u.c.r*f,u.c.g*f,u.c.b*f);Cc.setXYZ(i*2+1,u.c.r*f,u.c.g*f,u.c.b*f)}P.needsUpdate=Cc.needsUpdate=true};
 // corda do lançador (da mão até o Giro)
 const cords=[0,1].map(()=>{const g=new THREE.BufferGeometry().setFromPoints([V(0,-99,0),V(0,-99,0)]);const l=new THREE.Line(g,new THREE.LineBasicMaterial({color:'#ffe6a8',transparent:true,opacity:.9}));l.frustumCulled=false;s.add(l);return l});
 // jogo
 const G={score:[0,0],build:{coroa:'lamina',disco:'medio',ponta:'borracha',cor:0},rb:null,state:'build',burns:0,slow:0};w.G=G;
 const HOV=[V(-14.4,4,0),V(14.4,4,0)];
 const FT={};w.F=FT;
 const pLook=()=>{const pc=GCOL[G.build.cor||0];return{cab:'cab_curto',ace:'ace_bone',pele:'#e9c4a0',cabelo:'#2a1c14',roupa:C(pc[2]).multiplyScalar(.55).getStyle(),calca:'#20243a',ac:pc[2],lanc:pc[2]}};
 const rLook=()=>Object.assign({lanc:(LOOKS[G.rn[0]]||{}).top?.[1]},LOOKS[G.rn[0]]||LOOKS.Bastien);
 const seat=(F,x,y,z,ry)=>{F.position.set(x,y,z);F.rotation.y=ry;s.add(F)};
 const people=()=>arGLB().then(T=>{if(w.dead)return;w.T=T;
   if(!FT.J){FT.J=makeFighter(T,JUIZ);seat(FT.J,0,1.56,-18.6,0);FT.J.userData.mode='ref';
    const flag=(arm,pos,col)=>{const f=group(arm,pos);f.add(mesh(new THREE.CylinderGeometry(.025,.025,1.1,6),std('#ddd'),[0,-.45,0]));const fl=mesh(new THREE.PlaneGeometry(.55,.38),new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.5,side:THREE.DoubleSide}),[.28,-.85,0]);f.add(fl);return fl};
    FT.fA=flag(FT.J.userData.aD,[.15,-.36,.47],'#7fd8ff');FT.fB=flag(FT.J.userData.aE,[.07,-.74,.09],'#ff5fa8')}
   dropFighter(FT.A);dropFighter(FT.B);FT.A=makeFighter(T,pLook());FT.B=makeFighter(T,rLook());seat(FT.A,-18.6,3.16,0,PI/2);seat(FT.B,18.6,3.16,0,-PI/2);
   FT.A.userData.mode=FT.B.userData.mode=G.state==='launch'?'ready':'idle';
   FT.fA.material.color.set(GCOL[G.build.cor||0][2]);FT.fA.material.emissive.set(GCOL[G.build.cor||0][2]);const rc=rLook().top[1];FT.fB.material.color.set(rc);FT.fB.material.emissive.set(rc);
   if(!cr.ready)makeCrowd(T);paintFans()}).catch(e=>console.warn('arena.glb',e));
 const im=[],m4=new THREE.Matrix4(),m5=new THREE.Matrix4(),m6=new THREE.Matrix4(),qq=new THREE.Quaternion(),e3=new THREE.Euler(),v3=new THREE.Vector3(),sc3=new THREE.Vector3(1.7,1.7,1.7),hv=new THREE.Vector3();
 const makeCrowd=T=>{const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8});mat.userData.noTx=1;
  ['esp_corpo','esp_bracos','esp_cabeca','esp_cabelo'].forEach(n=>{const g=T[n]&&T[n].geometry;if(!g)return;const m=new THREE.InstancedMesh(g,mat,crowd.length);m.castShadow=false;m.receiveShadow=false;m.frustumCulled=false;s.add(m);im.push(m)});
  if(im.length<4)return;crowd.forEach((c,i)=>{im[2].setColorAt(i,C(any(SKIN)));im[3].setColorAt(i,C(any(['#1a1410','#2e1f16','#5a3622','#8a5a32','#c9a26b','#d8d4cc','#2a2638','#a8401e'])))});
  const st=crowd.filter(c=>c.stick);cr.st=st;w.sticks=pts(st.length,()=>[0,-99,0,'#fff'],.9,{opacity:1});s.add(w.sticks);cr.ready=true};
 const paintFans=()=>{if(!cr.ready)return;const ca=C(GCOL[G.build.cor||0][2]).multiplyScalar(.8),cb=C(rLook().top[1]).multiplyScalar(.8),cc=new THREE.Color();
  crowd.forEach((c,i)=>{cc.set(c.team?(c.side?cb:ca):C(c.cl));im[0].setColorAt(i,cc);im[1].setColorAt(i,cc)});im[0].instanceColor.needsUpdate=im[1].instanceColor.needsUpdate=im[2].instanceColor.needsUpdate=im[3].instanceColor.needsUpdate=true;
  const Cc=w.sticks.geometry.attributes.color;cr.st.forEach((c,i)=>{const k=c.side?cb:ca;Cc.setXYZ(i,k.r*1.3,k.g*1.3,k.b*1.3)});Cc.needsUpdate=true};
 const place=()=>{if(G.A)s.remove(G.A.t);if(G.B)s.remove(G.B.t);const pc=GCOL[G.build.cor||0],rl=rLook();G.A=makeTop(pc[1],pc[2],G.build);G.B=makeTop(rl.top[0],rl.top[1],G.rb);s.add(G.A.t,G.B.t);
  trails[0].userData.c.set(pc[2]);trails[1].userData.c.set(rl.top[1]);trails.forEach(t=>t.userData.H.length=0);
  G.A.t.position.set(-6,bowlY(6),0);G.B.t.position.set(6,bowlY(6),0);G.A.t.rotation.z=.4;G.B.t.rotation.z=-.4;G.st=null;people()};
 const rival=()=>{const r=any(RIVALS);G.rn=r;G.rb={coroa:any(['lamina','dente','lisa']),disco:any(['leve','medio','pesado']),ponta:any(['fixa','lisa','borracha'])};$('#grRivN').textContent=r[0]};
 rival();
 const card=$('#grCard'),hud=$('#grHud'),spB=$('#grSpBtn');
 const msg=t=>{$('#grMsg').textContent=t};
 const bars=st=>[['Ataque',st.atk/5],['Defesa',st.def/5],['Fôlego',st.sta/4],['Velocidade',st.spd/5]].map(([n,v])=>`<div class="gd-st"><span>${n}</span><i style="--v:${clamp(v,0,1)*100}%"></i></div>`).join('');
 const mode=(F,m)=>{if(F){F.userData.mode=m;F.userData.t0=w.now||0}};
 const show=(st)=>{G.state=st;hud.hidden=!(st==='launch'||st==='battle'||st==='result');spB.hidden=st!=='battle';card.className='gr-card gd';
  if(st==='build'){const b=G.build;mode(FT.A,'idle');mode(FT.B,'idle');mode(FT.J,'ref');const row=k=>{const p=PARTS[k].find(x=>x[0]===b[k]);return`<div class="gd-row"><span class="gd-k">${({coroa:'Coroa',disco:'Disco',ponta:'Ponta'})[k]}</span><button class="gd-arr" data-k="${k}" data-d="-1" aria-label="${k} anterior">‹</button><div class="gd-val"><b>${(q=>q[0].toUpperCase()+q.slice(1))(p[1].replace(/^(Coroa|Disco|Ponta) (de )?/,''))}</b><small>${p[2]}</small></div><button class="gd-arr" data-k="${k}" data-d="1" aria-label="${k} seguinte">›</button></div>`};
   card.innerHTML=`<div class="gd-head"><div><p class="st">Seu Giro</p><h3>${topName(b)}</h3></div><button class="gd-help" id="gH" aria-label="Como se joga">?</button></div>${row('coroa')}${row('disco')}${row('ponta')}<div class="gd-row gd-cor"><span class="gd-k">Cor</span>${GCOL.map((c,i)=>`<button class="gd-sw" data-c="${i}" aria-pressed="${i===(b.cor||0)}" aria-label="Cor ${c[0]}" style="--a:${c[1]};--b:${c[2]}"></button>`).join('')}</div><div class="gd-stats">${bars(statsOf(b))}</div><p class="gd-why">Golpe de coroa. <b>${SPEC[b.coroa][0]}</b></p><div class="gd-foot"><span class="gd-vs">contra <b>${G.rn[0]}</b><small>${G.rn[1]}</small></span><button class="b gold gd-go" id="gGo">Lançar</button></div>`;
   card.querySelectorAll('.gd-arr').forEach(x=>x.onclick=()=>{const k=x.dataset.k,L=PARTS[k],i=L.findIndex(p=>p[0]===b[k]);b[k]=L[(i+ +x.dataset.d+L.length)%L.length][0];place();show('build')});
   card.querySelectorAll('.gd-sw').forEach(x=>x.onclick=()=>{b.cor=+x.dataset.c;place();show('build')});
   $('#gH').onclick=()=>showInfo('giros-regras');$('#gGo').onclick=()=>show('launch');flyTo(V(-12,8,13),V(-3,2,0),.8)}
  if(st==='launch'){place();mode(FT.A,'ready');mode(FT.B,'ready');mode(FT.J,'ref');flyTo(V(0,21,34),V(0,2.5,0),1);msg('Kaze…');w.board(G.score[0],G.score[1],G.rn[0]+' · '+SPEC[G.rb.coroa][0]);
   card.innerHTML=`<p class="st">Rodada ${G.score[0]+G.score[1]+1} · contra ${G.rn[0]}</p><h3>Segure e solte no verde</h3><div class="meter"><div class="zone"></div><div class="fill" id="gF"></div></div><div class="gd-foot"><button class="b sm" id="gBk">Peças</button><button class="b gold gd-go" id="gL">Segurar para puxar</button></div>`;
   $('#gBk').onclick=()=>show('build');
   const btn=$('#gL'),fill=$('#gF');let t0=0,raf=0,on=false;const step=()=>{const k=(performance.now()-t0)/1400;fill.style.width=Math.min(100,k*100)+'%';G.pull=Math.min(1,k);if(k>=1.08){end(true);return}raf=requestAnimationFrame(step)};
   const begin=e=>{if(e)e.preventDefault();if(on)return;on=true;t0=performance.now();btn.classList.add('hold');mode(FT.A,'pull');mode(FT.B,'pull');raf=requestAnimationFrame(step)};
   const end=(burn)=>{if(!on)return;on=false;btn.classList.remove('hold');cancelAnimationFrame(raf);const k=(performance.now()-t0)/1400;G.pull=0;if(burn===true||k>1){G.burns++;msg('Queimou a largada!');mode(FT.A,'lose');mode(FT.B,'ready');if(G.burns>=2){G.burns=0;award(1,1,'Queimou a largada duas vezes')}else setTimeout(()=>show('launch'),900);return}launch(k)};
   btn.addEventListener('pointerdown',begin);btn.addEventListener('pointerup',()=>end());btn.addEventListener('pointerleave',()=>end());btn.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat)begin(e)});btn.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')end()});btn.focus()}
  if(st==='battle'){card.innerHTML='';spB.disabled=false;spB.innerHTML=`<b>${SPEC[G.build.coroa][0]}</b><small>Golpe de coroa · Espaço</small>`}
 };w.show=show;
 const award=(win,p,why)=>{G.st&&(G.st.done=true);G.score[win]+=p;$('#grScA').textContent=G.score[0];$('#grScB').textContent=G.score[1];msg((win?G.rn[0]:'Você')+' +'+p);w.board(G.score[0],G.score[1],why);
  cr.sd[win]=2.2;cr.all=Math.max(cr.all,.8);w.lrK=1;lr.material.color.set(win?rLook().top[1]:GCOL[G.build.cor||0][2]);spB.hidden=true;
  mode(win?FT.B:FT.A,'win');mode(win?FT.A:FT.B,'lose');mode(FT.J,win?'refB':'refA');
  const over=G.score[win]>=4;if(over)confetti(win?[rLook().top[1],'#ffffff','#e2c07a']:[GCOL[G.build.cor||0][2],'#ffffff','#e2c07a']);
  G.state='result';card.className='gr-card gd';card.innerHTML=`<p class="st">${over?'Fim de partida':'Rodada decidida'}</p><h3>${why}: ${win?G.rn[0]:'você'} +${p}</h3><p class="gd-why">${({1:'O Giro que gira por mais tempo ganha.',2:'O Giro adversário saiu da bacia.',3:'O golpe mais bonito do esporte.'})[p]||''}${over?`<br><b>${win?G.rn[0]+' venceu a partida.':'Você venceu a partida!'}</b>`:''}</p><div class="gd-foot"><button class="b sm" id="gP">Peças</button><button class="b gold gd-go" id="gN">${over?'Nova partida':'Próxima rodada'}</button></div>`;
  $('#gP').onclick=()=>show('build');$('#gN').onclick=()=>{if(over){G.score=[0,0];$('#grScA').textContent=0;$('#grScB').textContent=0;rival();w.board(0,0,'Nova partida')}show('launch')}};
 const launch=(k)=>{const pa=statsOf(G.build),pb=statsOf(G.rb);const perfect=k>=.72&&k<=.86;const pw=perfect?1.15:clamp(k*1.1,.35,1);const rq=rr(.7,1.1);
  msg(perfect?'Hanate! Perfeito!':'Hanate!');mode(FT.A,'throw');mode(FT.B,'throw');
  G.st={done:false,intro:.42,t:0,ai:rr(1.8,5.5),o:[{T:G.A,b:G.build,s:pa,h0:HOV[0].clone(),p:new THREE.Vector2(-7,rr(-1,1)),v:new THREE.Vector2(rr(1,2),(3+pa.spd)*pw),spin:pw,tilt:0,out:false,broken:false,hits:0,boost:0,guard:0},
   {T:G.B,b:G.rb,s:pb,h0:HOV[1].clone(),p:new THREE.Vector2(7,rr(-1,1)),v:new THREE.Vector2(rr(-2,-1),-(3+pb.spd)*rq),spin:rq,tilt:0,out:false,broken:false,hits:0,boost:0,guard:0}]};
  [G.A,G.B].forEach(T=>{T.t.rotation.set(0,0,0)});if(perfect){shock(-14.4,5.5,0,'#ffe6a8',3);w.shk=.12}show('battle')};
 const useSpec=(i,who)=>{const S=G.st;if(!S||S.done||S.intro>0)return;const o=S.o[i],q=S.o[1-i];if(o.used||o.out||o.broken)return;o.used=true;const sp=SPEC[o.b.coroa],col=i?rLook().top[1]:GCOL[G.build.cor||0][2];o.boost=1.1;
  if(sp[1]==='heal'){o.spin=Math.min(1.25,o.spin+.32);o.guard=2.6}else{const d=q.p.clone().sub(o.p).normalize();o.v.addScaledVector(d,sp[1]==='dash'?15:12)}
  shock(o.p.x,bowlY(o.p.length())+.3,o.p.y,col,4);spark(o.p.x,bowlY(o.p.length())+1.5,o.p.y,16,[col,'#ffffff']);msg(who+': '+sp[0]+'!');cr.sd[i]=Math.max(cr.sd[i],1);const F=i?FT.B:FT.A;if(F)F.userData.hype=1.5;if(!i)spB.disabled=true};
 spB.onclick=()=>{if(G.state==='battle')useSpec(0,'Você')};
 const onKey=e=>{if(e.code==='Space'&&G.state==='battle'&&!e.repeat&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();useSpec(0,'Você')}};
 w.enter=()=>{$('#giro').hidden=false;$('#grScA').textContent=G.score[0];$('#grScB').textContent=G.score[1];addEventListener('keydown',onKey);show(G.state==='battle'||G.state==='result'?'launch':'build')};
 w.leave=()=>{$('#giro').hidden=true;spB.hidden=true;removeEventListener('keydown',onKey)};
 w.acts=[{l:'Regras',icon:'book',f:()=>showInfo('giros-regras')},{l:'Vista geral',icon:'map',f:goHome},{l:'Voltar à capital',icon:'up',f:()=>go('arcadia')}];
 place();
 const glow=(T,spin,now)=>{const au=T.t.userData.aura,er=T.t.userData.er;au.material.opacity=clamp(spin,0,1)*.55;au.rotation.y-=.4;if(er)er.material.emissiveIntensity=1.2+clamp(spin,0,1.2)*1.6+.3*Math.sin(now*12)};
 // poses dos lutadores e do juiz
 const animF=(F,now,dt)=>{if(!F)return;const u=F.userData,m=u.mode,t=now-u.t0;u.hype=Math.max(0,u.hype-dt*.7);let upX=.03*Math.sin(now*1.7+u.ph),hdX=0,hdY=.15*Math.sin(now*.6+u.ph),eX=0,eZ=.12,dX=-.2,dZ=-.06,jy=0,k=.16;
  if(m==='ready'){dX=-.5;eX=-.25;upX=.08}
  else if(m==='pull'){const p=G.pull||Math.min(1,t*.8);dX=-.5+p*1.45;eX=-.7;upX=.1+p*.15;hdX=-.05}
  else if(m==='throw'){const q=clamp(t/.14,0,1);dX=lerp(.95,-1.5,q*q);upX=.32;eX=-.4;k=1;if(t>.9)u.mode='watch'}
  else if(m==='watch'){upX=.26+.04*Math.sin(now*2+u.ph);hdX=.22;const pump=Math.min(1,u.hype)*Math.abs(Math.sin(now*7+u.ph));eX=-.3-pump*2.4;dX=-.5}
  else if(m==='win'){eZ=2.5+.25*Math.sin(now*8);dZ=-2.5-.25*Math.sin(now*8+1);dX=0;jy=Math.abs(Math.sin(now*5.5))*.18;upX=-.12;hdX=-.25}
  else if(m==='lose'){upX=.45;hdX=.45;eZ=.04;dZ=-.04;dX=0}
  else if(m==='ref'){eZ=.08;dZ=-.08;dX=0;upX=0;hdY=.35*Math.sin(now*.8)}
  else if(m==='refA'){dZ=-2.6;dX=0;eZ=.1;hdY=-.4}else if(m==='refB'){eZ=2.6;dZ=-.1;dX=0;hdY=.4}
  const L=(o,key,v)=>{o[key]+=(v-o[key])*k};L(u.up.rotation,'x',upX);L(u.hd.rotation,'x',hdX);L(u.hd.rotation,'y',hdY);L(u.aE.rotation,'x',eX);L(u.aE.rotation,'z',eZ);L(u.aD.rotation,'x',dX);L(u.aD.rotation,'z',dZ);
  u.up.position.y=1+jy*.5;F.children[0].position.y=jy*.5};
 const hand=new THREE.Vector3();
 w.update=(dt,now)=>{w.now=now;w.lrK=Math.max(0,w.lrK-dt*.5);lr.material.emissiveIntensity=1.6+.5*Math.sin(now*3)+w.lrK*2.5;if(w.lrK<.02)lr.material.color.set('#7fd8ff');w.bsp.rotation.z+=dt*.3;
  G.slow=Math.max(0,G.slow-dt);const ts=G.slow>0?.3:1,h=Math.min(dt,1/30)*ts;
  // tremor da câmera nos golpes fortes
  w.shk=Math.max(0,(w.shk||0)-dt*.6);if(w.shk>.003)s.position.set(rr(-1,1)*w.shk,rr(-1,1)*w.shk*.5,rr(-1,1)*w.shk);else s.position.set(0,0,0);
  flash.intensity=Math.max(0,flash.intensity-dt*14);
  shocks.forEach(m=>{if(!m.visible)return;const u=m.userData;u.t+=dt;const k=u.t/.45;if(k>=1){m.visible=false;return}m.scale.setScalar(.5+k*u.size);m.material.opacity=(1-k)*.9});
  // luzes: varrem a arena e, na luta, apontam para os Giros
  const S=G.st;w.spots.forEach((l,i)=>{let tx=Math.sin(now*.5+i*2.1)*9,tz=Math.cos(now*.37+i)*9;if(S&&!S.done){const o=S.o[i%2];tx=o.p.x;tz=o.p.y}l.target.position.x+=(tx-l.target.position.x)*Math.min(1,dt*3);l.target.position.z+=(tz-l.target.position.z)*Math.min(1,dt*3)});
  w.led.material.color.setHSL((now*.05)%1,.5,.25+.25*Math.min(1,cr.all));
  // público
  cr.all=Math.max(0,cr.all-dt*.45);cr.sd[0]=Math.max(0,cr.sd[0]-dt*.5);cr.sd[1]=Math.max(0,cr.sd[1]-dt*.5);
  if(cr.ready){const olaT=now-cr.ola,SP=w.sticks.geometry.attributes.position;let si=0;
   for(let i=0;i<crowd.length;i++){const c=crowd[i];const lv=Math.min(1.4,Math.max(cr.all,cr.sd[c.side]));let wave=0;if(olaT<4){let d=((c.a-olaT*2.2)%TAU+TAU)%TAU;if(d>PI)d-=TAU;wave=Math.max(0,1-Math.abs(d)/.5)}
    const up=Math.max(Math.min(1,lv)*(.55+.45*Math.sin(c.ph*3)),wave),a=-2.45*up+Math.sin(now*8+c.ph)*.35*up+(1-up)*.05*Math.sin(now*.9+c.ph),by=Math.abs(Math.sin(now*9+c.ph*5))*.3*Math.min(1,lv)+wave*.55;
    e3.set(0,c.ry+(1-up)*.12*Math.sin(now*.4+c.ph),0);qq.setFromEuler(e3);v3.set(c.x,c.y+by,c.z);m4.compose(v3,qq,sc3);im[0].setMatrixAt(i,m4);im[2].setMatrixAt(i,m4);im[3].setMatrixAt(i,m4);
    m5.makeRotationX(a);m5.setPosition(0,1,0);m6.multiplyMatrices(m4,m5);im[1].setMatrixAt(i,m6);
    if(c.stick){hand.set(0,-.38,.5).applyMatrix4(m6);SP.setXYZ(si++,hand.x,hand.y+.25,hand.z)}}
   im.forEach(m=>m.instanceMatrix.needsUpdate=true);SP.needsUpdate=true}
  animF(FT.A,now,dt);animF(FT.B,now,dt);animF(FT.J,now,dt);
  // faíscas e confete
  const sp2=w.sp.geometry.attributes.position;w.spv.forEach((v,i)=>{if(v[3]<=0)return;v[3]-=h;v[1]-=22*h;sp2.setXYZ(i,sp2.getX(i)+v[0]*h,sp2.getY(i)+v[1]*h,sp2.getZ(i)+v[2]*h);if(v[3]<=0)sp2.setY(i,-99)});sp2.needsUpdate=true;
  const cf=w.cf.geometry.attributes.position;w.cfv.forEach((v,i)=>{if(v[3]<=0)return;v[3]-=dt;cf.setXYZ(i,cf.getX(i)+(v[0]+Math.sin(now*3+i))*dt,cf.getY(i)+v[1]*dt,cf.getZ(i)+(v[2]+Math.cos(now*2.5+i))*dt);if(v[3]<=0||cf.getY(i)<-1)cf.setY(i,-99)});cf.needsUpdate=true;
  // corda: mão do lançador até o Giro, só antes do lançamento
  [FT.A,FT.B].forEach((F,i)=>{const L=cords[i],P=L.geometry.attributes.position;if(F&&F.userData.lc&&!G.st&&G.state==='launch'){F.userData.lc.getWorldPosition(hand);const T=i?G.B:G.A;P.setXYZ(0,hand.x,hand.y,hand.z);P.setXYZ(1,T.t.position.x,T.t.position.y+3.1,T.t.position.z)}else{P.setXYZ(0,0,-99,0);P.setXYZ(1,0,-99,0)}P.needsUpdate=true});
  // antes do lançamento: na montagem seu Giro gira na vitrine; no lançamento os dois ficam presos às cordas
  if(!S){if(G.state==='launch'){[G.A,G.B].forEach((T,i)=>{const p=HOV[i];T.t.position.set(p.x,p.y+Math.sin(now*2+i)*.08,p.z);T.t.rotation.set(0,T.t.rotation.y+dt*(.6+(G.pull||0)*(i?14:22)),i?-.08:.08);glow(T,(G.pull||0)*.6,now)})}
   else{G.A.t.rotation.y+=dt*(G.state==='build'?1.2:.3);G.A.t.position.set(-6,bowlY(6)+(G.state==='build'?.6+Math.sin(now*1.6)*.25:0),0);G.B.t.position.set(6,bowlY(6),0);G.B.t.rotation.y-=dt*.3;glow(G.A,G.state==='build'?.5:.2,now);glow(G.B,.2,now)}
   trails.forEach(t=>upTrail(t,0,0,0,false,0));return}
  const[a,b]=S.o;
  // voo da corda até a bacia
  if(S.intro>0){S.intro-=h;const k=1-Math.max(0,S.intro)/.42;S.o.forEach(o=>{const x=lerp(o.h0.x,o.p.x,k),z=lerp(o.h0.z,o.p.y,k),y=lerp(o.h0.y,bowlY(o.p.length()),k)+Math.sin(k*PI)*2.2;o.T.t.position.set(x,y,z);o.T.t.rotation.y+=h*o.spin*38;glow(o.T,o.spin,now)});
   if(S.intro<=0){S.o.forEach((o,i)=>{const y=bowlY(o.p.length());shock(o.p.x,y+.2,o.p.y,i?rLook().top[1]:GCOL[G.build.cor||0][2],3.5);spark(o.p.x,y+.5,o.p.y,10,['#ffffff','#ffe08a'],.7)});cr.ola=now;cr.all=Math.max(cr.all,.5);w.shk=.08}return}
  S.t+=h;
  if(!S.done){
   if(!b.used&&(S.t>S.ai||b.spin<.45))useSpec(1,G.rn[0]);
   for(const o of S.o){o.boost=Math.max(0,o.boost-h);o.guard=Math.max(0,o.guard-h);if(o.out||o.broken)continue;o.v.addScaledVector(o.p,-2.8*h);{const q=S.o[0]===o?S.o[1]:S.o[0];if(!q.out&&!q.broken){const d=q.p.clone().sub(o.p);if(d.length()>.1)o.v.addScaledVector(d.normalize(),1.3*h)}}const perp=new THREE.Vector2(-o.p.y,o.p.x).normalize();o.v.addScaledVector(perp,o.spin*(2+o.s.spd*.25)*h);o.v.multiplyScalar(1-(.32+o.s.grip*.08)*h);o.p.addScaledVector(o.v,h);
    o.spin-=h*.1*(1.35-o.s.sta*.11);if(o.spin<.3)o.tilt=Math.min(1.25,o.tilt+h*(.35-o.spin)*3);
    // raspando na borda: faíscas
    const pr=o.p.length();if(pr>BR-1.6&&o.v.length()>6&&rnd()<h*14)spark(o.p.x,bowlY(pr)+.4,o.p.y,2,['#ffe08a','#ffffff'],.5);
    if(pr>BR+.4)o.out=true}
   if(!a.out&&!b.out&&!a.broken&&!b.broken){const d=b.p.clone().sub(a.p),dist=d.length();if(dist<4.3){const n=d.normalize(),rel=Math.max(0,a.v.clone().sub(b.v).dot(n));const j=rel*.9+3.2;
     const atk=o=>o.s.atk*(o.boost>0?SPEC[o.b.coroa][2]:1),def=o=>o.s.def+(o.guard>0?2:0);
     const ja=j*(1+atk(b)*.12-def(a)*.1)/a.s.mass,jb=j*(1+atk(a)*.12-def(b)*.1)/b.s.mass;a.v.addScaledVector(n,-ja);b.v.addScaledVector(n,jb);const ov=4.3-dist;a.p.addScaledVector(n,-ov/2);b.p.addScaledVector(n,ov/2);
     a.spin-=.03+atk(b)*.012;b.spin-=.03+atk(a)*.012;a.hits++;b.hits++;
     [[a,b],[b,a]].forEach(([o,q])=>{if(o.boost>0&&SPEC[o.b.coroa][1]==='bite'){q.spin-=.14;o.spin=Math.min(1.25,o.spin+.08)}});
     const mx=(a.p.x+b.p.x)/2,mz=(a.p.y+b.p.y)/2,my=bowlY(Math.hypot(mx,mz))+2.2,pw=Math.max(ja,jb),crit=(a.boost>0||b.boost>0)&&pw>7;
     spark(mx,my,mz,Math.round(clamp(pw*2.2,8,40)),['#ffffff','#ffe08a',GCOL[G.build.cor||0][2],rLook().top[1]],clamp(pw/9,.6,1.6));shock(mx,my-1.6,mz,'#fff2c8',clamp(pw*.35,1.5,7));
     flash.position.set(mx,my+1,mz);flash.intensity=clamp(pw*.3,.8,5);w.shk=Math.max(w.shk,clamp(pw*.012,.03,.3));cr.all=Math.max(cr.all,clamp(pw/14,.3,1));
     [FT.A,FT.B].forEach(F=>{if(F)F.userData.hype=Math.max(F.userData.hype,clamp(pw/10,.3,1.2))});
     if(crit||pw>13){G.slow=.55;msg(crit?'Golpe crítico!':'Que choque!')}
     a.boost=b.boost=0;
     const brk=(o,oth,jj)=>o.hits>2&&jj>9&&rnd()<.09*(oth.s.atk/(o.s.def+1));if(brk(a,b,ja)){a.broken=true}else if(brk(b,a,jb)){b.broken=true}
     [a,b].forEach(o=>{if(o.broken){Object.values(o.T.parts).forEach(p=>{p.userData.v=V(rr(-6,6),rr(5,10),rr(-6,6))});G.slow=.9;w.shk=.4;flash.intensity=8;shock(o.p.x,bowlY(o.p.length())+.4,o.p.y,'#ffffff',9);spark(o.p.x,bowlY(o.p.length())+2,o.p.y,50,['#ffffff','#ffe08a','#ff8a3d'],1.6)}})}}
   const r=()=>{if(a.broken)return award(1,3,'Quebra');if(b.broken)return award(0,3,'Quebra');if(a.out)return award(1,a.hits<=1?3:2,a.hits<=1?'Coroa limpa':'Expulsão');if(b.out)return award(0,b.hits<=1?3:2,b.hits<=1?'Coroa limpa':'Expulsão');if(a.spin<=0&&b.spin<=0)return award(a.spin>b.spin?0:1,1,'Fôlego');if(a.spin<=0)return award(1,1,'Fôlego');if(b.spin<=0)return award(0,1,'Fôlego')};r();
   $('#grSpA').style.width=clamp(a.spin,0,1.2)/1.2*100+'%';$('#grSpB').style.width=clamp(b.spin,0,1.2)/1.2*100+'%'}
  S.o.forEach((o,i)=>{const T=o.T;glow(T,o.broken||o.out?0:o.spin,now);if(o.broken){Object.values(T.parts).forEach(p=>{if(!p.userData.v)return;p.userData.v.y-=20*h;p.position.addScaledVector(p.userData.v,h);p.rotation.x+=h*5;if(p.position.y<-8)p.visible=false})}
   const rr2=o.p.length();let y=bowlY(rr2);if(o.out){o.fall=(o.fall||0)+h;y=BD+.5-o.fall*o.fall*14;o.p.multiplyScalar(1+h*.8)}
   T.t.position.set(o.p.x,y,o.p.y);T.t.rotation.y+=h*Math.max(o.spin,0)*38;if(o.spin>0){T.t.rotation.x=o.tilt*Math.sin(now*6)*.6;T.t.rotation.z=o.tilt*Math.cos(now*6)*.6}else{T.t.rotation.x=1.1;T.t.rotation.z=0}
   upTrail(trails[i],o.p.x,y+2.25,o.p.y,!o.broken&&o.spin>.05&&!S.done,.35+.5*clamp(o.spin,0,1)+(o.boost>0?.5:0))})};
 w.dispose=()=>{w.dead=true};
}});
