/* ================= AS TRÊS ILHOTAS =================
 Os três "dedos" da pata, agora em escala real: cada ilha tem relevo, costa, praias e vários lugares.
 Hotaru-jima: bambuzais, lago das carpas, retiro dos Ouvintes, socalcos e vagalumes.
 Shiro-jima: montanha de árvores brancas, névoa viva, laguna com o Portal do Véu, cascata e mirante.
 Kaze-jima: planalto de penhascos, campo dos sinos, farol, arco no mar e o ninho das raias. */
const IL={I:[{k:'H',x:-250,z:30,R:118},{k:'S',x:0,z:-150,R:138},{k:'K',x:250,z:30,R:118}],
 LK:{x:-262,z:4,r:30,y:9},LG:{x:14,z:-58,r:40},KN:{x:262,z:6,r:36}};
IL.FLAT=[];
const ilShore=d=>clamp((1-d)*34,-16,3.2);
function ilD(I,x,z){const dx=x-I.x,dz=z-I.z,a=Math.atan2(dz,dx);const R=I.R*(.84+.32*fbm(Math.cos(a)*1.4+I.R*.1,Math.sin(a)*1.4+I.x*.01,3));return[Math.hypot(dx,dz)/R,a,dx,dz]}
function ilSeg(x,z,ax,az,bx,bz){const vx=bx-ax,vz=bz-az,t=clamp(((x-ax)*vx+(z-az)*vz)/(vx*vx+vz*vz),0,1);return Math.hypot(x-ax-vx*t,z-az-vz*t)}
function ilH(x,z){let h=-16;const[H,S,K]=IL.I;
 {const[d,a,dx,dz]=ilD(H,x,z);if(d<1.6){let v=ilShore(d)+sstep(.92,.3,d)*(12+14*fbm(x*.018,z*.018,4))+5*fbm(x*.06+7,z*.06,3)*sstep(.9,.5,d);
  const L=Math.hypot(x-IL.LK.x,z-IL.LK.z)/IL.LK.r;if(L<1.7)v=lerp(5,v,sstep(.82,1.6,L));
  const t=sstep(.12,.42,dz/H.R)*sstep(80,45,Math.abs(dx+6))*sstep(4,7,v);if(t>0){const q=Math.floor(v/2.6)*2.6+.4;v=lerp(v,q,t)}h=Math.max(h,v)}}
 {const[d]=ilD(S,x,z);if(d<1.6){let v=ilShore(d)+Math.pow(sstep(.95,.05,d),1.5)*104+10*fbm(x*.03+3,z*.03,4)*sstep(.95,.4,d);
  const L=Math.hypot(x-IL.LG.x,z-IL.LG.z)/IL.LG.r;if(L<1.5)v=lerp(-5,v,sstep(.78,1.45,L));h=Math.max(h,v)}}
 {const[d,a]=ilD(K,x,z);if(d<1.6){const west=sstep(-.2,-.75,Math.cos(a)),p=lerp(sstep(.88,.76,d),sstep(1,.45,d),west);
  let v=ilShore(d)+p*30+p*6*fbm(x*.05,z*.05,3);const L=Math.hypot(x-IL.KN.x,z-IL.KN.z)/IL.KN.r;v+=12*sstep(1,.1,L)*p;h=Math.max(h,v)}}
 // bancos de areia que aparecem na maré baixa, ligando os dedos
 h=Math.max(h,-.7-ilSeg(x,z,-150,-14,-112,-84)*.22,-.7-ilSeg(x,z,150,-14,112,-84)*.22);
 for(const F of IL.FLAT){const d=Math.hypot(x-F[0],z-F[1]);if(d<F[2]+12)h=lerp(h,F[3],sstep(F[2]+12,F[2],d))}
 return h}
// marcha de um ponto até achar a borda (altura abaixo de y)
function ilEdge(x,z,dx,dz,y,back){for(let r=0;r<260;r+=1){if(ilH(x+dx*r,z+dz*r)<y)return[x+dx*(r-back),z+dz*(r-back)]}return[x,z]}
function ilWho(x,z){let b=0,bd=9;IL.I.forEach((I,k)=>{const d=Math.hypot(x-I.x,z-I.z)/I.R;if(d<bd){bd=d;b=k}});return b}
function ilSlope(x,z){return Math.hypot(ilH(x+1.5,z)-ilH(x-1.5,z),ilH(x,z+1.5)-ilH(x,z-1.5))/3}
// sorteia pontos numa ilha que obedecem a uma regra
IL.AV=[];const ilFree=(x,z)=>{for(const A of IL.AV){const dx=x-A[0],dz=z-A[1];if(dx*dx+dz*dz<A[2]*A[2])return false}return true};
function ilScatter(k,n,ok,tries=40,free=true){const I=IL.I[k],out=[];let g=0;while(out.length<n&&g<n*tries){g++;const a=rnd()*TAU,r=Math.sqrt(rnd())*I.R*1.1,x=I.x+Math.cos(a)*r,z=I.z+Math.sin(a)*r;const h=ilH(x,z);if(ok(x,z,h)&&(!free||ilFree(x,z)))out.push([x,h,z])}return out}

/* ---------- peças ---------- */
// telhado de quatro águas com beirais curvos
function ilRoof(R,h,mat,o={}){const p=[];for(let i=0;i<=10;i++){const u=i/10,r=R*(1-u);p.push(new THREE.Vector2(Math.max(r,.001),h*(1-Math.pow(r/R,.55))+(o.up??.18)*h*Math.pow(r/R,8)))}
 const g=new THREE.LatheGeometry(p.reverse(),4);g.rotateY(PI/4);const m=mesh(g,mat);m.material.side=THREE.DoubleSide;return m}
function ilHall(par,x,y,z,ry,W,D,o={}){const g=group(par,[x,y,z],ry),wood=o.wood||std('#8a2f2a',{roughness:.7}),roofM=o.roof||std('#3a3236',{roughness:.6}),stone=o.stone||std('#bdb6aa');
 g.add(mesh(new THREE.BoxGeometry(W+1.6,1,D+1.6),stone,[0,.5,0]));const fl=o.floors||1;let yy=1;
 for(let f=0;f<fl;f++){const w2=W*(1-f*.22),d2=D*(1-f*.22),hh=f?2.6:3.4;
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>g.add(mesh(new THREE.CylinderGeometry(.22,.24,hh,8),wood,[a*w2/2,yy+hh/2,b*d2/2])));
  g.add(mesh(new THREE.BoxGeometry(w2-.3,hh*.8,d2-.3),o.wall||ilShoji(),[0,yy+hh*.45,0]));
  const rf=ilRoof(Math.max(w2,d2)*.82,f===fl-1?2.6:1.4,roofM);rf.scale.set(w2/Math.max(w2,d2),1,d2/Math.max(w2,d2));rf.position.y=yy+hh;g.add(rf);yy+=hh+(f===fl-1?0:.9)}
 if(o.top)g.add(mesh(new THREE.SphereGeometry(.45,10,8),glowM('#ffcf7a',2),[0,yy+2.7,0],false));return g}
let IL_SHOJI=null;function ilShoji(){if(IL_SHOJI)return IL_SHOJI;IL_SHOJI=winMat('#f3ead8','#ffcf7a',1.6,{map:canvasTex(64,64,(c,W,H)=>{c.fillStyle='#f6eedd';c.fillRect(0,0,W,H);c.strokeStyle='#6b4a32';c.lineWidth=3;for(let i=0;i<=4;i++){c.beginPath();c.moveTo(i*W/4,0);c.lineTo(i*W/4,H);c.stroke();c.beginPath();c.moveTo(0,i*H/4);c.lineTo(W,i*H/4);c.stroke()}})});IL_SHOJI.userData.noTx=1;return IL_SHOJI}
// trilha que acompanha o relevo
function ilPath(par,P2,wd,col,lift=.2){const cv=new THREE.CatmullRomCurve3(P2.map(([x,z])=>V(x,0,z)));const N=Math.ceil(cv.getLength()/1.6),pos=[],idx=[];
 for(let i=0;i<=N;i++){const p=cv.getPointAt(i/N),t=cv.getTangentAt(i/N),nx=-t.z,nz=t.x;[-1,1].forEach(s=>{const x=p.x+nx*wd*s,z=p.z+nz*wd*s;pos.push(x,Math.max(ilH(x,z),ilH(p.x,p.z))+lift,z)});if(i){const a=(i-1)*2;idx.push(a,a+2,a+1,a+1,a+2,a+3)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const m=mesh(g,std(col,{roughness:.95,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}),null,false);par.add(m);return cv}
// névoa viva: placas com ruído que se movem devagar
const IL_NOISE='float ilh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float iln(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ilh(i),ilh(i+vec2(1,0)),f.x),mix(ilh(i+vec2(0,1)),ilh(i+vec2(1,1)),f.x),f.y);}float ilf(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*iln(p);p*=2.03;a*=.5;}return s;}';
function ilMist(R,col,op,sc){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false,uniforms:{uT:FL_T,uO:{value:op},uC:{value:C(col)},uS:{value:sc}},
 vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform float uT,uO,uS;uniform vec3 uC;varying vec2 vU;'+IL_NOISE+'void main(){vec2 p=vU-.5;float r=length(p)*2.;float n=ilf(vU*uS+vec2(uT*.012,uT*.008))*.65+ilf(vU*uS*2.3-vec2(uT*.02,0.))*.35;float a=smoothstep(.42,.78,n)*(1.-smoothstep(.55,1.,r))*uO;if(a<.004)discard;gl_FragColor=vec4(uC,a);}'})}

EL.def('ilhotas',{title:'As Três Ilhotas',parent:'ilha',kana:'みっつのゆび',sub:'Os dedos da pata',desc:'Ao norte da ilha principal, três ilhas menores onde a adaptação quase não reage. Hotaru-jima tem bambuzais, socalcos, o lago das carpas e o retiro dos Ouvintes. Shiro-jima é uma montanha de árvores brancas e névoa, com a laguna do Portal do Véu. Kaze-jima é um planalto de penhascos, com o campo dos sinos, o farol e o ninho das raias.',lore:'ilhotas',seed:81,
build(w){const s=w.scene;s.fog=new THREE.Fog('#d6e8f2',520,1900);w.min=14;w.max=900;w.home={p:[0,340,470],t:[0,10,-40]};w.polar=[.15,PI*.46];w.bound=[0,-50,440];w.water=[];w.bloom=.55;
 const rig=skyRig(w,{R:2600,shadow:330,D:700});const[HI,SI,KI]=IL.I;w.win.push(ilShoji());
 // lugares que pedem chão plano
 IL.FLAT=[];const RT=[HI.x-72,HI.z+8],MV=[SI.x-8,SI.z-12],KN=IL.KN,LG=IL.LG,PZ=[LG.x+LG.r+10,LG.z+12];
 const pz0=ilEdge(HI.x+6,HI.z,0,1,.3,0),pierP=[pz0[0],pz0[1]+6],NR=ilEdge(KI.x+30,KI.z,0,1,18,7),FR=ilEdge(KI.x,KI.z+10,1,0,18,6);
 const flat=[[RT,23],[MV,15],[[KN.x,KN.z],24],[NR,13],[FR,7],[PZ,10]].map(([c,r])=>[c[0],c[1],r,ilH(c[0],c[1])]);IL.FLAT=flat;
 const PH1=[[pierP[0],pierP[1]-8],[HI.x+10,HI.z+92],[HI.x-6,HI.z+60],[HI.x-14,HI.z+20],[RT[0]+30,RT[1]+6],[RT[0]+18,RT[1]+2]],PH2=[[HI.x-14,HI.z+20],[IL.LK.x+IL.LK.r+12,IL.LK.z+30],[IL.LK.x+IL.LK.r+6,IL.LK.z+8]],
  PS=[[LG.x+LG.r+8,LG.z+10],[LG.x+LG.r+18,LG.z-30],[SI.x+40,SI.z+40],[SI.x+24,SI.z+12],[SI.x+12,SI.z-2],[MV[0]+6,MV[1]+4]];
 IL.AV=flat.map(F=>[F[0],F[1],F[2]+4]);[PH1,PH2,PS].forEach(P=>{const cv=new THREE.CatmullRomCurve3(P.map(([x,z])=>V(x,0,z))),L=cv.getLength();for(let d=0;d<L;d+=3){const q=cv.getPointAt(d/L);IL.AV.push([q.x,q.z,4.5])}});IL.AV.push([IL.LK.x+12,IL.LK.z-6,10],[NR[0],NR[1]+20,26]);
 const wm=waterMat('#3a9ec2',{opacity:.8});w.water.push(wm);const sea=new THREE.Mesh(new THREE.PlaneGeometry(6000,6000),wm);sea.rotation.x=-PI/2;sea.receiveShadow=true;s.add(sea);
 s.add(mesh(new THREE.PlaneGeometry(6000,6000).rotateX(-PI/2),std('#1d5a78',{roughness:1}),[0,-16.5,0],false));

 /* ---------- relevo das três ilhas ---------- */
 {const g=new THREE.PlaneGeometry(860,540,286,180);g.rotateX(-PI/2);g.translate(0,0,-70);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,ilH(p.getX(i),p.getZ(i)));g.computeVertexNormals();
  const n=g.attributes.normal,col=new Float32Array(p.count*3),c=C(),A=C(),B=C();
  const PAL=[{g0:'#3f7f34',g1:'#62a042',r:'#6a604f',hi:'#5f9c4b'},{g0:'#5f8a68',g1:'#93b394',r:'#76877c',hi:'#e6ece6'},{g0:'#6a7840',g1:'#958e50',r:'#7a7066',hi:'#a7a267'}];
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),ny=n.getY(i),k=ilWho(x,z),P=PAL[k],q=fbm(x*.08,z*.08,3);
   if(y<-1.2)c.set('#b9a77a').lerp(B.set('#1d5a78'),sstep(-3,-13,y));else if(y<2.4-q)c.set('#e6d6a6');
   else{c.copy(A.set(P.g0)).lerp(B.set(P.g1),q);
    if(k===0){const lk=Math.hypot(x-IL.LK.x,z-IL.LK.z);if(z>HI.z+14&&Math.abs(x-HI.x+6)<78&&y>6){const st=Math.floor(y/2.6)%2;c.set(st?'#8cc45a':'#6fae4a')}if(lk<IL.LK.r*1.05&&y<9.6)c.set('#6a7a4a')}
    if(k===1&&y>78)c.lerp(B.set(P.hi),sstep(78,96,y));
    if(ny<.8)c.lerp(B.set(P.r),sstep(.8,.6,ny));if(k===2&&ny<.6){const st=Math.sin(y*1.3+fbm(x*.05,z*.05)*3);c.set(st>0?'#857a70':'#a0927c').multiplyScalar(.85+q*.3)}}
   col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b}
  g.setAttribute('color',new THREE.BufferAttribute(col,3));
  const tm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92});tm.userData.noTx=1;
  // espuma da arrebentação e areia molhada, desenhadas pela altura
  tm.onBeforeCompile=sh=>{sh.uniforms.uT=FL_T;sh.vertexShader='varying vec3 vWp;\n'+sh.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;');
   sh.fragmentShader='uniform float uT;varying vec3 vWp;\n'+IL_NOISE+'\n'+sh.fragmentShader.replace('#include <dithering_fragment>','float fy=vWp.y;float wet=1.-smoothstep(.1,1.4,fy);gl_FragColor.rgb*=1.-wet*.25*step(-.3,fy);float fm=(1.-smoothstep(0.,.75,abs(fy-.05+.25*sin(uT*.9+vWp.x*.05))))*smoothstep(.35,.7,iln(vWp.xz*.35+uT*.3));gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.),fm*.75);\n#include <dithering_fragment>')};
  const land=mesh(g,tm,null,false);land.receiveShadow=true;land.castShadow=true;s.add(land);w.land=land}

 /* ---------- vegetação ---------- */
 const bend=(b,sp)=>flMat({bend:b,sp,ds:1});
 const ok=(k,y0,y1,sl)=>(x,z,h)=>h>y0&&h<y1&&ilWho(x,z)===k&&ilSlope(x,z)<sl;
 // bambu: colmo com nós e folhas finas
 const bambooG=(()=>{const P=[],h=13;P.push([flLimb([[0,0,0],[.2,h*.5,0],[.55,h,0]],.17,.11,10,5,(c,u)=>c.set(Math.abs(Math.sin(u*PI*10))<.18?'#4f7a30':'#8fbf5a'))]);
  for(let i=0;i<14;i++){const y=h*rr(.55,1),a=rnd()*TAU,L=rr(1.2,2.2),x0=.55*y/h,pp=[[x0,y,0],[x0+Math.cos(a)*L*.5,y-.2,Math.sin(a)*L*.5],[x0+Math.cos(a)*L,y-.7,Math.sin(a)*L]];P.push([flRib(pp,[-Math.sin(a),0,Math.cos(a)],[.02,.22,.02],flCol('#4f8f3a','#9fd06a'))])}return flMerge(P)})();
 const bam=ilScatter(0,2200,(x,z,h)=>h>4&&ilWho(x,z)===0&&fbm(x*.03+5,z*.03,3)>.47&&Math.hypot(x-IL.LK.x,z-IL.LK.z)>IL.LK.r+8&&!(z>HI.z+12&&Math.abs(x-HI.x+6)<82)&&ilSlope(x,z)<1.1);
 s.add(flInst(bambooG,bend(.0016,1.1),bam.length,(o,i)=>{const[x,h,z]=bam[i];o.position.set(x,h-.3,z);o.rotation.set(rr(-.06,.06),rnd()*TAU,rr(-.06,.06));o.scale.setScalar(rr(.75,1.25))},true));
 // bordos vermelhos, árvores brancas e pinheiros dobrados pelo vento
 const trees=(k,n,geos,mat,rule,sc)=>{const P=ilScatter(k,n,rule);geos.forEach((G,j)=>{const Q=P.filter((_,i)=>i%geos.length===j);s.add(flInst(G,mat,Q.length,(o,i)=>{const[x,h,z]=Q[i];o.position.set(x,h-.3,z);o.rotation.y=rnd()*TAU;o.scale.setScalar(rr(sc[0],sc[1]))},true))});return P};
 const maple=[0,1,2].map(()=>flTree({h:rr(6,8),r:.34,br:4,brL:3,brUp:.4,leaf:[any(['#a8281a','#b8321f','#c4401f']),any(['#e8683a','#d84a2a'])],cr:2,cl:3,bark:'#4a3328',bark2:'#2e1f18'}));
 trees(0,170,maple,bend(.0012,1),(x,z,h)=>h>4&&ilWho(x,z)===0&&ilSlope(x,z)<.8&&fbm(x*.03+5,z*.03,3)<.47&&Math.hypot(x-IL.LK.x,z-IL.LK.z)>IL.LK.r+4,[.8,1.3]);
 const white=[0,1,2,3].map(()=>flTree({h:rr(9,12),r:.3,br:5,brY:.45,brL:3.4,brUp:.7,leaf:['#eef4ef','#c4dcd2'],cr:2.1,cl:3,bark:'#f4f1ea',bark2:'#cfc8bc'}));
 const wt=trees(1,900,white,bend(.0009,.9),(x,z,h)=>h>3&&h<84&&ilWho(x,z)===1&&ilSlope(x,z)<2.2&&Math.hypot(x-IL.LG.x,z-IL.LG.z)>IL.LG.r+6&&fbm(x*.04,z*.04+3,3)>.36,[.8,1.4]);
 const pine=[0,1].map(()=>flTree({h:rr(5,7),r:.3,lean:2.6,br:3,brL:2,leaf:['#3f6a3a','#5a8a4a'],cr:1.7,cl:2,sy:.45}));
 trees(2,140,pine,bend(.0035,2.2),(x,z,h)=>h>4&&ilWho(x,z)===2&&ilSlope(x,z)<.6&&fbm(x*.04,z*.04,3)>.5,[.9,1.4]);
 // capim: verde em Hotaru, prateado em Shiro, dourado e muito vento em Kaze
 [[0,1800,flGrass(9,1.1,'#3f6a2a','#9acb5a',{sp:.5}),.05,1.3,2.4],[1,1300,flGrass(8,1.3,'#9fb3a6','#f0f4ee',{sp:.5,seed:.4,seedC:'#ffffff',sg:.6}),.04,1,58],[2,2600,flGrass(10,1.6,'#6f7a3a','#e0cf7a',{sp:.6,seed:.5,seedC:'#f2dc90'}),.12,2.6,60]].forEach(([k,n,G,b,sp,y1])=>{
  const P=ilScatter(k,n,(x,z,h)=>h>2.6&&h<(k===0?40:y1+30)&&ilWho(x,z)===k&&ilSlope(x,z)<.9);s.add(flInst(flMerge(G),bend(b,sp),P.length,(o,i)=>{const[x,h,z]=P[i];o.position.set(x,h-.1,z);o.rotation.y=rnd()*TAU;o.scale.setScalar(rr(.9,1.8))},false))});
 // hortênsias azuis ao longo das trilhas de Hotaru
 const hyd=flMerge([[flBlob(.8,1,.3,.8),(c,x,y)=>c.set(any(['#6a8ad8','#9a7ad8','#7ab0e8'])).multiplyScalar(.8+y*.3)],[flBlob(.9,1,.2,.5),'#3f6a2a',flMx([0,-.4,0])]]);

 /* ---------- HOTARU-JIMA ---------- */
 const lkY=IL.LK.y;{const lw=waterMat('#2a7a8a',{opacity:.9});w.water.push(lw);const lake=mesh(new THREE.CircleGeometry(IL.LK.r*1.15,64).rotateX(-PI/2),lw,[IL.LK.x,lkY,IL.LK.z],false);s.add(lake)}
 // ilhota no lago com o Pavilhão da Lua e a ponte vermelha
 const isP=[IL.LK.x+12,IL.LK.z-6];{s.add(mesh(new THREE.CylinderGeometry(6,7.5,3,24),std('#5f9c4b'),[isP[0],lkY-1,isP[1]]));
  const pv=ilHall(s,isP[0],lkY+.5,isP[1],.3,4,4,{});pv.scale.setScalar(.9);
  const red=std('#c0392b',{roughness:.6}),sh=[IL.LK.x+IL.LK.r*1.02,IL.LK.z+8];const P=[];for(let i=0;i<=20;i++){const u=i/20;P.push([lerp(isP[0]+5,sh[0],u),lkY+.6+Math.sin(u*PI)*3.2,lerp(isP[1]+2,sh[1],u)])}
  const cv=new THREE.CatmullRomCurve3(P.map(p=>V(...p)));const N=30;for(let i=0;i<=N;i++){const q=cv.getPointAt(i/N),t=cv.getTangentAt(i/N);const pl=mesh(new THREE.BoxGeometry(.5,.18,2.6),std('#7a4a32'),[q.x,q.y,q.z]);pl.lookAt(q.x+t.x,q.y+t.y,q.z+t.z);pl.rotateY(PI/2);s.add(pl)}
  [-1.3,1.3].forEach(o=>{const Q=P.map(p=>{const dx=sh[0]-isP[0],dz=sh[1]-isP[1],L=Math.hypot(dx,dz);return[p[0]-dz/L*o,p[1]+1,p[2]+dx/L*o]});s.add(twTube(Q,.09,red,40,false,6));for(let i=0;i<=20;i+=4)s.add(mesh(new THREE.CylinderGeometry(.1,.1,1.1,6),red,[Q[i][0],Q[i][1]-.5,Q[i][2]]))})}
 // carpas-lanterna, vitórias-régias e flores-de-lua
 const koi=flFish(s,w,30,()=>[IL.LK.x+rr(-14,14),lkY-.5,IL.LK.z+rr(-14,14)],{size:1.3,c0:'#ff7a2a',c1:'#fff0dc',g:.8,r0:4,r1:14});
 const pads=s.add(inst(new THREE.CircleGeometry(1,14).rotateX(-PI/2),std('#3f7a3a',{side:THREE.DoubleSide}),70,(o,i)=>{const a=rnd()*TAU,r=rr(10,IL.LK.r*1.05);o.position.set(IL.LK.x+Math.cos(a)*r,lkY+.05,IL.LK.z+Math.sin(a)*r);o.scale.setScalar(rr(.8,1.8))},false));
 w.lotus=pts(46,()=>{const a=rnd()*TAU,r=rr(10,IL.LK.r);return[IL.LK.x+Math.cos(a)*r,lkY+.45,IL.LK.z+Math.sin(a)*r,any(['#bfe8ff','#ffd9f0','#ffffff'])]},1.6,{opacity:.4});s.add(w.lotus);
 // Retiro dos Ouvintes: pátio, três salões e a torre dos vagalumes
 const rtY=ilH(...RT);{const g=group(s,[RT[0],rtY,RT[1]]);g.add(mesh(new THREE.CylinderGeometry(22,23,2,40),std('#bdb6aa'),[0,-.4,0]),mesh(new THREE.CylinderGeometry(17,17,.1,40),std('#d8cfb8'),[0,.62,0],false));
  ilHall(g,0,.6,-11,0,12,6,{floors:1});ilHall(g,-11,.6,2,PI/2,9,5);ilHall(g,11,.6,2,-PI/2,9,5);ilHall(g,0,.6,9,0,3.6,3.6,{floors:4,top:1});
  const raked=mesh(new THREE.RingGeometry(3,7,40).rotateX(-PI/2),std('#ece6d6'),[-3,.68,-2],false);g.add(raked);g.add(mesh(new THREE.DodecahedronGeometry(1.4,0),std('#8a857c',{flatShading:true}),[-3,1.2,-2]))}
 // trilhas: do píer ao retiro, ao lago e aos socalcos
 const hPath=ilPath(s,PH1,1.6,'#d9c9a3');
 const hPath2=ilPath(s,PH2,1.2,'#d9c9a3');
 // lanternas de pedra pelas trilhas
 const LP=[];[hPath,hPath2].forEach(cv=>{const L=cv.getLength();for(let d=6;d<L;d+=11){const q=cv.getPointAt(d/L),t=cv.getTangentAt(d/L),sd=(LP.length%2?1:-1)*2.8;const x=q.x-t.z*sd,z=q.z+t.x*sd;LP.push([x,ilH(x,z),z])}});
 const lanG=flMerge([[new THREE.CylinderGeometry(.35,.45,.3,6),'#a49c8e',flMx([0,.15,0])],[new THREE.CylinderGeometry(.14,.18,1.1,6),'#a49c8e',flMx([0,.85,0])],[new THREE.ConeGeometry(.62,.45,6),'#8a8478',flMx([0,1.95,0])],[new THREE.SphereGeometry(.12,6,4),'#8a8478',flMx([0,2.25,0])]]);
 s.add(flInst(lanG,flMat({}),LP.length,(o,i)=>{const[x,h,z]=LP[i];o.position.set(x,h,z)},true));
 const lanL=glowM('#ffcf7a',.4);s.add(flInst(new THREE.BoxGeometry(.5,.5,.5),lanL,LP.length,(o,i)=>{const[x,h,z]=LP[i];o.position.set(x,h+1.6,z)},false));
 s.add(flInst(hyd,flMat({}),LP.length*2,(o,i)=>{const[x,h,z]=LP[i>>1],a=rnd()*TAU;o.position.set(x+Math.cos(a)*1.6,ilH(x+Math.cos(a)*1.6,z+Math.sin(a)*1.6)+.3,z+Math.sin(a)*1.6);o.scale.setScalar(rr(.7,1.2))},true));
 // cordões de lanternas de papel no retiro
 {const L=[];for(let k=0;k<8;k++){const a0=k/8*TAU,a1=(k+1)/8*TAU;for(let j=1;j<9;j++){const u=j/9,a=lerp(a0,a1,u);L.push([RT[0]+Math.cos(a)*19,rtY+6.5-Math.sin(u*PI)*1.6,RT[1]+Math.sin(a)*19,any(['#ffcf7a','#ff9a6a','#ffe2a0'])])}}
  w.paper=pts(L.length,i=>L[i],2.2,{opacity:.9});s.add(w.paper);s.add(inst(new THREE.CylinderGeometry(.15,.15,7,6),std('#6b4a32'),8,(o,i)=>{const a=i/8*TAU;o.position.set(RT[0]+Math.cos(a)*19,rtY+3.5,RT[1]+Math.sin(a)*19)}))}
 // píer e barcos
 {const pg=group(s,[pierP[0],0,pierP[1]]);pg.add(mesh(new THREE.BoxGeometry(3,.4,26),std('#7a5a3a'),[0,1.2,0]));for(let i=0;i<7;i++)[-1.4,1.4].forEach(x=>pg.add(mesh(new THREE.CylinderGeometry(.18,.18,4,6),std('#5a4030'),[x,-.4,-12+i*4])))}
 // vagalumes
 w.ff=flDrift(s,w,900,()=>{const a=rnd()*TAU,r=Math.sqrt(rnd())*HI.R*.9,x=HI.x+Math.cos(a)*r,z=HI.z+Math.sin(a)*r;return[x,Math.max(ilH(x,z),lkY)+rr(1,7),z]},()=>any(['#d6ff8a','#f2ff9a','#b8ff7a']),2.6,{amp:2.2,sw:.35,bob:.8,blink:2.3,op:.95});
 hot(w,{id:'hotaru',name:'Hotaru-jima',at:[HI.x,40,HI.z],cam:[-40,70,150],info:{t:'Hotaru-jima',sub:'A ilha dos vagalumes',cat:'Lugares',body:'<p>O dedo oeste da pata. Colinas cobertas de bambuzais, bordos vermelhos e socalcos verdes que descem até o mar. No alto fica o <b>Lago das Carpas</b> e, ao norte, o <b>Retiro dos Ouvintes</b>. Uma trilha de lanternas de pedra liga o píer ao retiro.</p><p>À noite o ar se enche de vagalumes. É o lugar preferido dos Ouvintes para retiros de Escuta e para pedidos de casamento: uma Flor-de-Lua deixada no lago na Lua Azul é uma promessa para a vida.</p>',rel:['escuta','costumes']}});
 hot(w,{id:'koi',name:'Lago das Carpas',at:[IL.LK.x,lkY+3,IL.LK.z],cam:[22,20,40],near:300,info:{t:'Lago das Carpas',sub:'Carpas-Lanterna · Classe I',cat:'Lugares',body:'<p>Um lago de cratera no alto da ilha, com uma ilhota e o <b>Pavilhão da Lua</b>, ligado à margem por uma ponte vermelha. Nele vivem as <b>Carpas-Lanterna</b>: gordas e lentas, brilham quando sentem calma ao redor e apagam com qualquer grito.</p><p>As crianças da ilha aprendem a Escuta tentando fazer as carpas acenderem. As flores-de-lua sobre a água só abrem à noite.</p>'}});
 hot(w,{id:'retiro',name:'Retiro dos Ouvintes',at:[RT[0],rtY+12,RT[1]],cam:[30,26,46],near:320,info:{t:'Retiro dos Ouvintes',sub:'Onde se aprende a Escuta',cat:'Lugares',body:'<p>Três salões de madeira em volta de um pátio de areia rastelada e uma torre de quatro andares com uma lanterna no topo, a <b>Torre dos Vagalumes</b>. Os Ouvintes recebem aqui quem quer passar dias em silêncio.</p><p>Cordões de lanternas de papel cercam o pátio. Ninguém fala depois do pôr do sol: a regra é ouvir a ilha, e na Hotaru-jima ela quase não reage, o que torna o silêncio mais fácil.</p>',rel:['escuta']}});
 hot(w,{id:'socalcos',name:'Socalcos de chá',at:[HI.x-6,16,HI.z+62],cam:[40,30,60],near:320,info:{t:'Socalcos de chá',sub:'A encosta sul de Hotaru',cat:'Lugares',body:'<p>A encosta que dá para o mar foi cortada em degraus pelos primeiros moradores. Hoje é chá e hortaliça, cuidados pelas famílias do retiro. Cada degrau tem o nome de quem o cavou.</p>'}});

 /* ---------- SHIRO-JIMA ---------- */
 // Portal do Véu na laguna, barquinhos de luz e pétalas na água
 {const g=group(s,[LG.x,0,LG.z+6]);const gm=std('#ece8de',{roughness:.6});g.add(mesh(new THREE.CylinderGeometry(1.4,1.7,30,14),gm,[-11,13,0]),mesh(new THREE.CylinderGeometry(1.4,1.7,30,14),gm,[11,13,0]),
  mesh(new THREE.BoxGeometry(32,2,3),gm,[0,27.2,0]),mesh(new THREE.BoxGeometry(26,1.2,2.2),gm,[0,23,0]),mesh(new THREE.BoxGeometry(2.6,4,2.6),gm,[-11,-.6,0]),mesh(new THREE.BoxGeometry(2.6,4,2.6),gm,[11,-.6,0]));
  const gl=spiralGlyph(6,glowM('#c9a7ff',1.1),.45);gl.position.y=13;g.add(gl);w.sgl=gl;const veil=mesh(new THREE.PlaneGeometry(20,22),ilMist(1,'#d9c8ff',.55,3),[0,12,0],false);g.add(veil);w.veil=veil}
 w.lboats=[...Array(36)].map((_,k)=>{const b=group(s);b.add(mesh(new THREE.BoxGeometry(.9,.25,.5),std('#e8dcc0'),[0,.1,0],false));const l=mesh(new THREE.SphereGeometry(.22,8,6),glowM('#ffd9a0',2),[0,.5,0],false);b.add(l);b.userData={a:rnd()*TAU,r:rr(8,LG.r*.95),sp:rr(.015,.04),l};return b});
 w.petal=pts(500,()=>{const a=rnd()*TAU,r=Math.sqrt(rnd())*LG.r;return[LG.x+Math.cos(a)*r,.12,LG.z+Math.sin(a)*r,any(['#ffd0e4','#ffffff','#ffb8d8'])]},.7,{opacity:.85,blending:THREE.NormalBlending});s.add(w.petal);
 // cascata que desce da montanha até a laguna
 {const P=[];for(let i=0;i<=40;i++){const z=lerp(LG.z-LG.r*2.3,LG.z-LG.r*.7,i/40),x=LG.x-12+Math.sin(i*.3)*2;P.push(V(x,ilH(x,z)+.5,z))}const cv=new THREE.CatmullRomCurve3(P),pos=[],uv=[],idx=[],N=80;
  for(let i=0;i<=N;i++){const q=cv.getPointAt(i/N);[-3.2,3.2].forEach((o,j)=>{pos.push(q.x+o,q.y,q.z);uv.push(j,i/N*6)});if(i){const a=(i-1)*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
  const fm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uT:FL_T},vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'uniform float uT;varying vec2 vU;'+IL_NOISE+'void main(){float n=iln(vec2(vU.x*6.,vU.y*3.+uT*2.2))*.7+iln(vec2(vU.x*14.,vU.y*7.+uT*3.4))*.3;float e=1.-pow(abs(vU.x-.5)*2.,3.);gl_FragColor=vec4(mix(vec3(.55,.8,.95),vec3(1.),n),(.45+n*.5)*e);}'});
  s.add(new THREE.Mesh(g,fm));w.spray=pts(160,()=>[LG.x-12+rr(-5,5),rr(.5,6),LG.z-LG.r*.7+rr(-4,4),'#ffffff'],2.6,{opacity:.35});s.add(w.spray)}
 // escadaria até o Mirante do Véu, com pilares que acendem
 const mvY=ilH(...MV);
 const sPath=ilPath(s,PS,1.8,'#e4dfd4',.3);
 {const L=sPath.getLength(),Pp=[];for(let d=8;d<L-6;d+=14){const q=sPath.getPointAt(d/L),t=sPath.getTangentAt(d/L);[-1,1].forEach(sd=>{const x=q.x-t.z*3*sd,z=q.z+t.x*3*sd;Pp.push([x,ilH(x,z),z])})}
  s.add(inst(new THREE.CylinderGeometry(.25,.3,3.2,8),std('#ece8de'),Pp.length,(o,i)=>{const[x,h,z]=Pp[i];o.position.set(x,h+1.5,z)}));w.pil=glowM('#c9a7ff',.6);s.add(inst(new THREE.SphereGeometry(.32,10,8),w.pil,Pp.length,(o,i)=>{const[x,h,z]=Pp[i];o.position.set(x,h+3.3,z)},false))}
 // Mirante: círculo de pedras em pé e o glifo no chão
 {const g=group(s,[MV[0],mvY,MV[1]]);g.add(mesh(new THREE.CylinderGeometry(14,15,2,40),std('#d8d4ca'),[0,-.6,0]));g.add(inst(new THREE.BoxGeometry(1.4,6,.9),std('#cfcac0',{flatShading:true}),12,(o,i)=>{const a=i/12*TAU;o.position.set(Math.cos(a)*11,3,Math.sin(a)*11);o.rotation.y=-a;o.scale.y=rr(.8,1.25)}));
  const gl=spiralGlyph(5,glowM('#c9a7ff',1.8),.3);gl.rotation.x=-PI/2;gl.position.y=.55;g.add(gl);w.mgl=gl}
 // rochas cobertas de musgo nas encostas
 {const RK=ilScatter(1,120,(x,z,h)=>h>8&&ilWho(x,z)===1&&ilSlope(x,z)>.7);s.add(inst(new THREE.DodecahedronGeometry(1,1),std('#8a958c',{flatShading:true}),RK.length,(o,i)=>{const[x,h,z]=RK[i];o.position.set(x,h,z);o.scale.set(rr(2,5),rr(1.5,4),rr(2,5));o.rotation.set(rnd(),rnd()*TAU,rnd()*.3)}))}
 // névoa: camadas em volta da montanha
 w.mists=[[30,300,.55,2.2,'#ffffff'],[44,240,.45,2.6,'#f2ecff'],[18,360,.4,2,'#ffffff'],[60,170,.35,3,'#eef6ff']].map(([y,R,op,sc,c])=>{const m=mesh(new THREE.PlaneGeometry(R,R),ilMist(R,c,op,sc),[SI.x,y,SI.z],false);m.rotation.x=-PI/2;s.add(m);return m});
 // cervos-do-véu pastando nas clareiras
 const DG=[[SI.x-40,SI.z+40],[SI.x+50,SI.z+20],[SI.x-20,SI.z+70]];
 w.deer=[...Array(7)].map((_,k)=>{const c=creature('deer','#f4fbff');c.g.scale.setScalar(1.5);s.add(c.g);c.k=k;c.c=DG[k%3];c.r=rr(6,14);c.sp=rr(.03,.07)*(k%2?1:-1);return c});
 w.wisp=flDrift(s,w,260,()=>{const a=rnd()*TAU,r=Math.sqrt(rnd())*SI.R*.8,x=SI.x+Math.cos(a)*r,z=SI.z+Math.sin(a)*r;return[x,ilH(x,z)+rr(1,10),z]},'#cfe8ff',1.4,{amp:1.4,sw:.25,vy:.6,y0:0,y1:90,op:.6});
 hot(w,{id:'shiro',name:'Shiro-jima',at:[SI.x,82,SI.z],cam:[60,80,190],info:{t:'Shiro-jima',sub:'A ilha do Véu',cat:'Lugares',body:'<p>O dedo do meio e o maior dos três: uma montanha coberta de árvores de casca branca e de uma névoa que nunca se dissipa. Uma escadaria de pilares sobe da laguna até o <b>Mirante do Véu</b>, um círculo de pedras no alto, de onde se vê a pata inteira.</p><p>Os <b>Cervos-do-Véu</b> pastam nas clareiras e uma cascata desce da montanha até a laguna.</p>',rel:['devolucao','faces','ciclo']}});
 hot(w,{id:'portal',name:'Portal do Véu',at:[LG.x,30,LG.z+6],cam:[30,16,70],near:340,info:{t:'Portal do Véu',sub:'A laguna dos que se despedem',cat:'Lugares',body:'<p>Um portal de pedra branca dentro da laguna. Os Ouvintes dizem que é ali que os mortos "atravessam" antes de voltar como plantas, ventos ou criaturas sem medo. Entre os pilares a névoa forma um véu que nunca se desfaz.</p><p>Visitantes de luto vêm de barco, deixam pétalas na água e soltam barquinhos de luz, que a corrente leva devagar até o portal.</p>',rel:['devolucao','ciclo']}});
 hot(w,{id:'deer',name:'Cervos-do-Véu',at:[DG[0][0],ilH(...DG[0])+8,DG[0][1]],cam:[16,12,26],near:300,info:{t:'Cervos-do-Véu',sub:'Fauna das ilhotas · Classe I',cat:'Lugares',body:'<p>Cervos brancos que não fogem de ninguém em luto. Dizem que se aproximam de quem perdeu alguém recentemente e que, às vezes, carregam o jeito de andar da pessoa que se foi.</p>'}});
 hot(w,{id:'mirante',name:'Mirante do Véu',at:[MV[0],mvY+10,MV[1]],cam:[34,24,40],near:360,info:{t:'Mirante do Véu',sub:'O topo de Shiro-jima',cat:'Lugares',body:'<p>Doze pedras em pé em volta de uma espiral gravada no chão. Daqui se vê a ilha principal ao sul e os outros dois dedos. Quem sobe a escadaria inteira costuma chegar calado; a névoa abaixo apaga o som do mar.</p>'}});

 /* ---------- KAZE-JIMA ---------- */
 const knY=ilH(KN.x,KN.z);
 // Campo dos Sinos: um sino para cada Guardião do passado
 const BEL=[];{const g=group(s,[KN.x,knY,KN.z]);const wood=std('#6b4a32');for(let r=0;r<4;r++)for(let c=0;c<6;c++){const x=(c-2.5)*6,z=(r-1.5)*6,y=ilH(KN.x+x,KN.z+z)-knY;g.add(mesh(new THREE.BoxGeometry(.3,6,.3),wood,[x-2,y+3,z]),mesh(new THREE.BoxGeometry(.3,6,.3),wood,[x+2,y+3,z]),mesh(new THREE.BoxGeometry(4.6,.3,.3),wood,[x,y+6,z]));for(let j=0;j<4;j++)BEL.push([KN.x+x-1.5+j,knY+y+6,KN.z+z,j])}
  w.bells=new THREE.InstancedMesh(new THREE.CylinderGeometry(.09,.09,1.4,6).translate(0,-.8,0),std('#d7b35a',{metalness:.55,roughness:.3}),BEL.length);w.bells.castShadow=true;s.add(w.bells);
  w.ribbon=new THREE.InstancedMesh(new THREE.PlaneGeometry(.18,2.2).translate(0,-1.1,0),std('#ffffff',{side:THREE.DoubleSide}),BEL.length);BEL.forEach((b,i)=>w.ribbon.setColorAt(i,C(any(['#e84a5f','#f2c94c','#5ac8fa','#ffffff','#7bd88f']))));s.add(w.ribbon)}
 // farol na beira do penhasco
 const frY=ilH(...FR);{const g=group(s,[FR[0],frY,FR[1]]);g.add(mesh(new THREE.CylinderGeometry(2.4,3.4,18,20),std('#f4f1ea'),[0,9,0]));[4,10].forEach(y=>g.add(mesh(new THREE.CylinderGeometry(3.45-(y+1.2)/18,3.45-(y-1.2)/18,2.4,20),std('#c0392b'),[0,y,0])));
  g.add(mesh(new THREE.CylinderGeometry(2.8,2.8,.5,20),std('#2a2a30'),[0,18.2,0]),mesh(new THREE.CylinderGeometry(1.6,1.6,2.6,16),new THREE.MeshStandardMaterial({color:'#dff4ff',emissive:'#fff2c0',emissiveIntensity:1,transparent:true,opacity:.6}),[0,19.7,0],false),mesh(new THREE.ConeGeometry(2,1.6,16),std('#2a2a30'),[0,21.8,0]));
  const bm=group(g,[0,19.7,0]);[0,PI].forEach(r=>{const c=mesh(new THREE.ConeGeometry(9,120,24,1,true).translate(0,-60,0).rotateZ(PI/2),addM('#fff2c0',.12,{side:THREE.DoubleSide}),null,false);c.rotation.y=r;bm.add(c)});w.beam=bm}
 // arco de pedra e agulhas no mar
 {const rk=std('#9a8f84',{flatShading:true});const arch=new THREE.Mesh(new THREE.TorusGeometry(22,7,10,28,PI),rk);arch.position.set(KI.x+128,-4,KI.z-40);arch.rotation.y=.4;arch.castShadow=true;s.add(arch);
  s.add(inst(new THREE.DodecahedronGeometry(1,0),rk,22,(o,i)=>{const a=-PI*.6+i/22*PI*1.4+rr(-.05,.05),r=KI.R*rr(1.12,1.3);o.position.set(KI.x+Math.cos(a)*r,rr(0,6),KI.z+Math.sin(a)*r);o.scale.set(rr(3,6),rr(8,20),rr(3,6));o.rotation.y=rnd()*TAU}))}
 // turbinas de eixo vertical no planalto
 w.turb=[[KI.x-10,KI.z+40],[KI.x+20,KI.z+56],[KI.x+50,KI.z+36]].map(([x,z])=>{const y=ilH(x,z),g=group(s,[x,y,z]);g.add(mesh(new THREE.CylinderGeometry(.35,.5,16,10),std('#e8eef2'),[0,8,0]));const r=group(g,[0,10,0]);const wm2=std('#f4f8fa',{metalness:.3,roughness:.3});
  for(let k=0;k<3;k++){const P=[];for(let i=0;i<=16;i++){const u=i/16,a=k*TAU/3+u*1.6;P.push([Math.cos(a)*2.4,(u-.5)*10,Math.sin(a)*2.4])}r.add(twTube(P,.2,wm2,32,false,6))}return r});
 // Ninho das Raias: deck no penhasco e argolas sobre o mar
 const nrY=ilH(...NR);{const g=group(s,[NR[0],nrY,NR[1]]);g.add(mesh(new THREE.BoxGeometry(18,.6,12),std('#8a6a4a'),[0,.3,4]));for(let i=0;i<5;i++)g.add(mesh(new THREE.CylinderGeometry(.25,.25,8,8),std('#6b4a32'),[-8+i*4,4,9.5]),mesh(new THREE.SphereGeometry(.45,8,6),glowM('#7fd8ff',1.4),[-8+i*4,8.2,9.5],false));
  g.add(mesh(new THREE.BoxGeometry(6,.2,6),std('#e8e0d0'),[-6,4.5,0]));g.add(mesh(new THREE.CylinderGeometry(.18,.18,4.4,6),std('#6b4a32'),[-8.6,2.2,-2.6]),mesh(new THREE.CylinderGeometry(.18,.18,4.4,6),std('#6b4a32'),[-3.4,2.2,2.6]))}
 const RC=[];for(let i=0;i<8;i++){const a=i/8*TAU;RC.push(V(NR[0]+Math.cos(a)*55,22+Math.sin(a*2)*8,NR[1]+40+Math.sin(a)*30))}const rcv=new THREE.CatmullRomCurve3(RC,true);
 w.hoops=[0,.125,.25,.375,.5,.625,.75,.875].map(u=>{const p=rcv.getPointAt(u),t=rcv.getTangentAt(u);const h=mesh(new THREE.TorusGeometry(4,.3,8,32),glowM('#7fd8ff',1.4),[p.x,p.y,p.z],false);h.lookAt(p.x+t.x,p.y+t.y,p.z+t.z);s.add(h);return h});
 w.rays=[...Array(9)].map((_,k)=>{const c=creature('ray',['#9fe6ff','#f0b8d8','#c9f6ff'][k%3]);c.g.scale.setScalar(1.7);s.add(c.g);c.k=k;c.u=k/9;
  if(k%3===0){const rd=group(c.g,[0,.55,.2]);rd.add(mesh(new THREE.CylinderGeometry(.22,.26,.8,8),std(any(['#2f6fa8','#c0392b','#1f2a4a'])),[0,.4,0]),mesh(new THREE.SphereGeometry(.2,10,8),std('#e8c4a0'),[0,1,0]),mesh(new THREE.SphereGeometry(.21,10,8,0,TAU,0,PI/2),std('#2a2a30'),[0,1.05,0]));rd.scale.setScalar(1/1.7*1.6)}return c});
 // pipas presas ao planalto e rajadas visíveis
 w.kites=[...Array(6)].map((_,k)=>{const x=KI.x-30+k*12,z=KI.z+30+rr(-8,8),y=ilH(x,z);const kt=mesh(new THREE.CircleGeometry(1.6,4).scale(1,1.4,1),std(any(['#e84a5f','#f2c94c','#5ac8fa','#7bd88f']),{side:THREE.DoubleSide}),null,false);s.add(kt);
  const ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(),V()]),new THREE.LineBasicMaterial({color:'#ffffff',transparent:true,opacity:.6}));s.add(ln);return{kt,ln,b:V(x,y+1,z),k}});
 const streakT=canvasTex(128,8,(c,W,H)=>{const g=c.createLinearGradient(0,0,W,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,W,H)});
 w.gust=[...Array(34)].map(()=>{const m=mesh(new THREE.PlaneGeometry(26,.5),new THREE.MeshBasicMaterial({map:streakT,transparent:true,opacity:.5,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}),null,false);m.userData={x:rr(-140,140),z:rr(-110,110),y:rr(6,30),sp:rr(30,60)};s.add(m);return m});
 flFlyers(s,w,26,()=>[KI.x+rr(-60,100),rr(30,55),KI.z+rr(-40,80)],{kind:'bird',size:1.4,r0:10,r1:30,sp:.6,c0:'#f4f4f4',c1:'#cfd8e0'});
 hot(w,{id:'kaze',name:'Kaze-jima',at:[KI.x,46,KI.z],cam:[60,60,160],info:{t:'Kaze-jima',sub:'A ilha do vento',cat:'Lugares',body:'<p>O dedo leste: um planalto cercado de penhascos listrados, com uma praia baixa só do lado oeste. Um arco de pedra aberto pelo mar, agulhas de rocha, pipas, turbinas e um vento que nunca para.</p><p>No alto ficam o <b>Campo dos Sinos</b>, o <b>Farol</b> e, na beira sul, o <b>Ninho das Raias</b>, onde jovens da Academia aprendem a montar.</p>',rel:['camada2','guardioes']}});
 hot(w,{id:'sinos',name:'Campo dos Sinos',at:[KN.x,knY+12,KN.z],cam:[26,16,34],near:320,info:{t:'Campo dos Sinos',sub:'Um sino para cada Guardião',cat:'Lugares',body:'<p>Vinte e quatro pórticos de madeira no ponto mais alto da ilha. Os primeiros sinos foram pendurados pelos primeiros Ouvintes; cada sino tem o nome de um Guardião do passado e uma fita colorida que o vento nunca deixa parada.</p><p>Quando o vento muda de direção, o campo inteiro troca de nota, e os moradores dizem que dá para saber o tempo do dia seguinte pelo som.</p>',rel:['guardioes']}});
 hot(w,{id:'rays',name:'Ninho das Raias',at:[NR[0],nrY+14,NR[1]+20],cam:[40,20,70],near:360,info:{t:'Raias-de-Vento',sub:'Fauna das ilhotas · Classe I',cat:'Érebo',body:'<p>Cardumes que planam no ar. São a mesma espécie da Camada III, mas as da superfície são menores e mais curiosas. No <b>Ninho das Raias</b>, um deck preso ao penhasco sul, jovens da Academia aprendem a montá-las passando por argolas de luz sobre o mar.</p>',rel:['camada2']}});
 hot(w,{id:'farol',name:'Farol de Kaze',at:[FR[0],frY+24,FR[1]],cam:[30,14,30],near:320,info:{t:'Farol de Kaze',sub:'A luz do dedo leste',cat:'Lugares',body:'<p>Um farol branco e vermelho na beira do penhasco leste. Guia os barcos que contornam as ilhotas por fora da muralha e, nas noites de tempestade, também as raias, que voltam ao ninho seguindo o feixe.</p>'}});
 hot(w,{id:'calma',name:'Por que aqui é calmo',at:[-70,10,-30],cam:[0,60,120],info:{t:'A calma das ilhotas',sub:'Onde a ilha descansa',cat:'Fundamentos',body:'<p>Nas ilhotas a adaptação quase não reage. Os Ouvintes dizem que são os "dedos" da Mãe-Ilha, partes que tocam o mundo sem desconfiar dele. Os cientistas notam que a Restituição ali é mais lenta, como se a ilha poupasse energia.</p><p>Por isso as ilhotas são usadas para retiros, curas, lua de mel e para receber visitantes ilustres que não podem entrar na ilha principal. Na maré baixa, bancos de areia ligam os dedos e dá para atravessar a pé.</p>',rel:['mae-ilha','restituicao']}});
 door(w,'ilha',[0,30,120],{name:'Voltar à ilha principal',verb:'Voltar'});

 /* ---------- gente e barcos ---------- */
 const folk=[];const crowd=(c,n,r,pal)=>{const y=ilH(...c);for(let i=0;i<n;i++)folk.push({c:[c[0]+rr(-r,r)*.4,c[1]+rr(-r,r)*.4],r:rr(.5,r),a:rnd()*TAU,s:rr(.05,.12)*(rnd()<.5?-1:1),y:y+.1,pal})};
 crowd([RT[0],RT[1]],10,9);crowd([pierP[0],pierP[1]-14],6,4);crowd(PZ,12,6);crowd([MV[0],MV[1]],5,6);crowd([NR[0],NR[1]-2],8,6);crowd([KN.x,KN.z+18],6,6);
 const fk=walkers(s,folk.length,i=>folk[i],{pal:{top:['#e8dcc0','#6a5a8a','#f4f1ea','#2f6fa8','#c0392b','#3a6a4a'],low:['#2a2f3f','#4a3b2a','#e8dcc0']}});
 w.ships=[...Array(5)].map((_,k)=>{const b=group(s);b.add(mesh(new THREE.BoxGeometry(6,1.4,2.2),std(['#c0392b','#f4f1ea','#2f6fa8','#e0b04a','#f4f1ea'][k]),[0,.5,0]));b.add(mesh(new THREE.CylinderGeometry(.1,.1,7,6),std('#6b4a32'),[0,4.5,0]));
  const sl=mesh(new THREE.PlaneGeometry(3.4,5.4),std('#f8f4ea',{side:THREE.DoubleSide}),[.9,4.8,0],false);sl.rotation.y=PI/2;b.add(sl);b.userData={k};return b});

 /* ---------- dia e noite ---------- */
 w.onSky=(d,nt,L)=>{const n=Math.max(nt,L);w.ff.visible=n>.12;lanL.emissiveIntensity=.4+n*2.6;w.paper.material.opacity=.35+n*.6;w.lotus.material.opacity=.15+n*.85;w.pil.emissiveIntensity=.6+n*2;
  w.beam.visible=n>.15;w.lboats.forEach(b=>b.userData.l.material.emissiveIntensity=.8+n*2.5);koi.material.userData.U.uGI.value=.8+n*2.4};
 w.acts=[{l:'Vista geral',icon:'map',f:goHome},{l:'Hotaru-jima',f:()=>selectHot('hotaru')},{l:'Lago das Carpas',f:()=>selectHot('koi')},{l:'Shiro-jima',f:()=>selectHot('shiro')},{l:'Portal do Véu',f:()=>selectHot('portal')},{l:'Kaze-jima',f:()=>selectHot('kaze')},{l:'Ninho das Raias',f:()=>selectHot('rays')},{l:'Voltar à ilha',icon:'up',f:()=>go('ilha')}];
 const q=new THREE.Object3D(),wind=V(1,0,-.35).normalize();
 w.update=(dt,now)=>{if(w.fx)for(const f of w.fx)f(dt,now);fk.update(now);
  w.sgl.rotation.z+=dt*.3;w.mgl.rotation.z-=dt*.15;w.mists.forEach((m,k)=>m.rotation.z+=dt*(.006+k*.003)*(k%2?-1:1));w.spray.rotation.y+=dt*.3;
  w.lboats.forEach(b=>{const u=b.userData;u.a+=dt*u.sp;const r=u.r*(.6+.4*Math.cos(u.a*.5));b.position.set(LG.x+Math.cos(u.a)*r,.1+Math.sin(now*1.3+u.r)*.06,LG.z+6+Math.sin(u.a)*r*.7);b.rotation.y=-u.a});
  const pp=w.petal.geometry.attributes.position;for(let i=0;i<pp.count;i++){let x=pp.getX(i)+Math.sin(now*.2+i)*dt*.4,z=pp.getZ(i)+dt*.25;if(z>LG.z+LG.r*.9)z-=LG.r*1.8;pp.setX(i,x);pp.setZ(i,z)}pp.needsUpdate=true;
  w.deer.forEach(c=>{const a=now*c.sp+c.k*2.1,x=c.c[0]+Math.cos(a)*c.r,z=c.c[1]+Math.sin(a)*c.r;c.g.position.set(x,ilH(x,z)-.1,z);c.g.rotation.y=-a+(c.sp<0?PI:0)-PI/2;c.anim(now*.6)});
  BEL.forEach((b,i)=>{const sw=Math.sin(now*2.2+b[3]*1.3+i*.37)*.35+.2;q.position.set(b[0],b[1],b[2]);q.rotation.set(sw*.4,0,sw);q.scale.set(1,1,1);q.updateMatrix();w.bells.setMatrixAt(i,q.matrix);q.rotation.set(sw*.3,PI/2,-.9-Math.sin(now*5+i)*.25);q.updateMatrix();w.ribbon.setMatrixAt(i,q.matrix)});w.bells.instanceMatrix.needsUpdate=true;w.ribbon.instanceMatrix.needsUpdate=true;
  w.beam.rotation.y+=dt*.6;w.turb.forEach((t,k)=>t.rotation.y+=dt*(1.4+k*.3));
  w.hoops.forEach((h,k)=>h.material.emissiveIntensity=1.2+Math.sin(now*3+k)*.6);
  w.rays.forEach(c=>{const u=(c.u+now*.018)%1,p=rcv.getPointAt(u),t=rcv.getTangentAt(u);c.g.position.set(p.x,p.y+Math.sin(now*1.5+c.k)*1.2,p.z);c.g.rotation.y=Math.atan2(t.x,t.z)-PI;c.anim(now+c.k)});
  w.kites.forEach(K=>{const p=V(K.b.x+wind.x*24+Math.sin(now*.9+K.k)*3,K.b.y+18+Math.sin(now*1.3+K.k*2)*2.5,K.b.z+wind.z*24+Math.cos(now*.7+K.k)*3);K.kt.position.copy(p);K.kt.lookAt(K.b);K.kt.rotateZ(Math.sin(now*3+K.k)*.25);const a=K.ln.geometry.attributes.position;a.setXYZ(0,K.b.x,K.b.y,K.b.z);a.setXYZ(1,p.x,p.y,p.z);a.needsUpdate=true});
  w.gust.forEach(m=>{const u=m.userData;u.x+=u.sp*dt;if(u.x>150){u.x=-150;u.z=rr(-110,110);u.y=rr(6,30)}const x=KI.x+u.x*wind.x-u.z*wind.z*.3,z=KI.z+u.x*wind.z+u.z;m.position.set(x,Math.max(ilH(x,z),0)+u.y,z);m.rotation.y=-Math.atan2(wind.z,wind.x);m.material.opacity=.35*Math.sin(clamp((u.x+150)/300,0,1)*PI)});
  w.ships.forEach((b,i)=>{const k=b.userData.k,o=k<3,a=now*(o?.012:.03)+k*TAU/(o?3:2),rx=o?460:80,rz=o?300:30,cz=o?-60:70;b.position.set(Math.cos(a)*rx,.2+Math.sin(now+k)*.15,cz+Math.sin(a)*rz);b.rotation.y=Math.atan2(-Math.cos(a)*rz,-Math.sin(a)*rx);b.rotation.z=Math.sin(now*.8+k)*.04})};
}});
