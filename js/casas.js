/* ================= KIT DA VILA DA RAIZ =================
   Casas-tronco, pontes de tábuas, quintais, fumaça e caminhos de terra.
   Usado na Vila da Raiz e no anel de casas em volta do Templo do Ciclo. */
const VL={},VLG={};
/* modelos do Blender (tools/blender/build_vila.py): carrega uma vez, devolve {nome: malha} */
function vlGLB(name){if(!VLG[name])VLG[name]=(THREE.GLTFLoader?fetch(`models/${name}.glb?b=114`,{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}):Promise.reject(new Error('sem GLTFLoader')))
  .then(buf=>new Promise((ok,no)=>new THREE.GLTFLoader().parse(buf,'',ok,no))).then(gl=>{const M={};gl.scene.traverse(o=>{if(!o.isMesh)return;o.castShadow=o.receiveShadow=true;const m=o.material;
   // o site usa as cores "como estão" (sem conversão sRGB); as texturas assadas seguem a mesma regra
   if(m.map){m.map.encoding=THREE.LinearEncoding;m.map.anisotropy=4;m.map.needsUpdate=true}if(m.normalMap)m.normalScale.multiplyScalar(1.2);m.metalness=0;m.userData.noTx=1;M[o.name]=o});return M});return VLG[name]}
function vlMats(){if(VL.m)return VL.m;
 VL.m={plank:new THREE.MeshStandardMaterial({map:plankTex('#8a5a38',8,.45),roughness:.85}),wood:std('#4e3322',{roughness:.85}),woodL:std('#8a6440',{roughness:.85}),stone:std('#8d877e',{roughness:.95,flatShading:true}),
  rope:std('#b8a27a',{roughness:1}),straw:['#b8955a','#a3824c','#c4a468'].map(c=>std(c,{flatShading:true,roughness:1})),strawD:std('#7a6238',{flatShading:true,roughness:1}),moss:std('#5a8a44',{flatShading:true,roughness:1}),
  gill:std('#efe2c8',{roughness:.9,side:THREE.DoubleSide}),spot:std('#fff8ea',{roughness:.6}),caps:['#b8352a','#cf6f34','#e8d8b6','#8e4a74'].map(c=>std(c,{roughness:.62})),
  pipe:std('#6a6f76',{metalness:.5,roughness:.5}),soil:std('#5a4030',{roughness:1}),cab:std('#6fae4a',{flatShading:true,roughness:.9}),
  cloth:['#e8dcc0','#c0392b','#3a6a9a','#e6b84a','#7a9a5a'].map(c=>std(c,{side:THREE.DoubleSide,roughness:.9})),
  flower:['#ff9ec4','#ffd36b','#9fd0ff','#ffffff','#e07a5a'],bark:flMat({gi:0}),leaf:flMat({bend:.004,gi:.25})};
 return VL.m}
// raio do tronco numa altura (o tronco afina para cima)
const vlR=(R,H,y)=>lerp(R*1.1,R*.9,clamp(y/H,0,1));
/* casa-tronco. o: {p:[x,y,z], look:[x,y,z], R, H, roof:'thatch'|'cap'|'leaf', deck, stairs}
   devolve {g, deckY, deckR, chim:Vector3 (mundo) | null} */
function vlHouse(w,par,o){const M=vlMats(),R=o.R,H=o.H,g=group(par,o.p||[0,0,0]);if(o.look)g.lookAt(...o.look);
 if(!w.vlWin){w.vlWin=winMat('#3a2a1e','#ffbf6a',1.5,{roughness:.6});w.win.push(w.vlWin)}const gw=w.vlWin;
 // tronco com casca listrada e raízes que agarram o chão
 const bA=C(any(['#6e5038','#624a34','#74533a'])),bB=C('#34241a'),bk=(c,u,s2)=>{const k=.5+.5*Math.sin(s2*TAU*11+u*6+Math.sin(s2*TAU*3+u*4)*2.2);c.copy(bA).lerp(bB,k*k*.85);if(u<.12)c.lerp(C('#4f6a34'),(.12-u)*4)},P=[[flLimb([[0,-.6,0],[rr(-.15,.15),H*.4,0],[rr(-.2,.2),H*.8,rr(-.15,.15)],[0,H+.4,0]],R*1.1,R*.9,10,18,bk)]];
 const nR=5+(rnd()*3|0);for(let k=0;k<nR;k++){const a=k/nR*TAU+rr(-.25,.25),L=R*rr(1.7,2.2);P.push([flLimb([[Math.cos(a)*R*.7,R*.7,Math.sin(a)*R*.7],[Math.cos(a)*R*1.25,.35,Math.sin(a)*R*1.25],[Math.cos(a)*L,-.35,Math.sin(a)*L]],R*.3,R*.08,7,7,bk)])}
 const trunkM=mesh(flMerge(P),M.bark);g.add(trunkM);
 // porta em arco com moldura, degraus, telhadinho e lanterna
 const zd=vlR(R,H,1.2)-.05;
 {const d=group(g,[0,0,zd]);d.add(mesh(new THREE.PlaneGeometry(1.7,1.8),M.plank,[0,.9,.02],false),mesh(new THREE.CircleGeometry(.85,18,0,PI),M.plank,[0,1.8,.02],false));
  d.add(mesh(new THREE.TorusGeometry(.95,.13,6,18,PI),M.wood,[0,1.8,.08]),mesh(new THREE.BoxGeometry(.24,1.85,.24),M.wood,[-.95,.9,.08]),mesh(new THREE.BoxGeometry(.24,1.85,.24),M.wood,[.95,.9,.08]));
  d.add(mesh(new THREE.CircleGeometry(.2,12),gw,[0,1.85,.05],false),mesh(new THREE.SphereGeometry(.07,6,4),std('#c8a670',{metalness:.6}),[.55,.95,.1],false));
  d.add(mesh(new THREE.BoxGeometry(1.9,.22,.7),M.stone,[0,.05,.55]),mesh(new THREE.BoxGeometry(1.5,.2,.55),M.stone,[0,-.1,1.1]));
  d.add(mesh(gableGeo(2.8,.85,1.3),M.wood,[0,2.95,.45]));
  const lb=group(d,[1.35,2.55,.4]);lb.add(mesh(new THREE.BoxGeometry(.06,.06,.5),M.wood,[0,.35,-.2],false),mesh(new THREE.CylinderGeometry(.13,.16,.34,6),std('#3a2a1e'),[0,0,0],false),mesh(new THREE.SphereGeometry(.11,8,6),glowM('#ffd27f',2.2),[0,0,0],false))}
 // janelas redondas com moldura e cruz, uma com floreira
 const WN=[[.75,H*.36],[-.8,H*.76],[2.3,H*.4]];if(H>6)WN.push([-2.2,H*.86]);
 WN.forEach(([a,y],k)=>{const r=vlR(R,H,y)-.04,wg=group(g,[Math.sin(a)*r,y,Math.cos(a)*r],a);wg.add(mesh(new THREE.CircleGeometry(.42,16),gw,[0,0,.02],false),mesh(new THREE.TorusGeometry(.46,.08,6,18),M.wood,[0,0,.05],false),mesh(new THREE.BoxGeometry(.06,.86,.06),M.wood,[0,0,.06],false),mesh(new THREE.BoxGeometry(.86,.06,.06),M.wood,[0,0,.06],false));
  if(k===0){wg.add(mesh(new THREE.BoxGeometry(1,.22,.3),M.woodL,[0,-.6,.2],false));wg.add(inst(new THREE.SphereGeometry(.1,6,4),std('#ffffff'),7,(q,i)=>{q.position.set(-.4+i*.13,-.42+rr(0,.08),.2+rr(-.05,.05));return any(M.flower)},false))}});
 // varanda em volta do tronco, com escada em espiral
 let deckY=null,deckR=null;if(o.deck){deckY=H*.56;deckR=vlR(R,H,deckY)+1.35;
  g.add(mesh(new THREE.CylinderGeometry(deckR,deckR,.22,30),M.woodL,[0,deckY,0]));
  g.add(inst(new THREE.BoxGeometry(.1,.9,.1),M.wood,22,(q,i)=>{const a=i/22*TAU;q.position.set(Math.cos(a)*(deckR-.08),deckY+.55,Math.sin(a)*(deckR-.08))},false));
  g.add(mesh(new THREE.TorusGeometry(deckR-.08,.05,5,40).rotateX(PI/2),M.wood,[0,deckY+1,0],false));
  g.add(inst(new THREE.BoxGeometry(.16,.2,deckR-R*.6),M.wood,10,(q,i)=>{const a=i/10*TAU,rm=(deckR+R*.6)/2;q.position.set(Math.cos(a)*rm,deckY-.2,Math.sin(a)*rm);q.rotation.y=PI/2-a},false));
  if(o.stairs!==false){const n=Math.ceil(deckY/.42),a0=1.15;g.add(inst(new THREE.BoxGeometry(1.1,.12,.5),M.woodL,n,(q,i)=>{const a=a0+i*.16,y=(i+1)*deckY/(n+1),rr2=deckR+.6;q.position.set(Math.sin(a)*rr2,y,Math.cos(a)*rr2);q.rotation.y=a+PI/2}))}}
 // telhado
 let chim=null;const top=H+.3;
 if(o.roof==='cap'){const cr=R*1.85,cm=any(M.caps);const cap=mesh(new THREE.SphereGeometry(cr,26,12,0,TAU,0,PI/2),cm,[0,top-.2,0]);cap.scale.y=.6;g.add(cap);
  g.add(mesh(new THREE.ConeGeometry(cr*.98,cr*.36,26,1,true).rotateX(PI),M.gill,[0,top-.2-cr*.18+.02,0],false));
  if(cm!==M.caps[2])g.add(inst(new THREE.SphereGeometry(1,10,6),M.spot,11,(q,i)=>{const ph=rr(.2,1.25),t=i/11*TAU+rr(-.2,.2),x=Math.sin(ph)*Math.cos(t)*cr,yy=Math.cos(ph)*cr*.6,z=Math.sin(ph)*Math.sin(t)*cr;const n=V(x/(cr*cr),yy/(cr*cr*.36),z/(cr*cr)).normalize();q.position.set(x,top-.2+yy,z);q.quaternion.setFromUnitVectors(V(0,1,0),n);const s2=rr(.28,.5)*R/3;q.scale.set(s2,s2*.3,s2)},false));
  const pp=group(g,[cr*.55,top-.2+cr*.6*.62,-cr*.35]);pp.add(mesh(new THREE.CylinderGeometry(.16,.16,1.4,8),M.pipe,[0,.6,0]),mesh(new THREE.ConeGeometry(.32,.3,8),M.pipe,[0,1.45,0]));chim=anchor(pp,0,1.7,0)}
 else if(o.roof==='leaf'){const L=[];for(let k=0;k<5;k++){const a=k/5*TAU+rr(-.3,.3),d=k?R*rr(.7,1.1):0;L.push([flBlob(R*rr(.95,1.25),1,.3,.68),(c,x,y,z,ny)=>c.set('#2f6a3a').lerp(C('#7ab85a'),clamp(ny*.5+.45,0,1)),flMx([Math.cos(a)*d,top+R*.5+(k?0:R*.45),Math.sin(a)*d])])}
  g.add(mesh(new THREE.CylinderGeometry(R*1.05,R*.95,.5,18),M.woodL,[0,top-.1,0]));g.add(mesh(flMerge(L),M.leaf));
  g.add(inst(new THREE.SphereGeometry(.12,6,4),glowM('#ffe8a8',1.6),6,(q,i)=>{const a=i/6*TAU;q.position.set(Math.cos(a)*R*1.6,top+R*.2-rr(.4,1.2),Math.sin(a)*R*1.6)},false))}
 else{const T=[[1.78,.34],[1.32,.3],[.86,.28]];let y=top-.25;T.forEach(([k,hh],i)=>{const h=H*hh,geo=new THREE.ConeGeometry(R*k,h,20,2);const p=geo.attributes.position;for(let j=0;j<p.count;j++){const f=1+rr(-.05,.05);p.setX(j,p.getX(j)*f);p.setZ(j,p.getZ(j)*f)}geo.computeVertexNormals();g.add(mesh(geo,M.straw[i],[0,y+h/2,0]));
   g.add(mesh(new THREE.TorusGeometry(R*k*.97,.11,5,26).rotateX(PI/2),M.strawD,[0,y+.04,0],false));y+=h*.52});
  g.add(mesh(new THREE.CylinderGeometry(.08,.12,1.2,6),M.wood,[0,y+H*.16,0]));
  g.add(inst(flBlob(1,1,.35,.35),M.moss,4,(q,i)=>{const a=rr(0,TAU),k=rr(.55,1.05);q.position.set(Math.cos(a)*R*k,top+H*.34*(1.4-k),Math.sin(a)*R*k);q.scale.set(rr(.5,.9),rr(.3,.5),rr(.5,.9))},false));
  const ch=group(g,[R*.75,top+H*.12,-R*.55]);ch.add(mesh(new THREE.BoxGeometry(.75,H*.42,.75),M.stone,[0,0,0]),mesh(new THREE.BoxGeometry(.95,.16,.95),M.stone,[0,H*.21+.08,0]));chim=anchor(ch,0,H*.21+.4,0)}
 // troca tronco e telhado pelos modelos do Blender quando chegam (os de código ficam até lá)
 const roofOld=g.children.filter(c=>c.material&&(M.straw.includes(c.material)||c.material===M.strawD||c.material===M.moss||c.material===M.gill||c.material===M.spot||M.caps.includes(c.material)||c.material===M.leaf)),capM=(roofOld.find(c=>M.caps.includes(c.material))||{}).material;
 vlGLB('vila_casa').then(G=>{const s=R/3,add=(n,sc,dy,mat)=>{const src=G[n];if(!src)return;const m=src.clone();if(mat)m.material=mat;m.scale.copy(sc);m.position.y=dy;g.add(m)};
  g.remove(trunkM);add('tronco',V(s,H/9,s),0);roofOld.forEach(c=>g.remove(c));const S=V(s,s,s);
  if(o.roof==='cap'){const cm=G.chapeu.material.clone();cm.color.copy(capM.color);const dy=H+.1-9.1*s;add('chapeu',S,dy,cm);add('lamelas',S,dy);if(capM!==M.caps[2])add('pintas',S,dy)}
  else if(o.roof==='leaf')add('copa',S,H+.3-9.3*s);else add('palha',V(s,H/9,s),0)}).catch(e=>console.warn('casa do Blender não carregou, fica a de código',e));
 g.updateMatrixWorld(true);let cw=null;if(chim){cw=new THREE.Vector3();chim.getWorldPosition(cw)}
 return{g,deckY,deckR,chim:cw}}
/* ponte de tábuas com cordas entre dois pontos (mundo) */
function vlBridge(par,A,B,o={}){const M=vlMats(),L=A.distanceTo(B),n=Math.max(4,Math.round(L/.42)),sag=o.sag??Math.min(2.2,L*.07),P=[],dir=B.clone().sub(A).setY(0).normalize(),side=V(-dir.z,0,dir.x);
 for(let i=0;i<=n;i++){const t=i/n,p=A.clone().lerp(B,t);p.y-=Math.sin(t*PI)*sag;P.push(p)}
 par.add(inst(new THREE.BoxGeometry(1.25,.08,.34),M.plank,n,(q,i)=>{const p=P[i].clone().lerp(P[i+1],.5);q.position.copy(p);q.lookAt(P[i+1].x,P[i+1].y,P[i+1].z);q.rotateZ(rr(-.05,.05))}));
 [-.68,.68].forEach(s2=>{const R2=P.map((p,i)=>{const t=i/n;return[p.x+side.x*s2,p.y+.95+Math.sin(t*PI)*sag*.35,p.z+side.z*s2]});par.add(tube(R2,.045,M.rope,Math.max(12,n)));
  par.add(inst(new THREE.CylinderGeometry(.025,.025,1,4),M.rope,Math.floor(n/3),(q,i)=>{const j=i*3+1,p=P[j],t=j/n,y1=p.y+.95+Math.sin(t*PI)*sag*.35;q.position.set(p.x+side.x*s2,(p.y+y1)/2,p.z+side.z*s2);q.scale.y=y1-p.y},false))});
 if(o.lights){const L2=pts(5,j=>{const p=P[Math.round((j+.5)/5*n)];return[p.x,p.y+1.25,p.z,'#ffd27f']},1.6,{opacity:.95});par.add(L2)}
 return P}
/* quintal: lenha, horta, varal ou barris. p no mundo, a = ângulo */
function vlYard(par,p,a,kind){const M=vlMats(),g=group(par,p,a);kind=kind||any(['lenha','horta','varal','barris']);
 if(kind==='lenha'){g.add(inst(new THREE.CylinderGeometry(.17,.17,1.3,7).rotateZ(PI/2),std('#8a6a48',{roughness:1}),14,(q,i)=>{const row=i<5?0:i<9?1:i<12?2:3,k=i-[0,5,9,12][row];q.position.set(0,.17+row*.3,(k-([5,4,3,2][row]-1)/2)*.35);return any(['#8a6a48','#7a5a3e','#9a7a58'])}));g.add(mesh(gableGeo(1.9,.5,2.2),M.wood,[0,1.4,0]).rotateY(PI/2))}
 else if(kind==='horta'){g.add(mesh(new THREE.BoxGeometry(3,.3,1.8),M.soil,[0,.15,0]));g.add(inst(flBlob(.28,1,.3,.7),M.cab,12,(q,i)=>{q.position.set(-1.15+(i%6)*.46,.38,i<6?-.4:.4);q.scale.setScalar(rr(.8,1.2))},false));
  g.add(inst(new THREE.BoxGeometry(.06,.6,.06),M.wood,10,(q,i)=>{q.position.set(-1.6+i*.355,.3,1.1)},false),mesh(new THREE.BoxGeometry(3.3,.05,.05),M.wood,[0,.5,1.1],false))}
 else if(kind==='varal'){g.add(mesh(new THREE.CylinderGeometry(.07,.08,2.2,6),M.wood,[-1.8,1.1,0]),mesh(new THREE.CylinderGeometry(.07,.08,2.2,6),M.wood,[1.8,1.1,0]));g.add(tube([[-1.8,2.05,0],[0,1.85,0],[1.8,2.05,0]],.02,M.rope,12));
  for(let i=0;i<4;i++){const c=mesh(new THREE.PlaneGeometry(.6,rr(.6,.95)),any(M.cloth),[-1.2+i*.8,1.55,0],false);c.position.y=1.95-Math.sin((i+.5)/4*PI)*.17-c.geometry.parameters.height/2;c.rotation.y=rr(-.15,.15);g.add(c)}}
 else{g.add(mesh(new THREE.CylinderGeometry(.42,.38,.95,12),M.woodL,[0,.47,0]),mesh(new THREE.TorusGeometry(.43,.03,4,16).rotateX(PI/2),M.pipe,[0,.7,0],false),mesh(new THREE.CylinderGeometry(.38,.34,.85,12),std('#6a4a30'),[.9,.42,.2]),mesh(new THREE.BoxGeometry(.8,.6,.8),M.woodL,[.2,.3,-.85]).rotateY(.3))}
 return g}
/* fumaça das chaminés: devolve update(dt,now) */
function vlSmoke(par,E){const per=18,N=E.length*per;if(!N)return()=>{};const P=pts(N,()=>[0,-99,0,'#e8e4dc'],1.5,{opacity:.32,blending:THREE.NormalBlending});P.frustumCulled=false;par.add(P);const ph=[...Array(N)].map(()=>rnd());
 return(dt,now)=>{const a=P.geometry.attributes.position;for(let i=0;i<N;i++){const e=E[i/per|0],t=(now*.18+ph[i])%1;a.setXYZ(i,e.x+t*2.2+Math.sin(now+i)*.25*t,e.y+t*5,e.z+t*.8+Math.cos(now*.7+i)*.25*t)}a.needsUpdate=true}}
/* caminho de terra: faixa sobre o chão seguindo pontos [x,z]; h(x,z) = altura do chão */
function vlPath(par,pts2,wd,h,o={}){const cv=new THREE.CatmullRomCurve3(pts2.map(p=>V(p[0],0,p[1]))),n=Math.max(8,Math.round(cv.getLength()/1.2)),pos=[],col=[],idx=[],c=new THREE.Color(),A=C(o.c0||'#8a7050'),B=C(o.c1||'#6e5a40');
 for(let i=0;i<=n;i++){const u=i/n,p=cv.getPointAt(u),t=cv.getTangentAt(u),s=V(-t.z,0,t.x),W=wd*(1+(fbm(u*9+3,1.7,2)-.5)*.5)*(o.taper?lerp(1,.55,u):1);
  for(const k of[-1,-.5,0,.5,1]){const x=p.x+s.x*W*k/2,z=p.z+s.z*W*k/2;pos.push(x,(h?h(x,z):0)+.07,z);c.copy(A).lerp(B,clamp(fbm(x*.4,z*.4,2)*1.4-.2,0,1));if(Math.abs(k)===1)c.lerp(C('#5a7a3a'),.55);col.push(c.r,c.g,c.b)}}
 for(let i=0;i<n;i++)for(let j=0;j<4;j++){const a=i*5+j,b=a+5;idx.push(a,a+1,b,b,a+1,b+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
 const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.receiveShadow=true;par.add(m);return m}
