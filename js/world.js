/* Mapa regional (Japão e vizinhos) e a ilha em forma de pata de gato. */

/* ================= forma da ilha ================= */
const PAW={pad:[[0,15,58],[-38,52,30],[0,62,32],[38,52,30]],toes:[[-74,-58,19,'Hotaru-jima'],[0,-92,21,'Shiro-jima'],[74,-58,19,'Kaze-jima']]};
const CAP=[0,12],VILA=[-36,24],MONT=[30,-16],TAL=[150,128];
function smin(a,b,k){const h=clamp(.5+.5*(b-a)/k,0,1);return lerp(b,a,h)-k*h*(1-h)}
function landSdf(x,z){const n=(fbm(x*.045+5,z*.045+9,4)-.5)*12;let d=1e9;for(const[cx,cz,r]of PAW.pad)d=smin(d,Math.hypot(x-cx,z-cz)-r,14);d+=n;for(const t of PAW.toes)d=Math.min(d,Math.hypot(x-t[0],z-t[1])-t[2]+n*.45);return d}
function islandH(x,z){const s=landSdf(x,z);if(s>0)return Math.max(-18,-1.1-s*.42);const t=-s;
 let h=1+sstep(0,10,t)*3+sstep(6,40,t)*5;h+=(fbm(x*.06,z*.06,4)-.5)*6*sstep(2,14,t);
 const m=Math.exp(-(((x-MONT[0])/26)**2+((z-MONT[1])/19)**2));h+=m*40*(.55+.8*fbm(x*.09+2,z*.09,4));
 const kz=Math.hypot(x-74,z+58);h+=sstep(19,8,kz)*7;
 h=lerp(h,9.5,sstep(21,14,Math.hypot(x-CAP[0],z-CAP[1])));h=lerp(h,6.8,sstep(15,8,Math.hypot(x-VILA[0],z-VILA[1]))*.85);
 return lerp(.35,h,sstep(0,5,t))}
const WALL=(()=>{const N=220,c=[0,-6],out=[];for(let k=0;k<N;k++){const a=k/N*TAU;let rm=0;for(let r=0;r<280;r+=1.5)if(landSdf(c[0]+Math.cos(a)*r,c[1]+Math.sin(a)*r)<0)rm=r;out.push(rm+34)}
 const sm=out.map((_,k)=>{let s=0;for(let j=-6;j<=6;j++)s+=out[(k+j+N)%N];return s/13});return sm.map((r,k)=>{const a=k/N*TAU;return[c[0]+Math.cos(a)*r,c[1]+Math.sin(a)*r]})})();
EL.island={PAW,landSdf,WALL,CAP,VILA,MONT,TAL};

/* ================= 1. MAPA REGIONAL ================= */
EL.def('regiao',{title:'Mar das Filipinas',short:'Pacífico',kana:'たいへいよう',sub:'Japão, vizinhos e o paraíso escondido',desc:'Elysium fica ao sul de Tóquio, onde as rotas do Leste Asiático se encontram. Só navios guiados por elisianos atravessam as águas das criaturas. Clique na ilha brilhante para descer até ela.',lore:'regiao',seed:3,
build(w){const s=w.scene;s.background=C('#05091a');s.fog=new THREE.Fog('#05091a',500,1100);w.bloom=.75;w.min=60;w.max=720;w.pan=true;w.bound=[20,0,220];w.polar=[.05,PI*.4];
 w.home={p:[40,360,330],t:[20,0,-10]};
 s.add(new THREE.HemisphereLight(0xbfd8ff,0x101830,.75));const dl=new THREE.DirectionalLight(0xfff0d8,.9);dl.position.set(-200,300,200);s.add(dl);
 const K=11,PJ=(lon,lat)=>[(lon-135)*K,-(lat-32)*K*1.18];
 const ELY=PJ(140.8,30.2);w.ely=ELY;
 // mar com grade náutica
 const sea=new THREE.Mesh(new THREE.PlaneGeometry(1800,1800),new THREE.ShaderMaterial({uniforms:{t:{value:0},e:{value:new THREE.Vector2(ELY[0],ELY[1])}},
  vertexShader:'varying vec2 vW;void main(){vec4 p=modelMatrix*vec4(position,1.);vW=p.xz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:`uniform float t;uniform vec2 e;varying vec2 vW;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec2 p=vW;float d=length(p-e);vec3 c=mix(vec3(.03,.11,.22),vec3(.02,.06,.14),clamp(length(p)/700.,0.,1.));
   c+=vec3(.02,.06,.09)*n(p*.03+t*.05);
   vec2 g=abs(fract(p/${(5*K).toFixed(1)}+.5)-.5)*${(5*K).toFixed(1)};float gl=1.-smoothstep(0.,.7,min(g.x,g.y));c+=vec3(.12,.22,.3)*gl*.5;
   float ring=smoothstep(2.,0.,abs(mod(d-t*14.,40.)-20.))*smoothstep(160.,20.,d);c+=vec3(.2,.6,.8)*ring*.35;
   c+=vec3(.15,.55,.75)*smoothstep(60.,0.,d)*.35;
   gl_FragColor=vec4(c,1.);}`}));
 sea.rotation.x=-PI/2;s.add(sea);w.sea=sea;
 const LAND={
  honshu:[[141.5,41.4],[141.4,40.5],[142,39.5],[141.6,38.3],[141,37.8],[141,36.9],[140.6,36],[140.9,35.7],[140.4,35.2],[139.9,34.9],[139.8,35.4],[139.2,35.2],[138.8,34.6],[138.2,34.6],[137.3,34.6],[136.9,34.3],[136.6,33.6],[135.8,33.5],[135.1,34.2],[135.3,34.7],[134.2,34.7],[133,34.4],[132.2,33.9],[131,34],[130.9,34.4],[131.6,34.7],[132.6,35.4],[133.4,35.6],[134.5,35.6],[135.4,35.5],[136,35.8],[136.7,36.9],[137.3,36.8],[137.4,37.5],[138.5,37.9],[139.4,38.4],[139.9,39.5],[140,40.4],[140.3,41.2],[141,41.2]],
  hokkaido:[[140,41.5],[140,42.6],[140.5,43.3],[141.4,43.4],[141.6,44.5],[141.9,45.5],[142.8,44.7],[143.8,44.2],[145.3,44.3],[145.2,43.6],[145.8,43.4],[144.4,42.9],[143.3,42],[141.5,42.6],[140.9,42],[140.4,41.5]],
  shikoku:[[132.5,33],[132.4,33.4],[133,34.1],[134.2,34.3],[134.7,34.1],[134.7,33.8],[134.2,33.3],[133.6,33.4],[133,32.8]],
  kyushu:[[129.8,33.3],[130.4,33.9],[130.9,33.9],[131.5,33.6],[131.9,33],[131.4,31.5],[130.7,31],[130.2,31.3],[130.2,32.2],[129.7,32.8]],
  continente:[[118,24.5],[119.5,25.6],[119.9,26.7],[120.5,27.8],[121.6,28.8],[122,29.9],[121,30.6],[121.9,31],[121,32.3],[120.3,33.5],[119.3,34.6],[120.3,36],[121.5,36.8],[122.5,37.4],[120.8,37.8],[119,37.2],[118.5,38.4],[117.7,39],[119.5,39.9],[121.3,40.9],[122.3,40.4],[121.2,39],[122.2,39.4],[124.4,40],[125.2,38.7],[125.6,38],[126.6,37.7],[126.4,36.9],[126.5,36],[126.4,35.2],[126.1,34.4],[127.4,34.6],[128.6,34.9],[129.3,35.3],[129.5,36],[129.4,37],[128.6,38.3],[127.5,39.3],[128.3,39.9],[129.7,40.8],[129.8,41.5],[130.7,42.3],[131.8,43],[133.1,42.7],[135.1,43.5],[137.7,45.4],[139,46.9],[140.2,48.5],[141,50.5],[141.5,53],[141.5,62],[96,62],[96,12],[108,12],[108,21.5],[110,21],[111,21.5],[113.5,22.2],[114.5,22.5],[116.5,23]],
  sakhalin:[[142,46],[141.8,47.5],[142.2,49],[142,51],[142.4,53.4],[143.2,52.5],[143.1,51],[143.6,49.3],[142.7,49],[143.4,46.6]],
  taiwan:[[120.1,23],[120.7,22],[121.5,23.5],[121.9,24.9],[121,25.1],[120.2,24]],
  luzon:[[120.6,18.5],[122.2,18.5],[122,17],[121.6,15.8],[121.6,14.2],[122.5,14],[124,13],[123,13.6],[121,13.8],[120.6,14.4],[120,16],[120.4,17.5]],
  jeju:[[126.2,33.3],[126.5,33.2],[126.9,33.4],[126.6,33.55]]};
 const JP=['honshu','hokkaido','shikoku','kyushu'];const edgeM=new THREE.LineBasicMaterial({color:'#e2c07a',transparent:true,opacity:.75});
 Object.entries(LAND).forEach(([k,pl])=>{const sh=new THREE.Shape();pl.forEach(([lo,la],i)=>{const[x,z]=PJ(lo,la);i?sh.lineTo(x,-z):sh.moveTo(x,-z)});
  const jp=JP.includes(k);const g=new THREE.ExtrudeGeometry(sh,{depth:jp?3.2:2.2,bevelEnabled:true,bevelThickness:.6,bevelSize:.8,bevelSegments:2});g.rotateX(-PI/2);
  const m=mesh(g,std(jp?'#e6d9b0':'#8f8f84',{roughness:.9,flatShading:true}),null,false);s.add(m);
  const lp=pl.map(([lo,la])=>{const[x,z]=PJ(lo,la);return V(x,(jp?4:3)+.1,z)});s.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(lp),edgeM))});
 // ilhas pequenas
 [[127.8,26.4,2.2],[129.5,28.3,1.6],[125.3,24.8,1.2],[124.2,24.4,1.4],[139.4,34.7,1.2],[139.5,34.1,1],[139.8,33.1,1.2],[142.2,27.1,1.4],[142.1,26.6,1],[141.3,24.8,1]].forEach(([lo,la,r])=>{const[x,z]=PJ(lo,la);s.add(mesh(new THREE.CylinderGeometry(r*2.2,r*2.6,2.5,10),std('#b9b39a',{flatShading:true}),[x,1,z],false))});
 // texto cartográfico deitado no mar
 const seaTxt=(t,lo,la,sz=1,rot=0,col='rgba(160,210,240,.55)',font='italic 400 44px Marcellus')=>{const tx=canvasTex(1024,128,(g,W,H)=>{g.font=font;g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.letterSpacing='8px';g.fillText(t,W/2,H/2)});const m=new THREE.Mesh(new THREE.PlaneGeometry(160*sz,20*sz),new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false}));const[x,z]=PJ(lo,la);m.position.set(x,.6,z);m.rotation.set(-PI/2,0,rot);s.add(m);return m};
 seaTxt('OCEANO PACÍFICO',150,33,1.4,.05);seaTxt('MAR DO JAPÃO',134.5,40,1,.25);seaTxt('MAR DA CHINA ORIENTAL',125.5,29.5,.95,.45);seaTxt('MAR DAS FILIPINAS',132,22,1.2,-.05);
 seaTxt('JAPÃO',138.2,36.6,.7,.5,'rgba(60,40,10,.9)','600 54px Figtree').position.y=6;seaTxt('CHINA',114,31,1,0,'rgba(230,225,200,.8)','600 54px Figtree').position.y=4.5;seaTxt('COREIA',127.8,36.2,.55,.2,'rgba(230,225,200,.8)','600 54px Figtree').position.y=4.5;seaTxt('RÚSSIA',134,47,.9,0,'rgba(230,225,200,.8)','600 54px Figtree').position.y=4.5;
 seaTxt('TAIWAN',121,22.4,.45,0,'rgba(230,225,200,.85)','600 54px Figtree').position.y=4;seaTxt('FILIPINAS',121.6,16.3,.55,0,'rgba(230,225,200,.85)','600 54px Figtree').position.y=4;
 seaTxt('ilhas Ogasawara',142.6,25.8,.5,0);seaTxt('ilhas de Izu',140.9,33.6,.45,-.2);seaTxt('Okinawa',128.2,25.4,.45,0);
 // rosa dos ventos
 {const tx=canvasTex(512,512,(g)=>{g.translate(256,256);g.strokeStyle='rgba(226,192,122,.8)';g.fillStyle='rgba(226,192,122,.8)';g.lineWidth=3;g.beginPath();g.arc(0,0,200,0,TAU);g.stroke();g.beginPath();g.arc(0,0,150,0,TAU);g.stroke();for(let k=0;k<8;k++){g.save();g.rotate(k*PI/4);g.beginPath();g.moveTo(0,-(k%2?140:230));g.lineTo(18,0);g.lineTo(-18,0);g.closePath();k%2?g.stroke():g.fill();g.restore()}g.font='700 46px Figtree';g.textAlign='center';g.fillText('N',0,-238)});const m=new THREE.Mesh(new THREE.PlaneGeometry(70,70),new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false}));const[x,z]=PJ(152,40);m.position.set(x,.7,z);m.rotation.x=-PI/2;s.add(m)}
 // cidades e rotas
 const CIT={tokyo:['Tóquio',139.7,35.7],osaka:['Osaka',135.5,34.7],seul:['Seul',127,37.55],busan:['Busan',129.05,35.1],xangai:['Xangai',121.5,31.2],taipe:['Taipé',121.5,25.05],manila:['Manila',121,14.6]};
 const routeM=addM('#7fd8ff',.55);w.ships=[];
 Object.entries(CIT).forEach(([k,[n,lo,la]])=>{const[x,z]=PJ(lo,la);s.add(mesh(new THREE.SphereGeometry(k==='tokyo'?2.6:1.8,16,8),glowM('#ffd27f',2.2),[x,5,z],false));
  if(k==='seul'||k==='osaka')return;const a=V(x,1.2,z),b=V(ELY[0],1.2,ELY[1]),m=a.clone().lerp(b,.5);m.y=4;const side=V(-(b.z-a.z),0,b.x-a.x).normalize().multiplyScalar(a.distanceTo(b)*.12);m.add(side);const cv=new THREE.QuadraticBezierCurve3(a,m,b);
  s.add(new THREE.Mesh(new THREE.TubeGeometry(cv,60,.45,6,false),routeM));for(let j=0;j<3;j++){const sh=mesh(new THREE.BoxGeometry(3.2,1.4,1.2),std('#f1ece0',{emissive:'#ffd27f',emissiveIntensity:.6}),null,false);sh.userData={cv,t:j/3+rnd()*.1,sp:rr(.025,.04)};s.add(sh);w.ships.push(sh)}});
 hot(w,{id:'tokyo',name:'Tóquio',at:(()=>{const p=PJ(139.7,35.7);return[p[0],8,p[1]]})(),cam:[30,90,110],info:{t:'Japão',sub:'O aliado e soberano',cat:'Lugares',body:'<p>Em 1840 o Japão cortou o acesso estrangeiro a Elysium e tomou o território para si. Depois de séculos de disputas, os elisianos firmaram aliança total com o país e viraram um <b>Território Especial Autônomo</b>: o Japão cuida da diplomacia e da defesa externa; Elysium é soberana em educação, segurança interna, pesquisa, Érebo e Talassa.</p><p>Os investimentos na ilha tiraram o Japão do declínio financeiro. Um Delegado do Japão senta no Conclave, com voz e sem voto.</p>',rel:['conclave','regiao']}});
 hot(w,{id:'viz',name:'Coreia e China',at:(()=>{const p=PJ(124,33.5);return[p[0],6,p[1]]})(),cam:[20,90,110],info:{t:'Os vizinhos',sub:'Coreia, China e a cobiça pelo paraíso',cat:'História',body:'<p>Quando o povo elisiano surgiu, Coreia, China e outros países tentaram tomar um pedaço da ilha. Cada nova descoberta (as individualidades, a Elisita, Érebo) reacendia a cobiça. Os acordos com investidores transformaram antigos inimigos em parceiros, e muitos conflitos viraram armistícios.</p><p>Hoje quase todos os países têm uma embaixada no Anel das Embaixadas de Talassa.</p>',rel:['talassa'],scene:'talassa'}});
 hot(w,{id:'zona',name:'Águas das criaturas',at:[ELY[0]-34,4,ELY[1]+30],cam:[-30,70,90],info:{t:'Águas das criaturas',sub:'Por que ninguém chega sozinho',cat:'Fundamentos',body:'<p>As criaturas marinhas ao redor de Elysium afundam qualquer barco que não conheça o mar. Só pilotos elisianos sabem atravessar, e por isso a ilha conseguiu acolher estrangeiros recusados pelo Japão sem nunca ser invadida pelo mar.</p><p>Todas as rotas comerciais terminam em <b>Talassa</b>, a cidade flutuante fora da muralha.</p>',rel:['talassa','muralha']}});
 // Elysium no mapa
 const eg=group(s,[ELY[0],0,ELY[1]]);w.eg=eg;
 const paw=new THREE.Group();paw.scale.setScalar(.11);eg.add(paw);const pm=std('#7fe3b0',{emissive:'#2fd08a',emissiveIntensity:.5,flatShading:true});
 [...PAW.pad,...PAW.toes].forEach(([x,z,r])=>paw.add(mesh(new THREE.CylinderGeometry(r,r*1.1,22,24),pm,[x,6,z],false)));
 const beam=new THREE.Mesh(new THREE.CylinderGeometry(2.5,9,160,24,1,true),addM('#7fd8ff',.18,{side:THREE.DoubleSide}));beam.position.y=80;eg.add(beam);
 w.rings=[0,1,2].map(k=>{const r=new THREE.Mesh(new THREE.RingGeometry(9,10.2,64),addM('#7fd8ff',.6,{side:THREE.DoubleSide}));r.rotation.x=-PI/2;r.position.y=1;eg.add(r);return r});
 const zone=new THREE.Mesh(new THREE.RingGeometry(36,37.2,96),addM('#e2c07a',.35,{side:THREE.DoubleSide}));zone.rotation.x=-PI/2;zone.position.y=.9;eg.add(zone);w.zone=zone;
 pick(w,eg,'go-ilha');
 door(w,'ilha',anchor(eg,0,24,0),{name:'Elysium',verb:'Descer até',f:()=>{flyTo(V(ELY[0]+10,40,ELY[1]+46),V(ELY[0],0,ELY[1]),1.3,()=>go('ilha',{from:2.2}))}});
 w.acts=[{l:'Vista geral',icon:'map',f:goHome},{l:'Descer até Elysium',icon:'door',cls:'gold',f:()=>selectHot('go-ilha')}];
 w.update=(dt,now)=>{sea.material.uniforms.t.value=now;w.rings.forEach((r,k)=>{const p=((now*.35+k/3)%1);r.scale.setScalar(.6+p*3.2);r.material.opacity=(1-p)*.6});zone.rotation.z+=dt*.05;paw.rotation.y=Math.sin(now*.4)*.08;
  w.ships.forEach(sh=>{const u=sh.userData;u.t=(u.t+dt*u.sp)%1;const p=u.cv.getPointAt(u.t),q=u.cv.getPointAt(Math.min(1,u.t+.01));sh.position.copy(p);sh.position.y=1.6;sh.lookAt(q.x,1.6,q.z);sh.rotateY(PI/2)})};
}});

/* ================= 2. A ILHA ================= */
/* traçado da ilha (vilas, poços, rio, cais e estradas): usado pela cena e pelo mapa */
let ILHA_L=null;
function ilhaLayout(){if(ILHA_L)return ILHA_L;
 const ringH=(x,z,R)=>{let lo=1e9,hi=-1e9;for(let k=0;k<16;k++){const a=k/16*TAU;for(const q of[R*.45,R]){const h=islandH(x+Math.cos(a)*q,z+Math.sin(a)*q);lo=Math.min(lo,h);hi=Math.max(hi,h)}}return[lo,hi]};
 const flatSpot=(x0,z0,R,S=10,avoid=[])=>{let best=[x0,z0],bv=1e9;for(let dx=-S;dx<=S;dx+=2)for(let dz=-S;dz<=S;dz+=2){const x=x0+dx,z=z0+dz;if(landSdf(x,z)>-R-4||avoid.some(([a,b,r])=>Math.hypot(x-a,z-b)<r))continue;const[lo,hi]=ringH(x,z,R);const v=hi-lo+Math.hypot(dx,dz)*.04;if(v<bv){bv=v;best=[x,z]}}return best};
 const VIL=[[-28,54],[4,74],[32,50],[-58,2]].map(v=>flatSpot(v[0],v[1],6,6,[[...VILA,24],[...CAP,30]]));const vAvoid=VIL.map(v=>[...v,18]);
 const PN=flatSpot(14,-36,7,10),PS=flatSpot(-12,84,6,8,vAvoid),PM=flatSpot(-62,56,5,8,vAvoid);
 // rio da Vila da Raiz: o mesmo traçado do rio de dentro da vila (escala 0,12), da nascente nos morros do sul até o mar a oeste
 const RIVP=(()=>{const cv=new THREE.CatmullRomCurve3([[-1.8,19.5],[-5.6,17],[-9.6,15],[-14.1,14.4],[-18.6,15.1],[-23,14.3],[-27.3,13],[-31.6,11.5],[-36,10.3],[-42,9],[-48,8]].map(([x,z])=>V(VILA[0]+x,0,VILA[1]+z)));const out=[];for(const q of cv.getSpacedPoints(90)){out.push(q);if(landSdf(q.x,q.z)>3)break}return out})();
 const nearRiv=(x,z,r)=>RIVP.some(q=>Math.hypot(q.x-x,q.z-z)<r);
 // cais do norte: daqui saem as barcas para as três ilhotas
 const toSea=(x,z,dx,dz)=>{const L=Math.hypot(dx,dz);dx/=L;dz/=L;for(let i=0;i<400&&landSdf(x,z)<0;i++){x+=dx*.4;z+=dz*.4}return[x,z,dx,dz]};
 const NP=toSea(-14,-30,0,-1),NPL=[NP[0],NP[1]+7],TP=PAW.toes.map(([tx,tz])=>toSea(tx,tz,NP[0]-tx,NP[1]-12-tz));
 // estradas de terra entre a capital, as vilas, a Vila da Raiz, os poços e o porto; a principal, de pedra, vai da capital ao porto
 const RA=24.6,RDS=[],RG=new Set(),rk=(x,z)=>Math.round(x/2)+','+Math.round(z/2),onRd=(x,z)=>RG.has(rk(x,z));
 const road=(a,b,ra,rb,wd=1.4,main)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),A=[a[0]+dx/L*ra,a[1]+dz/L*ra],B=[b[0]-dx/L*rb,b[1]-dz/L*rb];
  for(const bf of[(fbm(A[0]*.1+3,B[1]*.1,2)-.5)*.5,0]){const l=L-ra-rb,M=[(A[0]+B[0])/2-dz/L*bf*l*.5,(A[1]+B[1])/2+dx/L*bf*l*.5],P=[A,M,B],cv=new THREE.CatmullRomCurve3(P.map(([x,z])=>V(x,0,z))),S=cv.getSpacedPoints(Math.ceil(cv.getLength()));
   if(S.some(q=>landSdf(q.x,q.z)>-1.6))continue;RDS.push({P,wd,main});const R=wd/2+2.2;S.forEach(q=>{for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const x=Math.round(q.x/2)*2+i*2,z=Math.round(q.z/2)*2+j*2;if(Math.hypot(x-q.x,z-q.z)<R)RG.add(rk(x,z))}});return}};
 road(CAP,[56,66],RA,0,2.2,1);VIL.forEach(v=>road(CAP,v,RA,5.3));road(CAP,VILA,RA,8);road(CAP,PN,RA,10);road(CAP,PM,RA,9);road(CAP,[42,24],RA,4);
 road(PN,NPL,9,0);road(VIL[0],VIL[1],5.3,5.3);road(VIL[1],VIL[2],5.3,5.3);road(VIL[0],VILA,5.3,8);road(VIL[3],VILA,5.3,8);road(VIL[0],PS,5.3,10);
 {const P=[];let run=[];const flush=()=>{if(run.length>3)RDS.push({P:run,wd:2,main:1,loop:1});run=[]};for(let k=0;k<=72;k++){const a=k/72*TAU+.4,x=CAP[0]+Math.cos(a)*(RA-.6),z=CAP[1]+Math.sin(a)*(RA-.6);if(islandH(x,z)<13.5&&landSdf(x,z)<-3){run.push([x,z]);P.push([x,z])}else flush()}flush();P.forEach(([x,z])=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const X=Math.round(x/2)*2+i*2,Z=Math.round(z/2)*2+j*2;if(Math.hypot(X-x,Z-z)<3)RG.add(rk(X,Z))}})}
 RIVP.forEach(q=>{for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const x=Math.round(q.x/2)*2+i*2,z=Math.round(q.z/2)*2+j*2;if(Math.hypot(x-q.x,z-q.z)<3.4)RG.add(rk(x,z))}});
 return ILHA_L={ringH,flatSpot,VIL,vAvoid,PN,PS,PM,RIVP,nearRiv,toSea,NP,NPL,TP,RA,RDS,RG,rk,onRd}}
EL.def('ilha',{title:'Elysium',parent:'regiao',kana:'エリジウム',sub:'A ilha viva',desc:'Clique numa placa dourada para entrar. Aproxime a câmera para ver os detalhes de cada canto.',lore:'pata',seed:11,
build(w){const s=w.scene;s.fog=new THREE.Fog('#cfe8f6',420,1400);w.bloom=.45;w.min=30;w.max=560;w.pan=true;w.bound=[0,0,200];w.polar=[.1,PI*.43];
 w.home={p:[22,250,215],t:[22,0,12]};w.water=[];w.pinNear=85;
 const rig=skyRig(w,{R:1800,shadow:190,D:420,ground:'#3d5a2c'});
 // terreno
 const tg=new THREE.PlaneGeometry(400,400,250,250);tg.rotateX(-PI/2);const P=tg.attributes.position,cols=new Float32Array(P.count*3),cc=new THREE.Color();
 const K={sand:C('#e6d6a6'),bed:C('#5cc6c2'),deep:C('#1a4a72'),grass:C('#7fb35a'),grass2:C('#5f9c4b'),forest:C('#2f6a3a'),farm1:C('#c7b65e'),farm2:C('#8db352'),rock:C('#80838a'),snow:C('#f3f6fb'),plaza:C('#d9d3c4'),toe:C('#6aa776')};
 for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i),h=islandH(x,z),sd=landSdf(x,z);P.setY(i,h);
  if(sd>0)cc.copy(K.bed).lerp(K.deep,sstep(2,30,sd));
  else{const t=-sd;cc.copy(K.grass).lerp(K.grass2,fbm(x*.08,z*.08,3));
   const fm=forestMask(x,z);if(fm>.5)cc.lerp(K.forest,sstep(.5,.62,fm));
   if(z>34&&Math.abs(x)<64&&fm<.5){const st=Math.sin((x*.7+z*.3)*.35)>0;cc.lerp(st?K.farm1:K.farm2,.75*sstep(36,44,z))}
   if(h>16)cc.lerp(K.rock,sstep(16,24,h));if(h>32)cc.lerp(K.snow,sstep(32,38,h));
   if(Math.hypot(x-CAP[0],z-CAP[1])<15)cc.lerp(K.plaza,.65);
   if(t<3.5)cc.lerp(K.sand,sstep(3.5,1.2,t))}
  cols.set([cc.r,cc.g,cc.b],i*3)}
 tg.setAttribute('color',new THREE.BufferAttribute(cols,3));tg.computeVertexNormals();
 const terrain=mesh(tg,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95}),null,false);terrain.receiveShadow=true;s.add(terrain);
 const wm=waterMat('#2a86b0',{opacity:.72});w.water.push(wm);const water=new THREE.Mesh(new THREE.PlaneGeometry(4000,4000),wm);water.rotation.x=-PI/2;water.position.y=.05;s.add(water);s.add(mesh(new THREE.PlaneGeometry(4000,4000).rotateX(-PI/2),std('#1a4a72',{roughness:1}),[0,-18.05,0],false));
 // muralha das marés, afastada da costa
 const wallM=std('#b9c0cc',{roughness:.7}),coralM=std('#6f9e86',{roughness:.9});const N=WALL.length,gates=[0,55,110,165].map(k=>k+12);const isGate=k=>gates.some(g=>Math.abs(k-g)<3);
 const segs=[];for(let k=0;k<N;k++)if(!isGate(k))segs.push(k);
 const seg=(m,y,sy,th)=>inst(new THREE.BoxGeometry(1,1,1),m,segs.length,(o,i)=>{const k=segs[i],a=WALL[k],b=WALL[(k+1)%N];o.position.set((a[0]+b[0])/2,y,(a[1]+b[1])/2);o.rotation.y=-Math.atan2(b[1]-a[1],b[0]-a[0]);o.scale.set(Math.hypot(b[0]-a[0],b[1]-a[1])+.5,sy,th)});
 const wl=seg(wallM,2.2,5.2,2.2),wc=seg(coralM,-.4,2.4,3.4);s.add(wl,wc);pick(w,wl,'muralha');
 const tw=[];for(let k=0;k<N;k+=8)if(!isGate(k))tw.push(k);gates.forEach(g=>{tw.push(g-3,g+3)});
 const towM=winMat('#c9cfd8','#7fd8ff',1.4);w.win.push(towM);
 s.add(inst(new THREE.CylinderGeometry(1.5,1.9,1,10),wallM,tw.length,(o,i)=>{const p=WALL[(tw[i]+N)%N];o.position.set(p[0],4,p[1]);o.scale.set(1,8,1)}));
 s.add(inst(new THREE.CylinderGeometry(1.1,1.1,1,10),towM,tw.length,(o,i)=>{const p=WALL[(tw[i]+N)%N];o.position.set(p[0],8.6,p[1])},false));
 // Céu Vigilante: balões de radar presos às torres das comportas
 w.balloons=gates.map(g=>{const p=WALL[(g+3)%N],b=group(s,[p[0],0,p[1]]);const bl=mesh(new THREE.SphereGeometry(1.6,16,10),std('#f4f1ea',{roughness:.6}),[0,26,0]);bl.scale.set(1,1.15,1);b.add(bl);
  b.add(mesh(new THREE.CylinderGeometry(.03,.03,16,4),std('#8a8f98'),[0,17,0],false));const lm=mesh(new THREE.CylinderGeometry(.45,.45,.3,10),winMat('#c9cfd8','#ff5a4a',1.6),[0,24.2,0],false);w.win.push(lm.material);bl.add(lm);lm.position.set(0,-1.5,0);lm.scale.set(1,.87,1);return bl});
 // lugares que precisam de chão limpo e plano
 const {ringH,flatSpot,VIL,vAvoid,PN,PS,PM,RIVP,nearRiv,toSea,NP,NPL,TP,RA,RDS,RG,rk,onRd}=ilhaLayout();
 const SOL=[44,24];const keep=[[...CAP,30],[...VILA,20],[...NPL,6],[...SOL,17],[...PN,15],[...PS,10],[...PM,10],...VIL.map(v=>[...v,22])];const clearOf=(x,z)=>!keep.some(([a,b,r])=>Math.hypot(x-a,z-b)<r)&&!onRd(x,z);
 RDS.forEach(r=>vlPath(s,r.P,r.wd,(x,z)=>islandH(x,z)+.2,r.main?{c0:'#d9d3c4',c1:'#bdb6a6'}:{c0:'#c4ad80',c1:'#a38c64'}));
 // o rio: margem, água por cima, pedras na nascente e pontes onde as estradas cruzam
 {const rp=RIVP.map(q=>[q.x,q.z]),hf=(x,z)=>Math.max(islandH(x,z),.1);vlPath(s,rp,3.8,(x,z)=>hf(x,z)+.04,{c0:'#8a7a5a',c1:'#6e8a4a'});
  const rw=vlPath(s,rp,2.2,(x,z)=>hf(x,z)+.12);rw.material=waterMat('#3f9ec0',{opacity:.92,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});w.water.push(rw.material);
  const q0=RIVP[0];for(let k=0;k<6;k++){const a=k/6*TAU+.4,x=q0.x+Math.cos(a)*1.8,z=q0.z+Math.sin(a)*1.8-1;s.add(mesh(new THREE.IcosahedronGeometry(rr(.6,1.1),0),std('#8d877e',{flatShading:true}),[x,islandH(x,z)+.3,z]))}
  const brM=std('#cfc6b4',{roughness:.9}),done=[];RDS.forEach(r=>{const cv=new THREE.CatmullRomCurve3(r.P.map(([x,z])=>V(x,0,z))),n=Math.ceil(cv.getLength());for(let i=0;i<=n;i++){const q=cv.getPointAt(i/n);if(!nearRiv(q.x,q.z,1.6)||done.some(d=>d.distanceTo(q)<6))continue;done.push(q);const t=cv.getTangentAt(i/n),g=group(s,[q.x,islandH(q.x,q.z)+.3,q.z]);g.rotation.y=-Math.atan2(t.z,t.x);
   g.add(mesh(new THREE.BoxGeometry(5,.3,r.wd+.9),brM,[0,.1,0]));[-1,1].forEach(sd=>g.add(mesh(new THREE.BoxGeometry(5,.45,.14),brM,[0,.45,sd*(r.wd/2+.4)])))}})}
 // praias da Lua Azul e flores
 const coast=[];for(let x=-200;x<200;x+=1.6)for(let z=-200;z<200;z+=1.6){const d=landSdf(x,z);if(d>-1.4&&d<.4)coast.push([x+rr(-.6,.6),z+rr(-.6,.6)])}
 const beach=pts(coast.length,i=>[coast[i][0],.7,coast[i][1],rnd()<.7?'#5fe6ff':'#c9f6ff'],2.4,{opacity:0});s.add(beach);
 const flw=[];for(let i=0;i<2200;i++){const x=rr(-110,110),z=rr(-120,100);if(landSdf(x,z)<-4&&islandH(x,z)<20&&clearOf(x,z))flw.push([x,islandH(x,z)+.8,z])}
 const flowers=pts(flw.length,i=>[...flw[i],any(['#9fe6ff','#ffffff','#7fd8ff','#c6a8ff'])],1.6,{opacity:0});s.add(flowers);
 const ff=pts(600,()=>{const x=rr(-90,90),z=rr(-110,90);return[x,Math.max(1,islandH(x,z))+rr(2,9),z,'#d6ff8a']},1.4,{opacity:0});s.add(ff);
 w.onSky=(day,nt,L)=>{beach.material.opacity=L*.95;flowers.material.opacity=L*.9;ff.material.opacity=Math.max(L,nt*.25)*.9;ff.rotation.y+=.0004};
 // flores de dia nos prados e pedras na costa
 {const F=[];for(let i=0;i<9000&&F.length<1600;i++){const x=rr(-100,100),z=rr(-110,95);if(landSdf(x,z)>-5||forestMask(x,z)>.48||islandH(x,z)>16||!clearOf(x,z))continue;const n=fbm(x*.09+7,z*.09,2);if(n<.52)continue;F.push([x,islandH(x,z),z])}
  s.add(inst(new THREE.IcosahedronGeometry(.16,0),std('#ffffff',{flatShading:true,roughness:.8}),F.length,(o,i)=>{const[x,h,z]=F[i];o.position.set(x,h+.18,z);o.scale.setScalar(rr(.7,1.3));return any(['#ffffff','#ffd6e6','#ffe08a','#c9a7ff','#ff9ab8'])},false));
  const RK=[];for(let i=0;i<coast.length;i+=5){const[x,z]=coast[i];if(rnd()<.35&&!onRd(x,z))RK.push([x,z])}
  s.add(inst(new THREE.DodecahedronGeometry(.6,0),std('#9a958c',{flatShading:true,roughness:1}),RK.length,(o,i)=>{const[x,z]=RK[i];o.position.set(x,Math.max(islandH(x,z),0)+.1,z);o.rotation.set(rnd()*3,rnd()*3,rnd()*3);o.scale.set(rr(.6,1.4),rr(.4,.9),rr(.6,1.4))}))}
 // floresta
 const tl=[];for(let i=0;i<16000&&tl.length<2600;i++){const x=rr(-110,110),z=rr(-120,90);const fm=forestMask(x,z);if(fm<.53||landSdf(x,z)>-4.5)continue;const h=islandH(x,z);if(h>27)continue;if(Math.hypot(x-CAP[0],z-CAP[1])<20||Math.hypot(x-VILA[0],z-VILA[1])<9||!clearOf(x,z))continue;tl.push([x,h,z])}
 const TM=flMat({flat:true}),bark='#5a4232',lit=C('#8fc46a');
 const conG=col=>flMerge([[new THREE.CylinderGeometry(.13,.18,1.2,5).translate(0,.6,0),bark],...[[1,1.7,1.7],[.74,1.4,2.6],[.46,1.1,3.35]].map(([r,h,y])=>[new THREE.ConeGeometry(r,h,7).translate(0,y,0),(c,x,yy)=>c.set(col).lerp(lit,clamp((yy-1)/3,0,1)*.3)])]);
 ['#2e6b3f','#25593a','#3c7d45','#2f6d4a'].forEach((col,k)=>{const Q=tl.filter((_,i)=>i%4===k);s.add(flInst(conG(col),TM,Q.length,(o,i)=>{const[x,h,z]=Q[i],sz=rr(1.1,2);o.position.set(x,h-.2,z);o.rotation.y=rnd()*TAU;o.scale.set(sz,sz*rr(.85,1.1),sz)},true))});
 const rt=[];for(let i=0;i<1800&&rt.length<500;i++){const x=rr(-110,110),z=rr(-120,90);if(landSdf(x,z)>-5||forestMask(x,z)>.45||Math.hypot(x-CAP[0],z-CAP[1])<22||!clearOf(x,z))continue;const h=islandH(x,z);if(h>22)continue;rt.push([x,h,z])}
 const blG=col=>{const f=(c,x,y)=>c.set(col).multiplyScalar(.82+clamp((y-1.3)/1.6,0,1)*.3);return flMerge([[new THREE.CylinderGeometry(.13,.2,1.4,5).translate(0,.7,0),bark],[flBlob(1,1,.22,.85).translate(0,1.9,0),f],[flBlob(.72,1,.22,.85).translate(.55,2.35,.2),f],[flBlob(.6,0,.2,.85).translate(-.5,2.25,-.3),f]])};
 ['#5f9c4b','#6faa52','#4f8f45','#e7a6c2'].forEach((col,k)=>{const Q=rt.filter((_,i)=>i%4===k);s.add(flInst(blG(col),TM,Q.length,(o,i)=>{const[x,h,z]=Q[i],sz=rr(1.2,2.2);o.position.set(x,h-.1,z);o.rotation.y=rnd()*TAU;o.scale.set(sz,sz*rr(.9,1.1),sz)},true))});
 // capital em miniatura, na mesma disposição de Nova Arcádia (escala 0,47): o Conclave ao norte da praça e as Torres-Folha atrás dele, o anel maglev,
 // a Academia Amaranto a sudeste, a Arena dos Giros a sudoeste, a Torre de Pesquisa a oeste, o Poço Central a leste e o Vieux-Quartier ao sul
 const CK=.47,CF=.8;{const cg=group(s,[CAP[0],9.5,CAP[1]]);cg.scale.setScalar(CF);const gy=(x,z)=>(islandH(CAP[0]+x*CF,CAP[1]+z*CF)-9.5)/CF;
  const clr=(x,z,r)=>{for(let k=0;k<44;k++){const a=(k%2?1:-1)*Math.ceil(k/2)*.06,c=Math.cos(a),sn=Math.sin(a),X=x*c-z*sn,Z=x*sn+z*c;let ok=!onRd(CAP[0]+X*CF,CAP[1]+Z*CF)&&Math.abs(gy(X,Z))<2.2;for(let i=0;i<10&&ok;i++){const b=i/10*TAU;if(onRd(CAP[0]+(X+Math.cos(b)*r)*CF,CAP[1]+(Z+Math.sin(b)*r)*CF))ok=false}if(ok)return[X,Z]}return[x,z]};const glass=winMat('#d3edf2','#8fe3ff',1.2,{metalness:.35,roughness:.15});w.win.push(glass);const leaf=std('#4f9b4d',{flatShading:true});
  cg.add(mesh(new THREE.CylinderGeometry(9.6,10.2,1.2,48),std('#e3dccb',{roughness:.85})));[3,5.6].forEach(r=>{const m=new THREE.Mesh(new THREE.RingGeometry(r,r+.14,48).rotateX(-PI/2),std('#c8bfa8'));m.position.y=.62;cg.add(m)});
  {const c=group(cg,[0,.6,-9.4]);c.add(mesh(new THREE.CylinderGeometry(5.6,5.9,1.4,40),std('#e9e4d8'),[0,.7,0]),mesh(new THREE.SphereGeometry(5.2,40,20,0,TAU,0,PI/2),std('#3c4a62',{metalness:.55,roughness:.3}),[0,1.4,0]));
   const hx=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(5.25,2)),new THREE.LineBasicMaterial({color:'#9fe6ff',transparent:true,opacity:.45}));hx.position.y=1.4;c.add(hx)}
  const pebble=(x0,z0,n)=>{const[x,z]=clr(x0,z0,2.2),g=group(cg,[x,gy(x,z),z]);let y=0;for(let j=0;j<n;j++){const r=rr(1.5,2.25);const p=mesh(new THREE.SphereGeometry(r,16,10),glass,[rr(-.35,.35),y+r*.36,rr(-.35,.35)]);p.scale.y=.4;g.add(p);y+=r*.62}g.add(mesh(new THREE.IcosahedronGeometry(1,1),leaf,[0,y+.55,0]))};
  pebble(-14.1,-11.3,7);pebble(14.1,-12.2,8);pebble(-23.5,-3.8,5);pebble(22.6,-5.6,5);
  {const prof=[];for(let i=0;i<=24;i++){const t=i/24;prof.push(new THREE.Vector2((.8+2.2*Math.pow(Math.sin(PI*Math.min(1,t*1.05)),.7))*CK,t*48*CK))}const lg=new THREE.LatheGeometry(prof,20);const fm=winMat('#6fb08a','#7fe3c0',.9,{roughness:.4,metalness:.2});w.win.push(fm);
   const bal=std('#f4f1ea',{roughness:.6});[[-7.5,-20.7],[7.5,-21.6],[0,-26.3]].forEach(([x0,z0],k)=>{const[x,z]=clr(x0,z0,2.2),sc=.8+k*.15,m=mesh(lg,fm,[x,gy(x,z),z]);m.scale.setScalar(sc);cg.add(m);
   for(let j=1;j<8;j++){const t=j/8,r=(.8+2.2*Math.pow(Math.sin(PI*Math.min(1,t*1.05)),.7))*CK*sc+.25;const b=new THREE.Mesh(new THREE.TorusGeometry(r,.13,4,20),bal);b.rotation.x=PI/2;b.position.set(x,gy(x,z)+t*48*CK*sc,z);cg.add(b)}
   cg.add(mesh(new THREE.IcosahedronGeometry(.9*sc,1),leaf,[x,gy(x,z)+48*CK*sc+.4,z]))})}
  const ring=new THREE.Mesh(new THREE.TorusGeometry(15,.35,6,90),std('#e9e6dc'));ring.rotation.x=PI/2;ring.position.y=3.2;cg.add(ring);const moss=new THREE.Mesh(new THREE.TorusGeometry(15,.38,5,90),std('#5f9c4b',{roughness:1}));moss.rotation.x=PI/2;moss.position.y=3.45;moss.scale.z=.4;cg.add(moss);
  cg.add(inst(new THREE.CylinderGeometry(.25,.3,1,6),std('#cfcac0'),24,(o,i)=>{const a=i/24*TAU,x=Math.cos(a)*15,z=Math.sin(a)*15,g0=gy(x,z);o.position.set(x,(g0+3.2)/2,z);o.scale.y=Math.max(.5,3.2-g0)}));
  const train=mesh(new THREE.BoxGeometry(5,.8,1),winMat('#f4f6f8','#ffe7a8',1.5),null,false);w.win.push(train.material);cg.add(train);w.train=train;
  {const[x,z]=clr(18.8,8,6.2),a=group(cg,[x,gy(x,z),z]);a.rotation.y=Math.atan2(-x,-z);a.scale.setScalar(CK);amaMini(a,w)}
  {const[x,z]=clr(-14.1,13.2,6.6),g=group(cg,[x,gy(x,z),z],.7);g.scale.setScalar(CK);const prof=[new THREE.Vector2(9,0),new THREE.Vector2(13,5),new THREE.Vector2(13.4,5.6),new THREE.Vector2(12.6,5.6),new THREE.Vector2(9,1.2)];g.add(mesh(new THREE.LatheGeometry(prof,40),std('#cfd3dc',{side:THREE.DoubleSide})));
   g.add(mesh(new THREE.CylinderGeometry(8.8,8.8,.6,40),std('#2c3552',{metalness:.5,roughness:.3}),[0,.3,0]));const lr=new THREE.Mesh(new THREE.TorusGeometry(13,.25,6,60),glowM('#7fd8ff',1.8));lr.rotation.x=PI/2;lr.position.y=5.8;g.add(lr);
   for(let k=0;k<4;k++){const a2=k/4*TAU+.4;g.add(mesh(new THREE.CylinderGeometry(.25,.3,12,6),std('#2f3442'),[Math.cos(a2)*14,6,Math.sin(a2)*14]))}}
  {const[x,z]=clr(-21.6,5.6,3.4),g=group(cg,[x,gy(x,z),z]);g.scale.setScalar(CK);torreMini(g,w)}
  {const vm=winMat('#e6dccb','#ffb75e',1.4);w.win.push(vm);for(let k=0;k<10;k++){const x=8.5+rr(-4.5,4.5),z=20.7+rr(-2.5,2.5);if(onRd(CAP[0]+x*CF,CAP[1]+z*CF))continue;const h=rr(1.4,2.8),b=group(cg,[x,gy(x,z),z],rr(0,PI));b.add(mesh(new THREE.BoxGeometry(1.4,h,1.4),vm,[0,h/2,0]),mesh(new THREE.ConeGeometry(1.1,.9,4).rotateY(PI/4),std('#8a4a3a',{flatShading:true}),[0,h+.45,0]))}}
  pick(w,cg,'go-arcadia')}
 // Vila da Raiz em miniatura, na mesma disposição de dentro da vila (escala 0,12): a Árvore-Avó e o pátio do Templo do Ciclo no centro, as casas-tronco em volta,
 // a praça da feira ao sul, a Encosta das Lanternas a sudeste, o rio com o moinho e as palafitas, os campos e o celeiro a oeste, as casas na árvore ao norte
 // e o Portal da Espiral onde começa a estrada para a capital
 {const vh=islandH(...VILA);const vg=group(s,[VILA[0],vh,VILA[1]]);const bark=std('#5a4232',{roughness:.95});const lh=(x,z)=>islandH(VILA[0]+x,VILA[1]+z)-vh;
  const AV=[[-3.4,9.6,3],[8.8,7.8,3.6],[-6.2,7.6,1.4],[-.6,12.2,1.4]],okV=(x,z,r=1)=>!onRd(VILA[0]+x,VILA[1]+z)&&!nearRiv(VILA[0]+x,VILA[1]+z,r+1.2);
  const ang=Math.atan2(CAP[1]-VILA[1],CAP[0]-VILA[0]),ux=Math.cos(ang),uz=Math.sin(ang);
  vg.add(mesh(new THREE.CylinderGeometry(1.9,3.2,21,10),bark,[0,10.5,0]));for(let k=0;k<7;k++){const a=k/7*TAU;vg.add(tube([[0,3,0],[Math.cos(a)*3.2,1,Math.sin(a)*3.2],[Math.cos(a)*5,-.4,Math.sin(a)*5]],.55,bark,14))}
  [[0,28,0,10],[6,25,3,7],[-6,25.5,-2,7.5],[2,32,-3,6.5],[-4,23,6,6],[5,29,-6,6]].forEach(([a,b,c,r])=>vg.add(mesh(new THREE.IcosahedronGeometry(r*.62,1),std('#3f7f4f',{flatShading:true}),[a*.6,b-5,c*.6])));
  const lantern=pts(60,()=>{const a=rnd()*TAU,d=rr(2.5,7);return[Math.cos(a)*d,rr(12,20),Math.sin(a)*d,'#ffd27f']},1.6,{opacity:.9});vg.add(lantern);
  const hm=winMat('#7a5a3e','#ffb75e',1.5,{roughness:.9});w.win.push(hm);const stn=std('#d9d3c4',{roughness:.9});
  const roofG=new THREE.CylinderGeometry(.5,.5,1,3).rotateY(PI/2).rotateZ(PI/2).scale(1,1.333,1.155).translate(0,-.1667,0);
  const hut=(x,z,w0,d0,h0,c,rc,ry=0,force)=>{if(!force&&!okV(x,z,Math.max(w0,d0)/2))return null;const g=group(vg,[x,lh(x,z),z],ry);g.add(mesh(new THREE.BoxGeometry(w0,h0,d0),c==='win'?hm:std(c),[0,h0/2,0]));const rf=mesh(roofG,std(rc,{flatShading:true}),[0,h0+.32,0]);rf.scale.set(w0*1.2,.7,d0*1.25);g.add(rf);return g};
  // pátio do Templo do Ciclo: chão de pedra e mureta em volta da raiz, aberta para o Portal
  const tp=group(vg);tp.add(mesh(new THREE.CylinderGeometry(6.4,6.6,1.4,40),stn,[0,-.55,0]));
  const ws=[];for(let k=0;k<36;k++){const a=k/36*TAU,d=Math.abs(((a-ang)%TAU+TAU*1.5)%TAU-PI);if(d>.3)ws.push(a)}
  tp.add(inst(new THREE.BoxGeometry(1.2,.8,.35),stn,ws.length,(o,i)=>{const a=ws[i],x=Math.cos(a)*6.5,z=Math.sin(a)*6.5;o.position.set(x,Math.max(lh(x,z),0)+.3,z);o.rotation.y=-a-PI/2}));
  w.tplA=anchor(vg,ux*5,7,uz*5);
  // casas-tronco na trilha em volta do pátio
  for(let k=0;k<12;k++){const a=k/12*TAU+.13,d=rr(7.8,9.2),x=Math.cos(a)*d,z=Math.sin(a)*d;if(!okV(x,z)||AV.some(([ax,az,r])=>Math.hypot(x-ax,z-az)<r)||Math.abs(((a-ang)%TAU+TAU*1.5)%TAU-PI)<.25)continue;const hg=group(vg,[x,lh(x,z),z]);const r=rr(.85,1.2);
   hg.add(mesh(new THREE.CylinderGeometry(r,r*1.15,r*1.8,10),hm,[0,r*.9,0]));hg.add(mesh(new THREE.ConeGeometry(r*1.5,r*1.3,10),std('#3d6b3a',{flatShading:true}),[0,r*2.3,0]))}
  // Portal da Espiral
  {const px=ux*10.8,pz=uz*10.8,g=group(vg,[px,lh(px,pz),pz]);g.rotation.y=-ang-PI/2;const st=std('#d9d4c7');g.add(mesh(new THREE.CylinderGeometry(.2,.24,3.6,8),st,[-1.5,1.8,0]),mesh(new THREE.CylinderGeometry(.2,.24,3.6,8),st,[1.5,1.8,0]),mesh(new THREE.BoxGeometry(4,.3,.4),st,[0,3.7,0]),mesh(new THREE.BoxGeometry(3.4,.18,.3),st,[0,3.1,0]));
   const sg=spiralGlyph(.55,glowM('#7fd8ff',1.6),.07);sg.position.y=2.45;g.add(sg)}
  // praça da feira, forja, padaria e tinturaria
  {const fx=-3.4,fz=9.6;vg.add(mesh(new THREE.CylinderGeometry(2,2.1,.6,24),stn,[fx,lh(fx,fz)-.15,fz]));['#d0567e','#e0b04a','#2f6fa8','#6faa52','#c0392b'].forEach((c,k)=>{const a=k/5*TAU+.3,x=fx+Math.cos(a)*1.4,z=fz+Math.sin(a)*1.4,g=group(vg,[x,lh(fx,fz)+.15,z],-a);
    g.add(mesh(new THREE.BoxGeometry(.7,.4,.5),std('#7a5a3e'),[0,.2,0]),mesh(new THREE.BoxGeometry(.9,.07,.7),std(c),[0,.72,0]),mesh(new THREE.CylinderGeometry(.03,.03,.7,4),std('#5a4232'),[0,.36,0]))})}
  {const g=hut(-6.2,7.6,1.3,1,1,'#6a6a72','#3a3a44',.4,1);if(g)g.add(mesh(new THREE.BoxGeometry(.3,.9,.3),std('#3a3a44'),[.4,1.4,0]),mesh(new THREE.SphereGeometry(.18,8,6),glowM('#ff8a3a',2),[-.66,.35,0],false))}
  hut(-.6,12.2,1.3,1,1,'win','#a8864f',.2,1);
  {const g=hut(-7,12.4,1.2,1,.9,'#e9d8b8','#8a4a3a',-.3,1);if(g)['#d0567e','#2f6fa8','#e0b04a'].forEach((c,k)=>g.add(mesh(new THREE.PlaneGeometry(.35,.7),std(c,{side:THREE.DoubleSide}),[-.8+k*.4,.5,.9],false)))}
  // Encosta das Lanternas: casas de pedra e casas redondas de barro
  for(let k=0;k<9;k++){const x=8.8+rr(-2.8,2.8),z=7.8+rr(-2.6,2.6);if(!okV(x,z))continue;if(k%2){const g=group(vg,[x,lh(x,z),z]);g.add(mesh(new THREE.CylinderGeometry(.55,.65,.85,10),std('#c9a878'),[0,.42,0]),mesh(new THREE.ConeGeometry(.8,.7,10),std('#b89a5a',{flatShading:true}),[0,1.2,0]))}else hut(x,z,1.1,.9,1,'win','#6a6a72',rr(0,PI),1)}
  vg.add(pts(26,()=>{const x=8.8+rr(-3,3),z=7.8+rr(-3,3);return[x,lh(x,z)+rr(1.4,2.2),z,'#ffcf7a']},1.2,{opacity:.95}));
  // moinho de água na margem norte do rio
  {const mx=-11.9,mz=12.2;const g=hut(mx,mz,1.8,1.4,1.6,'#b9b2a6','#6a4a32',0,1);const wh=group(g,[0,.75,1.05]);wh.add(mesh(new THREE.CylinderGeometry(.85,.85,.22,14).rotateX(PI/2),std('#6a4a32')));
   for(let k=0;k<8;k++){const p=group(wh);p.rotation.z=k/8*TAU;p.add(mesh(new THREE.BoxGeometry(.12,.45,.3),std('#8a6a4a'),[0,.95,0]))}w.vwheel=wh}
  // palafitas dos pescadores dos dois lados do rio, perto da foz
  RIVP.forEach((q,i)=>{if(i%5)return;const x=q.x-VILA[0],z=q.z-VILA[1];if(x>-16||x<-29||landSdf(q.x,q.z)>-1)return;const q2=RIVP[Math.min(i+1,RIVP.length-1)],tx=q2.x-q.x,tz=q2.z-q.z,L=Math.hypot(tx,tz)||1,sd=(i/5)%2?1:-1,hx=x-tz/L*1.6*sd,hz=z+tx/L*1.6*sd;
   const g=group(vg,[hx,Math.max(lh(hx,hz),-vh+.1),hz],-Math.atan2(tz,tx));[-1,1].forEach(a=>[-1,1].forEach(b=>g.add(mesh(new THREE.CylinderGeometry(.06,.06,1.2,4),std('#5a4232'),[a*.4,.5,b*.35]))));g.add(mesh(new THREE.BoxGeometry(1,.7,.85),hm,[0,1.4,0]));const rf=mesh(roofG,std('#b89a5a',{flatShading:true}),[0,2.05,0]);rf.scale.set(1.2,.6,1.05);g.add(rf)});
  // campos, celeiro e cercado das ovelhas
  {const CR=[];for(let i=0;i<7;i++)for(let j=0;j<5;j++){const x=-16.6+i*.8,z=5.4+j*.8;if(okV(x,z,.2))CR.push([x,lh(x,z),z,j%2])}vg.add(inst(new THREE.IcosahedronGeometry(.32,0),std('#ffffff',{flatShading:true}),CR.length,(o,i)=>{const[x,h,z,k]=CR[i];o.position.set(x,h+.2,z);o.scale.set(1,.7,1);return k?'#c7b65e':'#8db352'},false))}
  hut(-18,10.4,1.6,1.1,1.3,'#8a2f2f','#5a3a2a',.3,1);
  {const c=[-21.6,7.2],F=[];for(let k=0;k<16;k++){const a=k/16*TAU;F.push([c[0]+Math.cos(a)*1.7,c[1]+Math.sin(a)*1.7])}vg.add(inst(new THREE.BoxGeometry(.08,.5,.08),std('#7a5a3e'),F.length,(o,i)=>{const[x,z]=F[i];o.position.set(x,lh(x,z)+.25,z)},false))}
  // casas na árvore no bosque atrás da Árvore-Avó
  [[-6.7,-18.5],[-9,-16.4],[-4.4,-16.6]].forEach(([x,z])=>{const g=group(vg,[x,lh(x,z),z]);g.add(mesh(new THREE.CylinderGeometry(.25,.35,4.4,6),bark,[0,2.2,0]),mesh(new THREE.IcosahedronGeometry(1.7,1),std('#3f7f4f',{flatShading:true}),[0,5,0]),mesh(new THREE.BoxGeometry(1.4,.12,1.4),std('#7a5a3e'),[0,2.7,0]),mesh(new THREE.BoxGeometry(.9,.7,.8),hm,[0,3.15,0]),mesh(new THREE.ConeGeometry(.75,.5,4).rotateY(PI/4),std('#6a4a32'),[0,3.75,0]))});
  pick(w,vg,'go-vila');pick(w,tp,'go-santuario')}
 // vilas do anel médio: praça, casas em roda, moinho, campos e pomares
 w.mills=[];w.vpeople=[];{const VH=[],CROP=[],ORCH=[],HAY=[];const stoneP=std('#d9d3c4',{roughness:.9});
  const at=(b,lx,ly,lz)=>{const c=Math.cos(b.ry),sn=Math.sin(b.ry);return[b.x+lx*c+lz*sn,ly,b.z-lx*sn+lz*c]};
  VIL.forEach(([cx,cz],vi)=>{const[lo,hi]=ringH(cx,cz,5);const pl=group(s,[cx,hi+.05,cz]);const dp=hi-lo+1.6;pl.add(mesh(new THREE.CylinderGeometry(5,5.4,dp,28),stoneP,[0,-dp/2+.15,0]));
   pl.add(mesh(new THREE.CylinderGeometry(1.3,1.4,.4,18),std('#8d8a84'),[0,.35,0]),mesh(new THREE.CylinderGeometry(1.05,.6,.3,18),std('#3a4660',{metalness:.4}),[0,.56,0]));
   {const g=group(pl,[3.2,0,-2.4],.5);const st=std('#d9d4c7');g.add(mesh(new THREE.CylinderGeometry(.12,.14,1.9,6),st,[-.75,.95,0]),mesh(new THREE.CylinderGeometry(.12,.14,1.9,6),st,[.75,.95,0]),mesh(new THREE.BoxGeometry(2.1,.18,.3),st,[0,1.95,0]));g.add(mesh(new THREE.TorusGeometry(.3,.06,6,16),glowM('#7fd8ff',1.6),[0,1.45,0],false))}
   {const g=group(pl,[-3,0,2.4]);g.add(mesh(new THREE.BoxGeometry(3.4,.5,.9),std('#7a5a3e'),[0,.6,0]));g.add(mesh(new THREE.CylinderGeometry(.5,.55,.8,12),std('#9a948a'),[1.6,.4,-1.4]))}
   pick(w,pl,'vilas');
   const n=13+vi%2*2;for(let j=0;j<n;j++){const a=j/n*TAU+rr(-.08,.08),d=rr(7.5,10.5);const x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d;if(landSdf(x,z)>-3||onRd(x,z))continue;const[l2,h2]=ringH(x,z,1.5);
    VH.push({x,z,ry:-a-PI/2,y:l2-.3,base:h2-l2+.3,w:rr(2.2,3),d:rr(1.7,2.3),h:rr(1.4,1.9),c:any(['#efe4cf','#e9d8b8','#d9c4a0','#c9a878','#b07a48']),rc:any(['#b89a5a','#a8864f','#8a4a3a','#6a3a2a','#9a7a4a'])})}
   for(let f=0;f<7;f++){const a=f/7*TAU+vi+rr(-.2,.2),d=rr(15,21),fx=cx+Math.cos(a)*d,fz=cz+Math.sin(a)*d,ang=a+rr(-.3,.3);const kind=f%3,col=any(['#c7b65e','#8db352','#a8c25a','#6f9e3a','#d9c27a']);
    for(let i=0;i<6;i++)for(let j=0;j<5;j++){const lx=(i-2.5)*1.1,lz=(j-2)*1.3;const x=fx+lx*Math.cos(ang)-lz*Math.sin(ang),z=fz+lx*Math.sin(ang)+lz*Math.cos(ang);if(landSdf(x,z)>-3||onRd(x,z)||!clearOf(x,z)&&Math.hypot(x-cx,z-cz)<15)continue;const h=islandH(x,z);
     if(kind===2&&(i+j)%2===0)ORCH.push([x,h,z]);else if(kind!==2)CROP.push([x,h,z,col,kind])}
    if(f%2)HAY.push([fx+rr(-3,3),fz+rr(-3,3)])}
   const mx=cx+Math.cos(vi*1.7+.5)*13,mz=cz+Math.sin(vi*1.7+.5)*13,[ml,mh]=ringH(mx,mz,1.4);const mg=group(s,[mx,ml,mz]);mg.add(mesh(new THREE.CylinderGeometry(1,1.5,6+mh-ml,8),std('#e9e0cf'),[0,(6+mh-ml)/2,0]));mg.add(mesh(new THREE.ConeGeometry(1.4,1.6,8),std('#8a4a3a'),[0,6.8+mh-ml,0]));
   const bl=group(mg,[0,5.8+mh-ml,1.3]);for(let k=0;k<4;k++){const b=mesh(new THREE.BoxGeometry(.5,4.6,.08),std('#d8c9a8'),[0,2.3,0]);const pp=group(bl);pp.rotation.z=k*PI/2;pp.add(b)}w.mills.push(bl);pick(w,mg,'vilas');
   w.vpeople.push(walkers(s,9,i=>({c:[cx,cz],r:rr(2.4,6.5),a:rnd()*TAU,s:rr(.05,.1)*(rnd()<.5?-1:1),y:hi+.05})));w.vpeople.at=hi});
  const BX=new THREE.BoxGeometry(1,1,1);
  s.add(inst(BX,std('#ffffff',{roughness:.85}),VH.length,(o,i)=>{const b=VH[i];o.position.set(b.x,b.y+(b.base+b.h)/2,b.z);o.rotation.y=b.ry;o.scale.set(b.w,b.base+b.h,b.d);return b.c}));
  s.add(inst(new THREE.CylinderGeometry(.5,.5,1,3).rotateY(PI/2).rotateZ(PI/2).scale(1,1.333,1.155).translate(0,-.1667,0),std('#ffffff',{flatShading:true,roughness:.9}),VH.length,(o,i)=>{const b=VH[i];o.position.set(b.x,b.y+b.base+b.h+.55,b.z);o.rotation.y=b.ry;o.scale.set(b.w*1.18,1.1,b.d*1.25);return b.rc}));
  const vw=winMat('#5a3a28','#ffc46b',1.4);w.win.push(vw);s.add(inst(BX,vw,VH.length,(o,i)=>{const b=VH[i];o.position.set(...at(b,0,b.y+b.base+.45,b.d/2+.03));o.rotation.y=b.ry;o.scale.set(.5,.9,.06)},false));
  s.add(inst(BX,std('#7a5a3e'),VH.length,(o,i)=>{const b=VH[i];o.position.set(...at(b,0,b.y+b.base+.04,b.d/2+.5));o.rotation.y=b.ry;o.scale.set(b.w*.9,.12,1)},false));
  s.add(inst(new THREE.IcosahedronGeometry(.38,0),std('#ffffff',{flatShading:true}),CROP.length,(o,i)=>{const[x,h,z,c,k]=CROP[i];o.position.set(x,h+.25,z);o.scale.set(1,k?.7:1.2,1);return c},false));
  s.add(inst(new THREE.IcosahedronGeometry(1,0),std('#ffffff',{flatShading:true}),ORCH.length,(o,i)=>{const[x,h,z]=ORCH[i];o.position.set(x,h+1.1,z);o.scale.setScalar(rr(.6,.85));return any(['#e7a6c2','#d0567e','#6faa52'])}));
  s.add(inst(new THREE.CylinderGeometry(.6,.7,.9,10),std('#d9c27a'),HAY.length,(o,i)=>{const[x,z]=HAY[i];o.position.set(x,islandH(x,z)+.45,z)}));s.add(inst(new THREE.ConeGeometry(.72,.6,10),std('#c9b06a'),HAY.length,(o,i)=>{const[x,z]=HAY[i];o.position.set(x,islandH(x,z)+1.2,z)}))}
 // campos solares e turbinas
 {const pn=[];for(let x=31;x<=58;x+=2.9)for(let z=11;z<=38;z+=3.4){if(landSdf(x,z)>-6||Math.hypot(x-SOL[0],z-SOL[1])>16||onRd(x,z)||VIL.some(v=>Math.hypot(x-v[0],z-v[1])<20))continue;pn.push([x,islandH(x,z),z])}
  s.add(inst(new THREE.BoxGeometry(2.6,.1,1.5),std('#2c4a7a',{metalness:.6,roughness:.22,emissive:'#0d2a5a',emissiveIntensity:.25}),pn.length,(o,i)=>{const[x,h,z]=pn[i];o.position.set(x,h+1.25,z);o.rotation.x=-.45}));
  s.add(inst(new THREE.BoxGeometry(2.7,.06,1.6),std('#dfe3ea',{metalness:.4,roughness:.4}),pn.length,(o,i)=>{const[x,h,z]=pn[i];o.position.set(x,h+1.19,z+.03);o.rotation.x=-.45},false));
  s.add(inst(new THREE.CylinderGeometry(.06,.06,1.2,5),std('#cfd4dc'),pn.length*2,(o,i)=>{const[x,h,z]=pn[i>>1];o.position.set(x+(i%2?1.1:-1.1),h+.6,z)},false));
  s.add(inst(new THREE.BoxGeometry(2.6,.25,1.8),std('#ffffff',{roughness:1}),pn.length,(o,i)=>{const[x,h,z]=pn[i];o.position.set(x,h+.1,z);return any(['#7fb35a','#8fc46a','#6faa52','#a8c25a'])},false));
  w.turb=[];for(let k=0;k<200&&w.turb.length<9;k++){const x=MONT[0]+rr(-22,26),z=MONT[1]+rr(8,24);const h=islandH(x,z);if(landSdf(x,z)>-5||!clearOf(x,z)||h>15||Math.abs(islandH(x+2.5,z)-islandH(x-2.5,z))+Math.abs(islandH(x,z+2.5)-islandH(x,z-2.5))>2.6||w.turb.some(t=>Math.hypot(t.parent.position.x-x,t.parent.position.z-z)<7))continue;const tg2=group(s,[x,h,z]);tg2.scale.setScalar(.75);tg2.add(mesh(new THREE.CylinderGeometry(.18,.3,11,6),std('#f2f2f2'),[0,5.5,0]));const hub=group(tg2,[0,11,.4]);for(let b=0;b<3;b++){const p=group(hub);p.rotation.z=b*TAU/3;p.add(mesh(new THREE.BoxGeometry(.3,4.6,.08),std('#f7f7f7'),[0,2.3,0]))}w.turb.push(hub)}
  const sp=group(s,[44,0,24]);pick(w,sp,'solar');w.solarA=anchor(s,44,10,24)}
 // Poços (elevadores para Érebo): colar de pedra que desce até o chão mais baixo
 const stoneM=std('#9a948a',{flatShading:true,roughness:1});
 const pitTex=canvasTex(128,128,(g,W,H)=>{const gr=g.createRadialGradient(W/2,H/2,4,W/2,H/2,W/2);gr.addColorStop(0,'#000');gr.addColorStop(.7,'#05060c');gr.addColorStop(1,'#2a2a34');g.fillStyle=gr;g.fillRect(0,0,W,H)});
 const collar=(p,R,dep,top=.3)=>{p.add(mesh(new THREE.CylinderGeometry(R+1.3,R+1.9,dep,28),stoneM,[0,top-dep/2,0]));p.add(mesh(new THREE.CircleGeometry(R,32).rotateX(-PI/2),new THREE.MeshBasicMaterial({map:pitTex}),[0,top+.03,0],false))};
 const poco=(x,z,col,id,big)=>{const R=big?3.2:2.3;const[lo,hi]=ringH(x,z,R+2);const p=group(s,[x,hi+.1,z]);collar(p,R,hi-lo+3);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(R+.6,.4,10,40),glowM(col,1.6));rim.rotation.x=-PI/2;rim.position.y=.45;p.add(rim);const fr=std('#d7dbe2',{metalness:.4,roughness:.4});
  const H2=big?12.5:10;for(let k=0;k<4;k++){const a=k/4*TAU+PI/4;p.add(mesh(new THREE.BoxGeometry(.35,H2,.35),fr,[Math.cos(a)*(R+.4),H2/2,Math.sin(a)*(R+.4)]))}
  for(let y=2.5;y<H2;y+=2.5){const rg=new THREE.Mesh(new THREE.TorusGeometry((R+.4)*1.414,.1,5,4),fr);rg.rotation.x=PI/2;rg.position.y=y;p.add(rg)}
  {const cap=new THREE.Mesh(new THREE.TorusGeometry(R+.55,.22,6,32),fr);cap.rotation.x=PI/2;cap.position.y=H2;p.add(cap)}const cab=mesh(new THREE.BoxGeometry(1.6,2.2,1.6),winMat('#e9f6ff','#7fd8ff',2),[0,4,0],false);w.win.push(cab.material);p.add(cab);(w.cabs=w.cabs||[]).push([cab,H2]);
  const b=new THREE.Mesh(new THREE.CylinderGeometry(1.4,2,60,20,1,true),addM(col,0,{side:THREE.DoubleSide}));b.position.y=30;p.add(b);(w.beams=w.beams||[]).push(b.material);
  if(!big){const FR=R+5.5,wm2=std('#c4c9d2',{roughness:.75}),gate=-PI/2+.2,seg=[];for(let k=0;k<44;k++){const a=k/44*TAU;if(Math.abs(((a-gate)%TAU+TAU*1.5)%TAU-PI)<.32)continue;seg.push(a)}
   p.add(inst(new THREE.BoxGeometry(1.2,1,.7),wm2,seg.length,(o,i)=>{const a=seg[i],tx=Math.cos(a)*FR,tz=Math.sin(a)*FR,th=islandH(x+tx,z+tz)-(hi+.1);o.position.set(tx,th+.6,tz);o.rotation.y=-a-PI/2;o.scale.set(1,1.8,1)}));
   for(let k=0;k<4;k++){const a=k/4*TAU+PI/4,tx=Math.cos(a)*FR,tz=Math.sin(a)*FR,th=islandH(x+tx,z+tz)-(hi+.1);p.add(mesh(new THREE.CylinderGeometry(.8,.95,3.4,10),wm2,[tx,th+1.5,tz]),mesh(new THREE.ConeGeometry(1.05,1,10),std('#3a4a6a'),[tx,th+3.7,tz]))}
   const gx=Math.cos(gate)*(FR-2.4),gz=Math.sin(gate)*(FR-2.4),gh=islandH(x+gx,z+gz)-(hi+.1);p.add(mesh(new THREE.BoxGeometry(2.2,1.8,1.8),wm2,[gx+2.4,gh+.9,gz]),mesh(new THREE.BoxGeometry(2.5,.25,2.1),std('#3a4a6a'),[gx+2.4,gh+1.9,gz]))}
  pick(w,p,id);return p};
 const pc=poco(CAP[0]+10.3*CF,CAP[1]-1.7*CF,'#ff9a5a','go-elevador',true);const pN=poco(PN[0],PN[1],'#7fd8ff','pocos');poco(PS[0],PS[1],'#7fd8ff','pocos');
 // Poço dos Mortos: boca de pedra, pedras em pé, portal e névoa violeta
 {const[x,z]=PM,R=3;const[lo,hi]=ringH(x,z,R+2);const p=group(s,[x,hi+.1,z]);collar(p,R,hi-lo+3);w.pmY=hi;
  const r=new THREE.Mesh(new THREE.TorusGeometry(R+.5,.28,8,40),glowM('#c9a7ff',1.3));r.rotation.x=-PI/2;r.position.y=.42;p.add(r);
  for(let k=0;k<7;k++){const a=k/7*TAU+.3,sx=Math.cos(a)*6.2,sz=Math.sin(a)*6.2,th=islandH(x+sx,z+sz)-hi-.1,hh=rr(2.4,3.6);const m=mesh(new THREE.BoxGeometry(.7,hh+1,.55),stoneM,[sx,th+hh/2-.4,sz]);m.rotation.y=-a;p.add(m)}
  {const a=Math.atan2(-z,-x),gx=Math.cos(a)*8.4,gz=Math.sin(a)*8.4,gh=islandH(x+gx,z+gz)-hi-.1;const g=group(p,[gx,gh,gz]);g.rotation.y=-a+PI/2;const gm=std('#3a3440');g.add(mesh(new THREE.CylinderGeometry(.22,.26,3.6,8),gm,[-1.4,1.6,0]),mesh(new THREE.CylinderGeometry(.22,.26,3.6,8),gm,[1.4,1.6,0]),mesh(new THREE.BoxGeometry(3.8,.3,.4),gm,[0,3.4,0]),mesh(new THREE.BoxGeometry(3.2,.2,.3),gm,[0,2.9,0]))}
  p.add(pts(40,()=>{const a=rnd()*TAU,d=rr(R+.8,R+1.6);return[Math.cos(a)*d,.55,Math.sin(a)*d,any(['#ffffff','#c9a7ff','#ffd36b'])]},1.1,{opacity:.95}));
  w.pmMist=pts(90,()=>[rr(-2,2),rr(0,8),rr(-2,2),'#c9a7ff'],2.4,{opacity:.35});p.add(w.pmMist);pick(w,p,'mortos')}
 // santuários espalhados
 const shrine=(x,z,ry)=>{const h=islandH(x,z),g=group(s,[x,h,z],ry);const st=std('#d9d4c7');g.add(mesh(new THREE.CylinderGeometry(.3,.35,4,8),st,[-1.6,2,0]),mesh(new THREE.CylinderGeometry(.3,.35,4,8),st,[1.6,2,0]),mesh(new THREE.BoxGeometry(4.4,.4,.6),st,[0,4.1,0]));const sp=mesh(new THREE.TorusGeometry(.55,.12,6,20),glowM('#7fd8ff',1.6),[0,3.2,0],false);g.add(sp);return g};
 [[-20,-20,.3],[18,40,1],[-74,-52,.6],[60,-50,-.5],[44,62,.2]].forEach(a=>shrine(...a));
 // farol: base de pedra, torre listrada, lanterna que acende à noite e um facho que gira
 w.farois=[];const farol=(L,y0=0)=>{const lh=group(s,[L[0],y0,L[1]]),wh=std('#f4f1ea',{roughness:.6}),rd=std('#a8323e',{roughness:.6});lh.add(mesh(new THREE.CylinderGeometry(2.6,3.2,3,10),std('#8d877e',{flatShading:true}),[0,.4,0]));
  [0,1,2,3].forEach(k=>lh.add(mesh(new THREE.CylinderGeometry(1.13-k*.12,1.25-k*.12,2,14),k%2?rd:wh,[0,2.9+k*2,0])));lh.add(mesh(new THREE.CylinderGeometry(1.3,1.3,.25,14),std('#3a3a44'),[0,9.95,0]));
  const lamp=mesh(new THREE.CylinderGeometry(.7,.7,1.2,12),winMat('#fff6d8','#ffd27f',2.2),[0,10.7,0],false);w.win.push(lamp.material);lh.add(lamp);lh.add(mesh(new THREE.ConeGeometry(1,.9,12),rd,[0,11.75,0]));
  const bm=new THREE.Mesh(new THREE.ConeGeometry(2.2,26,16,1,true).rotateZ(-PI/2).translate(13,0,0),addM('#ffe7a8',0,{side:THREE.DoubleSide}));bm.position.y=10.7;lh.add(bm);w.farois.push(bm);return lh};
 // porto e Ponte-Selo
 {const port=[58,70],ph=islandH(...port);const pg=group(s,[port[0],0,port[1]]);
  pg.add(inst(new THREE.BoxGeometry(1,1,1),std('#c9c3b5'),6,(o,i)=>{o.position.set(-2+i*3.2,.6,4+i*.8);o.rotation.y=-.8;o.scale.set(1.4,1.2,9)}));
  const a=V(port[0]+4,2,port[1]+6),ta=Math.atan2(port[1]+6-TAL[1],port[0]+4-TAL[0]),b=V(TAL[0]+Math.cos(ta)*30.6,2,TAL[1]+Math.sin(ta)*30.6);const L=a.distanceTo(b);const br=mesh(new THREE.BoxGeometry(L,1,3.4),std('#e7e9ee',{roughness:.5}),null);br.position.copy(a).lerp(b,.5);br.position.y=3.2;br.rotation.y=-Math.atan2(b.z-a.z,b.x-a.x);s.add(br);
  const pyl=[];for(let k=1;k<10;k++)pyl.push(a.clone().lerp(b,k/10));s.add(inst(new THREE.CylinderGeometry(.5,.6,1,8),std('#d9dbe0'),pyl.length,(o,i)=>{o.position.set(pyl[i].x,1,pyl[i].z);o.scale.set(1,5,1)}));
  const lights=pts(40,i=>{const p=a.clone().lerp(b,i/40);return[p.x,4.4,p.z,'#ffe7a8']},1.6,{opacity:.9});s.add(lights);w.bridge={a,b};pick(w,br,'go-talassa');
  {let L=null,bv=1e9;for(let k=0;k<48;k++){const an=k/48*TAU,x=port[0]+Math.cos(an)*12,z=port[1]+Math.sin(an)*12,v=Math.abs(landSdf(x,z)-1.5)+(Math.hypot(x-a.x,z-a.z)<8?9:0);if(v<bv){bv=v;L=[x,z]}}
   pick(w,farol(L),'go-talassa')}}
 // farol de Kaze-jima, na ponta norte da ilhota do vento
 {const[kx,kz]=PAW.toes[2];let L=null,bv=1e9;for(let k=0;k<64;k++){const an=k/64*TAU,x=kx+Math.cos(an)*15,z=kz+Math.sin(an)*15,sd=landSdf(x,z);if(sd>-1.5)continue;const v=-x;if(v<bv){bv=v;L=[x,z]}}if(L)farol(L,islandH(...L))}
 // dirigíveis solares sobre a capital
 w.airs=[0,1].map(k=>{const g=group(s);const hull=mesh(new THREE.SphereGeometry(1,24,12),std('#eef2ee',{roughness:.5}),[0,0,0]);hull.scale.set(7,2.3,2.3);g.add(hull);
  g.add(mesh(new THREE.CylinderGeometry(2.36,2.36,.5,24).rotateZ(PI/2),std('#5f9c4b'),[2.4,0,0],false));const pv=mesh(new THREE.BoxGeometry(6,.12,2.2),std('#24345a',{metalness:.5,roughness:.25}),[0,2.25,0]);pv.rotation.z=.04;g.add(pv);
  g.add(mesh(new THREE.BoxGeometry(2.4,.8,.9),winMat('#e9e3d4','#ffd27f',1.3),[0,-2.5,0]));g.children[g.children.length-1].material&&w.win.push(g.children[g.children.length-1].material);
  [-1,1].forEach(sd=>g.add(mesh(new THREE.BoxGeometry(1.4,.08,1.6),std('#cfd4d0'),[-6,0,sd*1.2],false)));g.userData={a:k*PI,r:38+k*10,h:34+k*6,sp:.045-k*.012};return g});
 // Talassa em miniatura, como por dentro (escala 0,28): praça com a Bolsa de Elisita, Anel das Embaixadas, Anel dos Bairros, Anel do Trabalho, quatro passarelas, os portos e as boias de sonar
 {const T=group(s,[TAL[0],0,TAL[1]]);const TA=Math.atan2(w.bridge.a.z-TAL[1],w.bridge.a.x-TAL[0]);const deck=std('#e8eff2',{roughness:.5}),gold=std('#d8b46a',{metalness:.6,roughness:.3}),tw=winMat('#c5e6f2','#8fe3ff',1.3,{metalness:.35,roughness:.2});w.win.push(tw);const BX=new THREE.BoxGeometry(1,1,1);
  const rd=(r0,r1)=>{T.add(mesh(new THREE.LatheGeometry([[r0,0],[r1,0],[r1,.9],[r0,.9],[r0,0]].map(([x,y])=>new THREE.Vector2(x,y)),96),deck,[0,.2,0],false));const t=new THREE.Mesh(new THREE.TorusGeometry(r1,.12,5,96),gold);t.rotation.x=PI/2;t.position.y=1.1;T.add(t)};
  rd(.01,5.9);rd(9,12.3);rd(15.7,22.4);rd(25.2,30.8);
  const spokeNear=(a,r,pad)=>[0,1,2,3].some(k=>Math.abs(((a-(TA+k*PI/2))%TAU+TAU*1.5)%TAU-PI)*r<pad);
  [0,1,2,3].forEach(k=>{const a=TA+k*PI/2,m=mesh(new THREE.BoxGeometry(25,.5,1.4),deck,[Math.cos(a)*18.3,.85,Math.sin(a)*18.3],false);m.rotation.y=-a;T.add(m)});
  {const b=group(T,[0,1.1,0]);b.add(mesh(new THREE.CylinderGeometry(2.6,2.9,3.2,8),tw,[0,1.6,0]),mesh(new THREE.ConeGeometry(2.9,2,8),std('#e8eff2'),[0,4.2,0]));const cry=mesh(new THREE.OctahedronGeometry(1.4,0),glowM('#ff7ad9',1.6),[0,8,0],false);cry.scale.y=1.8;b.add(cry);w.tcry=cry;
   const rg=new THREE.Mesh(new THREE.TorusGeometry(2.4,.1,6,40),glowM('#ff7ad9',1.4));rg.rotation.x=PI/2;rg.position.y=8;b.add(rg)}
  T.add(inst(BX,std('#ffffff'),23,(o,i)=>{let a=TA+.2+i/23*TAU;if(spokeNear(a,10.6,1.2))a+=.15;const h=rr(1.6,2.8);o.position.set(Math.cos(a)*10.6,1.1+h/2,Math.sin(a)*10.6);o.rotation.y=-a;o.scale.set(1.2,h,1.5);return i%3?'#c5e6f2':'#efe8d8'}));
  const BR=[];for(let i=0;i<170;i++){const a=rnd()*TAU,d=rr(16.4,21.8);if(!spokeNear(a,d,1.3))BR.push([a,d])}
  T.add(inst(BX,std('#ffffff',{roughness:.8}),BR.length,(o,i)=>{const[a,d]=BR[i],h=rr(.7,1.5);o.position.set(Math.cos(a)*d,1.1+h/2,Math.sin(a)*d);o.rotation.y=rr(0,PI);o.scale.set(rr(.8,1.3),h,rr(.8,1.3));return any(['#efe4cf','#e9b8a0','#c9a878','#a8c8e0','#e0b04a','#d0567e','#8fc46a','#f4f1ea'])}));
  const WK=[];for(let a=0;a<TAU;a+=.09)if(!spokeNear(a,28,1.6))[26.4,29.6].forEach(r=>{if(rnd()<.8)WK.push([a,r])});
  T.add(inst(BX,tw,WK.length,(o,i)=>{const[a,r]=WK[i],h=rr(1.6,4.2);o.position.set(Math.cos(a)*r,1.1+h/2,Math.sin(a)*r);o.rotation.y=-a;o.scale.set(rr(1.1,1.5),h,rr(1.1,1.6))}));
  [[PI+.55,13,2.6,'#f4f6f8'],[PI+1.25,14.5,7,'#e0b04a'],[PI+2.05,8.4,2,'#2f6fa8'],[PI-.75,12.3,3.4,'#6a7282']].forEach(([da,len,wd,c])=>{const a=TA+da,g=group(T,[Math.cos(a)*30.4,0,Math.sin(a)*30.4],-a);g.add(mesh(new THREE.BoxGeometry(len,.5,wd),std('#d9dbe0'),[len/2,.75,0]));
   const sh=group(g,[len*.6,0,wd/2+1.1]);sh.add(mesh(new THREE.BoxGeometry(len*.55,.9,1.3),std(c),[0,.45,0]),mesh(new THREE.BoxGeometry(len*.18,.8,1),std('#f4f1ea'),[-len*.12,1.3,0]))});
  T.add(inst(new THREE.CylinderGeometry(.35,.5,.9,8),std('#e05a3a'),28,(o,i)=>{const a=i/28*TAU;o.position.set(Math.cos(a)*53,.3,Math.sin(a)*53)}));
  pick(w,T,'go-talassa')}
 // ilhotas: bambu, árvores brancas e o arco de pedra
 {const[hx,hz]=PAW.toes[0];const bm=[];for(let i=0;i<220;i++){const a=rnd()*TAU,d=Math.sqrt(rnd())*15;const x=hx+Math.cos(a)*d,z=hz+Math.sin(a)*d;if(landSdf(x,z)<-2&&Math.hypot(x-hx-3,z-hz-3)>4.4)bm.push([x,islandH(x,z),z])}
  const hg=group(s);hg.add(inst(new THREE.CylinderGeometry(.12,.15,1,5),std('#7fbf5a'),bm.length,(o,i)=>{const[x,h,z]=bm[i],l=rr(5,9);o.position.set(x,h+l/2,z);o.scale.set(1,l,1);o.rotation.z=rr(-.1,.1)}));
  const lan=pts(60,()=>{const a=rnd()*TAU,d=rr(2,14);return[hx+Math.cos(a)*d,rr(3,6),hz+Math.sin(a)*d,'#ffcf7a']},1.5,{opacity:.85});hg.add(lan);
  {const lx=hx+3,lz=hz+3,ly=islandH(lx,lz);const pond=new THREE.Mesh(new THREE.CircleGeometry(3.4,28).rotateX(-PI/2),waterMat('#3f9ec0',{opacity:.95}));pond.position.set(lx,ly+.35,lz);hg.add(pond);w.water.push(pond.material);
   hg.add(mesh(new THREE.TorusGeometry(3.5,.3,6,28).rotateX(PI/2),std('#8d877e',{flatShading:true}),[lx,ly+.3,lz]));hg.add(inst(new THREE.SphereGeometry(.22,8,6),std('#ff8a3a'),6,(o,i)=>{const a=i/6*TAU;o.position.set(lx+Math.cos(a)*1.8,ly+.42,lz+Math.sin(a)*1.4);o.scale.set(1.8,.6,1)},false))}pick(w,hg,'go-ilhotas');
  const[sx,sz]=PAW.toes[1];const wt=[];for(let i=0;i<120;i++){const a=rnd()*TAU,d=Math.sqrt(rnd())*16;const x=sx+Math.cos(a)*d,z=sz+Math.sin(a)*d;if(landSdf(x,z)<-2)wt.push([x,islandH(x,z),z])}
  const sg=group(s);sg.add(inst(new THREE.IcosahedronGeometry(1,0),std('#f4f1ea',{flatShading:true}),wt.length,(o,i)=>{const[x,h,z]=wt[i],q=rr(1.2,2);o.position.set(x,h+q*1.6,z);o.scale.set(q,q*1.4,q)}));
  const gate=group(sg,[sx,0,sz+25]);const gm=std('#e8e4dc');gate.add(mesh(new THREE.CylinderGeometry(.4,.45,7,8),gm,[-2.6,3.5,0]),mesh(new THREE.CylinderGeometry(.4,.45,7,8),gm,[2.6,3.5,0]),mesh(new THREE.BoxGeometry(7,.6,.9),gm,[0,7,0]));gate.add(mesh(new THREE.TorusGeometry(1,.16,6,24),glowM('#c9a7ff',1.8),[0,5,0],false));pick(w,sg,'go-ilhotas');
  const[kx,kz]=PAW.toes[2];const kg=group(s,[kx,0,kz]);let AP=[0,-24],bv=1e9;for(let k=0;k<48;k++){const an=k/48*TAU,x=Math.cos(an)*23,z=Math.sin(an)*23,sd=landSdf(kx+x,kz+z);if(sd<2.5)continue;const v=z+Math.abs(sd-5)*3;if(v<bv){bv=v;AP=[x,z]}}
  const arch=new THREE.Mesh(new THREE.TorusGeometry(5,1.4,8,24,PI),std('#9a8f84',{flatShading:true}));arch.position.set(AP[0],-1.2,AP[1]);arch.rotation.y=Math.atan2(AP[0],AP[1]);kg.add(arch);
  // campo dos sinos no planalto
  {const B=[];for(let i=0;i<40&&B.length<16;i++){const x=rr(-7,3),z=rr(-3,6);if(landSdf(kx+x,kz+z)<-4)B.push([x,islandH(kx+x,kz+z),z])}kg.add(inst(new THREE.CylinderGeometry(.08,.1,2.2,5),std('#7a5a3e'),B.length,(o,i)=>{const[x,h,z]=B[i];o.position.set(x,h+1.1,z)}));
   kg.add(inst(new THREE.ConeGeometry(.32,.45,10,1,true),std('#d8b46a',{metalness:.6,roughness:.3,side:THREE.DoubleSide}),B.length,(o,i)=>{const[x,h,z]=B[i];o.position.set(x,h+2.1,z)},false))}
  pick(w,kg,'go-ilhotas')}
 // barcos de pesca na lagoa e cargueiros fora da muralha
 w.boats=[];const boat=(col,sc)=>{const b=group(s);b.add(mesh(new THREE.BoxGeometry(3*sc,.9*sc,1.2*sc),std(col),[0,.4*sc,0]));b.add(mesh(new THREE.BoxGeometry(1*sc,1*sc,.9*sc),std('#f4f1ea'),[-.4*sc,1.3*sc,0]));return b};
 for(let k=0;k<10;k++){const i=Math.floor(rnd()*WALL.length),p=WALL[i],c=[0,-6];const f=rr(.78,.9);const b=boat(any(['#c0392b','#2f6fa8','#e0b04a','#f4f1ea']),.7);b.userData={a:Math.atan2(p[1]-c[1],p[0]-c[0]),r:Math.hypot(p[0]-c[0],p[1]-c[1])*f,sp:rr(-.02,.02)||.01,c};w.boats.push(b)}
 // cais do norte e barcas para as ilhotas: a única ligação com Hotaru, Shiro e Kaze
 {const pM=std('#8a6a4a',{roughness:.9}),post=std('#5a4232');const pier=(x,z,dx,dz,len)=>{const g=group(s,[x,0,z]);g.rotation.y=-Math.atan2(dz,dx);g.add(mesh(new THREE.BoxGeometry(len+2,.35,1.8),pM,[len/2-1,.75,0]));for(let k=0;k<=len;k+=2.5)[-1,1].forEach(sd=>g.add(mesh(new THREE.CylinderGeometry(.12,.14,2,6),post,[k,0,sd*.8])));return g};
  pier(NP[0],NP[1]+1,0,-1,9);const ME=[NP[0],NP[1]-8];{const hx=NPL[0]+3,hz=NPL[1]-1;const g=group(s,[hx,islandH(hx,hz),hz]);g.add(mesh(new THREE.BoxGeometry(3,1.8,2.2),std('#e9d8b8'),[0,.9,0]),mesh(new THREE.BoxGeometry(3.6,.25,2.8),std('#2f6fa8'),[0,1.95,0]))}
  w.ferries=TP.map(([x,z,dx,dz],k)=>{pier(x,z,dx,dz,6);const b=boat('#f4f1ea',.9);b.add(mesh(new THREE.BoxGeometry(2.4,.12,1.2),std(['#2f6fa8','#c9a7ff','#e0b04a'][k]),[.2,1.85,0]));b.userData={A:V(ME[0]+(k-1)*2.4,0,ME[1]),B:V(x+dx*5,0,z+dz*5),t:k*.33};return b})}
 w.cargo=[];for(let k=0;k<4;k++){const b=boat(any(['#3a4a6a','#8a2f2f','#2f5a4a']),2.4);b.userData={t:k/4,r:48+k*6};w.cargo.push(b)}
 // dragão que sobrevoa as montanhas
 {const wv=group(s);const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute([0,0,-1.5,0,0,2.2,9,.4,1.8,0,0,-1.5,9,.4,1.8,6,.2,-1.8],3));wg.computeVertexNormals();const wmm=new THREE.MeshStandardMaterial({color:'#c9a46a',side:THREE.DoubleSide});const l=new THREE.Mesh(wg,wmm),r=new THREE.Mesh(wg,wmm);r.scale.x=-1;wv.add(l,r,mesh(new THREE.ConeGeometry(.9,7,8).rotateX(PI/2),std('#a58450'),[0,0,0]));w.wyv={wv,l,r}}
 // nuvens
 w.clouds=[];for(let k=0;k<9;k++){const ca=rr(0,TAU),cr=rr(175,260),cg=group(s,[Math.cos(ca)*cr,rr(60,85),Math.sin(ca)*cr]);cg.userData.a=ca;cg.userData.r=cr;for(let j=0;j<5;j++)cg.add(mesh(new THREE.SphereGeometry(rr(6,11),12,8),std('#ffffff',{roughness:1,transparent:true,opacity:.6,depthWrite:false}),[rr(-12,12),rr(-2,2),rr(-6,6)],false));cg.children.forEach(c=>c.scale.y=.45);w.clouds.push(cg)}

 // bichos: baleias fora da muralha, golfinhos e tartarugas na laguna, raias em Kaze-jima, gaivotas, cervos e ovelhas (js/fauna.js)
 faIlha(w,s);
 // marcadores
 door(w,'arcadia',[CAP[0],32,CAP[1]],{cam:[0,40,60],pri:.55});
 door(w,'vila',[VILA[0],34,VILA[1]]);
 door(w,'santuario',w.tplA,{name:'Templo do Ciclo',near:95});
 door(w,'ilhotas',[0,18,-92],{name:'As Três Ilhotas'});
 door(w,'talassa',[TAL[0],30,TAL[1]]);
 door(w,'elevador',anchor(pc,0,26,0),{name:'Poço Central',verb:'Descer pelo',near:95});
 hot(w,{id:'muralha',name:'Muralha das Marés',at:[WALL[150][0],10,WALL[150][1]],cam:[-40,40,40],lore:'muralha'});
 hot(w,{id:'montes',name:'Montes do Vigia',at:[MONT[0],46,MONT[1]],cam:[60,40,70],lore:'montes'});
 hot(w,{id:'vilas',name:'Vilas do Anel Médio',at:[VIL[0][0],islandH(...VIL[0])+9,VIL[0][1]],cam:[18,22,26],lore:'vilas-campo'});
 hot(w,{id:'solar',name:'Campos Solares',at:w.solarA,cam:[40,30,50],lore:'solarpunk'});
 hot(w,{id:'mortos',name:'Poço dos Mortos',at:[PM[0],w.pmY+8,PM[1]],cam:[-14,16,22],lore:'poco-mortos'});
 hot(w,{id:'pocos',name:'Poço Norte',at:anchor(pN,0,18,0),cam:[20,22,30],lore:'pocos'});
 hot(w,{id:'praias',name:'Praias da Lua',at:[-20,4,-48],cam:[-30,30,50],lore:'lua-azul',f:()=>{if(!EL.lua)setLua(true)}});
 hot(w,{id:'defesas',name:'Defesas contra a Liga',at:[WALL[40][0],12,WALL[40][1]],cam:[40,40,30],lore:'defesas'});
 w.acts=[{l:'Vista geral',icon:'map',f:goHome},{l:'Sobrevoar a ilha',icon:'play',f:()=>{flyPath([{p:[-150,70,40],t:[-30,0,0],d:3},{p:[-60,60,-170],t:[0,0,-70],d:3},{p:[140,60,-60],t:[40,0,0],d:3},{p:[200,50,180],t:[100,0,100],d:3},{p:[10,200,265],t:[0,0,-8],d:3}])}},{l:'Mapa do Pacífico',icon:'up',f:()=>go('regiao')}];
 w.enter=()=>{};
 w.update=(dt,now)=>{const nt=rig.night||0,L=EL.luaK;
  if(w.train){const a=now*.35;w.train.position.set(Math.cos(a)*15,3.8,Math.sin(a)*15);w.train.rotation.y=-a}
  w.mills.forEach((m,k)=>m.rotation.z=now*(1.2+k*.1));w.vpeople.forEach(v=>v.update(now));{const p=w.pmMist.geometry.attributes.position;for(let i=0;i<p.count;i++){let y=p.getY(i)+dt*.5;if(y>8)y=0;p.setY(i,y)}p.needsUpdate=true}w.turb.forEach((t,k)=>t.rotation.z=now*(1.6+k*.07));
  if(w.beams)w.beams.forEach(m=>m.opacity=.02+nt*.12+L*.1);w.cabs.forEach(([c,H2],k)=>{c.position.y=2+(Math.sin(now*.3+k*2)*.5+.5)*(H2-4)});
  w.tcry.rotation.y+=dt*.6;w.farois.forEach((b,k)=>{b.rotation.y=now*.9+k*2;b.material.opacity=nt*.22});if(w.vwheel)w.vwheel.rotation.z=-now*1.4;w.balloons.forEach((b,k)=>b.position.y=26+Math.sin(now*.5+k*1.7)*.6);
  w.ferries.forEach(b=>{const u=b.userData;u.t=(u.t+dt*.012)%1;const ph=u.t<.5?u.t*2:2-u.t*2,f=sstep(.1,.9,ph);b.position.lerpVectors(u.A,u.B,f);b.position.y=.15+Math.sin(now*2+u.t*9)*.06;const dr=u.t<.5?1:-1;b.rotation.y=-Math.atan2((u.B.z-u.A.z)*dr,(u.B.x-u.A.x)*dr)});
  w.airs.forEach(g=>{const u=g.userData,a=u.a+now*u.sp,x=CAP[0]+Math.cos(a)*u.r,z=CAP[1]+Math.sin(a)*u.r;
   // sobe por cima do morro e da copa da Árvore-Avó em vez de atravessar
   let fl=u.h;for(let k=-1;k<=1;k++){const ax=x+Math.cos(a+PI/2)*k*7,az=z+Math.sin(a+PI/2)*k*7;fl=Math.max(fl,islandH(ax,az)+14)}if(Math.hypot(x-VILA[0],z-VILA[1])<24)fl=Math.max(fl,islandH(...VILA)+46);u.y=u.y==null?fl:u.y+(fl-u.y)*Math.min(1,dt*.8);
   g.position.set(x,u.y+Math.sin(now*.4+u.r)*.8,z);g.rotation.y=-a-PI/2*(u.sp>0?1:-1)})
  w.boats.forEach(b=>{const u=b.userData;u.a+=dt*u.sp;b.position.set(u.c[0]+Math.cos(u.a)*u.r,.15+Math.sin(now*2+u.r)*.08,u.c[1]+Math.sin(u.a)*u.r);b.rotation.y=-u.a+(u.sp>0?-PI/2:PI/2)});
  w.cargo.forEach(b=>{const u=b.userData;u.t=(u.t+dt*.008)%1;const a=u.t*TAU;b.position.set(TAL[0]+Math.cos(a)*u.r,.2,TAL[1]+Math.sin(a)*u.r*.7);b.rotation.y=-a-PI/2});
  const W=w.wyv;const a=now*.15;W.wv.position.set(MONT[0]+Math.cos(a)*60,70+Math.sin(now*.5)*6,MONT[1]+Math.sin(a)*45);W.wv.rotation.y=-a;const f=Math.sin(now*4)*.5;W.l.rotation.z=f;W.r.rotation.z=-f;
  w.clouds.forEach((c,k)=>{c.userData.a+=dt*.004;c.position.x=Math.cos(c.userData.a)*c.userData.r;c.position.z=Math.sin(c.userData.a)*c.userData.r;c.children.forEach(m=>{m.material.opacity=.55*(1-nt*.6)})})};
}});
function forestMask(x,z){let f=fbm(x*.035+20,z*.035+4,4);f+=x<-6?.22:0;f+=z<-20?.1:0;f-=z>34?.35:0;f+=Math.exp(-(((x-MONT[0])/34)**2+((z-MONT[1])/26)**2))*.15;for(const t of PAW.toes)if(Math.hypot(x-t[0],z-t[1])<24)f-=.25;return f}
