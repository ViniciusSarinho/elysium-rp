/* ================= CAMPUS DA TORRE: os campos de prova =================
 A torre não cabe mais nela mesma. Em volta dela, ligados por raízes-passarela, ficam os prédios onde as
 pesquisas saem do papel e são testadas em escala real. Os ciclos de teste (twCyc) são os mesmos que o
 Micélio usa: o que acontece aqui aparece lá no mesmo instante. */

const TWC_R=172;
const TW_ANX=[
 ['prova-reator','Reator de Elisita','#ff7ad9'],
 ['prova-arsenal','Campo de Provas','#ff7a52'],
 ['prova-voo','Hangar de Voo','#ffd36b'],
 ['prova-contencao','Arena de Contenção','#5fe0b0'],
 ['prova-estufa','Estufa-Mãe','#8fe36b'],
 ['prova-doca','Doca das Marés','#3fb0ff'],
 ['raiz-mae','Raiz-Mãe','#7fd8ff']].map((x,k)=>{const a=PI/2+(k+1)*TAU/8;return{id:x[0],name:x[1],col:x[2],a,x:Math.cos(a)*TWC_R,z:Math.sin(a)*TWC_R}});
const TW_FORJA=[-30.5,4,12.6];

/* textos dos campos de prova (usados na Torre e no Micélio) */
const TW_INFO={
 'prova-reator':{t:'Reator de Elisita',sub:'Carga, descarga e contenção',cat:'Torre de Pesquisa',body:'<p>O maior teste de energia da ilha. Um cristal de Elisita flutua dentro de três anéis giratórios e é carregado até o limite, depois descarregado de uma vez nos quatro pilares. A pergunta é sempre a mesma: quanto da energia anômala dá para guardar sem que o cristal mude de forma.</p><ul><li><b>Carga:</b> o cristal acende aos poucos e os anéis aceleram.</li><li><b>Descarga:</b> arcos saltam para os pilares e uma onda corre pelo chão.</li><li><b>No Micélio:</b> cada descarga aparece como uma onda que atravessa a grade inteira.</li></ul>',rel:['elisita','torre']},
 'prova-arsenal':{t:'Campo de Provas',sub:'Onde as armas e armaduras são testadas',cat:'Torre de Pesquisa',body:'<p>A extensão do Arsenal. Uma pista de tiro com alvos de impacto, um canhão de bobinas alimentado por Elisita e uma exoarmadura que caminha sem parar para medir desgaste de juntas.</p><p>Nada sai do Arsenal para os Guardiões sem passar mil vezes por aqui.</p>',rel:['lab-arsenal','torre']},
 'prova-voo':{t:'Hangar de Voo',sub:'Protótipos de voo e túnel de vento',cat:'Torre de Pesquisa',body:'<p>A Oficina de Engenharia testa aqui os aparelhos que voam: um protótipo de pouso vertical que decola, dá a volta no campus e pousa, e um túnel de vento onde as asas novas enfrentam rajadas medidas.</p><p>Os dirigíveis solares da ilha saíram deste hangar.</p>',rel:['lab-eng','torre']},
 'prova-contencao':{t:'Arena de Contenção',sub:'Criaturas de Érebo estudadas vivas',cat:'Torre de Pesquisa',body:'<p>A Bioteca traz para cá, por pouco tempo, criaturas que não cabem num tanque. A arena é coberta por uma cúpula de força alimentada por Elisita e cercada por uma galeria de observação.</p><p>Toda criatura volta para a sua camada depois do estudo. A regra da Restituição vale aqui também.</p>',rel:['lab-bio','erebo','restituicao']},
 'prova-estufa':{t:'Estufa-Mãe',sub:'A Restituição medida fileira por fileira',cat:'Torre de Pesquisa',body:'<p>Uma colheitadeira corta as fileiras sem parar e a estufa mede quanto tempo cada planta leva para voltar. É assim que a Torre calcula quanto a ilha aguenta dar sem se ferir.</p><p>Os canteiros de fora testam sementes de outros países, plantadas lado a lado com as da ilha.</p>',rel:['lab-flora','restituicao']},
 'prova-doca':{t:'Doca das Marés',sub:'Submersíveis e máquinas de onda',cat:'Torre de Pesquisa',body:'<p>Um tanque fundo com máquina de ondas, onde o Tanque das Marés testa submersíveis antes de mandá-los ao mar de Talassa e às águas da Camada III.</p>',rel:['lab-mares','torre']},
 'raiz-mae':{t:'A Raiz-Mãe',sub:'O coração físico do Micélio',cat:'Micélio',body:'<p>Por baixo deste prédio ficam as Raízes de verdade: cofres de cristal onde os dados da ilha estão gravados. Em cima, uma cúpula projeta o Micélio no ar, para quem trabalha aqui ver a rede sem precisar mergulhar.</p><p>Todas as Hifas da ilha terminam aqui.</p>',rel:['micelio','imersao']},
 'luz-solida':{t:'Forja de Luz Sólida',sub:'Quando o dado vira coisa',cat:'Torre de Pesquisa',body:'<p>A pesquisa mais nova da Torre. Um modelo montado dentro do Micélio é projetado aqui por seis emissores de Elisita e, por alguns segundos, fica sólido: dá para tocar, pesar e medir. Depois se desfaz em luz.</p><p>A mesma peça aparece ao mesmo tempo na Forja do Micélio. Ninguém sabe ainda quanto tempo ela pode durar deste lado.</p>',rel:['micelio','elisita','imersao']}
};

/* ciclos de teste, compartilhados com o Micélio */
const twCyc={
 reator:t=>{const c=(t%16)/16;return{c,ch:sstep(.04,.82,c),fl:c>.82?Math.max(0,1-(c-.82)/.14):0}},
 tiro:t=>(t%3.4)/3.4,
 voo:t=>(t%40)/40,
 forja:t=>(t%20)/20,
 arena:t=>(t%16)/16
};
/* trajeto do protótipo de voo (local do hangar) */
function twVooPos(c,o){const P=[14,1.4,-4];let y=P[1],x=P[0],z=P[2],h=0,lift=1,spin=sstep(0,.06,c)*(1-sstep(.93,1,c));
 if(c<.08){}else if(c<.18){y=lerp(P[1],34,sstep(.08,.18,c))}else if(c<.78){const th=(c-.18)/.6*TAU;x=P[0]-55+55*Math.cos(th);z=P[2]+55*Math.sin(th);y=34+Math.sin(th*2)*6;h=-th-PI/2;lift=1-Math.sin(PI*(c-.18)/.6)}
 else if(c<.9){y=34}else{y=lerp(34,P[1],sstep(.9,.97,c))}
 if(o){o.position.set(x,y,z);o.rotation.set(0,h,0)}return{x,y,z,lift,spin}}

function twFree(x,z,m=0){const r=Math.hypot(x,z);if(r<96+m)return false;if(Math.abs(r-118)<6+m)return false;
 for(const A of TW_ANX){if(Math.hypot(x-A.x,z-A.z)<38+m)return false;const u=x*Math.cos(A.a)+z*Math.sin(A.a),v=Math.abs(-x*Math.sin(A.a)+z*Math.cos(A.a));if(u>60&&u<TWC_R&&v<6+m)return false}return true}

/* junta as peças paradas de um grupo numa malha por material (menos chamadas de desenho) */
function twBake(root){root.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(),by=new Map(),dead=new Set();
 root.traverse(o=>{if(o===root||!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||Array.isArray(o.material)||o.material.vertexColors||o.userData.keep||o.material.isShaderMaterial)return;
  const g0=o.geometry;if(!g0||!g0.attributes.position)return;let g=g0.index?g0.toNonIndexed():g0.clone();if(!g.attributes.normal)g.computeVertexNormals();
  g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld));const k=o.material.uuid+'|'+(o.castShadow?1:0);
  if(!by.has(k))by.set(k,{m:o.material,sh:o.castShadow,L:[]});by.get(k).L.push(g);dead.add(o)});
 dead.forEach(o=>[...o.children].forEach(c=>{if(!dead.has(c))root.attach(c)}));dead.forEach(o=>o.parent&&o.parent.remove(o));
 by.forEach(({m,sh,L})=>{let n=0;L.forEach(g=>n+=g.attributes.position.count);const P=new Float32Array(n*3),N=new Float32Array(n*3),UV=new Float32Array(n*2);let o=0;
  L.forEach(g=>{const p=g.attributes.position,nn=g.attributes.normal,uv=g.attributes.uv;P.set(p.array.subarray(0,p.count*3),o*3);N.set(nn.array.subarray(0,p.count*3),o*3);if(uv)UV.set(uv.array.subarray(0,p.count*2),o*2);o+=p.count;g.dispose()});
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));G.setAttribute('uv',new THREE.BufferAttribute(UV,2));G.computeBoundingSphere();
  const M=new THREE.Mesh(G,m);M.castShadow=sh;M.receiveShadow=true;root.add(M)});return root}

/* modelo em voxels tirado de uma criatura (para a Forja de Luz Sólida) */
const TWV={};
function twVoxels(name,H=6,cell=.42){if(TWV[name])return TWV[name];const r=fauna(name,(EL.faunaOf&&EL.faunaOf(name)?.c[1])||'#88aacc');r.g.updateMatrixWorld(true);
 const P=[],v=new THREE.Vector3(),a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
 r.g.traverse(o=>{if(!o.isMesh||!o.geometry.attributes.position||(o.material&&o.material.transparent))return;const p=o.geometry.attributes.position,ix=o.geometry.index;
  const tri=ix?ix.count/3:p.count/3;for(let i=0;i<tri;i++){const i0=ix?ix.getX(i*3):i*3,i1=ix?ix.getX(i*3+1):i*3+1,i2=ix?ix.getX(i*3+2):i*3+2;
   a.fromBufferAttribute(p,i0).applyMatrix4(o.matrixWorld);b.fromBufferAttribute(p,i1).applyMatrix4(o.matrixWorld);c.fromBufferAttribute(p,i2).applyMatrix4(o.matrixWorld);
   for(let k=0;k<3;k++){const u=Math.random(),w=Math.random()*(1-u);v.copy(a).multiplyScalar(1-u-w).addScaledVector(b,u).addScaledVector(c,w);P.push(v.x,v.y,v.z)}}});
 let x0=1e9,y0=1e9,z0=1e9,x1=-1e9,y1=-1e9,z1=-1e9;for(let i=0;i<P.length;i+=3){x0=Math.min(x0,P[i]);x1=Math.max(x1,P[i]);y0=Math.min(y0,P[i+1]);y1=Math.max(y1,P[i+1]);z0=Math.min(z0,P[i+2]);z1=Math.max(z1,P[i+2])}
 const s=H/Math.max(.01,y1-y0,(x1-x0)*.7),cx=(x0+x1)/2,cz=(z0+z1)/2,set=new Map();
 for(let i=0;i<P.length;i+=3){const X=Math.round((P[i]-cx)*s/cell),Y=Math.round((P[i+1]-y0)*s/cell),Z=Math.round((P[i+2]-cz)*s/cell);set.set(X+','+Y+','+Z,[X*cell,Y*cell+cell/2,Z*cell])}
 const out=[...set.values()].sort((p,q)=>p[1]-q[1]||p[0]-q[0]);TWV[name]={v:out,cell};return TWV[name]}

/* telas de dados (gráficos rolando) */
const TWS={};
function twScreenTex(col){if(TWS[col])return TWS[col];const t=canvasTex(512,256,(g,W,H)=>{g.fillStyle='rgba(6,12,24,.85)';g.fillRect(0,0,W,H);g.strokeStyle=col;g.globalAlpha=.18;g.lineWidth=1;
 for(let x=0;x<W;x+=32){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}for(let y=0;y<H;y+=32){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
 g.globalAlpha=1;g.lineWidth=3;[0,1].forEach(k=>{g.globalAlpha=k?.5:1;g.beginPath();for(let x=0;x<=W;x+=4){const y=H*.45+Math.sin(x*.03+k*2)*30+Math.sin(x*.11+k)*14;x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()});
 g.globalAlpha=.8;g.fillStyle=col;for(let x=8;x<W;x+=24){const h=12+Math.abs(Math.sin(x*.07))*60;g.fillRect(x,H-h-8,14,h)}g.globalAlpha=1});t.wrapS=THREE.RepeatWrapping;TWS[col]=t;return t}
function twScreen(par,col,w,h,p,ry){const t=twScreenTex(col);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:.9,side:THREE.DoubleSide,toneMapped:false,depthWrite:false}));m.position.set(...p);m.rotation.y=ry;m.userData.keep=1;par.add(m);return m}

/* mesa de controle em cada andar (perto do tronco), com três telas */
function twConsole(g,col,w){const d=std('#2a2f42',{metalness:.5,roughness:.4});g.add(mesh(new THREE.BoxGeometry(1.4,1.1,11),d,[17.6,.55,0]),mesh(new THREE.BoxGeometry(1.5,.08,11.2),glowM(col,1.1),[17.6,1.12,0],false));
 [-4,0,4].forEach(z=>twScreen(g,col,3.6,2.1,[17.3,3,z],PI/2))}

/* o tronco virou prédio: lajes, janelas e mesas em cada piso, em volta do átrio do cristal */
function twTrunk(s,w,TOP){const g=group(s);const fl=std('#e9e4da',{roughness:.7,side:THREE.DoubleSide}),rim=std('#d8d0c0',{roughness:.6});fl.userData.noTx=1;rim.userData.noTx=1;
 const wm=winMat('#cfd8e0','#ffe6b0',1.1);w.win.push(wm);const floors=[];
 for(let y=10;y<TOP-6;y+=5){floors.push(y);g.add(mesh(new THREE.RingGeometry(6.8,12.7,48,1).rotateX(-PI/2),fl,[0,y,0],false),mesh(new THREE.CylinderGeometry(6.8,6.8,.5,32,1,true),rim,[0,y-.25,0],false),mesh(new THREE.CylinderGeometry(12.72,12.72,1,48,1,true),wm,[0,y+2.8,0],false))}
 twBake(g);
 const desk=new THREE.InstancedMesh(new THREE.BoxGeometry(1.4,.8,.7),std('#f4f1ea',{roughness:.5}),floors.length*10),scr=new THREE.InstancedMesh(new THREE.BoxGeometry(.9,.55,.05),new THREE.MeshBasicMaterial({color:'#ffffff',toneMapped:false}),floors.length*10);
 const q=new THREE.Object3D();let i=0;floors.forEach((y,f)=>{for(let k=0;k<10;k++){const a=k/10*TAU+f*.4;q.position.set(Math.cos(a)*10,y+.4,Math.sin(a)*10);q.rotation.set(0,-a+PI/2,0);q.updateMatrix();desk.setMatrixAt(i,q.matrix);
  q.position.y=y+1.1;q.updateMatrix();scr.setMatrixAt(i,q.matrix);scr.setColorAt(i,C(DEPT[(f+k)%DEPT.length]));desk.setColorAt(i,C('#f4f1ea'));i++}});
 desk.frustumCulled=scr.frustumCulled=false;s.add(desk,scr);
 // gente nos pisos (silhuetas vistas pelo vidro)
 const ppl=new THREE.InstancedMesh(new THREE.CylinderGeometry(.28,.3,1.6,6),std('#5a6070'),floors.length*4);let j=0;
 floors.forEach((y,f)=>{for(let k=0;k<4;k++){const a=rnd()*TAU,r=rr(8,11.5);q.position.set(Math.cos(a)*r,y+.9,Math.sin(a)*r);q.rotation.set(0,0,0);q.updateMatrix();ppl.setMatrixAt(j,q.matrix);ppl.setColorAt(j,C(any(['#e9eef2','#3a4a6a','#6a5a4a','#f4f5f2'])));j++}});
 ppl.frustumCulled=false;s.add(ppl)}

/* ---------- os prédios do campus ---------- */
function twPad(st,col,M){st.add(mesh(new THREE.CylinderGeometry(34,36,1.2,64),M.cer2,[0,.6,0]),mesh(new THREE.TorusGeometry(34.1,.2,4,128).rotateX(PI/2),glowM(col,1.3),[0,1.22,0],false))}
/* o prédio de cada campo: pavilhão em meia-lua de três andares, com jardim e placas solares no telhado */
function twHall(st,col,M,w,o={}){const a=o.a||.9,r0=o.r0||27.5,r1=o.r1||33.5,H=o.h||11;const sh=new THREE.Shape();const N=28;
 for(let i=0;i<=N;i++){const f=-a+2*a*i/N;const p=[r1*Math.sin(f),-r1*Math.cos(f)];i?sh.lineTo(...p):sh.moveTo(...p)}for(let i=N;i>=0;i--){const f=-a+2*a*i/N;sh.lineTo(r0*Math.sin(f),-r0*Math.cos(f))}
 const g=new THREE.ExtrudeGeometry(sh,{depth:H,bevelEnabled:false,curveSegments:N});g.rotateX(-PI/2);st.add(mesh(g,M.cer,[0,1.2,0]));
 const wm=winMat('#9fb4c8',o.win||'#ffe6b0',1.2);w.win.push(wm);for(let k=0;k<3;k++){st.add(mesh(new THREE.CylinderGeometry(r1+.06,r1+.06,1.5,40,1,true,-a+.04,2*a-.08),wm,[0,3.4+k*3.3,0],false),mesh(new THREE.CylinderGeometry(r0-.06,r0-.06,2.2,40,1,true,-a+.04,2*a-.08),M.glass,[0,3.6+k*3.3,0],false))}
 const rg=new THREE.ShapeGeometry(sh,N);rg.rotateX(-PI/2);st.add(mesh(rg,std('#5f8f4a',{roughness:1}),[0,H+1.25,0],false));
 st.add(mesh(new THREE.CylinderGeometry(r1+.1,r1+.1,.5,40,1,true,-a,2*a),glowM(col,1.1),[0,H+1.2,0],false));
 for(let k=0;k<7;k++){const f=-a*.8+1.6*a*k/6,r=(r0+r1)/2;const pn=mesh(new THREE.BoxGeometry(3.2,.12,2),std('#1f2f5a',{metalness:.5,roughness:.3}),[r*Math.sin(f),H+2,r*Math.cos(f)],false);pn.rotation.set(-.35,f,0,'YXZ');st.add(pn)}
 st.add(mesh(new THREE.BoxGeometry(5,6,1.2),M.glass,[0,4.2,r0-.4],false),mesh(new THREE.BoxGeometry(6,.5,1.6),M.gold,[0,7.3,r0-.4],false))}
function twSprites(n,box,col,size,op=.8){return pts(n,()=>[rr(box[0],box[1]),rr(box[2],box[3]),rr(box[4],box[5]),col],size,{opacity:op})}

const TW_BUILD={
 'prova-reator':(g,st,A,M,w,F)=>{const dk=M.dk;
  st.add(mesh(new THREE.CylinderGeometry(12,13.5,2.4,64),dk,[0,2.4,0]),mesh(new THREE.TorusGeometry(12.1,.25,6,96).rotateX(PI/2),M.gold,[0,3.6,0],false));
  const P=[[16,16],[-16,16],[16,-16],[-16,-16]];P.forEach(([x,z])=>{st.add(mesh(new THREE.CylinderGeometry(1.4,2,18,16),dk,[x,10.2,z]));for(let k=0;k<4;k++)st.add(mesh(new THREE.TorusGeometry(1.7,.22,6,24).rotateX(PI/2),M.gold,[x,4+k*4,z],false))});
  st.add(mesh(new THREE.CylinderGeometry(27,27,4,48,1,true,PI*.8,PI*1.4),std('#8a8f9a',{roughness:.9,side:THREE.DoubleSide}),[0,3.2,0]));
  const caps=P.map(([x,z])=>{const c=mesh(new THREE.SphereGeometry(1.5,16,12),glowM(A.col,1),[x,19.8,z],false);g.add(c);return c});
  const gy=group(g,[0,13,0]);const rings=[0,1,2].map(k=>{const r=group(gy);r.add(mesh(new THREE.TorusGeometry(9.5-k*1.4,.45,10,72),std('#3a3f52',{metalness:.7,roughness:.3})),mesh(new THREE.TorusGeometry(9.5-k*1.4,.12,6,72),glowM(A.col,1.6),[0,0,.3],false));return r});
  const cm=new THREE.MeshStandardMaterial({color:'#ffe9ff',emissive:'#c03dff',emissiveIntensity:1,roughness:.08,flatShading:true,transparent:true,opacity:.92});
  const cr=group(g,[0,13,0]);for(let k=0;k<7;k++){const c=mesh(new THREE.OctahedronGeometry(1,0),cm,[k?rr(-1.4,1.4):0,0,k?rr(-1.4,1.4):0],false);c.scale.set(k?.9:1.6,k?rr(2,3.4):4.6,k?.9:1.6);c.rotation.set(k?rr(-.5,.5):0,rnd()*PI,k?rr(-.5,.5):0);cr.add(c)}
  const lm=new THREE.LineBasicMaterial({color:'#ffc8f8',transparent:true,blending:THREE.AdditiveBlending});const arcs=P.map(([x,z])=>{const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(16*3),3));const l=new THREE.Line(gg,lm);l.frustumCulled=false;g.add(l);return{l,x,z}});
  const shock=mesh(new THREE.RingGeometry(.9,1,96).rotateX(-PI/2),addM(A.col,.8,{side:THREE.DoubleSide}),[0,3.8,0],false);g.add(shock);
  const lt=new THREE.PointLight(A.col,1,70,2);lt.position.set(0,13,0);g.add(lt);
  F.push({c:[0,25.5],y:1.2,yaw:PI,col:A.col,work:1},{c:[-5,25],y:1.2,yaw:PI,col:A.col,work:1},{c:[5,25],y:1.2,yaw:PI,col:A.col,work:1},{c:[0,0],y:1.2,r:25,a:0,s:.05,col:A.col});
  return(dt,t)=>{const R=twCyc.reator(t),ch=R.ch,fl=R.fl;rings.forEach((r,k)=>{const sp=(.25+ch*2.2)*(k%2?-1:1);if(k===0)r.rotation.x+=dt*sp;else if(k===1)r.rotation.z+=dt*sp;else r.rotation.y+=dt*sp});
   cm.emissiveIntensity=.6+ch*2.4+fl*3;cr.rotation.y+=dt*(.2+ch);cr.position.y=13+Math.sin(t*1.3)*.5;const s=1+ch*.18+fl*.25;cr.scale.setScalar(s);lt.intensity=.6+ch*2.5+fl*6;
   caps.forEach(c=>c.material.emissiveIntensity=.6+fl*5+ch*.8);
   arcs.forEach((A2,k)=>{const on=fl>0||(ch>.55&&Math.random()<ch*.25);A2.l.visible=on;if(!on)return;const p=A2.l.geometry.attributes.position;for(let i=0;i<16;i++){const u=i/15;p.setXYZ(i,lerp(0,A2.x,u)+(u>0&&u<1?rr(-1,1)*1.6:0),lerp(13,19.8,u)+(u>0&&u<1?rr(-1,1)*1.6:0),lerp(0,A2.z,u)+(u>0&&u<1?rr(-1,1)*1.6:0))}p.needsUpdate=true});
   const u=fl>0?1-fl:0;shock.visible=fl>0;shock.scale.setScalar(1+u*60);shock.material.opacity=fl*.8}},

 'prova-arsenal':(g,st,A,M,w,F)=>{const dk=M.dk;
  st.add(mesh(new THREE.BoxGeometry(56,.12,11),std('#3a3e4a',{roughness:.9}),[0,1.26,-7]),mesh(new THREE.BoxGeometry(4,9,15),std('#7a6a5a',{roughness:1,flatShading:true}),[28,5.7,-7]));
  [-12.8,-1.2].forEach(z=>st.add(mesh(new THREE.BoxGeometry(46,4,.3),M.glass,[0,3.2,z],false)));
  st.add(mesh(new THREE.CylinderGeometry(2.2,2.6,2.2,16),dk,[-24,2.3,-7]));
  const tur=group(g,[-24,4.2,-7]);tur.add(mesh(new THREE.BoxGeometry(4,1.8,2.2),M.met),mesh(new THREE.BoxGeometry(7,.6,.6),dk,[3.6,.2,0]));for(let k=0;k<4;k++)tur.add(mesh(new THREE.TorusGeometry(.6,.16,6,16).rotateY(PI/2),glowM(A.col,1.8),[1.8+k*1.4,.2,0],false));
  const tg=[-10.5,-7,-3.5].map(z=>{st.add(mesh(new THREE.CylinderGeometry(.18,.18,3.4,6),dk,[24,2.9,z]));const t=group(g,[24,4.8,z]);t.add(mesh(new THREE.CylinderGeometry(1.4,1.4,.25,24).rotateZ(PI/2),std('#f2efe6')),mesh(new THREE.CylinderGeometry(.9,.9,.27,24).rotateZ(PI/2),std('#d84a3a')),mesh(new THREE.CylinderGeometry(.4,.4,.29,16).rotateZ(PI/2),glowM('#ffd36b',1.4),null,false));return t});
  const shot=mesh(new THREE.BoxGeometry(2.2,.2,.2),glowM('#ffb36b',4),null,false);g.add(shot);const flash=mesh(new THREE.SphereGeometry(1,12,8),addM('#ffd08a',.9),[-19.6,4.4,-7],false);g.add(flash);
  const sp=twSprites(40,[-.5,.5,-1.2,1.2,-1.2,1.2],'#ffd36b',.6,0);g.add(sp);
  // exoarmadura caminhando
  const ex=group(g,[0,1.2,10]);const pl=std('#d8dbe4',{metalness:.5,roughness:.35}),fr=std('#3a4058',{metalness:.6,roughness:.35});
  const body=group(ex,[0,5.2,0]);body.add(mesh(new THREE.BoxGeometry(2.4,2.3,1.9),pl,[0,1.2,0]),mesh(new THREE.BoxGeometry(1.4,.9,1.4),fr,[0,-.1,0]),mesh(new THREE.BoxGeometry(1.1,.9,1.1),pl,[0,2.9,0]),mesh(new THREE.BoxGeometry(.9,.18,.1),glowM(A.col,2.4),[0,3,.58],false),mesh(new THREE.BoxGeometry(2.45,.3,1.95),glowM(A.col,1.2),[0,.9,0],false));
  const arms=[-1,1].map(s=>{const a=group(body,[s*1.6,2,0]);a.add(mesh(new THREE.BoxGeometry(.7,2.4,.7),pl,[0,-1.1,0]),mesh(new THREE.BoxGeometry(.6,.8,.9),fr,[0,-2.5,0]));return a});
  const legs=[-1,1].map(s=>{const h=group(ex,[s*.8,5,0]);h.add(mesh(new THREE.BoxGeometry(.8,2.6,.8),fr,[0,-1.3,0]));const k=group(h,[0,-2.6,0]);k.add(mesh(new THREE.BoxGeometry(.7,2.4,.7),pl,[0,-1.2,0]),mesh(new THREE.BoxGeometry(1.1,.4,1.6),fr,[0,-2.4,.3]));return{h,k}});
  st.add(mesh(new THREE.BoxGeometry(8,1.2,2),dk,[-12,1.8,19]));twScreen(st,A.col,6,2.4,[-12,4.2,19.6],PI);
  F.push({c:[-14,17.6],y:1.2,yaw:0,col:A.col,work:1},{c:[-10,17.6],y:1.2,yaw:0,col:A.col,work:1},{c:[20,14],y:1.2,yaw:-PI/2,col:A.col,work:1},{c:[-26,-1],y:1.2,yaw:PI/2,col:A.col,work:1});
  const dt0=group(st,[14,1.2,14]);[[-2,-2],[2,-2],[-2,2],[2,2]].forEach(([x,z])=>dt0.add(mesh(new THREE.BoxGeometry(.4,16,.4),dk,[x,8,z])));dt0.add(mesh(new THREE.BoxGeometry(4.8,.6,4.8),dk,[0,16,0]),mesh(new THREE.BoxGeometry(3,.4,3),std('#9aa2b2',{metalness:.6}),[0,.4,0]));
  const wt=mesh(new THREE.BoxGeometry(2.4,1.6,2.4),std('#ff7a52',{metalness:.4,roughness:.4}),[14,15,14]);g.add(wt);const dsp=twSprites(30,[-1.6,1.6,0,1.4,-1.6,1.6],'#ffd36b',.5,0);dsp.position.set(14,1.8,14);g.add(dsp);
  for(let k=0;k<5;k++){const r=group(st,[-22+k*4.4,1.2,16]);r.add(mesh(new THREE.BoxGeometry(.2,4.4,.2),dk,[-1.2,2.2,0]),mesh(new THREE.BoxGeometry(.2,4.4,.2),dk,[1.2,2.2,0]),mesh(new THREE.BoxGeometry(2.6,.2,.2),dk,[0,4.3,0]),
   mesh(new THREE.BoxGeometry(1.4,1.6,.8),std(k%2?'#c9cfdb':'#5fae8a',{metalness:.5,roughness:.35}),[0,2.9,0]),mesh(new THREE.SphereGeometry(.4,10,8),std('#c9cfdb',{metalness:.5}),[0,3.95,0]),mesh(new THREE.BoxGeometry(.5,1.4,.5),std('#3a4058'),[-.4,1.4,0]),mesh(new THREE.BoxGeometry(.5,1.4,.5),std('#3a4058'),[.4,1.4,0]))}
  return(dt,t)=>{{const c=(t%6)/6,f=c<.5?0:sstep(.5,.62,c);wt.position.y=c<.62?lerp(15,2.6,f*f):lerp(2.6,15,sstep(.7,1,c));const hit=c>.62&&c<.8;dsp.material.opacity=hit?1-(c-.62)/.18:0;dsp.scale.setScalar(1+(c-.62)*8)}
   const c=twCyc.tiro(t),n=Math.floor(t/3.4)%3,T=tg[n],u=sstep(0,.07,c);shot.visible=c<.075;shot.position.set(lerp(-19,23.2,u),4.4+Math.sin(u*PI)*.15,lerp(-7,T.position.z,u));
   flash.visible=c<.03;flash.scale.setScalar(1+c*40);tur.rotation.y=Math.atan2(-(T.position.z+7),48)*0.8;
   const hit=c>.07&&c<.3,hh=hit?1-(c-.07)/.23:0;tg.forEach((x,k)=>x.rotation.z=k===n?Math.sin(c*60)*hh*.5:0);sp.position.set(23.6,4.8,T.position.z);sp.material.opacity=hh;sp.scale.setScalar(1+(1-hh)*2.5);
   const W=t*.12,x=Math.sin(W)*18,dir=Math.cos(W)>=0?1:-1,ph=t*3.2;ex.position.x=x;ex.rotation.y=dir>0?PI/2:-PI/2;
   legs.forEach((L,k)=>{const s=Math.sin(ph+k*PI);L.h.rotation.x=s*.45;L.k.rotation.x=Math.max(0,-Math.sin(ph+k*PI+.6))*.8});arms.forEach((a,k)=>a.rotation.x=-Math.sin(ph+k*PI)*.3);body.position.y=5.2+Math.abs(Math.sin(ph))*.18}},

 'prova-voo':(g,st,A,M,w,F)=>{const dk=M.dk,cer=std('#f1ede4',{roughness:.4,metalness:.1,side:THREE.DoubleSide});cer.userData.noTx=1;
  st.add(mesh(new THREE.CylinderGeometry(11,11,26,40,1,true,0,PI).rotateZ(PI/2),cer,[-14,1.2,-6]));for(let k=0;k<5;k++)st.add(mesh(new THREE.TorusGeometry(11.2,.35,6,32,PI).rotateY(PI/2),M.gold,[-27+k*6.5,1.2,-6]));
  st.add(mesh(new THREE.CircleGeometry(11,32,0,PI).rotateY(PI/2),cer,[-27,1.2,-6]));
  st.add(mesh(new THREE.CylinderGeometry(7,7,.15,48),dk,[14,1.3,-4]),mesh(new THREE.TorusGeometry(6.4,.14,4,64).rotateX(PI/2),glowM(A.col,1.6),[14,1.4,-4],false),mesh(new THREE.TorusGeometry(3.2,.1,4,48).rotateX(PI/2),glowM(A.col,1.2),[14,1.4,-4],false));
  // protótipo estacionado no hangar
  const mk=(par)=>{const v=group(par);v.add(mesh(new THREE.SphereGeometry(1,20,14).scale(3.6,1.1,1.3),std('#f4f5f2',{metalness:.3,roughness:.35})),mesh(new THREE.SphereGeometry(.8,16,10,0,TAU,0,PI/2).scale(1.4,.8,1),M.glass,[1.9,.5,0],false),mesh(new THREE.BoxGeometry(1.6,.14,9),std('#dfe3ea',{metalness:.4}),[-.3,.1,0]),mesh(new THREE.BoxGeometry(.8,1.4,.1),std('#dfe3ea'),[-3.2,.8,0]));
   const ro=[[0,.3,4.6],[0,.3,-4.6],[-3.4,.4,1.6],[-3.4,.4,-1.6]].map(p=>{const r=group(v,p);r.add(mesh(new THREE.TorusGeometry(1.2,.14,6,24).rotateX(PI/2),dk),mesh(new THREE.TorusGeometry(1.22,.05,4,24).rotateX(PI/2),glowM(A.col,1.6),[0,.12,0],false));const b=mesh(new THREE.CircleGeometry(1.1,20).rotateX(-PI/2),addM('#ffffff',.25,{side:THREE.DoubleSide}),[0,.02,0],false);r.add(b);return{r,b}});return{v,ro}};
  const park=mk(st);park.v.position.set(-16,2.6,-6);
  const V2=mk(g);
  st.add(mesh(new THREE.CylinderGeometry(3,3,24,24,1,true).rotateZ(PI/2),M.glass,[10,6,13],false));[-2,22].forEach(x=>st.add(mesh(new THREE.BoxGeometry(.8,5,.8),dk,[x,3.5,13]),mesh(new THREE.TorusGeometry(3.05,.3,6,32).rotateY(PI/2),M.gold,[x,6,13],false)));
  st.add(mesh(new THREE.BoxGeometry(2.6,.12,5),std('#dfe3ea'),[10,6,13]));
  const nS=140,sg=new THREE.BufferGeometry(),sa=new Float32Array(nS*3),sd=[];for(let i=0;i<nS;i++){sd.push({x:rr(-2,22),y:rr(-2.4,2.4),z:rr(-2.4,2.4),v:rr(10,16)})}sg.setAttribute('position',new THREE.BufferAttribute(sa,3));
  const strk=new THREE.Points(sg,new THREE.PointsMaterial({color:'#e8f8ff',size:.35,transparent:true,opacity:.8,depthWrite:false}));strk.position.set(0,6,13);strk.frustumCulled=false;g.add(strk);
  F.push({c:[6,-14],y:1.2,yaw:PI/2,col:A.col,work:1},{c:[-6,-2],y:1.2,yaw:-PI/2,col:A.col,work:1},{c:[10,8.5],y:1.2,yaw:0,col:A.col,work:1},{c:[14,-4],y:1.2,r:9,a:0,s:.06,col:A.col});
  return(dt,t)=>{const c=twCyc.voo(t),P=twVooPos(c,V2.v);V2.ro.forEach(R=>{R.r.rotation.z=(1-P.lift)*-1.2;R.b.material.opacity=.08+P.spin*.3;R.b.rotation.y+=dt*30*P.spin});V2.v.rotation.z=(1-P.lift)*-.1;
   for(let i=0;i<nS;i++){const d=sd[i];d.x+=dt*d.v;if(d.x>22)d.x=-2;const near=Math.exp(-Math.pow((d.x-10)/2.2,2));sa[i*3]=d.x;sa[i*3+1]=d.y+Math.sign(d.y||1)*near*.9;sa[i*3+2]=d.z}sg.attributes.position.needsUpdate=true}},

 'prova-contencao':(g,st,A,M,w,F)=>{const dk=M.dk;
  st.add(mesh(new THREE.CircleGeometry(18,64).rotateX(-PI/2),std('#b8a27a',{roughness:1}),[0,1.25,0],false),mesh(new THREE.CylinderGeometry(18.2,18.2,3,64,1,true),std('#3a4050',{metalness:.4,roughness:.5,side:THREE.DoubleSide}),[0,2.7,0]),mesh(new THREE.TorusGeometry(18.3,.3,6,96).rotateX(PI/2),M.gold,[0,4.2,0],false));
  st.add(mesh(new THREE.RingGeometry(21,26.5,96).rotateX(-PI/2),std('#e2dccd',{side:THREE.DoubleSide}),[0,6,0]),mesh(new THREE.CylinderGeometry(21,21,2.4,96,1,true),M.glass,[0,7.2,0],false));
  for(let k=0;k<12;k++){const a=k/12*TAU;st.add(mesh(new THREE.CylinderGeometry(.4,.4,4.8,8),dk,[Math.cos(a)*24,3.6,Math.sin(a)*24]))}
  const U={uT:{value:0},uF:{value:0}};const dome=new THREE.Mesh(new THREE.SphereGeometry(18.6,48,24,0,TAU,0,PI/2),mzMat({uniforms:U,vertexShader:'varying vec3 vP;varying vec3 vN,vV;void main(){vP=position;vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
   fragmentShader:'uniform float uT,uF;varying vec3 vP,vN,vV;'+MZ_HEX+'void main(){vec3 n=normalize(vP);float ln=smoothstep(.4,.5,hexE(vec2(atan(n.z,n.x)*7.,n.y*9.)));float f=pow(1.-abs(dot(vN,vV)),2.);float sc=exp(-abs(n.y-fract(uT*.25))*18.);float a=(ln*(.18+uF*.8)+f*.25+sc*ln*.6)*(1.+uF);gl_FragColor=vec4(vec3(.35,1.,.75)*a,a);}'}));
  dome.position.y=1.25;g.add(dome);
  const nm='Chifre-Duplo',cr=fauna(nm,(EL.faunaOf&&EL.faunaOf(nm)?.c[1])||'#7a5a3a');cr.g.scale.setScalar(1.25);cr.g.position.y=1.25;g.add(cr.g);
  const beams=[0,1,2].map(k=>{const a=k/3*TAU+.5,p=group(g,[Math.cos(a)*23,7.5,Math.sin(a)*23]);p.add(mesh(new THREE.BoxGeometry(1,1,1.4),dk));const b=mesh(new THREE.ConeGeometry(1.6,1,16,1,true).translate(0,-.5,0).rotateX(-PI/2),addM(A.col,.07,{side:THREE.DoubleSide}),null,false);p.add(b);return{p,b}});
  for(let k=0;k<10;k++){const a=k/10*TAU+.2;F.push({c:[Math.cos(a)*22.6,Math.sin(a)*22.6],y:6,yaw:Math.atan2(-Math.cos(a),-Math.sin(a)),col:A.col,work:1})}
  return(dt,t)=>{U.uT.value=t;const c=twCyc.arena(t),walk=c<.62,a=t*.28;if(walk){cr.g.position.set(Math.cos(a)*8,1.25,Math.sin(a)*8);cr.g.rotation.y=-a-PI/2}else cr.g.rotation.y+=Math.sin(t*2)*dt*.3;
   cr.anim(t,walk);U.uF.value=!walk?Math.max(0,Math.sin((c-.62)/.38*PI*3))*.8:0;const tp=V(0,0,0);cr.g.getWorldPosition(tp);
   beams.forEach(B=>{B.p.lookAt(tp.x,tp.y+2,tp.z);const L=B.p.getWorldPosition(V(0,0,0)).distanceTo(tp);B.b.scale.set(1,1,L)})}},

 'prova-estufa':(g,st,A,M,w,F)=>{const dk=M.dk;
  st.add(mesh(new THREE.CylinderGeometry(11,11,40,40,1,true,0,PI).rotateZ(PI/2),M.glass,[0,1.2,-6],false));for(let k=0;k<9;k++)st.add(mesh(new THREE.TorusGeometry(11.1,.22,6,32,PI).rotateY(PI/2),M.gold,[-20+k*5,1.2,-6],false));
  [-20,20].forEach(x=>st.add(mesh(new THREE.CircleGeometry(11,32,0,PI).rotateY(PI/2),M.glass,[x,1.2,-6],false)));
  const rows=[-12,-8,-4,0];rows.forEach(z=>st.add(mesh(new THREE.BoxGeometry(36,.7,2),std('#6a4a32',{roughness:1}),[0,1.55,z])));
  const pg=flG('twBroto',()=>flMerge([[flLimb([[0,0,0],[.05,.6,0],[0,1.2,0]],.08,.05,5,4,flCol('#3f8a3a','#5aa04a'))],[flBlob(.55,1,.25,.7),'#5fae4f',flMx([0,1.2,0])],[flBlob(.4,1,.25,.7),'#7fcf5a',flMx([.3,.8,.2])],[flBlob(.35,1,.25,.7),'#4f9a4a',flMx([-.3,.7,-.2])],[flBlob(.18,0,0),'#ff9a4a',flMx([.1,1.6,.1])]]));
  const NP=rows.length*16,pm=flMat({bend:.3,ds:1}),plants=new THREE.InstancedMesh(pg,pm,NP);plants.frustumCulled=false;const PD=[];rows.forEach((z,r)=>{for(let k=0;k<16;k++)PD.push({x:-16.5+k*2.2,z,sc:rr(.85,1.15)})});PD.forEach((p,i)=>plants.setColorAt(i,C('#ffffff')));g.add(plants);
  const gan=group(g,[0,1.2,-6]);gan.add(mesh(new THREE.BoxGeometry(.6,6,.6),dk,[0,3,-9]),mesh(new THREE.BoxGeometry(.6,6,.6),dk,[0,3,4]),mesh(new THREE.BoxGeometry(.8,.8,14),std('#ffcf3a',{metalness:.3}),[0,6,-2.5]),mesh(new THREE.BoxGeometry(.2,.1,13),glowM('#ff5a5a',3),[0,1.4,-2.5],false));
  const plots=[[-14,14,'#8fe36b'],[-7,14,'#ffd36b'],[0,14,'#c9a7ff'],[7,14,'#ff9ad0'],[14,14,'#7fd8ff']];plots.forEach(([x,z,c])=>{st.add(mesh(new THREE.BoxGeometry(6,.5,7),std('#5a3e2a',{roughness:1}),[x,1.45,z]));
   g.add(flInst(flG('twMuda',()=>flMerge(flGrass(5,.9,'#3f7a3a','#9acb6a'))),flMat({bend:.3,ds:1}),24,q=>{q.position.set(x+rr(-2.6,2.6),1.7,z+rr(-3,3));q.scale.setScalar(rr(.8,1.3));return c}))});
  const mist=twSprites(90,[-20,20,1.6,8,-16,4],'#e8fbff',.5,.35);g.add(mist);
  F.push({c:[-6,-2],y:1.2,yaw:0,col:A.col,work:1},{c:[8,-10],y:1.2,yaw:PI/2,col:A.col,work:1},{c:[0,20],y:1.2,yaw:PI,col:A.col,work:1},{c:[-10,20],y:1.2,yaw:PI,col:A.col,work:1});
  const q=new THREE.Object3D();
  return(dt,t)=>{const per=26,xh=-18+36*((t/per)%1);gan.position.x=xh;PD.forEach((p,i)=>{let d=(xh-p.x)/36;d=d-Math.floor(d);const s=d<.02?1-d/.02*.92:.08+sstep(.04,.85,d)*.92;q.position.set(p.x,1.9,p.z);q.rotation.set(0,i*1.7,0);q.scale.setScalar(p.sc*s);q.updateMatrix();plants.setMatrixAt(i,q.matrix)});plants.instanceMatrix.needsUpdate=true;
   mist.position.y=Math.sin(t*.5)*.3}},

 'prova-doca':(g,st,A,M,w,F)=>{const dk=M.dk,rim=std('#cfc8b8',{roughness:.8});
  [[0,-19,44,2],[0,7,44,2],[-21,-6,2,26],[21,-6,2,26]].forEach(([x,z,sx,sz])=>st.add(mesh(new THREE.BoxGeometry(sx,2.2,sz),rim,[x,2.3,z])));
  st.add(mesh(new THREE.BoxGeometry(40,.2,24),std('#0a2a3a'),[0,.8,-6],false));const wm=waterMat('#1f7ab0',{opacity:.86});w.water.push(wm);const wa=mesh(new THREE.PlaneGeometry(40,24,1,1).rotateX(-PI/2),wm,[0,2.9,-6],false);g.add(wa);
  const sub=group(g);sub.add(mesh(new THREE.CylinderGeometry(1.2,1.2,5,20).rotateZ(PI/2),std('#ffcf3a',{metalness:.3,roughness:.4})),mesh(new THREE.SphereGeometry(1.2,16,12),std('#ffcf3a',{metalness:.3,roughness:.4}),[2.5,0,0]),mesh(new THREE.SphereGeometry(1.2,16,12),std('#ffcf3a',{metalness:.3,roughness:.4}),[-2.5,0,0]),
   mesh(new THREE.BoxGeometry(1.6,1.2,.3),std('#e8e8e8'),[0,1.3,0]),mesh(new THREE.SphereGeometry(.6,12,10),glowM('#bff4ff',1.6),[3.3,.2,0],false),mesh(new THREE.CylinderGeometry(.4,.7,.6,10).rotateZ(PI/2),dk,[-3.9,0,0]));
  const bub=twSprites(50,[-1,1,0,4,-1,1],'#dffcff',.45,.7);g.add(bub);
  const pads=[0,1,2,3,4].map(k=>{const b=mesh(new THREE.BoxGeometry(1.2,2.4,4.2),dk,[-19,2.8,-15+k*4.4]);g.add(b);return b});
  st.add(mesh(new THREE.BoxGeometry(2,16,2),std('#ffcf3a',{metalness:.3}),[18,8.6,14]));const arm=group(g,[18,16.6,14]);arm.add(mesh(new THREE.BoxGeometry(18,1,1.2),std('#ffcf3a',{metalness:.3}),[-6,0,0]),mesh(new THREE.CylinderGeometry(.05,.05,10,4),dk,[-13,-5,0]),mesh(new THREE.SphereGeometry(.8,12,10),std('#e8e8e8',{metalness:.5}),[-13,-10,0]));
  const sonar=[0,1,2].map(k=>{const r=mesh(new THREE.RingGeometry(.9,1.05,48).rotateX(-PI/2),addM('#7fd8ff',.6,{side:THREE.DoubleSide}),[0,3,-6],false);g.add(r);return r});
  F.push({c:[-6,9],y:3.4,yaw:PI,col:A.col,work:1},{c:[4,9],y:3.4,yaw:PI,col:A.col,work:1},{c:[14,14],y:1.2,yaw:-PI/2,col:A.col,work:1});
  return(dt,t)=>{const c=(t%24)/24,x=-13+26*sstep(.1,.9,c)*(c<.5?1:1),dive=sstep(.12,.28,c)*(1-sstep(.72,.88,c));const xx=c<.5?lerp(-13,13,sstep(.1,.45,c)):lerp(13,-13,sstep(.55,.9,c));
   sub.position.set(xx,3-dive*4.2,-6+Math.sin(c*TAU)*4);sub.rotation.y=c<.5?0:PI;sub.rotation.z=(c<.5?1:-1)*(sstep(.1,.2,c)-sstep(.72,.82,c))*-.15;bub.position.set(xx,1,-6+Math.sin(c*TAU)*4);bub.material.opacity=dive*.7;
   pads.forEach((p,k)=>p.position.x=-19+Math.sin(t*1.6+k*.6)*.8);arm.rotation.y=Math.sin(t*.15)*.7;
   sonar.forEach((r,k)=>{const u=(t*.3+k/3)%1;r.position.set(xx,3,sub.position.z);r.scale.setScalar(1+u*8);r.material.opacity=(1-u)*.5*dive})}},

 'raiz-mae':(g,st,A,M,w,F)=>{const dk=M.dk;
  const hm=std('#2a3044',{metalness:.5,roughness:.35});st.add(mesh(new THREE.CylinderGeometry(15,16,8,6),hm,[0,5.2,0]),mesh(new THREE.CylinderGeometry(14,15,.8,6),dk,[0,9.6,0]));const wm=winMat('#2a3a52','#7fd8ff',1.6);w.win.push(wm);st.add(mesh(new THREE.CylinderGeometry(15.25,15.25,1.4,6,1,true),wm,[0,6,0],false));
  for(let k=0;k<6;k++){const a=k/6*TAU+PI/6;st.add(mesh(new THREE.BoxGeometry(1.8,11,1.8),dk,[Math.cos(a)*19,6.7,Math.sin(a)*19]),mesh(new THREE.BoxGeometry(.2,9,1.85),glowM(A.col,1.4),[Math.cos(a)*19,6.7,Math.sin(a)*19],false))}
  [[-10,-22],[0,-24],[10,-22]].forEach(([x,z])=>st.add(mesh(new THREE.CylinderGeometry(2.4,3.2,13,16,1,true),std('#e2dccd',{side:THREE.DoubleSide}),[x,7.7,z])));
  const mist=twSprites(70,[-12,12,14,26,-26,-18],'#eef8ff',1,.3);g.add(mist);
  const U={uT:{value:0}};const dome=new THREE.Mesh(new THREE.SphereGeometry(12,40,20,0,TAU,0,PI/2),mzMat({uniforms:U,vertexShader:'varying vec3 vP,vN,vV;void main(){vP=position;vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
   fragmentShader:'uniform float uT;varying vec3 vP,vN,vV;'+MZ_HEX+'void main(){vec3 n=normalize(vP);float ln=smoothstep(.42,.5,hexE(vec2(atan(n.z,n.x)*6.,n.y*8.)));float f=pow(1.-abs(dot(vN,vV)),2.2);float a=ln*.16+f*.3;gl_FragColor=vec4(vec3(.4,.85,1.)*a,a);}'}));dome.position.y=10;g.add(dome);
  const seg=[],dd=[],tips=[];for(let j=0;j<6;j++)tips.push({x:0,z:0,a:j/6*TAU,d:0});let n=0;while(tips.length&&n<500){const T=tips.shift(),L=rr(.8,1.6),a=T.a+rr(-.5,.5),x=T.x+Math.cos(a)*L,z=T.z+Math.sin(a)*L;if(Math.hypot(x,z)>11)continue;seg.push(T.x,10.15,T.z,x,10.15,z);dd.push(T.d,T.d+L);n++;tips.push({x,z,a,d:T.d+L});if(rnd()<.3)tips.push({x,z,a:a+rr(-1.2,1.2),d:T.d+L})}
  const hg=new THREE.BufferGeometry();hg.setAttribute('position',new THREE.Float32BufferAttribute(seg,3));hg.setAttribute('d',new THREE.Float32BufferAttribute(dd,1));
  g.add(new THREE.LineSegments(hg,mzMat({uniforms:U,vertexShader:'attribute float d;varying float vD;void main(){vD=d;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float uT;varying float vD;void main(){float p=pow(fract(vD*.12-uT*.5),10.);float a=.35+p*2.;gl_FragColor=vec4(vec3(.35,.85,1.)*a,1.);}'})));
  const mt=group(g,[0,10,0]);LABS.forEach(([,,c],k)=>{const r=mesh(new THREE.TorusGeometry(1.6-k*.1,.06,4,32).rotateX(PI/2),glowM(c,2.2),[0,1+k*1.1,0],false);mt.add(r)});mt.add(mesh(new THREE.CylinderGeometry(.18,.18,12,6,1,true),addM('#ff9ae8',.5),[0,6,0],false));
  const av=pts(40,()=>[rr(-9,9),10.6,rr(-9,9),any(['#7fd8ff','#ff9ad0','#ffd36b','#8fe36b'])],.6,{opacity:.95});g.add(av);const avd=[...Array(40)].map(()=>({a:rnd()*TAU,r:rr(2,10),s:rr(.1,.3)*(rnd()<.5?-1:1)}));
  F.push({c:[-6,17.5],y:1.2,yaw:PI,col:A.col,work:1},{c:[6,17.5],y:1.2,yaw:PI,col:A.col,work:1},{c:[0,0],y:1.2,r:22,a:1,s:.04,col:A.col});
  return(dt,t)=>{U.uT.value=t;mt.rotation.y+=dt*.4;const p=av.geometry.attributes.position;avd.forEach((d,i)=>{const a=d.a+t*d.s;p.setXYZ(i,Math.cos(a)*d.r,10.6+Math.sin(t*2+i)*.1,Math.sin(a)*d.r)});p.needsUpdate=true;mist.position.y=Math.sin(t*.4)*.5}}
};

/* monta o campus inteiro dentro da cena da Torre */
function twCampus(w,s,F,M){const ups=[];
 // anel viário, caminhos e raízes-passarela até cada prédio
 const road=std('#d8d2c4',{roughness:.9});road.userData.noTx=1;const rd=mesh(new THREE.RingGeometry(113,123,160).rotateX(-PI/2),road,[0,.07,0],false);rd.receiveShadow=true;s.add(rd);
 const rs=group(s);rs.add(mesh(new THREE.TorusGeometry(113,.12,4,200).rotateX(PI/2),glowM('#7fd8ff',.9),[0,.12,0],false),mesh(new THREE.TorusGeometry(123,.12,4,200).rotateX(PI/2),glowM('#7fd8ff',.9),[0,.12,0],false));
 TW_ANX.forEach(A=>{const c=Math.cos(A.a),sn=Math.sin(A.a);const p=mesh(new THREE.BoxGeometry(8,.1,TWC_R-34-90),road,[c*((TWC_R-34+90)/2),.09,sn*((TWC_R-34+90)/2)],false);p.rotation.y=-A.a+PI/2;rs.add(p);
  const P=[[16,15],[34,12.5],[60,11],[90,10],[118,9],[132,6],[139,1.6]].map(([r,y])=>[c*r,y,sn*r]);rs.add(twTube(P,1.5,M.cer,60,false,10));
  const cab=P.map(([x,y,z])=>[x,y-1.45,z]);rs.add(twTube(cab,.35,glowM(A.col,1.3),60,false,5));
  const RY=[[16,15],[34,12.5],[60,11],[90,10],[118,9],[132,6],[139,1.6]],ryAt=r=>{for(let i=0;i<RY.length-1;i++)if(r<=RY[i+1][0])return lerp(RY[i][1],RY[i+1][1],(r-RY[i][0])/(RY[i+1][0]-RY[i][0]));return 1};[48,76,104,128].forEach(r=>{const y=ryAt(r)-1.2;rs.add(mesh(new THREE.CylinderGeometry(.9,1.4,y,10),M.cer2,[c*r,y/2,sn*r]))})});
 twBake(rs);
 // os prédios
 TW_ANX.forEach(A=>{const g=group(s,[A.x,0,A.z]);g.lookAt(0,0,0);const st=group(g);twPad(st,A.col,M);twHall(st,A.col,M,w);
  const up=TW_BUILD[A.id](g,st,A,M,w,F.__tmp=[]);
  const sg=neonSign(A.name,A.col,15);sg.position.set(0,17,30.5);g.add(sg);
  twBake(st);pick(w,g,A.id);
  // gente: converte posições locais para o mundo
  g.updateMatrixWorld(true);const ry=Math.atan2(-A.x,-A.z);F.__tmp.forEach(p=>{const v=g.localToWorld(V(p.c[0],0,p.c[1]));const q={...p,c:[v.x,v.z]};if(p.yaw!=null)q.yaw=p.yaw+ry;if(p.r){q.c=[v.x,v.z]}F.push(q)});delete F.__tmp;
  hot(w,{id:A.id,name:A.name,at:anchor(g,0,8,0),cam:[Math.cos(A.a)*58-Math.sin(A.a)*26,34,Math.sin(A.a)*58+Math.cos(A.a)*26],info:TW_INFO[A.id]});ups.push(up)});
 // Forja de Luz Sólida, no pódio ao lado da Câmara de Imersão
 {const fg=group(s,TW_FORJA);const st=group(fg);st.add(mesh(new THREE.CylinderGeometry(5.6,6,.5,40),M.dk,[0,.25,0]),mesh(new THREE.TorusGeometry(5.6,.1,4,64).rotateX(PI/2),glowM('#7fd8ff',1.6),[0,.52,0],false));
  const em=[];for(let k=0;k<6;k++){const a=k/6*TAU;st.add(mesh(new THREE.CylinderGeometry(.22,.32,5,8),M.met,[Math.cos(a)*5.1,2.5,Math.sin(a)*5.1]));const tip=mesh(new THREE.OctahedronGeometry(.4,0),glowM('#7fd8ff',2),[Math.cos(a)*5.1,5.3,Math.sin(a)*5.1],false);fg.add(tip);em.push(tip)}
  twBake(st);const VX=twVoxels('Rei-Casca',6.2,.4),N=VX.v.length;const vm=new THREE.MeshStandardMaterial({color:'#bff4ff',emissive:'#38b8ff',emissiveIntensity:.45,transparent:true,opacity:.75,roughness:.2,metalness:.1});vm.userData.noTx=1;
  const vx=new THREE.InstancedMesh(new THREE.BoxGeometry(VX.cell*.9,VX.cell*.9,VX.cell*.9),vm,N);vx.frustumCulled=false;for(let i=0;i<N;i++)vx.setColorAt(i,C('#ffffff'));fg.add(vx);
  const edge=new THREE.InstancedMesh(new THREE.BoxGeometry(VX.cell*.98,VX.cell*.98,VX.cell*.98),new THREE.MeshBasicMaterial({color:'#7fd8ff',wireframe:true,transparent:true,opacity:.35}),N);edge.frustumCulled=false;fg.add(edge);
  const beams=em.map(e=>{const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3));const l=new THREE.LineSegments(gg,new THREE.LineBasicMaterial({color:'#bff4ff',transparent:true,opacity:.7,blending:THREE.AdditiveBlending}));l.frustumCulled=false;fg.add(l);return{l,e}});
  const src=VX.v.map((p,i)=>em[i%6].position);const q=new THREE.Object3D();
  pick(w,fg,'luz-solida');hot(w,{id:'luz-solida',name:'Forja de Luz Sólida',at:anchor(fg,0,4,0),cam:[8,22,24],info:TW_INFO['luz-solida']});
  F.push({c:[TW_FORJA[0]+7,TW_FORJA[2]+4],y:4,yaw:Math.atan2(-7,-4),col:'#7fd8ff',work:1},{c:[TW_FORJA[0]-2,TW_FORJA[2]+7.5],y:4,yaw:Math.atan2(2,-7.5),col:'#7fd8ff',work:1});
  ups.push((dt,t)=>{const c=twCyc.forja(t);let last=-1;for(let i=0;i<N;i++){const P=VX.v[i],u=i/N;let k=0,x=P[0],y=P[1]+.55,z=P[2];
    if(c<.5){const p=clamp((c-u*.42)/.06,0,1);k=p;const e=sstep(0,1,p),S=src[i];x=lerp(S.x,x,e);y=lerp(S.y,y,e)+Math.sin(p*PI)*1.2;z=lerp(S.z,z,e);if(p>0&&p<1)last=i}
    else if(c<.78){k=1}else{const p=clamp((c-.78-(1-u)*.16)/.06,0,1);k=1-p;y+=p*3}
    q.position.set(x,y,z);q.rotation.set(0,0,0);q.scale.setScalar(Math.max(.001,k));q.updateMatrix();vx.setMatrixAt(i,q.matrix);edge.setMatrixAt(i,q.matrix)}
   vx.instanceMatrix.needsUpdate=edge.instanceMatrix.needsUpdate=true;vm.emissiveIntensity=c>.5&&c<.78?.5+Math.sin(t*9)*.12:.6;vm.opacity=c>.5&&c<.78?.92:.75;
   beams.forEach((B,k)=>{const on=c<.5&&last>=0;B.l.visible=on;if(!on)return;const p=B.l.geometry.attributes.position,v=VX.v[Math.max(0,last-k*3)]||VX.v[0];p.setXYZ(0,B.e.position.x,B.e.position.y,B.e.position.z);p.setXYZ(1,v[0],v[1]+.55,v[2]);p.needsUpdate=true});
   em.forEach(e=>e.material.emissiveIntensity=c<.5?2.6+Math.random()*1.5:1.2)})}
 w.campusUp=(dt,t)=>{for(const f of ups)f(dt,t)}}

/* passeio pelos campos de prova */
function twTourCampus(w){return TW_ANX.map(A=>({p:[A.x+Math.cos(A.a)*58-Math.sin(A.a)*26,34,A.z+Math.sin(A.a)*58+Math.cos(A.a)*26],t:[A.x,8,A.z],d:2.4,wait:2800,f:()=>showInfo(TW_INFO[A.id])}))}

/* ================= O MICÉLIO VIVO =================
 O plano de dados espelha a Torre (os mesmos andares, os mesmos campos de prova, no mesmo instante),
 sente os veios de Elisita da ilha e pulsa com o Coração Cristalino lá embaixo. */
const MZ_STONES=[[-38,26],[52,-18],[-20,-62],[70,48],[-74,-20],[12,76],[30,-78]];
const MZ_SH='uniform vec4 uS[7];uniform float uA;uniform vec3 uR;float stoneF(vec2 p){float f=0.;for(int i=0;i<7;i++){float d=length(p-uS[i].xy);f+=uS[i].w*exp(-d/uS[i].z);}return f;}'+
 'uniform vec4 uW[8];vec3 ripV(vec2 p){vec3 r=vec3(0.);for(int i=0;i<8;i++){vec4 q=uW[i];float t=uT-q.z;if(t>0.&&t<7.){vec2 dv=p-q.xy;float d=length(dv)+.001;float fr=t*24.;float w=q.w*sin(.55*d-9.*t)*exp(-t*.5)*smoothstep(fr+3.,fr-3.,d)*exp(-max(0.,fr-d)*.035)/(1.+d*.02);r+=vec3(dv/d*w,abs(w));}}return r;}';
const MZ_INFO={
 torreDados:{t:'A Torre no Micélio',sub:'Um espelho vivo da Torre',cat:'Micélio',body:'<p>Do lado de cá, a Torre de Pesquisa aparece como é: o tronco, as sete folhas-laboratório e a coroa, só que feitos de dados. Cada folha brilha conforme o que o laboratório produz agora, e os pacotes que descem pelo tronco são os resultados indo para as Raízes.</p><p>Em volta, os campos de prova giram como satélites. Quando o Reator descarrega, quando o protótipo decola ou quando a criatura da Arena reage, o Micélio mostra no mesmo segundo.</p>',rel:['torre','elisita']},
 pedras:{t:'Veios de Elisita',sub:'As pedras que a rede sente',cat:'Micélio',body:'<p>As pedras únicas da ilha aparecem no Micélio como focos de energia anômala. Perto delas a grade dobra, as curvas de nível tremem e as Hifas brilham mais.</p><p>A rede usa a Elisita como antena e como memória. Por isso sente cada oscilação dos veios, e por isso a ilha consegue guardar dados que nenhum servidor de fora guardaria.</p>',rel:['elisita','micelio']},
 coracao:{t:'O Coração, visto em dados',sub:'O pulso que vem de baixo',cat:'Micélio',body:'<p>Muito abaixo das Raízes, o Micélio enxerga o Coração Cristalino de Érebo como um pulso. Cada batida sobe pelas Lanças de Luz até os veios de Elisita da superfície e corre pela rede inteira.</p><p>Nas batidas fortes a grade ondula, os glifos sobem mais rápido e o Bosque inteiro sente. Os técnicos da Torre chamam isso de maré anômala e ajustam os testes por ela.</p>',rel:['erebo','elisita','micelio']},
 forjaM:{t:'Forja do Micélio',sub:'Onde um modelo vira coisa',cat:'Micélio',body:'<p>Aqui um modelo é montado em cubos de dados e enviado pela coluna de luz para a Forja de Luz Sólida, no pódio da Torre. Lá ele fica sólido por alguns segundos, ao mesmo tempo em que continua existindo aqui.</p><p>É o primeiro passo para o Micélio deixar de ser só um lugar para onde se vai e passar a ser um lugar de onde as coisas vêm.</p>',rel:['micelio','torre']}
};
function mzLineMat(U,col,sp=.12,sc=.5){return mzMat({uniforms:Object.assign({uC:{value:C(col)}},U),vertexShader:'attribute float d;varying float vD;void main(){vD=d;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform float uT;uniform vec3 uC;varying float vD;void main(){float p=pow(fract(vD*'+sp.toFixed(3)+'-uT*'+sc.toFixed(3)+'),12.);float a=.25+p*2.4;gl_FragColor=vec4(uC*a,1.);}'})}
function mzLines(P,U,col,sp,sc){const pos=[],dd=[];P.forEach(seg=>{let d=0;for(let i=0;i<seg.length-1;i++){const a=seg[i],b=seg[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);pos.push(...a,...b);dd.push(d,d+L);d+=L}});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('d',new THREE.Float32BufferAttribute(dd,1));const l=new THREE.LineSegments(g,mzLineMat(U,col,sp,sc));l.frustumCulled=false;return l}

function mzLive(w,s,U){const ups=[],h0=mzIsl(0,0),SC=.5,g=group(s,[0,h0,0]);
 ups.push(mzTouch(w,s,U));
 // ---- a Torre como dados ----
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(6.5,6.5,86,32,1,true),mzMat({uniforms:U,vertexShader:'varying vec3 vP,vN,vV;void main(){vP=position;vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform float uT;varying vec3 vP,vN,vV;'+MZ_HEX+'void main(){float ln=smoothstep(.4,.5,hexE(vec2(atan(vP.z,vP.x)*6.,vP.y*.45)));float f=pow(1.-abs(dot(vN,vV)),2.);float up=pow(fract(vP.y*.02-uT*.25),8.);float a=ln*(.12+up*.9)+f*.18;gl_FragColor=vec4(mix(vec3(.4,.85,1.),vec3(1.,.55,.9),up)*a,a);}'}));trunk.position.y=43;g.add(trunk);
 g.add(mesh(new THREE.CylinderGeometry(.9,.9,140,12,1,true),addM('#ff9ae8',.35,{side:THREE.DoubleSide}),[0,70,0],false));const nd=mesh(new THREE.OctahedronGeometry(3,0),glowM('#ff7ad9',2.6),[0,2.5,0],false);nd.scale.y=1.6;g.add(nd);w.tNode=nd;
 const leafPts=twLeaf(12,60,27).getPoints(60).map(p=>[p.x*SC,-p.y*SC]);const bars=new THREE.InstancedMesh(new THREE.BoxGeometry(.7,1,.7).translate(0,.5,0),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false}),7*6);bars.frustumCulled=false;g.add(bars);
 const leaves=LABS.slice(0,7).map(([id,name,col],k)=>{const a=-PI/2+(k+1)*2.39996,y=(28+k*20)*SC,lg=group(g,[0,y,0]);lg.rotation.y=a;
  const lp=leafPts.map(p=>V(p[0],0,p[1]));lp.push(lp[0].clone());lg.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(lp),new THREE.LineBasicMaterial({color:col,transparent:true,blending:THREE.AdditiveBlending})));
  const sh=new THREE.Shape(leafPts.map(p=>new THREE.Vector2(p[0],-p[1])));const fg=new THREE.ShapeGeometry(sh);fg.rotateX(-PI/2);const fill=new THREE.Mesh(fg,addM(col,.1,{side:THREE.DoubleSide}));lg.add(fill);
  for(let j=0;j<6;j++)bars.setColorAt(k*6+j,C(col));return{a,y,col,lg,fill,k}});
 const crown=mesh(new THREE.TorusGeometry(12,.25,6,64).rotateX(PI/2),glowM(LABS[7][2],2),[0,85,0],false);g.add(crown);
 // pacotes descendo: folha → tronco → Raízes
 const NP=7*30,pp=new Float32Array(NP*3),pc=new Float32Array(NP*3),pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pp,3));pg.setAttribute('color',new THREE.BufferAttribute(pc,3));
 const pk=[];for(let i=0;i<NP;i++){const k=i%7,c=C(LABS[k][2]);pc.set([c.r,c.g,c.b],i*3);pk.push({k,u:rnd(),sp:rr(.06,.1)})}
 const pkP=new THREE.Points(pg,new THREE.PointsMaterial({size:1.6,vertexColors:true,transparent:true,opacity:.95,blending:THREE.AdditiveBlending,depthWrite:false}));pkP.frustumCulled=false;g.add(pkP);
 const yR=-70-h0;
 // os campos de prova como satélites, sincronizados com a Torre
 const sats=TW_ANX.map(A=>{const p=[Math.cos(A.a)*44,46,Math.sin(A.a)*44],sg=group(g,p);sg.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.CylinderGeometry(5,5,3.4,6)),new THREE.LineBasicMaterial({color:A.col,transparent:true,blending:THREE.AdditiveBlending})));
  sg.add(mesh(new THREE.CylinderGeometry(4.9,4.9,3.3,6),addM(A.col,.06),null,false));const lb=neonSign(A.name,A.col,9);lb.position.y=7;sg.add(lb);
  g.add(mzLines([[[p[0]*.15,p[1]-14,p[2]*.15],[p[0]*.6,p[1]-4,p[2]*.6],p]],U,A.col,.15,.6));return{A,sg,p}});
 const S={};sats.forEach(x=>S[x.A.id]=x);
 {const R=S['prova-reator'],sp=pts(220,()=>{const v=V(rnd()-.5,rnd()-.5,rnd()-.5).normalize().multiplyScalar(2.6);return[v.x,v.y,v.z,rnd()<.7?'#ff9ae8':'#ffffff']},.7,{opacity:.95});R.sg.add(sp);R.fx=(c)=>{sp.scale.setScalar(.6+c.ch*.8+c.fl*.8);sp.rotation.y+=.02+c.ch*.1}}
 {const R=S['prova-arsenal'],st=mesh(new THREE.BoxGeometry(5,.15,.15),glowM('#ffb36b',3),null,false);R.sg.add(st);R.fx=(t)=>{const c=twCyc.tiro(t);st.visible=c<.12;st.position.x=lerp(-5,5,c/.12)}}
 {const R=S['prova-voo'],tr=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([...Array(64)].map((_,i)=>{const th=i/64*TAU;return V(-4+4*Math.cos(th),0,4*Math.sin(th))})),new THREE.LineBasicMaterial({color:'#ffd36b',transparent:true,opacity:.6,blending:THREE.AdditiveBlending}));tr.position.y=2;R.sg.add(tr);
  const dot=mesh(new THREE.OctahedronGeometry(.6,0),glowM('#fff3c8',3),null,false);R.sg.add(dot);R.fx=(t)=>{const P=twVooPos(twCyc.voo(t));dot.position.set((P.x-14)/55*4,P.y/34*2.4-.4,(P.z+4)/55*4)}}
 {const R=S['prova-contencao'];const cr=fauna('Chifre-Duplo','#ffffff');cr.g.updateMatrixWorld(true);const P=[];const v=new THREE.Vector3();cr.g.traverse(o=>{if(!o.isMesh||!o.geometry.attributes.position)return;const p=o.geometry.attributes.position,st=Math.max(1,Math.floor(p.count/160));for(let i=0;i<p.count;i+=st){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);P.push([v.x,v.y,v.z])}});
  const cp=pts(P.length,i=>[P[i][0]*.4,P[i][1]*.4-1.4,P[i][2]*.4,rnd()<.85?'#8fffd8':'#ffffff'],.35,{opacity:.9});R.sg.add(cp);R.fx=(t)=>{const c=twCyc.arena(t);cp.rotation.y=c<.62?-t*.28:cp.rotation.y;cp.material.opacity=c>.62&&Math.random()<.2?.3:.9}}
 {const R=S['prova-estufa'],bs=[...Array(6)].map((_,i)=>{const b=mesh(new THREE.BoxGeometry(.6,1,.6).translate(0,.5,0),glowM('#8fe36b',2),[-3+i*1.2,-1.6,0],false);R.sg.add(b);return b});R.fx=(t)=>{const xh=((t/26)%1);bs.forEach((b,i)=>{let d=xh-i/6;d-=Math.floor(d);b.scale.y=.1+sstep(.04,.85,d)*3})}}
 {const R=S['prova-doca'],rs=[0,1,2].map(k=>{const r=mesh(new THREE.RingGeometry(.9,1,40).rotateX(-PI/2),addM('#7fd8ff',.7,{side:THREE.DoubleSide}),[0,-1.5,0],false);R.sg.add(r);return r});R.fx=(t)=>rs.forEach((r,k)=>{const u=(t*.3+k/3)%1;r.scale.setScalar(1+u*4);r.material.opacity=(1-u)*.7})}
 {const R=S['raiz-mae'],co=mesh(new THREE.OctahedronGeometry(1.6,0),glowM('#7fd8ff',3),null,false);R.sg.add(co);g.add(mzLines([[R.p,[R.p[0]*.5,0,R.p[2]*.5],[0,yR*.5,0],[0,yR,0]]],U,'#7fd8ff',.08,.5));R.fx=(t)=>{co.rotation.y=t;co.scale.setScalar(1+Math.sin(t*3)*.15)}}
 pick(w,g,'torreDados');hot(w,{id:'torreDados',name:'A Torre no Micélio',at:anchor(g,0,64,0),cam:[44,12,70],info:MZ_INFO.torreDados});
 ups.push((dt,t)=>{const R=twCyc.reator(t);const q=new THREE.Object3D();
  leaves.forEach((L,k)=>{const act=.5+.5*Math.sin(t*(.6+k*.13)+k*2);L.fill.material.opacity=.06+act*.12;for(let j=0;j<6;j++){const lx=(16+j*2.6),lz=((j%2)?1.6:-1.6);const x=lx*Math.cos(L.a)+lz*Math.sin(L.a),z=-lx*Math.sin(L.a)+lz*Math.cos(L.a);q.position.set(x,L.y,z);q.scale.set(1,.4+act*4*(.5+.5*Math.sin(t*3+j*1.3+k)),1);q.updateMatrix();bars.setMatrixAt(k*6+j,q.matrix)}});bars.instanceMatrix.needsUpdate=true;
  pk.forEach((P,i)=>{P.u+=dt*P.sp;if(P.u>1)P.u-=1;const L=leaves[P.k],u=P.u;let x,y,z;const tip=30,ca=Math.cos(L.a),sa=Math.sin(L.a);
   if(u<.3){const r=lerp(tip,6.5,u/.3);x=r*ca;z=-r*sa;y=L.y+.3}else if(u<.7){const v=(u-.3)/.4;x=6.5*ca*(1-v*.8);z=-6.5*sa*(1-v*.8);y=lerp(L.y,0,v)}else{const v=(u-.7)/.3;x=1.3*ca*(1-v);z=-1.3*sa*(1-v);y=lerp(0,yR,v)}pp[i*3]=x;pp[i*3+1]=y;pp[i*3+2]=z});pg.attributes.position.needsUpdate=true;
  sats.forEach(x=>{x.sg.rotation.y+=dt*.2;if(x.fx)x.fx(x.A.id==='prova-reator'?R:t)});crown.rotation.z+=dt*.3;
  // onda do Reator: nasce sob o satélite e corre pela grade
  const rp=S['prova-reator'].p;U.uR.value.set(rp[0],rp[2],R.fl>0?(1-R.fl)*260:-1)});
 // ---- veios de Elisita ----
 const stones=MZ_STONES.map(([x,z],i)=>{const y=mzIsl(x,z),sg=group(s,[x,y+2.5,z]);for(let k=0;k<4;k++){const c=mesh(new THREE.OctahedronGeometry(1,0),glowM(k?'#ff9ae8':'#ffffff',k?2.2:3),[k?rr(-1.4,1.4):0,0,k?rr(-1.4,1.4):0],false);c.scale.set(k?.6:.9,k?rr(1.6,2.6):3.2,k?.6:.9);c.rotation.set(rr(-.4,.4),rnd()*PI,rr(-.4,.4));sg.add(c)}
  const rings=[0,1].map(k=>{const r=mesh(new THREE.RingGeometry(.9,1,48).rotateX(-PI/2),addM('#ff9ae8',.5,{side:THREE.DoubleSide}),[0,-2,0],false);sg.add(r);return r});return{sg,rings,ph:i*1.3,y}});
 hot(w,{id:'pedras',name:'Veios de Elisita',at:anchor(stones[0].sg,0,4,0),cam:[22,16,34],info:MZ_INFO.pedras});stones.forEach(S2=>pick(w,S2.sg,'pedras'));
 // ---- o Coração e as Lanças de Luz ----
 const HY=-215,hc=group(s,[0,HY,0]);const hm=new THREE.MeshStandardMaterial({color:'#ffe9ff',emissive:'#ff5ad0',emissiveIntensity:1.6,flatShading:true,roughness:.1});hm.userData.noTx=1;
 for(let k=0;k<11;k++){const c=mesh(new THREE.OctahedronGeometry(1,0),hm,[k?rr(-6,6):0,k?rr(-4,4):0,k?rr(-6,6):0],false);c.scale.set(k?rr(1.5,2.6):5,k?rr(5,10):16,k?rr(1.5,2.6):5);c.rotation.set(rr(-.6,.6),rnd()*PI,rr(-.6,.6));hc.add(c)}
 const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:canvasTex(128,128,(c,W,H)=>{const gr=c.createRadialGradient(W/2,H/2,0,W/2,H/2,W/2);gr.addColorStop(0,'rgba(255,190,240,.9)');gr.addColorStop(.4,'rgba(255,90,210,.35)');gr.addColorStop(1,'rgba(255,90,210,0)');c.fillStyle=gr;c.fillRect(0,0,W,H)}),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));halo.scale.set(90,90,1);hc.add(halo);
 s.add(mzLines(stones.map((S2,i)=>{const [x,z]=MZ_STONES[i];return[[0,HY+12,0],[x*.3,-120,z*.3],[x*.8,-40,z*.8],[x,S2.y,z]]}),U,'#ff9ae8',.025,.45));
 pick(w,hc,'coracao');hot(w,{id:'coracao',name:'O Coração, visto em dados',at:anchor(hc,0,6,0),cam:[60,30,110],info:MZ_INFO.coracao});
 let lastBeat=-99,beats=0;
 ups.push((dt,t)=>{const B=t%9,beat=Math.exp(-B*3)+Math.exp(-Math.max(0,B-.35)*4)*.6*(B>.35?1:0);hc.scale.setScalar(1+beat*.12);hm.emissiveIntensity=1.4+beat*2.5;halo.material.opacity=.6+beat*.4;hc.rotation.y+=dt*.05;
  const k=Math.floor(t/9);if(k!==lastBeat){lastBeat=k;beats++;if(beats%3===0)w.surge=t}
  const sg=w.surge!=null?t-w.surge:99;U.uA.value=sg<8?sg*70:-1;
  const sv=U.uS.value;stones.forEach((S2,i)=>{const amp=.55+.35*Math.sin(t*.7+S2.ph)+beat*.6+(sg<3?.8*(1-sg/3):0);sv[i].w=amp;sv[i].z=12+amp*5;S2.sg.rotation.y+=dt*.3;S2.sg.position.y=S2.y+2.5+Math.sin(t+S2.ph)*.5;
   S2.rings.forEach((r,j)=>{const u=(t*.25+j*.5+S2.ph)%1;r.scale.setScalar(1+u*(16+amp*10));r.material.opacity=(1-u)*.45*amp})})});
 // ---- Forja do Micélio: o mesmo modelo da Forja de Luz Sólida ----
 {const FX=24,FZ=26,fy=mzIsl(FX,FZ),fg=group(s,[FX,fy+.5,FZ]);fg.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.CylinderGeometry(6,6,.6,6)),new THREE.LineBasicMaterial({color:'#7fd8ff'})));
  const VX=twVoxels('Rei-Casca',6.2,.4),N=VX.v.length;const vx=new THREE.InstancedMesh(new THREE.BoxGeometry(VX.cell*.95,VX.cell*.95,VX.cell*.95),new THREE.MeshBasicMaterial({color:'#7fd8ff',wireframe:true,transparent:true,opacity:.3,blending:THREE.AdditiveBlending,depthWrite:false}),N);vx.frustumCulled=false;fg.add(vx);
  const col=mesh(new THREE.CylinderGeometry(1.8,1.8,220,16,1,true),addM('#bff4ff',.0,{side:THREE.DoubleSide}),[0,110,0],false);fg.add(col);const q=new THREE.Object3D();
  pick(w,fg,'forjaM');hot(w,{id:'forjaM',name:'Forja do Micélio',at:anchor(fg,0,4,0),cam:[16,10,26],info:MZ_INFO.forjaM});
  ups.push((dt,t)=>{const c=twCyc.forja(t);for(let i=0;i<N;i++){const P=VX.v[i],u=i/N;let k=1,y=P[1]+.6;if(c<.5){const p=clamp((c+.06-u*.42)/.05,0,1);k=p;y+=(1-p)*10}else if(c>.78){const p=clamp((c-.78-(1-u)*.16)/.06,0,1);k=1-p;y+=p*6}
   q.position.set(P[0],y,P[2]);q.scale.setScalar(Math.max(.001,k));q.updateMatrix();vx.setMatrixAt(i,q.matrix)}vx.instanceMatrix.needsUpdate=true;col.material.opacity=c>.48&&c<.8?.35+Math.sin(t*12)*.1:0})}
 w.liveUp=(dt,t)=>{for(const f of ups)f(dt,t);if(w.islP){const h=EL.hour??12,day=sstep(5,8,h)*(1-sstep(18,21,h));w.islP.material.opacity=.35+.45*(1-day);U.uD.value=day}}}

/* ---------- tocar no Micélio: o clique cai como uma gota e a rede ondula como água ---------- */
const MZ_RIP_V='uniform float uT,uT0,uA0;varying float vH,vD,vF;void main(){vec3 p=position;float d=length(p.xz);float t=max(0.,uT-uT0);float fr=t*24.;float w=uA0*sin(.55*d-9.*t)*exp(-t*.5)*smoothstep(fr+3.,fr-3.,d)*exp(-max(0.,fr-d)*.035)/(1.+d*.02);p.y+=w*2.2;vH=w;vD=d;vF=exp(-abs(d-fr)*.35)*exp(-t*.45)*uA0;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}';
const MZ_RIP_F='uniform float uT,uT0;varying float vH,vD,vF;void main(){float t=uT-uT0;if(vD>46.||t>7.)discard;float k=abs(vH);float crest=smoothstep(.25,.9,vH);vec3 c=mix(vec3(.25,.8,1.),vec3(1.,.55,.9),smoothstep(-.6,.8,vH));c=mix(c,vec3(1.),crest*.6);float a=(k*.9+crest*.8+vF*1.4)*(1.-smoothstep(36.,46.,vD));gl_FragColor=vec4(c*a,a);}';
function mzTouch(w,s,U){U.uW={value:[...Array(8)].map(()=>new THREE.Vector4(0,0,-99,0))};let slot=0,mslot=0;
 const pool=[...Array(5)].map(()=>{const u={uT:U.uT,uT0:{value:-99},uA0:{value:0}};const m=new THREE.Mesh(new THREE.PlaneGeometry(92,92,150,150).rotateX(-PI/2),mzMat({uniforms:u,vertexShader:MZ_RIP_V,fragmentShader:MZ_RIP_F}));m.visible=false;m.frustumCulled=false;s.add(m);return{m,u}});
 // respingos: gotas de luz que sobem e caem
 const NS=320,sp=new Float32Array(NS*3),sc=new Float32Array(NS*3),sv=[...Array(NS)].map(()=>({v:V(),life:0})),sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(sp,3));sg.setAttribute('color',new THREE.BufferAttribute(sc,3));
 const spl=new THREE.Points(sg,new THREE.PointsMaterial({size:1.1,vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));spl.frustumCulled=false;s.add(spl);let si=0;
 const flash=new THREE.Sprite(new THREE.SpriteMaterial({map:canvasTex(128,128,(c,W,H)=>{const g=c.createRadialGradient(W/2,H/2,0,W/2,H/2,W/2);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(160,230,255,.6)');g.addColorStop(1,'rgba(127,216,255,0)');c.fillStyle=g;c.fillRect(0,0,W,H)}),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));flash.visible=false;s.add(flash);
 const col=mesh(new THREE.CylinderGeometry(.25,.6,30,12,1,true),addM('#bff4ff',0,{side:THREE.DoubleSide}),null,false);s.add(col);let fT=-99;
 const drop=(x,y,z,amp)=>{const t=clock.elapsedTime;U.uW.value[slot].set(x,z,t,amp);slot=(slot+1)%8;
  const P=pool[mslot];mslot=(mslot+1)%pool.length;P.m.position.set(x,y+.25,z);P.u.uT0.value=t;P.u.uA0.value=amp;P.m.visible=true;
  const n=Math.round(46*amp),cc=C();for(let k=0;k<n;k++){const S=sv[si],a=rnd()*TAU,r=rr(.2,1.2);S.life=1;S.v.set(Math.cos(a)*r*rr(2,6),rr(9,22)*amp,Math.sin(a)*r*rr(2,6));sp[si*3]=x;sp[si*3+1]=y+.3;sp[si*3+2]=z;cc.set(rnd()<.7?'#bff4ff':'#ffb8ec');sc.set([cc.r,cc.g,cc.b],si*3);si=(si+1)%NS}
  if(amp>.8){fT=t;flash.position.set(x,y+1.5,z);col.position.set(x,y+15,z)}};
 // entrada: clique (qualquer botão) e arrasto com o botão pressionado
 const ray=new THREE.Raycaster(),nd=new THREE.Vector2(),pl=new THREE.Plane(V(0,1,0),0),hp=V();let last=null,lastT=0;
 const hit=e=>{const r=renderer.domElement.getBoundingClientRect();nd.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(nd,camera);
  const h=w.isl?ray.intersectObject(w.isl)[0]:null;if(h)return h.point.clone();return ray.ray.intersectPlane(pl,hp)?hp.clone():null};
 const cv=renderer.domElement;
 cv.addEventListener('pointerdown',e=>{if(cur!==w)return;const p=hit(e);if(!p||p.length()>700)return;drop(p.x,p.y,p.z,1);last=p;lastT=performance.now()});
 cv.addEventListener('pointermove',e=>{if(cur!==w||!e.buttons||!last)return;const t=performance.now();if(t-lastT<110)return;const p=hit(e);if(!p||p.distanceTo(last)<9)return;drop(p.x,p.y,p.z,.55);last=p;lastT=t});
 window.addEventListener('pointerup',()=>{last=null});
 return(dt,t)=>{pool.forEach(P=>{if(P.m.visible&&t-P.u.uT0.value>7)P.m.visible=false});
  for(let i=0;i<NS;i++){const S=sv[i];if(S.life<=0)continue;S.life-=dt*.7;S.v.y-=dt*30;sp[i*3]+=S.v.x*dt;sp[i*3+1]+=S.v.y*dt;sp[i*3+2]+=S.v.z*dt;if(S.life<=0){sp[i*3+1]=-9999}}sg.attributes.position.needsUpdate=true;
  const f=t-fT;flash.visible=f<.6;if(flash.visible){flash.scale.setScalar(4+f*30);flash.material.opacity=1-f/.6}col.material.opacity=f<.5?(1-f/.5)*.7:0;col.scale.set(1+f*3,1-Math.min(1,f*2)*.9,1+f*3)}}
