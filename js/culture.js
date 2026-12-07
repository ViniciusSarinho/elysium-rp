/* Cultura: a Arena dos Giros (jogável). A Rua das Lâminas e o mangá das escolas estão em blades.js. */

/* ================= ARENA DOS GIROS ================= */
const BR=13,BD=3.2,bowlY=r=>(clamp(r,0,BR)/BR)**2*BD;
const PARTS={coroa:[['lamina','Coroa de Lâminas','Ataque +2',{atk:2}],['dente','Coroa de Dentes','Ataque +1, Defesa +1',{atk:1,def:1}],['lisa','Coroa Lisa','Defesa +1, Fôlego +1',{def:1,sta:1}]],
 disco:[['leve','Disco Leve','Velocidade +2',{spd:2,mass:.85}],['medio','Disco Médio','Equilíbrio',{atk:.5,def:.5,sta:.5,mass:1}],['pesado','Disco Pesado','Defesa +2, Fôlego +1, Velocidade −1',{def:2,sta:1,spd:-1,mass:1.25}]],
 ponta:[['fixa','Ponta Fixa','Defesa +2: quase não sai do lugar',{def:2,grip:1}],['lisa','Ponta Lisa','Velocidade +2: corre pela borda',{spd:2,grip:-1}],['borracha','Ponta de Borracha','Ataque +2, Fôlego −1',{atk:2,sta:-1,grip:.5}]]};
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
EL.def('giros',{title:'Arena dos Giros',parent:'arcadia',kana:'せんかいごま',sub:'Senkai-goma, o esporte nacional',desc:'Monte seu Giro no painel à direita (troque as peças com as setas), aperte Lançar e solte a corda na faixa verde. Vence quem fizer 4 pontos.',lore:'giros',seed:141,
build(w){const s=w.scene;s.background=C('#0b0e1e');s.fog=new THREE.Fog('#0b0e1e',90,240);w.min=12;w.max=90;w.home={p:[0,24,32],t:[0,1,0]};w.polar=[.15,PI*.42];w.bloom=.8;w.bound=[0,0,8];
 s.add(new THREE.HemisphereLight(0x9fb8ff,0x1a1420,.55));[[-30,40,20,0x7fd8ff],[30,40,20,0xff7ab6],[0,44,-30,0xffffff]].forEach(([x,y,z,c])=>{const l=new THREE.SpotLight(c,1.0,140,.5,.6,1);l.position.set(x,y,z);l.target.position.set(0,0,0);l.castShadow=true;s.add(l,l.target)});
 // bacia
 const prof=[];for(let i=0;i<=24;i++){const r=i/24*BR;prof.push(new THREE.Vector2(r,(r/BR)**2*BD))}prof.push(new THREE.Vector2(BR+1.4,BD+.4),new THREE.Vector2(BR+1.6,-1.4),new THREE.Vector2(.01,-1.4));
 const bowl=mesh(new THREE.LatheGeometry(prof,72),std('#2c3760',{metalness:.3,roughness:.58,side:THREE.DoubleSide}),[0,0,0],false);s.add(bowl);
 [3.5,7,10.5].forEach(r=>{const t=new THREE.Mesh(new THREE.TorusGeometry(r,.06,6,96),glowM('#5fa8ff',.6));t.rotation.x=-PI/2;t.position.y=(r/BR)**2*BD+.03;s.add(t)});
 const lr=new THREE.Mesh(new THREE.TorusGeometry(BR+1.45,.14,8,96),glowM('#7fd8ff',2));lr.rotation.x=-PI/2;lr.position.y=BD+.45;s.add(lr);w.lr=lr;
 const sp=spiralGlyph(2.2,glowM('#7fd8ff',.9),.08);sp.rotation.x=-PI/2;sp.position.y=.05;s.add(sp);w.bsp=sp;
 s.add(mesh(new THREE.CylinderGeometry(19,20,3,48),std('#1e2440',{roughness:.6}),[0,-1.4,0]));
 // arquibancadas e público
 for(let k=0;k<6;k++){const r=26+k*3.2,y=k*1.6-1,m=std(k%2?'#2a2f4a':'#252a42',{side:THREE.DoubleSide});s.add(mesh(new THREE.CylinderGeometry(r,r,1.6,64,1,true),m,[0,y-.2,0]));const top=mesh(new THREE.RingGeometry(r,r+3.25,64),m,[0,y+.6,0]);top.rotation.x=-PI/2;s.add(top)}
 const crowd=[];for(let k=0;k<6;k++){const r=27.5+k*3.2;const n=Math.floor(r*4.2);for(let j=0;j<n;j++){const a=j/n*TAU;if(Math.abs(a-PI/2)<.32)continue;crowd.push([Math.cos(a)*r,k*1.6+.3,Math.sin(a)*r,rnd()*TAU])}}
 const cb=new THREE.InstancedMesh(new THREE.CylinderGeometry(.35,.45,1.3,6),std('#ffffff'),crowd.length);const ch=new THREE.InstancedMesh(new THREE.SphereGeometry(.32,8,6),std('#ffffff'),crowd.length);crowd.forEach((c,i)=>{cb.setColorAt(i,C(any(CLOTH)));ch.setColorAt(i,C(any(SKIN)))});s.add(cb,ch);w.crowd={cb,ch,list:crowd,cheer:0};
 // torres de luz e telão
 for(let k=0;k<4;k++){const a=k/4*TAU+PI/4;s.add(mesh(new THREE.CylinderGeometry(.35,.5,30,8),std('#2f3442'),[Math.cos(a)*48,15,Math.sin(a)*48]));s.add(mesh(new THREE.BoxGeometry(4,2,1),glowM('#ffffff',2.4),[Math.cos(a)*48,30,Math.sin(a)*48],false))}
 const sbC=document.createElement('canvas');sbC.width=512;sbC.height=192;const sbT=new THREE.CanvasTexture(sbC);const sb=mesh(new THREE.PlaneGeometry(20,7.5),new THREE.MeshBasicMaterial({map:sbT}),[0,18,-44],false);s.add(sb);
 w.board=(a,b,msg)=>{const g=sbC.getContext('2d');g.fillStyle='#050816';g.fillRect(0,0,512,192);g.strokeStyle='#e2c07a';g.lineWidth=6;g.strokeRect(4,4,504,184);g.font='700 22px Figtree';g.fillStyle='#e2c07a';g.textAlign='center';g.fillText('COPA DA VÉSPERA · SENKAI-GOMA',256,40);g.font='400 84px Marcellus';g.fillStyle='#7fd8ff';g.fillText(a,150,132);g.fillStyle='#ff7ab6';g.fillText(b,362,132);g.fillStyle='#fff';g.fillText('×',256,128);g.font='600 22px Figtree';g.fillStyle='#cfd4e6';g.fillText(msg||'',256,172);sbT.needsUpdate=true};w.board(0,0,'Monte seu Giro');
 EL.SCHOOLS.forEach((sc,k)=>{const a=PI*1.18+k*.16;const b=mesh(new THREE.PlaneGeometry(2.4,8),std(sc.color,{side:THREE.DoubleSide}),[Math.cos(a)*44,14,Math.sin(a)*44],false);b.lookAt(0,14,0);s.add(b)});
 // faíscas
 w.sp=pts(80,()=>[0,-99,0,'#ffe08a'],1.4,{opacity:1});s.add(w.sp);w.spv=Array.from({length:80},()=>[0,0,0,0]);
 const spark=(x,z)=>{w.spv.forEach((v,i)=>{if(i%2)return;v[0]=rr(-8,8);v[1]=rr(4,12);v[2]=rr(-8,8);v[3]=.6;w.sp.geometry.attributes.position.setXYZ(i,x,1.5,z)})};
 // jogo
 const G={score:[0,0],build:{coroa:'lamina',disco:'medio',ponta:'borracha',cor:0},rb:null,state:'build',burns:0};w.G=G;
 const place=()=>{if(G.A)s.remove(G.A.t);if(G.B)s.remove(G.B.t);const pc=GCOL[G.build.cor||0];G.A=makeTop(pc[1],pc[2],G.build);G.B=makeTop('#b38fa0','#ff5fa8',G.rb);s.add(G.A.t,G.B.t);G.A.t.position.set(-6,bowlY(6),0);G.B.t.position.set(6,bowlY(6),0);G.A.t.rotation.z=.4;G.B.t.rotation.z=-.4;G.st=null};
 const rival=()=>{const r=any(RIVALS);G.rn=r;G.rb={coroa:any(['lamina','dente','lisa']),disco:any(['leve','medio','pesado']),ponta:any(['fixa','lisa','borracha'])};$('#grRivN').textContent=r[0]};
 rival();place();
 const card=$('#grCard'),hud=$('#grHud');
 const bars=st=>[['Ataque',st.atk/5],['Defesa',st.def/5],['Fôlego',st.sta/4],['Velocidade',st.spd/5]].map(([n,v])=>`<div class="gd-st"><span>${n}</span><i style="--v:${clamp(v,0,1)*100}%"></i></div>`).join('');
 const show=(st)=>{G.state=st;hud.hidden=!(st==='launch'||st==='battle'||st==='result');card.className='gr-card gd';
  if(st==='build'){const b=G.build;const row=k=>{const p=PARTS[k].find(x=>x[0]===b[k]);return`<div class="gd-row"><span class="gd-k">${({coroa:'Coroa',disco:'Disco',ponta:'Ponta'})[k]}</span><button class="gd-arr" data-k="${k}" data-d="-1" aria-label="${k} anterior">‹</button><div class="gd-val"><b>${(q=>q[0].toUpperCase()+q.slice(1))(p[1].replace(/^(Coroa|Disco|Ponta) (de )?/,''))}</b><small>${p[2]}</small></div><button class="gd-arr" data-k="${k}" data-d="1" aria-label="${k} seguinte">›</button></div>`};
   card.innerHTML=`<div class="gd-head"><div><p class="st">Seu Giro</p><h3>${topName(b)}</h3></div><button class="gd-help" id="gH" aria-label="Como se joga">?</button></div>${row('coroa')}${row('disco')}${row('ponta')}<div class="gd-row gd-cor"><span class="gd-k">Cor</span>${GCOL.map((c,i)=>`<button class="gd-sw" data-c="${i}" aria-pressed="${i===(b.cor||0)}" aria-label="Cor ${c[0]}" style="--a:${c[1]};--b:${c[2]}"></button>`).join('')}</div><div class="gd-stats">${bars(statsOf(b))}</div><div class="gd-foot"><span class="gd-vs">contra <b>${G.rn[0]}</b><small>${G.rn[1]}</small></span><button class="b gold gd-go" id="gGo">Lançar</button></div>`;
   card.querySelectorAll('.gd-arr').forEach(x=>x.onclick=()=>{const k=x.dataset.k,L=PARTS[k],i=L.findIndex(p=>p[0]===b[k]);b[k]=L[(i+ +x.dataset.d+L.length)%L.length][0];place();show('build')});
   card.querySelectorAll('.gd-sw').forEach(x=>x.onclick=()=>{b.cor=+x.dataset.c;place();show('build')});
   $('#gH').onclick=()=>showInfo('giros-regras');$('#gGo').onclick=()=>show('launch');flyTo(V(-12,8,13),V(-3,2,0),.8)}
  if(st==='launch'){place();flyTo(V(0,22,24),V(0,1,0),1);$('#grMsg').textContent='Kaze…';card.innerHTML=`<p class="st">Rodada ${G.score[0]+G.score[1]+1} · contra ${G.rn[0]}</p><h3>Segure e solte no verde</h3><div class="meter"><div class="zone"></div><div class="fill" id="gF"></div></div><div class="gd-foot"><button class="b sm" id="gBk">Peças</button><button class="b gold gd-go" id="gL">Segurar para puxar</button></div>`;
   $('#gBk').onclick=()=>show('build');
   const btn=$('#gL'),fill=$('#gF');let t0=0,raf=0,on=false;const step=()=>{const k=(performance.now()-t0)/1400;fill.style.width=Math.min(100,k*100)+'%';if(k>=1.08){end(true);return}raf=requestAnimationFrame(step)};
   const begin=e=>{if(e)e.preventDefault();if(on)return;on=true;t0=performance.now();btn.classList.add('hold');raf=requestAnimationFrame(step)};
   const end=(burn)=>{if(!on)return;on=false;btn.classList.remove('hold');cancelAnimationFrame(raf);const k=(performance.now()-t0)/1400;if(burn===true||k>1){G.burns++;$('#grMsg').textContent='Queimou a largada!';if(G.burns>=2){G.burns=0;award(1,1,'Queimou a largada duas vezes')}else setTimeout(()=>show('launch'),900);return}launch(k)};
   btn.addEventListener('pointerdown',begin);btn.addEventListener('pointerup',()=>end());btn.addEventListener('pointerleave',()=>end());btn.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat)begin(e)});btn.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')end()});btn.focus()}
  if(st==='battle'){card.innerHTML=''}
 };w.show=show;
 const award=(win,p,why)=>{G.st&&(G.st.done=true);G.score[win]+=p;$('#grScA').textContent=G.score[0];$('#grScB').textContent=G.score[1];$('#grMsg').textContent=(win?G.rn[0]:'Você')+' +'+p;w.board(G.score[0],G.score[1],why);w.crowd.cheer=1.5;
  const over=G.score[win]>=4;G.state='result';card.className='gr-card gd';card.innerHTML=`<p class="st">${over?'Fim de partida':'Rodada decidida'}</p><h3>${why}: ${win?G.rn[0]:'você'} +${p}</h3><p class="gd-why">${({1:'O Giro que gira por mais tempo ganha.',2:'O Giro adversário saiu da bacia.',3:'O golpe mais bonito do esporte.'})[p]||''}${over?`<br><b>${win?G.rn[0]+' venceu a partida.':'Você venceu a partida!'}</b>`:''}</p><div class="gd-foot"><button class="b sm" id="gP">Peças</button><button class="b gold gd-go" id="gN">${over?'Nova partida':'Próxima rodada'}</button></div>`;
  $('#gP').onclick=()=>show('build');$('#gN').onclick=()=>{if(over){G.score=[0,0];$('#grScA').textContent=0;$('#grScB').textContent=0;rival();w.board(0,0,'Nova partida')}show('launch')}};
 const launch=(k)=>{const pa=statsOf(G.build),pb=statsOf(G.rb);const perfect=k>=.72&&k<=.86;const pw=perfect?1.15:clamp(k*1.1,.35,1);const rq=rr(.7,1.1);
  $('#grMsg').textContent=perfect?'Hanate! Perfeito!':'Hanate!';
  G.st={done:false,first:true,o:[{T:G.A,s:pa,p:new THREE.Vector2(-7,rr(-1,1)),v:new THREE.Vector2(rr(1,2),(3+pa.spd)*pw),spin:pw,tilt:0,out:false,broken:false,hits:0},{T:G.B,s:pb,p:new THREE.Vector2(7,rr(-1,1)),v:new THREE.Vector2(rr(-2,-1),-(3+pb.spd)*rq),spin:rq,tilt:0,out:false,broken:false,hits:0}]};
  [G.A,G.B].forEach(T=>{T.t.rotation.set(0,0,0)});show('battle')};
 w.enter=()=>{$('#giro').hidden=false;$('#grScA').textContent=G.score[0];$('#grScB').textContent=G.score[1];show(G.state==='battle'||G.state==='result'?'launch':'build')};
 w.leave=()=>{$('#giro').hidden=true};
 w.acts=[{l:'Regras',icon:'book',f:()=>showInfo('giros-regras')},{l:'Vista geral',icon:'map',f:goHome},{l:'Voltar à capital',icon:'up',f:()=>go('arcadia')}];
 const tmpO=new THREE.Object3D();
 const glow=(T,spin,now)=>{const au=T.t.userData.aura,er=T.t.userData.er;au.material.opacity=clamp(spin,0,1)*.55;au.rotation.y-=.4;if(er)er.material.emissiveIntensity=1.2+clamp(spin,0,1.2)*1.6+.3*Math.sin(now*12)};
 w.update=(dt,now)=>{lr.material.emissiveIntensity=1.6+.5*Math.sin(now*3);w.bsp.rotation.z+=dt*.3;
  const cr=w.crowd;cr.cheer=Math.max(0,cr.cheer-dt*.6);cr.list.forEach((c,i)=>{const j=cr.cheer>0?Math.abs(Math.sin(now*9+c[3]*5))*.6*Math.min(1,cr.cheer):Math.abs(Math.sin(now*1.5+c[3]))*.05;tmpO.position.set(c[0],c[1]+.65+j,c[2]);tmpO.updateMatrix();cr.cb.setMatrixAt(i,tmpO.matrix);tmpO.position.y+=.95;tmpO.updateMatrix();cr.ch.setMatrixAt(i,tmpO.matrix)});cr.cb.instanceMatrix.needsUpdate=true;cr.ch.instanceMatrix.needsUpdate=true;
  const sp2=w.sp.geometry.attributes.position;w.spv.forEach((v,i)=>{if(v[3]<=0)return;v[3]-=dt;v[1]-=20*dt;sp2.setXYZ(i,sp2.getX(i)+v[0]*dt,sp2.getY(i)+v[1]*dt,sp2.getZ(i)+v[2]*dt);if(v[3]<=0)sp2.setY(i,-99)});sp2.needsUpdate=true;
  // pré-jogo: seu Giro gira devagar na vitrine, o rival respira
  if(!G.st){G.A.t.rotation.y+=dt*(G.state==='build'?1.2:.3);G.A.t.position.y=bowlY(6)+(G.state==='build'?.6+Math.sin(now*1.6)*.25:0);G.B.t.rotation.y-=dt*.3;glow(G.A,G.state==='build'?.5:.2,now);glow(G.B,.2,now);return}
  const S=G.st,h=Math.min(dt,1/30);const[a,b]=S.o;
  if(!S.done){for(const o of S.o){if(o.out||o.broken)continue;o.v.addScaledVector(o.p,-2.8*h);{const q=S.o[0]===o?S.o[1]:S.o[0];if(!q.out&&!q.broken){const d=q.p.clone().sub(o.p);if(d.length()>.1)o.v.addScaledVector(d.normalize(),1.3*h)}}const perp=new THREE.Vector2(-o.p.y,o.p.x).normalize();o.v.addScaledVector(perp,o.spin*(2+o.s.spd*.25)*h);o.v.multiplyScalar(1-(.32+o.s.grip*.08)*h);o.p.addScaledVector(o.v,h);
    o.spin-=h*.1*(1.35-o.s.sta*.11);if(o.spin<.3)o.tilt=Math.min(1.25,o.tilt+h*(.35-o.spin)*3);if(o.p.length()>BR+.4)o.out=true}
   if(!a.out&&!b.out&&!a.broken&&!b.broken){const d=b.p.clone().sub(a.p),dist=d.length();if(dist<4.3){const n=d.normalize(),rel=Math.max(0,a.v.clone().sub(b.v).dot(n));const j=rel*.9+3.2;
     const ja=j*(1+b.s.atk*.12-a.s.def*.1)/a.s.mass,jb=j*(1+a.s.atk*.12-b.s.def*.1)/b.s.mass;a.v.addScaledVector(n,-ja);b.v.addScaledVector(n,jb);const ov=4.3-dist;a.p.addScaledVector(n,-ov/2);b.p.addScaledVector(n,ov/2);
     a.spin-=.03+b.s.atk*.012;b.spin-=.03+a.s.atk*.012;a.hits++;b.hits++;spark((a.p.x+b.p.x)/2,(a.p.y+b.p.y)/2);w.crowd.cheer=Math.max(w.crowd.cheer,.4);
     const brk=(o,oth,jj)=>o.hits>2&&jj>9&&rnd()<.09*(oth.s.atk/(o.s.def+1));if(brk(a,b,ja)){a.broken=true}else if(brk(b,a,jb)){b.broken=true}[a,b].forEach(o=>{if(o.broken)Object.values(o.T.parts).forEach(p=>{p.userData.v=V(rr(-6,6),rr(5,10),rr(-6,6))})})}}
   const r=()=>{if(a.broken)return award(1,3,'Quebra');if(b.broken)return award(0,3,'Quebra');if(a.out)return award(1,a.hits<=1?3:2,a.hits<=1?'Coroa limpa':'Expulsão');if(b.out)return award(0,b.hits<=1?3:2,b.hits<=1?'Coroa limpa':'Expulsão');if(a.spin<=0&&b.spin<=0)return award(a.spin>b.spin?0:1,1,'Fôlego');if(a.spin<=0)return award(1,1,'Fôlego');if(b.spin<=0)return award(0,1,'Fôlego')};r();
   $('#grSpA').style.width=clamp(a.spin,0,1.2)/1.2*100+'%';$('#grSpB').style.width=clamp(b.spin,0,1.2)/1.2*100+'%'}
  for(const o of S.o){const T=o.T;glow(T,o.broken||o.out?0:o.spin,now);if(o.broken){Object.values(T.parts).forEach(p=>{if(!p.userData.v)return;p.userData.v.y-=20*h;p.position.addScaledVector(p.userData.v,h);p.rotation.x+=h*5;if(p.position.y<-8)p.visible=false})}
   const rr2=o.p.length();let y=bowlY(rr2);if(o.out){o.fall=(o.fall||0)+h;y=BD+.5-o.fall*o.fall*14;o.p.multiplyScalar(1+h*.8)}
   T.t.position.set(o.p.x,y,o.p.y);T.t.rotation.y+=h*Math.max(o.spin,0)*38;if(o.spin>0){T.t.rotation.x=o.tilt*Math.sin(now*6)*.6;T.t.rotation.z=o.tilt*Math.cos(now*6)*.6}else{T.t.rotation.x=1.1;T.t.rotation.z=0}}};
}});
