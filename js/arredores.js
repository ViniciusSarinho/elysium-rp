/* Nova Arcádia por fora do anel. O planalto em volta da capital sai do relevo da própria ilha (a floresta da Vila da Raiz a oeste,
   as montanhas a nordeste, o mar no horizonte), com rio, campos, fazendas, a linha do maglev até a Vila e a vida que passa por eles.
   1 unidade da ilha = 1/K unidades da capital; a altura é exagerada por VS para o planalto ler de perto. */
const ARC={K:.168,VS:2.4,R:800,SEA:-22.8};
function arcTex(n,rx=1,ry=rx){const t=new THREE.TextureLoader().load('textures/'+n+'.jpg?v=1');t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t}
function arcBase(x,z){const r=Math.hypot(x,z),X=CAP[0]+x*ARC.K,Z=CAP[1]+z*ARC.K;
 const h=(islandH(X,Z)-9.5)*ARC.VS+(fbm(x*.016+3,z*.016+8,4)-.5)*16*sstep(140,240,r);return h*sstep(118,172,r)}

function arcEnv(w){const s=w.scene,E={};w.env=E;
 /* ---------- o rio: nasce nas montanhas, passa a leste da capital e desce para o mar no sudeste ---------- */
 const RC=new THREE.CatmullRomCurve3([[330,-360],[262,-262],[214,-170],[190,-82],[178,6],[186,96],[222,188],[284,268],[360,350],[440,430]].map(([x,z])=>V(x,0,z)));
 const RP=RC.getSpacedPoints(160).map(p=>[p.x,p.z]);const RY=[];RP.forEach(([x,z],i)=>{const h=arcBase(x,z)-1.6;RY.push(i?Math.min(RY[i-1]-.02,h):h)});
 for(let i=0;i<RY.length;i++)RY[i]=Math.max(RY[i],ARC.SEA+.15);
 const rivNear=(x,z)=>{let bd=1e9,by=0,bi=0;for(let i=0;i<RP.length-1;i++){const[ax,az]=RP[i],[bx,bz]=RP[i+1],dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz;const t=clamp(((x-ax)*dx+(z-az)*dz)/l,0,1),px=ax+dx*t-x,pz=az+dz*t-z,d=px*px+pz*pz;if(d<bd){bd=d;by=lerp(RY[i],RY[i+1],t);bi=i+t}}return[Math.sqrt(bd),by,bi]};
 const rW=i=>5+i/RP.length*7;
 /* ---------- a linha do maglev: da Estação Central até a Vila da Raiz ---------- */
 const VL=[(VILA[0]-CAP[0])/ARC.K,(VILA[1]-CAP[1])/ARC.K];
 const ML=new THREE.CatmullRomCurve3([[-49,58],[-76,80],[-118,96],[-160,96],[VL[0]+34,VL[1]+14]].map(([x,z])=>V(x,0,z)));const MP=ML.getSpacedPoints(80).map(p=>[p.x,p.z]);
 const segD=(P,x,z)=>{let bd=1e9;for(let i=0;i<P.length-1;i++){const[ax,az]=P[i],[bx,bz]=P[i+1],dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz,t=clamp(((x-ax)*dx+(z-az)*dz)/l,0,1),px=ax+dx*t-x,pz=az+dz*t-z;bd=Math.min(bd,px*px+pz*pz)}return Math.sqrt(bd)};
 /* ---------- estradas: as avenidas seguem para fora do anel ---------- */
 const RD=[0,1,2,3,5,6,7].map(k=>k*PI/4);const roadD=(x,z)=>{const r=Math.hypot(x,z);if(r<112)return 1e9;let d=1e9;const a=Math.atan2(z,x);RD.forEach(v=>{if(Math.cos(a-v)>0){const q=r*Math.abs(Math.sin(a-v))+Math.max(0,r-430)*.5;d=Math.min(d,q)}});return d};
 /* ---------- relevo final, com o leito do rio escavado ---------- */
 const arcH=(x,z)=>{let h=arcBase(x,z);const r=Math.hypot(x,z);if(r>150&&x>135){const[d,ry,bi]=rivNear(x,z),wd=rW(bi);if(d<wd+26){const bed=ry-2.4,tgt=bed+Math.max(0,d-wd*.6)*.5;h=Math.min(h,lerp(h,tgt,sstep(wd+26,wd*.6,d)));if(d<wd)h=Math.min(h,bed)}}return h};
 E.h=arcH;
 /* campos: retalhos em grade girada, em zonas planas longe da floresta */
 const FCOL=['#d9c27a','#a9cf6a','#9b7b55','#b9a0d6','#e8c84a','#8fbf5a','#cfb47a'];const fc=Math.cos(.35),fs=Math.sin(.35);
 const fieldAt=(x,z,h,X,Z)=>{const r=Math.hypot(x,z);if(r<150||r>470||h<-17||h>44)return-1;if(fbm(x*.006+11,z*.006+2,3)<.43||forestMask(X,Z)>.52)return-1;
  const u=x*fc-z*fs,v=x*fs+z*fc,cu=Math.floor(u/34),cv=Math.floor(v/22),fu=u/34-cu,fv=v/22-cv;if(fu<.05||fv<.07)return-2;return Math.floor(Math.abs(Math.sin(cu*12.9898+cv*78.233)*43758.5)%FCOL.length)};
 /* ---------- malha do terreno ---------- */
 {const NA=240,RR=[0,40,80,104,114];for(let j=1;j<=110;j++)RR.push(116+(ARC.R-116)*Math.pow(j/110,1.45));
  const nV=RR.length*NA,P=new Float32Array(nV*3),UV=new Float32Array(nV*2),CO=new Float32Array(nV*3),IX=[];
  RR.forEach((r,i)=>{for(let k=0;k<NA;k++){const a=k/NA*TAU,x=Math.cos(a)*r,z=Math.sin(a)*r,o=i*NA+k;P[o*3]=x;P[o*3+1]=r<116?0:arcH(x,z);P[o*3+2]=z;UV[o*2]=x/22;UV[o*2+1]=z/22}});
  for(let i=0;i<RR.length-1;i++)for(let k=0;k<NA;k++){const a=i*NA+k,b=i*NA+(k+1)%NA,c=a+NA,d=b+NA;IX.push(a,b,c,b,d,c)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('uv',new THREE.BufferAttribute(UV,2));g.setIndex(IX);g.computeVertexNormals();
  const N=g.attributes.normal,c=new THREE.Color(),A=C('#8cc063'),B=C('#5f9c4b'),dry=C('#b5bf6e'),forest=C('#3d6c38'),rock=C('#8f8b84'),rock2=C('#6f6c68'),snow=C('#f4f6f8'),sand=C('#e6d6aa'),wet=C('#6f8f80'),dirt=C('#cdbb92'),hedge=C('#4e7d3f'),FC=FCOL.map(C);
  for(let o=0;o<nV;o++){const x=P[o*3],h=P[o*3+1],z=P[o*3+2],r=Math.hypot(x,z),X=CAP[0]+x*ARC.K,Z=CAP[1]+z*ARC.K,ny=N.getY(o);
   c.copy(A).lerp(B,clamp(fbm(x*.04+3,z*.04+7,4)*1.4-.2,0,1));
   if(r>=116){c.lerp(dry,clamp((fbm(x*.01+9,z*.01+1,3)-.45)*2,0,.6));const fm=forestMask(X,Z);c.lerp(forest,sstep(.42,.6,fm));
    const f=fieldAt(x,z,h,X,Z);if(f>=0){const u=x*fc-z*fs;c.copy(FC[f]).multiplyScalar(.92+.08*Math.sin(u*1.7))}else if(f===-2)c.copy(hedge);
    if(roadD(x,z)<3.4&&h>-19)c.copy(dirt);
    c.lerp(rock,sstep(.86,.7,ny)*.85);c.lerp(rock2,sstep(70,95,h)*.5);c.lerp(snow,sstep(84,98,h)*sstep(.6,.8,ny));
    if(h<ARC.SEA+3.5)c.lerp(sand,sstep(ARC.SEA+3.5,ARC.SEA+1.2,h));if(h<ARC.SEA-.5)c.copy(wet)}
   c.multiplyScalar(1.12);CO[o*3]=c.r;CO[o*3+1]=c.g;CO[o*3+2]=c.b}
  g.setAttribute('color',new THREE.BufferAttribute(CO,3));
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,map:arcTex('arc_grama'),roughness:.96}));m.receiveShadow=true;s.add(m);E.ground=m}
 /* ---------- mar e rio ---------- */
 {const sea=new THREE.Mesh(new THREE.CircleGeometry(3000,96).rotateX(-PI/2),waterMat('#2f86b0'));sea.position.y=ARC.SEA;s.add(sea);w.water.push(sea.material);
  const pos=[],idx=[];RP.forEach(([x,z],i)=>{const j=Math.min(i,RP.length-2),dx=RP[j+1][0]-RP[j][0],dz=RP[j+1][1]-RP[j][1],l=Math.hypot(dx,dz),nx=-dz/l,nz=dx/l,wd=rW(i)+1.5;pos.push(x+nx*wd,RY[i]+.05,z+nz*wd,x-nx*wd,RY[i]+.05,z-nz*wd);if(i)idx.push((i-1)*2,i*2,(i-1)*2+1,(i-1)*2+1,i*2,i*2+1)});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  const rm=waterMat('#3a9cc0');rm.side=THREE.DoubleSide;const rv=new THREE.Mesh(g,rm);rv.receiveShadow=true;s.add(rv);w.water.push(rm)}
 /* pontes onde as estradas cruzam o rio */
 {const stoneB=std('#d8cfbd',{roughness:.8,map:arcTex('arc_pedra',2,.5)});RD.forEach(a=>{for(let r=130;r<520;r+=1){const x=Math.cos(a)*r,z=Math.sin(a)*r,[d,ry]=rivNear(x,z);if(d<1.5){
   const g=group(s,[x,0,z],-a);const y=Math.max(ry+4,arcBase(Math.cos(a)*(r-16),Math.sin(a)*(r-16))+.3,arcBase(Math.cos(a)*(r+16),Math.sin(a)*(r+16))+.3);
   g.add(mesh(new THREE.BoxGeometry(34,.8,5.4),stoneB,[0,y,0]));const ar=new THREE.Mesh(new THREE.TorusGeometry(8,1,8,24,PI),stoneB);ar.position.set(0,y-8.2,0);g.add(ar);
   [-1,1].forEach(sd=>g.add(mesh(new THREE.BoxGeometry(34,.9,.35),stoneB,[0,y+.85,sd*2.6])));break}}})}
 /* ---------- árvores: floresta de coníferas, bosques, árvores soltas e pomares ---------- */
 const TM=flMat({flat:true}),bark='#5a4232',lit=C('#8fc46a');
 const conG=col=>flMerge([[new THREE.CylinderGeometry(.13,.18,1.2,5).translate(0,.6,0),bark],...[[1,1.7,1.7],[.74,1.4,2.6],[.46,1.1,3.35]].map(([r,h,y])=>[new THREE.ConeGeometry(r,h,7).translate(0,y,0),(c,x,yy)=>c.set(col).lerp(lit,clamp((yy-1)/3,0,1)*.3)])]);
 const blG=col=>{const f=(c,x,y)=>c.set(col).multiplyScalar(.82+clamp((y-1.3)/1.6,0,1)*.3);return flMerge([[new THREE.CylinderGeometry(.13,.2,1.4,5).translate(0,.7,0),bark],[flBlob(1,1,.22,.85).translate(0,1.9,0),f],[flBlob(.72,1,.22,.85).translate(.55,2.35,.2),f],[flBlob(.6,0,.2,.85).translate(-.5,2.25,-.3),f]])};
 const clear=(x,z,h,pad)=>!(Math.hypot(x-VL[0],z-VL[1])<52+pad||h<ARC.SEA+2||h>82||(x>135&&rivNear(x,z)[0]<rW(0)+8+pad)||roadD(x,z)<4+pad||segD(MP,x,z)<6+pad);
 const CT=[],BT=[];
 for(let i=0;i<60000&&(CT.length<3200||BT.length<1100);i++){const a=rnd()*TAU,r=Math.sqrt(rr(124*124,ARC.R*ARC.R*.85)),x=Math.cos(a)*r,z=Math.sin(a)*r,X=CAP[0]+x*ARC.K,Z=CAP[1]+z*ARC.K;
  const fm=forestMask(X,Z)+(fbm(x*.03+1,z*.03+5,3)-.5)*.25;const h=arcH(x,z);if(fieldAt(x,z,h,X,Z)!==-1)continue;
  if(fm>.52&&CT.length<3200){if(clear(x,z,h,2))CT.push([x,h,z,r])}else if(rnd()<(fm>.4?.5:fbm(x*.02+7,z*.02+3,2)>.6?.3:.015)&&BT.length<1100){if(clear(x,z,h,2))BT.push([x,h,z,r])}}
 ['#2e6b3f','#25593a','#3c7d45','#2f6d4a'].forEach((col,k)=>{const Q=CT.filter((_,i)=>i%4===k);s.add(flInst(conG(col),TM,Q.length,(o,i)=>{const[x,h,z]=Q[i],sz=rr(2.4,3.8);o.position.set(x,h-.3,z);o.rotation.y=rnd()*TAU;o.scale.set(sz,sz*rr(.85,1.15),sz)},false))});
 ['#5f9c4b','#6faa52','#4f8f45','#7aa84e'].forEach((col,k)=>{const Q=BT.filter((_,i)=>i%4===k);s.add(flInst(blG(col),TM,Q.length,(o,i)=>{const[x,h,z,r]=Q[i],sz=rr(2.2,3.4);o.position.set(x,h-.2,z);o.rotation.y=rnd()*TAU;o.scale.set(sz,sz*rr(.9,1.1),sz)},false))});
 // fileiras de árvores nas divisas dos campos e pomares floridos
 {const HR=[],OR=[];for(let i=0;i<9000&&(HR.length<500||OR.length<400);i++){const a=rnd()*TAU,r=rr(150,470),x=Math.cos(a)*r,z=Math.sin(a)*r,X=CAP[0]+x*ARC.K,Z=CAP[1]+z*ARC.K,h=arcH(x,z),f=fieldAt(x,z,h,X,Z);
   if(f===-2&&HR.length<500&&clear(x,z,h,1)&&rnd()<.5)HR.push([x,h,z]);else if(f===1&&OR.length<400&&clear(x,z,h,1)){const u=x*fc-z*fs,v=x*fs+z*fc,gu=Math.round(u/5)*5,gv=Math.round(v/5)*5;const px=gu*fc+gv*fs,pz=-gu*fs+gv*fc;OR.push([px,arcH(px,pz),pz])}}
  s.add(flInst(blG('#4f8f45'),TM,HR.length,(o,i)=>{const[x,h,z]=HR[i],sz=rr(1.6,2.4);o.position.set(x,h-.2,z);o.rotation.y=rnd()*TAU;o.scale.set(sz,sz*1.1,sz)},false));
  s.add(flInst(blG('#e7a6c2'),TM,OR.length,(o,i)=>{const[x,h,z]=OR[i],sz=rr(1.2,1.5);o.position.set(x,h-.1,z);o.rotation.y=rnd()*TAU;o.scale.setScalar(sz)},false))}
 /* ---------- texturas das construções do campo ---------- */
 const telha=arcTex('arc_telha',2,1),reboco=arcTex('arc_reboco'),madeira=arcTex('arc_madeira');
 /* ---------- fazendas: casa, celeiro e silo perto dos campos ---------- */
 {const FS=[];for(let i=0;i<4000&&FS.length<16;i++){const a=rnd()*TAU,r=rr(160,440),x=Math.cos(a)*r,z=Math.sin(a)*r,X=CAP[0]+x*ARC.K,Z=CAP[1]+z*ARC.K,h=arcH(x,z);
   if(fieldAt(x,z,h,X,Z)!==-2||!clear(x,z,h,6)||FS.some(([fx,,fz])=>Math.hypot(fx-x,fz-z)<55))continue;const h2=arcH(x+6,z+6);if(Math.abs(h2-h)>2.5)continue;FS.push([x,h,z])}
  const wallM=std('#ffffff',{roughness:.9,map:reboco}),woodM=std('#ffffff',{roughness:.85,map:madeira}),roofM=std('#ffffff',{roughness:.8,map:telha,flatShading:true});
  const winF=winMat('#3a3430','#ffcf8a',1.4);w.win.push(winF);
  FS.forEach(([x,h,z],k)=>{const g=group(s,[x,h-.2,z],rnd()*TAU);const hc=any(['#f2ead8','#ece2cc','#f4efe4']),bc=any(['#a3442f','#8f3a2a','#b4583a']);
   const house=mesh(new THREE.BoxGeometry(7,4,5),wallM.clone(),[0,2,0]);house.material.color.set(hc);g.add(house);
   const rf=mesh(ROOF.gable(),roofM.clone(),[0,5.3,0]);rf.scale.set(8,2.6,6);rf.material.color.set(any(['#b5523a','#9c4632','#6a5a55']));g.add(rf);
   [-1.8,1.8].forEach(xx=>g.add(mesh(new THREE.BoxGeometry(1.1,1.2,.1),winF,[xx,2.3,2.52],false)));
   const barn=group(g,[11,0,-2],PI/2);const bw=mesh(new THREE.BoxGeometry(9,5.5,7),woodM.clone(),[0,2.75,0]);bw.material.color.set(bc);barn.add(bw);
   const br=mesh(ROOF.gable(),roofM.clone(),[0,7.3,0]);br.scale.set(9.8,3.4,8);br.material.color.set('#4a4440');barn.add(br);
   barn.add(mesh(new THREE.BoxGeometry(3,3.8,.15),std('#f2ead8'),[0,1.9,3.55],false));
   if(k%2===0){g.add(mesh(new THREE.CylinderGeometry(1.8,1.8,10,16),std('#cfd3d8',{metalness:.4,roughness:.4}),[-7,5,-3]));g.add(mesh(new THREE.SphereGeometry(1.8,16,8,0,TAU,0,PI/2),std('#a9b0b8',{metalness:.5,roughness:.35}),[-7,10,-3]))}
   // painéis solares no telhado do celeiro (solarpunk também no campo)
   barn.add(mesh(new THREE.BoxGeometry(7,.12,3),std('#24345a',{metalness:.5,roughness:.3,emissive:'#0d2a5a',emissiveIntensity:.3}),[0,8.2,1.9],false).rotateX(-.42))});
  E.farms=FS}
 /* ---------- turbinas de vento nas colinas ---------- */
 {E.wind=[];let n=0;for(let i=0;i<5000&&n<12;i++){const a=rnd()*TAU,r=rr(190,520),x=Math.cos(a)*r,z=Math.sin(a)*r,h=arcH(x,z),X=CAP[0]+x*ARC.K,Z=CAP[1]+z*ARC.K;
   if(h<12||h>70||forestMask(X,Z)>.5||!clear(x,z,h,6)||E.wind.some(b=>Math.hypot(b.parent.position.x-x,b.parent.position.z-z)<40))continue;
   const g=group(s,[x,h-.5,z],rnd()*TAU);const wm=std('#f4f6f8',{roughness:.5});g.add(mesh(new THREE.CylinderGeometry(.45,.8,26,10),wm,[0,13,0]));g.add(mesh(new THREE.BoxGeometry(1.4,1.4,3.4),wm,[0,26,0]));
   const hub=group(g,[0,26,1.8]);for(let b=0;b<3;b++){const bl=group(hub);bl.rotation.z=b*TAU/3;bl.add(mesh(new THREE.BoxGeometry(.7,11,.25),wm,[0,5.6,0]))}hub.rotation.z=rnd()*TAU;hub.userData.sp=rr(.8,1.3);E.wind.push(hub);n++}}
 /* ---------- a linha do maglev até a Vila, sobre pilares ---------- */
 {const P3=MP.map(([x,z],i)=>{const t=i/(MP.length-1);return V(x,Math.max(lerp(7.5,6,t),arcBase(x,z)+7),z)});const cv=new THREE.CatmullRomCurve3(P3);
  const tr=new THREE.Mesh(new THREE.TubeGeometry(cv,200,.55,8,false),std('#e9e6dc'));tr.castShadow=true;s.add(tr);
  const moss=new THREE.Mesh(new THREE.TubeGeometry(cv,200,.6,6,false),std('#5f9c4b',{roughness:1}));moss.scale.y=1;moss.position.y=.12;s.add(moss);
  const L=cv.getLength(),np=Math.floor(L/12);s.add(inst(new THREE.CylinderGeometry(.4,.55,1,8),std('#d9d4c7'),np,(o,i)=>{const p=cv.getPointAt((i+.5)/np);const gy=arcBase(p.x,p.z);o.position.set(p.x,(p.y+gy)/2-.3,p.z);o.scale.y=Math.max(.5,p.y-gy)}));
  const tm=winMat('#f4f6f8','#ffe7a8',1.6);w.win.push(tm);E.ml={cv,L,cars:[0,1,2].map(()=>{const c=mesh(new THREE.BoxGeometry(5,1.3,1.6),tm,null);s.add(c);return c})}}
 /* ---------- a Vila da Raiz no horizonte: a Árvore-Avó e os telhados entre as árvores ---------- */
 {const vx=VL[0],vz=VL[1],vy=arcBase(vx,vz);const g=group(s,[vx,vy,vz]);
  const bk=std('#6b4a36',{roughness:.95,map:madeira});g.add(mesh(new THREE.CylinderGeometry(3.2,6,46,12),bk,[0,23,0]));
  for(let k=0;k<6;k++){const a=k/6*TAU;const rt=mesh(new THREE.CylinderGeometry(.8,2.2,16,6),bk,[Math.cos(a)*6,3,Math.sin(a)*6]);rt.rotation.set(Math.sin(a)*.9,0,-Math.cos(a)*.9);g.add(rt)}
  const cm=flMat({flat:true});[[0,54,0,18],[12,48,6,12],[-12,49,-5,13],[5,46,-13,11],[-6,47,12,11],[0,62,0,11]].forEach(([x,y,z,r])=>{const b=flBlob(r,1,.25,.8);const col=C('#4f8f45');const cc=new Float32Array(b.attributes.position.count*3);for(let i=0;i<cc.length/3;i++){const yy=b.attributes.position.getY(i);const t=C('#3f7a3a').lerp(col,clamp(yy/r*.5+.5,0,1));cc[i*3]=t.r;cc[i*3+1]=t.g;cc[i*3+2]=t.b}b.setAttribute('color',new THREE.BufferAttribute(cc,3));const m=new THREE.Mesh(b,cm);m.position.set(x,y,z);m.castShadow=false;g.add(m)});
  const lt=glowM('#ffe3a0',1.6);w.win.push(Object.assign(lt,{userData:{k:1.2}}));
  for(let k=0;k<14;k++){const a=rnd()*TAU,d=rr(20,48),x=Math.cos(a)*d,z=Math.sin(a)*d;const hy=arcBase(vx+x,vz+z)-vy;const hs=group(g,[x,hy,z],rnd()*TAU);
   const hw=mesh(new THREE.BoxGeometry(4,3,4),std('#8a6a4a',{map:madeira}),[0,1.5,0]);hs.add(hw);const rf=mesh(ROOF.pyr(),std('#5f7a4a',{flatShading:true}),[0,3.9,0]);rf.scale.set(5.6,2.4,5.6);hs.add(rf);hs.add(mesh(new THREE.SphereGeometry(.35,8,6),lt,[0,2.2,2.2],false))}
  hot(w,{id:'vilaLonge',name:'Vila da Raiz',at:anchor(g,0,74,0),cam:[30,30,120],info:{t:'Vila da Raiz',sub:'A oeste, ao fim da linha do maglev',cat:'Lugares',scene:'vila',body:'<p>Da capital se vê a copa da Árvore-Avó acima da floresta. O maglev leva até lá em poucos minutos, e a linha passa sobre os campos e as fazendas do planalto.</p>'}})}
 /* ---------- bichos no pasto ---------- */
 {const SH=[];let flocks=0;for(let i=0;i<3000&&flocks<9;i++){const a=rnd()*TAU,r=rr(150,360),x=Math.cos(a)*r,z=Math.sin(a)*r,X=CAP[0]+x*ARC.K,Z=CAP[1]+z*ARC.K,h=arcH(x,z);
   if(fieldAt(x,z,h,X,Z)!==-1||forestMask(X,Z)>.45||!clear(x,z,h,4)||h>40)continue;flocks++;const cow=flocks%3===0;
   for(let k=0;k<(cow?6:12);k++){const px=x+rr(-9,9),pz=z+rr(-9,9);SH.push({x:px,z:pz,y:arcH(px,pz),ry:rnd()*TAU,cow,ph:rnd()*TAU})}}
  const body=inst(new THREE.SphereGeometry(1,10,8),std('#ffffff',{roughness:1}),SH.length,(o,i)=>{const b=SH[i];o.position.set(b.x,b.y+(b.cow?1.15:.75),b.z);o.rotation.y=b.ry;o.scale.set(b.cow?.85:.62,b.cow?.75:.55,b.cow?1.5:.95);return b.cow?any(['#6b4a36','#f2efe6','#3a3430']):'#f2efe6'});
  const head=inst(new THREE.SphereGeometry(.4,8,6),std('#3a3430',{roughness:1}),SH.length,(o,i)=>{const b=SH[i];o.position.set(b.x+Math.sin(b.ry)*(b.cow?1.5:1),b.y+(b.cow?1.1:.6),b.z+Math.cos(b.ry)*(b.cow?1.5:1));o.scale.setScalar(b.cow?1.1:.8)});
  s.add(body,head)}
 /* ---------- pássaros em bando ---------- */
 {const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute([0,0,-.35,0,0,.35,1.5,0,.05],3));wg.computeVertexNormals();
  const bm=std('#2b2b30',{side:THREE.DoubleSide,roughness:1});const B=[];
  [[0,0,90,48,.05],[120,-160,70,62,-.04],[-260,40,110,55,.035],[260,200,80,40,-.05],[-40,-200,120,70,.03],[300,-40,60,52,.06]].forEach(([cx,cz,R,H,sp],f)=>{const n=7+f%3;for(let k=0;k<n;k++){const row=Math.ceil(k/2),side=k%2?1:-1;B.push({cx,cz,R,H,sp,off:-row*.035,lat:side*row*2.2,dy:rr(-.6,.6),ph:rnd()*TAU})}});
  const wl=new THREE.InstancedMesh(wg,bm,B.length),wr=new THREE.InstancedMesh(wg,bm,B.length);wl.frustumCulled=wr.frustumCulled=false;s.add(wl,wr);
  const o=new THREE.Object3D(),M=new THREE.Matrix4(),Q=new THREE.Matrix4();
  E.birds=t=>{B.forEach((b,i)=>{const a=t*b.sp+b.off*Math.sign(b.sp),r=b.R+b.lat;o.position.set(b.cx+Math.cos(a)*r,b.H+b.dy+Math.sin(t*.7+b.ph)*.6,b.cz+Math.sin(a)*r);o.rotation.set(0,-a+(b.sp>0?0:PI),0);o.scale.setScalar(1.3);o.updateMatrix();
    const fl=Math.sin(t*9+b.ph)*.55;Q.makeRotationZ(fl);M.multiplyMatrices(o.matrix,Q);wl.setMatrixAt(i,M);Q.makeRotationZ(PI-fl);M.multiplyMatrices(o.matrix,Q);wr.setMatrixAt(i,M)});wl.instanceMatrix.needsUpdate=wr.instanceMatrix.needsUpdate=true}}
 /* ---------- barcos: veleiros no mar, chatas no rio, botes no lago do parque ---------- */
 {const hullM=std('#ffffff',{roughness:.7,map:madeira}),sailM=std('#f6f1e6',{side:THREE.DoubleSide,roughness:.9});const mkBoat=(sc,sail,col)=>{const g=new THREE.Group();const hu=mesh(new THREE.BoxGeometry(1.4,.6,4),hullM.clone(),[0,.3,0]);hu.material.color.set(col);g.add(hu);g.add(mesh(new THREE.ConeGeometry(.7,1.4,4).rotateX(PI/2).rotateY(PI/4),hu.material,[0,.3,2.6]));
   if(sail){g.add(mesh(new THREE.CylinderGeometry(.06,.06,5,5),std('#6b4a36'),[0,3,0]));const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute([0,.8,-1.4,0,5.4,0,0,.8,1.8],3));sg.computeVertexNormals();g.add(new THREE.Mesh(sg,sailM))}
   g.scale.setScalar(sc);s.add(g);return g};
  E.boats=[];for(let i=0;i<4000&&E.boats.length<9;i++){const a=rnd()*TAU,r=rr(360,760),x=Math.cos(a)*r,z=Math.sin(a)*r,R=rr(18,40);let ok=true;for(let k=0;k<8&&ok;k++){const b=k/8*TAU;if(arcH(x+Math.cos(b)*(R+6),z+Math.sin(b)*(R+6))>ARC.SEA-2)ok=false}if(!ok)continue;
   E.boats.push({g:mkBoat(rr(1.6,2.2),true,any(['#f4f6f8','#2f4a6a','#a3442f'])),c:[x,z],R,a:rnd()*TAU,sp:rr(.01,.02)*(rnd()<.5?-1:1),y:ARC.SEA})}
  E.barges=[0,1,2].map(k=>({g:mkBoat(1.5,false,any(['#7a5a3a','#3a5a4a','#6a4a3a'])),t:k/3,sp:rr(.004,.007)*(k%2?-1:1)}));
  const LK=[16,90.6];E.row=[0,1,2,3].map(k=>({g:mkBoat(.55,false,any(['#ff8ac9','#ffd36b','#7fd8ff','#ffffff'])),r:rr(3,7),a:rnd()*TAU,sp:rr(.08,.14)*(k%2?-1:1)}));E.LK=LK;
  E.rp=RP;E.ry=RY}
 /* ---------- carrinhos elétricos no anel viário ---------- */
 {E.carts=[];const cb=std('#ffffff',{roughness:.45,metalness:.1}),gl=new THREE.MeshStandardMaterial({color:'#bfe2ee',transparent:true,opacity:.7,roughness:.1,metalness:.3});
  for(let k=0;k<18;k++){const g=new THREE.Group();const b=mesh(new THREE.BoxGeometry(1.2,.8,2.3),cb.clone(),[0,.65,0]);b.material.color.set(any(['#f4f6f8','#7fd8ff','#ffd36b','#5fbf8a','#ff8a6a','#c9a7ff']));g.add(b);g.add(mesh(new THREE.BoxGeometry(1.1,.6,1.3),gl,[0,1.35,-.1],false));
   [[-.55,.25,.75],[.55,.25,.75],[-.55,.25,-.75],[.55,.25,-.75]].forEach(p=>g.add(mesh(new THREE.CylinderGeometry(.25,.25,.15,10).rotateZ(PI/2),std('#2a2a2e'),p,false)));
   s.add(g);const out=k%2;E.carts.push({g,r:out?56.7:55.3,a:rnd()*TAU,sp:(out?-1:1)*rr(.028,.04)})}}
 /* ---------- balões de ar quente ---------- */
 {E.balloons=[];[['#ff8ac9','#ffd36b'],['#7fd8ff','#ffffff'],['#a3442f','#e2c07a']].forEach(([c1,c2],k)=>{const tx=canvasTex(256,64,(g,W,H)=>{for(let i=0;i<12;i++){g.fillStyle=i%2?c1:c2;g.fillRect(i*W/12,0,W/12+1,H)}});
   const g=new THREE.Group();const env=new THREE.Mesh(new THREE.SphereGeometry(5,24,16),std('#ffffff',{map:tx,roughness:.7}));env.scale.set(1,1.2,1);g.add(env);g.add(mesh(new THREE.ConeGeometry(2.6,3,16,1,true).rotateX(PI),std(c1,{side:THREE.DoubleSide}),[0,-6.4,0],false));
   g.add(mesh(new THREE.BoxGeometry(1.4,1.1,1.4),std('#8a6a4a',{map:madeira}),[0,-9.2,0],false));s.add(g);E.balloons.push({g,a:k*2.1,R:rr(170,260),H:rr(70,96),sp:rr(.006,.01)})})}
 /* ---------- atualização ---------- */
 E.update=(dt,now)=>{E.wind.forEach(h=>h.rotation.z-=dt*h.userData.sp);
  {const m=E.ml,u=(now*.018)%2,t=u<1?u:2-u,k=t*t*(3-2*t);m.cars.forEach((c,i)=>{const q=clamp(k-i*6/m.L,0,1),p=m.cv.getPointAt(q),d=m.cv.getTangentAt(q);c.position.set(p.x,p.y+1.3,p.z);c.rotation.y=Math.atan2(-d.z,d.x)})}
  E.birds(now);
  E.boats.forEach(b=>{const a=b.a+now*b.sp;b.g.position.set(b.c[0]+Math.cos(a)*b.R,b.y+Math.sin(now*1.3+b.a)*.15,b.c[1]+Math.sin(a)*b.R);b.g.rotation.y=-a+(b.sp>0?0:PI);b.g.rotation.z=Math.sin(now*1.1+b.a)*.05});
  E.barges.forEach(b=>{let t=(b.t+now*Math.abs(b.sp))%1;if(b.sp<0)t=1-t;const f=t*(E.rp.length-1),i=Math.min(E.rp.length-2,Math.floor(f)),q=f-i,[ax,az]=E.rp[i],[bx,bz]=E.rp[i+1];b.g.position.set(lerp(ax,bx,q),lerp(E.ry[i],E.ry[i+1],q)+.1,lerp(az,bz,q));b.g.rotation.y=Math.atan2(bx-ax,bz-az)+(b.sp<0?PI:0)});
  E.row.forEach(b=>{const a=b.a+now*b.sp;b.g.position.set(E.LK[0]+Math.cos(a)*b.r*1.3,.15+Math.sin(now*2+b.a)*.04,E.LK[1]+Math.sin(a)*b.r);b.g.rotation.y=-a+(b.sp>0?0:PI)});
  E.carts.forEach(c=>{const a=c.a+now*c.sp;c.g.position.set(Math.cos(a)*c.r,.06,Math.sin(a)*c.r);c.g.rotation.y=-a+(c.sp>0?0:PI)});
  E.balloons.forEach(b=>{const a=b.a+now*b.sp;b.g.position.set(Math.cos(a)*b.R,b.H+Math.sin(now*.3+b.a)*3,Math.sin(a)*b.R)})};
 return E}
