/* ===== Vila da Raiz: bairros, ofícios e casas em vários estilos =====
 Tudo o que é parado vai para um "kit" que junta as peças em poucas malhas (paredes e telhados numa, janelas noutra,
 lanternas de papel noutra), para a cena aguentar dezenas de casas sem pesar. */
function vkKit(){const B=[],Wn=[],Gl=[],q=new THREE.Quaternion(),e=new THREE.Euler(),sv=V(1,1,1);let T=new THREE.Matrix4();
 const K={B,Wn,Gl,smk:[],
  at(x,y,z,ry=0,sc=1){T=new THREE.Matrix4().compose(V(x,y,z),q.clone().setFromEuler(e.set(0,ry,0)),sv.clone().setScalar(sc));return K},
  p(g,c,pos=[0,0,0],rot=[0,0,0],sc=[1,1,1],L){const m=new THREE.Matrix4().compose(V(...pos),new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)),V(...sc));(L||B).push([g,c,T.clone().multiply(m)]);return K},
  box(w,h,d,c,pos,rot,L){return K.p(new THREE.BoxGeometry(w,h,d),c,pos,rot,[1,1,1],L)},
  cyl(r0,r1,h,n,c,pos,rot,L){return K.p(new THREE.CylinderGeometry(r0,r1,h,n),c,pos,rot,[1,1,1],L)},
  win(w,h,pos,rot){return K.box(w,h,.1,'#3a3a44',pos,rot,Wn)},
  glow(g,c,pos,rot,sc){(Gl).push([g,c,T.clone().multiply(new THREE.Matrix4().compose(V(...pos),new THREE.Quaternion().setFromEuler(new THREE.Euler(...(rot||[0,0,0]))),V(...(sc||[1,1,1]))))]);return K},
  w(x,y,z){return V(x,y,z).applyMatrix4(T)},
  // telhado de duas águas com beiral: base em y0, largura W (eixo x), fundo D, altura H
  roof(W,D,H,y0,c,o={}){const a=Math.atan2(H,W/2),ov=o.ov??.55,th=o.th??.3,Ls=(W/2)/Math.cos(a)+ov;
   [-1,1].forEach(s=>K.box(Ls,th,D+ov*2,jit(c,.04),[s*Math.cos(a)*Ls/2-s*Math.cos(a)*ov*.0,y0+H-Math.sin(a)*Ls/2+th*.4,0],[0,0,-s*a]));
   K.box(.45,.28,D+ov*2,o.ridge||jit(c,.08),[0,y0+H+.12,0]);if(o.wall)K.p(gableGeo(W,H,D-.02),o.wall,[0,y0,0]);return K},
  flush(w,s){const out=[];if(B.length){const m=new THREE.Mesh(flMerge(B),vkMat());m.castShadow=m.receiveShadow=true;s.add(m);out.push(m)}
   if(Wn.length){const wm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.25,metalness:.2,emissive:'#ffc46b',emissiveIntensity:0});wm.userData={k:1.25,noTx:1};w.win.push(wm);s.add(new THREE.Mesh(flMerge(Wn),wm))}
   if(Gl.length){const gm=flMat({gi:1.1});const m=new THREE.Mesh(flMerge(Gl.map(([g,c,m])=>[g,c,m,1])),gm);s.add(m)}return out}};return K}
let VK_MAT=null;const vkMat=()=>VK_MAT||(VK_MAT=(()=>{const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,flatShading:true});m.userData.noTx=1;return m})());
const jit=(c,a=.06)=>'#'+C(c).offsetHSL(rr(-.008,.008),rr(-.03,.03),rr(-a,a)).getHexString();
const VKC={stone:['#9a948a','#8d877e','#a8a296','#7d776f'],wall:['#e8e0cc','#e2d2b0','#d9b77a','#d8a58a','#c9c0ae','#b9a48a'],clay:['#c98b5e','#b8734a','#d19a6a','#a86a48'],
 thatch:['#c9a85a','#b8964c','#d4b46a'],slate:['#4a4440','#3e4048','#5a4e48'],tile:['#8a3a2a','#9a4a34','#6a3a2e'],moss:['#4f6a3a','#5a7a42'],wood:['#7a5232','#8a6040','#6a4a30','#9a6a44'],
 dark:'#3e2616',shut:['#2f5f9a','#3f7a4a','#a8323e','#c8a670','#5a7ab0'],flower:['#e7a6c2','#ffe08a','#c6a8ff','#ffffff','#f28a6a']};

/* ---------- estilos de casa ---------- */
// casa de pedra ou caiada, com vigas, palha/ardósia/telha, chaminé, floreiras e janelas de postigo
function vkCottage(K,x,z,ry,o={}){const W=o.W||rr(5.4,7.2),D=o.D||rr(4.6,6),Hw=rr(2.6,3.2),H=rr(2.1,2.8),y=vkY(x,z,W,D,ry),wall=jit(o.wall||any(VKC.wall)),rc=o.roof||any([...VKC.thatch,...VKC.slate,...VKC.tile]),thatch=VKC.thatch.includes(rc);
 K.at(x,y,z,ry);K.box(W+.5,2.6,D+.5,jit(any(VKC.stone)),[0,-1,0]);K.box(W,Hw,D,wall,[0,.3+Hw/2,0]);
 const bm=jit(VKC.dark,.05);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>K.box(.26,Hw,.26,bm,[a*(W/2-.05),.3+Hw/2,b*(D/2-.05)]));K.box(W+.1,.2,.12,bm,[0,.3+Hw*.58,D/2+.02]);K.box(W+.1,.2,.12,bm,[0,.3+Hw,D/2+.02]);
 K.roof(W,D,H,.3+Hw,rc,{th:thatch?.42:.24,ov:thatch?.7:.45,wall});
 const dx=rr(-W/5,W/5);K.box(1.05,2,.14,jit(any(VKC.wood)),[dx,1.3,D/2+.06]);K.box(1.35,.18,.2,bm,[dx,2.36,D/2+.08]);K.box(1.5,.2,.9,jit(any(VKC.stone)),[dx,.2,D/2+.5]);
 const sh=any(VKC.shut);[-1,1].forEach(s=>{const wx=s*(W/2-1.1);if(Math.abs(wx-dx)<1.2)return;K.win(.8,.85,[wx,.3+Hw*.52,D/2+.04]);K.box(.32,.9,.08,sh,[wx-.6,.3+Hw*.52,D/2+.06]);K.box(.32,.9,.08,sh,[wx+.6,.3+Hw*.52,D/2+.06]);
  K.box(.95,.18,.28,jit(VKC.wood[0]),[wx,.3+Hw*.52-.55,D/2+.16]);for(let k=0;k<4;k++)K.p(new THREE.IcosahedronGeometry(.13,0),any(VKC.flower),[wx-.33+k*.22,.3+Hw*.52-.4,D/2+.18])});
 K.win(.8,.85,[W/2+.04,.3+Hw*.52,0],[0,PI/2,0]);if(Hw>2.9)K.win(.7,.6,[0,.3+Hw+H*.35,D/2+.03]);
 if(o.chim!==false){const cx=W/2-.9,cz=-D/4;K.box(.75,H+1.6,.75,jit(any(VKC.stone)),[cx,.3+Hw+(H+1.6)/2-.4,cz]);K.box(.9,.15,.9,jit(VKC.stone[3]),[cx,.3+Hw+H+1.25,cz]);K.smk.push(K.w(cx,.3+Hw+H+1.4,cz))}
 if(o.shed??rnd()<.5){K.box(2,1.8,D*.7,jit(any(VKC.wood)),[-W/2-1,1.2,-D*.1]);K.box(2.6,.15,D*.7+.4,jit(any(VKC.slate)),[-W/2-1.1,2.25,-D*.1],[0,0,.32]);for(let k=0;k<5;k++)K.cyl(.18,.18,1.2,6,jit('#8a6a48',.08),[-W/2-.6-(k%2)*.4,.4+((k/2)|0)*.36,D/2-.2],[0,0,PI/2])}
 return{y,front:K.w(dx,0,D/2+1.6)}}
// casa redonda de barro com telhado cônico de palha
function vkRound(K,x,z,ry,o={}){const R=o.R||rr(2.6,3.4),Hw=rr(2.2,2.7),H=R*rr(1,1.2),y=vkY(x,z,R*2,R*2,ry),cl=jit(o.wall||any(VKC.clay)),rc=jit(any(VKC.thatch));
 K.at(x,y,z,ry);K.cyl(R+.3,R+.4,2.4,16,jit(any(VKC.stone)),[0,-.9,0]);K.cyl(R,R,Hw,16,cl,[0,.3+Hw/2,0]);K.cyl(R+.05,R+.05,.3,16,jit(cl,.12),[0,.45,0]);
 K.p(new THREE.ConeGeometry(R+1,H,16,2),rc,[0,.3+Hw+H/2-.25,0]);K.p(new THREE.ConeGeometry(R+1.05,.35,16,1,true),jit(rc,.1),[0,.3+Hw-.2,0]);K.cyl(.35,.5,.5,8,jit(rc,.12),[0,.3+Hw+H-.1,0]);
 K.box(1,1.9,.3,jit(any(VKC.wood)),[0,1.25,R-.05]);K.box(1.3,.2,.4,VKC.dark,[0,2.3,R]);
 [-1.1,1.1,2.4].forEach(a=>{K.win(.55,.6,[Math.sin(a)*(R+.02),.3+Hw*.55,Math.cos(a)*(R+.02)],[0,a,0])});
 if(o.twin){const r2=R*.7;K.cyl(r2,r2,Hw*.85,14,cl,[R+r2*.6,.3+Hw*.42,-r2*.6]);K.p(new THREE.ConeGeometry(r2+.8,H*.8,14),rc,[R+r2*.6,.3+Hw*.85+H*.4-.2,-r2*.6])}
 K.smk.push(K.w(0,.3+Hw+H+.2,0));return{y,front:K.w(0,0,R+1.6)}}
// palafita na beira do rio: plataforma em estacas, casa de tábuas, varanda, deque e canoa
function vkStilt(K,x,z,ry,o={}){const W=rr(4.6,6),D=rr(4,5),Hw=rr(2.4,2.8),PY=2.1,wd=jit(any(VKC.wood)),rc=any([...VKC.slate,...VKC.thatch,...VKC.moss]);
 K.at(x,0,z,ry);const pw=jit('#5a4232');for(let i=-1;i<=1;i++)for(const j of[-1,1])K.cyl(.16,.18,5,6,pw,[i*(W/2+.4),PY-2.5,j*(D/2+.6)]);[-1,1].forEach(i=>K.cyl(.16,.18,5,6,pw,[i*(W/2+.4),PY-2.5,D/2+3]));
 K.box(W+1.4,.24,D+4.2,jit('#8a6a48'),[0,PY,.9]);K.box(W,Hw,D,wd,[0,PY+Hw/2,0]);for(let k=0;k<5;k++)K.box(W+.04,.06,D+.04,jit(wd,.1),[0,PY+.4+k*Hw/5,0]);
 K.roof(W,D,rr(1.6,2.2),PY+Hw,rc,{th:VKC.thatch.includes(rc)?.4:.24,ov:.7,wall:jit(wd,.05)});
 K.box(1,1.9,.12,VKC.dark,[-W/4,PY+1.05,D/2+.06]);K.win(.8,.7,[W/4,PY+Hw*.55,D/2+.04]);K.win(.7,.6,[W/2+.04,PY+Hw*.55,0],[0,PI/2,0]);
 const rl=jit('#6a4a30');K.box(W+1.4,.1,.1,rl,[0,PY+1,D/2+2.95]);[-1,0,1].forEach(i=>K.box(.1,1,.1,rl,[i*(W/2+.6),PY+.5,D/2+2.95]));
 // deque para a água e canoa amarrada
 K.box(1.4,.16,5,jit('#8a6a48'),[W/2-1,PY-1.2,D/2+5.2]);[0,1].forEach(k=>[-1,1].forEach(s=>K.cyl(.12,.12,3,6,pw,[W/2-1+s*.6,PY-2.6,D/2+3.4+k*3.6])));
 K.box(.2,1.4,.2,pw,[W/2-1,PY-.8,D/2+2.8]);
 K.p(new THREE.SphereGeometry(1,12,8),jit('#7a5a3e'),[W/2+1.1,-.28,D/2+5.4],[0,.1,0],[.55,.32,2.2]);K.box(.9,.06,.25,'#5a3a28',[W/2+1.1,-.02,D/2+5.4],[0,.1,0]);
 // rede de pesca secando
 K.box(.1,2.2,.1,rl,[-W/2-.2,PY+1.1,D/2+2]);K.box(.1,2.2,.1,rl,[-W/2-.2,PY+1.1,D/2]);K.box(.04,1.6,2,jit('#3e4a3a',.04),[-W/2-.25,PY+1.2,D/2+1]);
 K.smk.push(K.w(0,PY+Hw+2,0));return{front:K.w(W/2-1,0,D/2+6.8),deck:K.w(W/2-1,PY-1.1,D/2+7.4)}}
// celeiro comprido de tábuas, com portão grande e fardos de feno
function vkBarn(K,x,z,ry){const W=8,D=13,Hw=4.2,y=vkY(x,z,W,D,ry),wd=jit('#8a3a2a');K.at(x,y,z,ry);
 K.box(W+.4,2.4,D+.4,jit(VKC.stone[1]),[0,-1,0]);K.box(W,Hw,D,wd,[0,.2+Hw/2,0]);for(let k=0;k<9;k++)K.box(.12,Hw,.06,jit(wd,.12),[-W/2+.5+k*(W-1)/8,.2+Hw/2,D/2+.03]);
 K.roof(W,D,3.6,.2+Hw,any(VKC.slate),{ov:.6,wall:wd});K.box(3.4,3.4,.14,jit('#c9a85a'),[0,1.9,D/2+.08]);K.box(.2,3.4,.2,'#efe8d8',[0,1.9,D/2+.16],[0,0,.76]);K.box(.2,3.4,.2,'#efe8d8',[0,1.9,D/2+.16],[0,0,-.76]);
 K.box(1.4,1.2,.12,VKC.dark,[0,.2+Hw+1.1,D/2+.06]);
 for(let k=0;k<7;k++){const a=rr(-1,1);K.cyl(.7,.7,1.2,10,jit('#d4b46a',.06),[W/2+1.4+rr(0,1.5),.7+(k>4?1.3:0),D/2-1-k%5*1.7],[PI/2,0,a*.2])}
 return{y,front:K.w(0,0,D/2+2.5)}}
// casa na árvore: árvore grande, plataforma com guarda-corpo, cabana, escada
function vkTree(K,x,z,ry,o={}){const y=stH(x,z),TH=8;K.at(x,y,z,ry);
 K.p(flTree({h:26,r:1.8,roots:6,rootR:5,rootH:2.5,br:6,brY:.6,brL:8,brUp:.4,leaf:[any(['#2f6a3e','#2a5f40','#3a7a4a']),'#7ab85e'],cl:4,cr:6,sy:.8,bark:'#5e4430',bark2:'#3a281c'}),null,[0,-.3,0]);
 K.cyl(4.4,4.2,.32,14,jit('#8a6a48'),[0,TH,0]);for(let k=0;k<12;k++){const a=k/12*TAU;K.box(.12,1,.12,'#6a4a30',[Math.cos(a)*4.25,TH+.6,Math.sin(a)*4.25])}K.p(new THREE.TorusGeometry(4.25,.07,4,28),'#6a4a30',[0,TH+1.08,0],[PI/2,0,0]);
 for(let k=0;k<4;k++){const a=k/4*TAU+.4;K.cyl(.12,.14,TH+.2,6,'#5a4232',[Math.cos(a)*3.2,TH/2,Math.sin(a)*3.2],[Math.sin(a)*.12,0,-Math.cos(a)*.12])}
 const hx=2.2,wd=jit(any(VKC.wood));K.box(3.4,2.5,3,wd,[hx,TH+1.4,0]);K.roof(3.4,3,1.5,TH+2.65,any([...VKC.thatch,...VKC.moss]),{th:.32,ov:.45,wall:wd});
 K.box(.9,1.7,.1,VKC.dark,[hx-.7,TH+1,1.53]);K.win(.6,.55,[hx+.8,TH+1.6,1.53]);K.win(.6,.55,[hx+1.73,TH+1.6,0],[0,PI/2,0]);
 for(let k=0;k<2;k++)K.box(.1,TH+1.2,.1,'#6a4a30',[-4.45,TH/2+.3,k?.35:-.35]);for(let k=0;k<12;k++)K.box(.08,.08,.8,'#7a5a3e',[-4.45,.5+k*.68,0]);
 for(let k=0;k<6;k++){const a=k/6*TAU+.3;K.glow(new THREE.SphereGeometry(.22,8,6),any(['#ffd27f','#ffb36b','#ffe9a8']),[Math.cos(a)*4.2,TH+1.6,Math.sin(a)*4.2],null,[1,1.3,1])}
 return{plat:K.w(0,TH+.2,0),y}}

/* ---------- ofícios e lugares ---------- */
function vkStall(K,x,z,ry,c1){const y=stH(x,z);K.at(x,y,z,ry);const wd=jit('#6a4a30');[[-1.4,-.8],[1.4,-.8],[-1.4,.8],[1.4,.8]].forEach(([a,b])=>K.box(.14,2.5,.14,wd,[a,1.25,b]));
 K.box(3.1,.9,1.1,jit(any(VKC.wood)),[0,.45,.5]);for(let k=0;k<5;k++)K.box(.62,.08,2.2,k%2?'#efe8d8':c1,[-1.24+k*.62,2.55+(k%2?.02:0),0],[.18,0,0]);
 for(let k=0;k<3;k++){K.box(.8,.35,.6,jit('#8a6a48'),[-1+k,1.07,.55]);const pc=any([['#e05a3a','#ffb347'],['#7ab85e','#c8e07a'],['#ffe08a','#d4b46a'],['#c6a8ff','#8e44ad']]);for(let j=0;j<5;j++)K.p(new THREE.IcosahedronGeometry(.12,0),any(pc),[-1.25+k+(j%3)*.2,1.32,.42+((j/3)|0)*.22])}
 return{vend:K.w(0,0,-.6)}}
function vkWell(K,x,z){const y=stH(x,z);K.at(x,y,z,rnd()*TAU);K.cyl(1.1,1.25,1,12,jit(VKC.stone[0]),[0,.5,0]);K.cyl(.85,.85,.06,12,'#2a4a5a',[0,.98,0]);
 [-1,1].forEach(s=>K.box(.16,2.4,.16,'#5a3a28',[s*1.05,1.2,0]));K.box(2.4,.12,.12,'#5a3a28',[0,2.2,0]);K.roof(2.4,1.6,.7,2.35,any(VKC.slate),{th:.12,ov:.2});K.cyl(.22,.2,.32,8,'#7a5a3e',[0,1.6,0]);K.box(.02,.6,.02,'#c9b48a',[0,1.95,0])}
function vkForge(K,x,z,ry){const y=vkY(x,z,8,6,ry),st=jit(VKC.stone[1]),wd=jit('#5a3a28');K.at(x,y,z,ry);
 K.box(8.4,2.4,6.4,jit(VKC.stone[3]),[0,-1,0]);K.box(8,3.6,.5,st,[0,2,-2.8]);K.box(.5,3.6,5.6,st,[-3.8,2,0]);[[3.8,2.8],[3.8,-.2],[-.2,2.8]].forEach(([a,b])=>K.box(.3,3.6,.3,wd,[a,2,b]));
 K.box(9,.22,7.2,jit(any(VKC.slate)),[0,4.1,0],[.12,0,0]);K.box(1.4,7,1.4,st,[-2.6,3.6,-2.2]);K.smk.push(K.w(-2.6,7.3,-2.2));
 K.box(2,1.1,1.6,st,[-2.4,.75,-1.4]);K.glow(new THREE.BoxGeometry(1.3,.2,1),'#ff7a2a',[-2.4,1.35,-1.3]);K.box(.5,.5,1.1,'#5a4232',[-1,.9,-1.6]);
 K.box(.5,.7,.4,'#3a3a40',[.8,.55,.6]);K.box(1,.25,.4,'#4a4a52',[.8,1.02,.6]);K.p(new THREE.ConeGeometry(.2,.5,4),'#4a4a52',[1.45,1.02,.6],[0,0,-PI/2]);
 K.box(1.6,.6,.7,jit('#7a5a3e'),[2.6,.5,-2]);K.box(1.4,.1,.5,'#2a4a5a',[2.6,.78,-2]);for(let k=0;k<4;k++)K.box(.06,.9,.06,'#4a4a52',[-1+k*.5,2.4,-2.5]);
 return{smith:K.w(.8,0,1.5),y}}
function vkBakery(K,x,z,ry){const r=vkCottage(K,x,z,ry,{W:6.4,D:5.2,wall:'#efe6d2',roof:VKC.tile[0],shed:false});const y=r.y;K.at(x,y,z,ry);
 K.p(new THREE.SphereGeometry(1.5,14,8,0,TAU,0,PI/2),jit('#b8734a'),[4.6,.3,1],[0,0,0],[1,.85,1.15]);K.cyl(1.6,1.7,.4,14,jit(VKC.stone[0]),[4.6,.2,1]);K.box(.8,.7,.3,'#2a1a10',[4.6,.65,2.55]);K.glow(new THREE.BoxGeometry(.6,.4,.1),'#ff8a3a',[4.6,.6,2.66]);
 K.cyl(.22,.25,1.4,8,jit(VKC.stone[2]),[4.6,1.8,.2]);K.smk.push(K.w(4.6,2.6,.2));
 K.box(2.2,.1,.9,jit('#8a6a48'),[-1.2,.95,3.7]);[[-2.1,3.3],[-.3,3.3],[-2.1,4.1],[-.3,4.1]].forEach(([a,b])=>K.box(.1,.9,.1,'#5a3a28',[a,.45,b]));for(let k=0;k<7;k++)K.p(new THREE.SphereGeometry(.18,8,6),jit('#c98b4a',.1),[-2+k*.27,1.08,3.6+(k%2)*.22],[0,0,0],[1.4,.7,1]);
 for(let k=0;k<6;k++)K.cyl(.12,.12,1.1,6,'#8a6a48',[6.6,.18+((k/3)|0)*.26,.2+(k%3)*.28],[PI/2,0,0]);
 // placa
 K.box(.08,1.8,.08,'#5a3a28',[-3.4,.9,3.4]);K.box(1.2,.5,.08,'#3e2616',[-3.4,1.7,3.42]);K.box(.6,.28,.04,'#e2c07a',[-3.4,1.7,3.47]);
 return{baker:K.w(-1.2,0,4.6),y}}
function vkDye(K,x,z,ry){const r=vkRound(K,x,z,ry,{R:3.2,wall:'#d9b77a',twin:true});const y=stH(x,z);K.at(x,y,z,ry);
 const CL=['#c0392b','#2e86c1','#f1c40f','#8e44ad','#27ae60','#e67e22','#d0567e'];
 [-4.2,-7.6].forEach((zz,j)=>{[-5,5].forEach(xx=>K.box(.14,3,.14,'#5a3a28',[xx,1.5,zz]));K.box(10,.04,.04,'#c9b48a',[0,2.9,zz]);for(let k=0;k<6;k++)K.box(1.3,rr(1.4,2),.04,any(CL),[-4.1+k*1.65,2,zz],[0,0,rr(-.03,.03)])});
 [[-3.6,-1],[-4.6,1.4],[3.8,2.2]].forEach(([a,b],k)=>{K.cyl(.75,.65,.9,12,jit('#7a5a3e'),[a,.45,b]);K.cyl(.66,.66,.04,12,CL[k*2],[a,.88,b])});
 return{dyer:K.w(-3.6,0,.2),y}}
// cerca de estacas e duas travessas seguindo pontos [x,z]
function vkFence(K,P,c='#7a5a3e'){for(let i=0;i<P.length-1;i++){const[a,b]=P[i],[cx,cz]=P[i+1],L=Math.hypot(cx-a,cz-b),n=Math.max(1,Math.round(L/2.2)),ang=Math.atan2(cx-a,cz-b);
 for(let k=0;k<n;k++){const u=k/n,x=lerp(a,cx,u),z=lerp(b,cz,u),y=stH(x,z);K.at(x,y,z,ang);K.box(.14,1.2,.14,jit(c,.1),[0,.6,0]);const L2=L/n;K.box(.07,.09,L2,jit(c,.08),[0,.85,L2/2]);K.box(.07,.09,L2,jit(c,.08),[0,.45,L2/2])}}}
// horta: canteiro de terra que acompanha o chão, fileiras de plantas, cerca e espantalho
function vkField(K,cx,cz,ry,W,D,crop){const ca=Math.cos(ry),sa=Math.sin(ry),wp=(u,v)=>[cx+u*ca+v*sa,cz-u*sa+v*ca];
 {const g=new THREE.PlaneGeometry(W,D,Math.ceil(W/2),Math.ceil(D/2));g.rotateX(-PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const[x,z]=wp(p.getX(i),p.getZ(i));p.setXYZ(i,x,stH(x,z)+.09,z)}g.computeVertexNormals();K.at(0,0,0,0);K.p(g,(c,x,y,z)=>c.set('#6b4f32').lerp(C('#5a3e26'),(Math.sin(x*3+z*1.3)*.5+.5)*.6))}
 const CR={couve:[new THREE.IcosahedronGeometry(.32,0),['#5a9a4a','#7ab85e','#4f8a3e'],.25,[1,.7,1]],trigo:[new THREE.ConeGeometry(.16,1.1,4),['#d4b46a','#c9a85a','#e2c07a'],.55,[1,1,1]],abobora:[new THREE.SphereGeometry(.34,8,6),['#e67e22','#d4741a','#7ab85e'],.22,[1.2,.8,1.2]],milho:[new THREE.ConeGeometry(.22,1.8,5),['#6a9a3a','#7aaa4a'],.9,[1,1,1]]}[crop];
 for(let u=-W/2+.8;u<W/2-.5;u+=1.25)for(let v=-D/2+.6;v<D/2-.4;v+=.9){if(rnd()<.08)continue;const[x,z]=wp(u+rr(-.1,.1),v);K.at(x,stH(x,z),z,rnd()*TAU);K.p(CR[0],any(CR[1]),[0,CR[2],0],[0,0,0],CR[3])}
 const C4=[[-W/2-.6,-D/2-.6],[W/2+.6,-D/2-.6],[W/2+.6,D/2+.6],[-W/2-.6,D/2+.6]].map(([u,v])=>wp(u,v));vkFence(K,[C4[0],C4[1],C4[2]]);vkFence(K,[[...C4[3]],[...wp(-W/2-.6,1.2)]]);vkFence(K,[[...wp(-W/2-.6,-1.2)],C4[0]]);vkFence(K,[C4[2],C4[3]]);
 {const[x,z]=wp(rr(-1,1),rr(-1,1));K.at(x,stH(x,z),z,rnd()*TAU);K.box(.12,2.4,.12,'#6a4a30',[0,1.2,0]);K.box(1.6,.1,.1,'#6a4a30',[0,1.8,0]);K.box(.7,.9,.3,any(['#a8323e','#2f5f9a','#4f6f3f']),[0,1.6,0]);K.p(new THREE.SphereGeometry(.26,8,6),'#d9c49a',[0,2.3,0]);K.p(new THREE.ConeGeometry(.5,.3,10),'#c9a85a',[0,2.55,0])}}
// fio de lanternas de papel entre dois pontos (com barriga)
function vkString(K,A,B,sag=1){const n=Math.max(4,Math.round(A.distanceTo(B)/1.4)),P=[];for(let i=0;i<=n;i++){const u=i/n,p=A.clone().lerp(B,u);p.y-=Math.sin(u*PI)*sag;P.push(p)}
 K.at(0,0,0,0);K.p(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),n*3,.03,4),'#3e2616');for(let i=1;i<n;i++)K.glow(new THREE.SphereGeometry(.22,8,6),any(['#ffb36b','#ff7a5a','#ffe08a','#9fe6ff','#e7a6c2']),[P[i].x,P[i].y-.28,P[i].z],null,[1,1.35,1])}
// altura de apoio: o ponto mais alto dos cantos, para a casa não ficar enterrada
function vkY(x,z,W,D,ry){const c=Math.cos(ry),s=Math.sin(ry);let m=-99;for(const[u,v]of[[-W/2,-D/2],[W/2,-D/2],[-W/2,D/2],[W/2,D/2],[0,0]]){m=Math.max(m,stH(x+u*c+v*s,z-u*s+v*c))}return m}
const vkFace=(x,z,tx,tz)=>Math.atan2(tx-x,tz-z);

/* ---------- os bairros ---------- */
function vlBairros(w,s,o,homes){const K=vkKit(),CLR=[],LN=[],BX={};const ok=(x,z,r)=>{if((x/52)**2+((z-6)/68)**2<1)return false;for(const h of homes)if(Math.hypot(x-h.g.position.x,z-h.g.position.z)<r+8)return false;for(const[a,b,c]of CLR)if(Math.hypot(x-a,z-b)<r+c)return false;
  const u=w.road;for(let k=0;k<=60;k++){const q=u.getPointAt(k/60);if(Math.hypot(x-q.x,z-q.z)<r+6)return false}return rivD(x,z)>r+11};
 for(const[a,b,c]of[[...w.vx.praca,11],[...w.vx.fuujin,15],[...w.vx.moinho,11],[...w.vx.t3,10],[...w.vx.devol,8]])CLR.push([a,b,c]);
 const P=w.vx.praca;
 // --- a feira da praça: barracas em volta, fios de lanternas cruzando por cima ---
 BX.vend=[];[-2.3,-1.75,-1.2,.15,.6].forEach((a,k)=>{const x=P[0]+Math.cos(a)*10.8,z=P[1]+Math.sin(a)*10.8;BX.vend.push(vkStall(K,x,z,vkFace(x,z,...P),['#a8323e','#2f5f9a','#e2c07a','#4f6f3f','#6a4aa8'][k]).vend)});
 {const y0=stH(...P),pole=a=>{const x=P[0]+Math.cos(a)*8.3,z=P[1]+Math.sin(a)*8.3;K.at(x,stH(x,z),z);K.cyl(.1,.12,5.4,6,'#5a3a28',[0,2.7,0]);return V(x,stH(x,z)+5.2,z)};
  [0,1.05,2.1].forEach(a=>vkString(K,pole(a),pole(a+PI),1.1))}
 // --- ofícios em volta da praça ---
 {const F=[-44,72];const r=vkForge(K,...F,vkFace(...F,...P));BX.forja=[r.smith,vkFace(r.smith.x,r.smith.z,...F)];CLR.push([...F,8]);LN.push([[-34,80],[-40,75]])}
 {const B=[-8,98];const r=vkBakery(K,...B,vkFace(...B,...P));BX.padaria=r.baker;CLR.push([...B,9])}
 {const Dy=[-56,116];const r=vkDye(K,...Dy,vkFace(...Dy,...P));BX.tint=r.dyer;CLR.push([...Dy,10]);LN.push([[-38,94],[-50,108]])}
 // --- Encosta das Lanternas: casas de pedra, caiadas e redondas ao longo de uma ruela, a leste da estrada ---
 {const L=[[28,106],[42,88],[60,72],[84,60],[104,44],[118,24]],cv=new THREE.CatmullRomCurve3(L.map(([x,z])=>V(x,0,z)));LN.push(L);BX.enc=[];let n=0;
  for(let u=.06;u<.98;u+=.075)for(const sd of[-1,1]){const q=cv.getPointAt(u),t=cv.getTangentAt(u),off=rr(9,12),x=q.x-t.z*off*sd,z=q.z+t.x*off*sd;if(!ok(x,z,6)||stH(x,z)>3)continue;
   const ry=vkFace(x,z,q.x,q.z);const r=(n++%3===2)?vkRound(K,x,z,ry,{twin:rnd()<.3}):vkCottage(K,x,z,ry);CLR.push([x,z,7]);BX.enc.push([r.front.x,r.front.z])}
  const q=cv.getPointAt(.42),t=cv.getTangentAt(.42);vkWell(K,q.x-t.z*4.5,q.z+t.x*4.5);BX.encWell=[q.x-t.z*4.5,q.z+t.x*4.5];BX.encLane=cv;
  [.15,.35,.55,.75,.92].forEach((u,k)=>{const q=cv.getPointAt(u),t=cv.getTangentAt(u),sd=k%2?2.6:-2.6,x=q.x-t.z*sd,z=q.z+t.x*sd;K.at(x,stH(x,z),z);K.box(.14,2.6,.14,'#5a3a28',[0,1.3,0]);K.box(.7,.1,.1,'#5a3a28',[.3,2.55,0]);K.glow(new THREE.CylinderGeometry(.2,.2,.42,8),'#ffc46b',[.6,2.2,0])});
  BX.encMid=cv.getPointAt(.5)}
 // --- Palafitas do Rio: casas em estacas nas duas margens, a oeste do moinho ---
 {const RP=RIV.P;BX.pal=[];let side=1;for(let i=0;i<RP.length;i+=7){const q=RP[i];if(q.x>-122||q.x<-232)continue;const t=RP[Math.min(i+1,RP.length-1)].clone().sub(RP[Math.max(i-1,0)]).setY(0).normalize(),n=V(-t.z,0,t.x).multiplyScalar(side);
   const x=q.x+n.x*13.5,z=q.z+n.z*13.5;if(stH(x,z)>1.6){side=-side;continue}const r=vkStilt(K,x,z,Math.atan2(-n.x,-n.z));BX.pal.push(r);CLR.push([x,z,8]);side=-side}
  LN.push([[-92,102],[-122,104],[-150,108],[-178,100],[-205,92]])}
 // --- Campos: hortas cercadas, celeiro, casas de lavoura e poço, a oeste do Jardim da Devolução ---
 {vkField(K,-102,50,.3,17,10,'couve');vkField(K,-128,44,.15,15,9,'trigo');vkField(K,-128,80,-.15,15,9,'abobora');vkField(K,-150,46,.1,12,9,'milho');
  const bn=[-156,66];vkBarn(K,...bn,vkFace(...bn,-120,64));CLR.push([...bn,10],[-102,50,11],[-128,44,10],[-128,80,10],[-150,46,8]);
  [[-100,80],[-142,98]].forEach(([x,z],k)=>{const ry=vkFace(x,z,-112,66);k?vkRound(K,x,z,ry,{twin:true}):vkCottage(K,x,z,ry,{roof:VKC.thatch[0]});CLR.push([x,z,8])});
  vkWell(K,-112,73);LN.push([[-58,50],[-78,62],[-96,68],[-118,65],[-142,64]]);BX.campo=[[-102,50,.3,17,10],[-128,44,.15,15,9],[-128,80,-.15,15,9]]}
 // --- Bosque das casas na árvore, atrás da Árvore-Avó, ligadas por pontes de corda ---
 {const G=[[-52,-138],[-70,-152],[-42,-158],[-60,-170]].filter(([x,z])=>stH(x,z)<5),R=G.map(([x,z],k)=>{CLR.push([x,z,9]);return vkTree(K,x,z,k*1.7)});BX.arv=R;
  [[0,1],[0,2],[2,3],[1,3]].forEach(([a,b])=>{if(!R[a]||!R[b])return;const A=R[a].plat,B2=R[b].plat,d=B2.clone().sub(A).setY(0).normalize();vlBridge(s,A.clone().addScaledVector(d,4.3),B2.clone().addScaledVector(d,-4.3),{lights:true})})}
 // ruelas novas
 LN.forEach((L,i)=>vlPath(s,L,1.8,stH));
 K.smk.forEach(p=>w._smkExtra.push(p));K.flush(w,s);
 // explicações (só na cena da vila)
 if(o.vila){const I=(id,name,at,cam,t,sub,body,rel)=>hot(w,{id,name,at,cam,near:220,info:{t,sub,cat:'Lugares',body,rel:rel||['vila-raiz']}});
  I('feira','A feira da praça',[P[0],9,P[1]-6],[16,10,20],'A feira da praça','Barracas em volta da bacia de Giro','<p>Nos dias de feira, a praça enche de barracas de lona listrada: verduras das hortas, abóboras, frutas e peixe do rio. À noite acendem-se os fios de lanternas de papel que cruzam a praça.</p>');
  I('forja','A forja',[-44,8,72],[10,6,12],'A forja','Onde se fazem ferraduras, pregos e ferramentas','<p>Um galpão de pedra aberto na frente, com o fogo sempre aceso, a bigorna e a tina de água. Da chaminé sai fumaça o dia inteiro.</p>');
  I('padaria','A padaria',[-8,9,98],[10,6,14],'A padaria','O forno de barro ao lado da casa caiada','<p>O pão sai do forno de barro antes do sol nascer e fica na mesa da frente até acabar.</p>');
  I('tinturaria','A tinturaria',[-56,9,116],[12,7,14],'A tinturaria','Panos coloridos secando ao vento','<p>Duas casas redondas de barro, tinas de tinta e varais compridos de panos vermelhos, azuis, amarelos e roxos secando entre a casa e o rio.</p>');
  if(BX.encMid)I('encosta','Encosta das Lanternas',[BX.encMid.x,12,BX.encMid.z],[24,18,34],'Encosta das Lanternas','O bairro de pedra a leste da estrada','<p>Casas de pedra, casas caiadas com postigos coloridos e casas redondas de barro, ao longo de uma ruela iluminada por lanternas em postes. No meio do caminho fica o poço onde as crianças brincam.</p>');
  if(BX.pal.length){const c=BX.pal[(BX.pal.length/2)|0].front;I('palafitas','Palafitas do Rio',[c.x,10,c.z],[18,12,26],'Palafitas do Rio','Casas em estacas nas duas margens','<p>Casas de tábuas sobre estacas, cada uma com um deque para a água, canoas amarradas e redes de pesca secando. É onde moram as famílias que vivem do rio.</p>')}
  I('campos','Os campos',[-120,9,62],[24,20,36],'Os campos','Hortas cercadas e o celeiro','<p>Hortas de couve, trigo, abóbora e milho, cada uma com a sua cerca e o seu espantalho, um celeiro vermelho com fardos de feno e duas casas de lavoura.</p>');
  if(BX.arv.length)I('casas-arvore','Casas na árvore',[-56,22,-154],[26,16,34],'Casas na árvore','O bosque atrás da Árvore-Avó','<p>Cabanas sobre plataformas no tronco de árvores grandes, com escadas de madeira e pontes de corda entre uma árvore e outra. As lanternas ficam acesas a noite inteira.</p>')}
 w.bx=BX;return{clr:CLR,lp:LN}}

/* gente dos bairros novos */
function vlCrew2(w){const X=w.bx,D=[];if(!X)return D;
 X.vend.forEach((p,k)=>D.push({c:any(CLOTH),apron:k%2?'#efe8d8':null,at:[p.x,p.z],plan:()=>[{w:rr(6,12),face:vkFace(p.x,p.z,...w.vx.praca),arm:rnd()<.5?.4:0,osc:rnd()<.5?1.5:0,amp:.15}]}));
 if(X.forja){const[p,f]=X.forja;D.push({c:'#3a3a48',apron:'#5a3a28',prop:'machado',at:[p.x,p.z],plan:()=>[{w:rr(5,8),face:f,arm:.85,osc:7,amp:.5},{w:2,face:f}]})}
 if(X.padaria){const p=X.padaria;D.push({c:'#efe8d8',apron:'#efe8d8',hat:'lenco',hatc:'#efe8d8',at:[p.x,p.z],plan:()=>[{w:rr(6,10),face:vkFace(p.x,p.z,-28,84),arm:.4,osc:2,amp:.1}]})}
 if(X.tint){const p=X.tint;D.push({c:'#2e86c1',apron:'#8e44ad',at:[p.x,p.z],plan:()=>[{w:rr(6,10),face:rr(-PI,PI),k:.3,arm:.7,osc:3,amp:.3},{w:3}]})}
 if(X.encLane){const cv=X.encLane;[0,1,2].forEach(j=>D.push({sc:rr(.92,1.04),hat:rnd()<.3?'palha':null,at:[cv.getPointAt(.1+j*.3).x,cv.getPointAt(.1+j*.3).z],plan:()=>{const a=rr(0,1),b=rr(0,1),L=[];for(let k=0;k<=8;k++){const q=cv.getPointAt(lerp(a,b,k/8));L.push({p:[q.x+rr(-.6,.6),q.z+rr(-.6,.6)]})}if(X.enc.length&&rnd()<.5){const h=any(X.enc);L.push({p:h},{w:rr(3,6)})}return L}}));
  const wl=X.encWell;[0,1].forEach(j=>D.push({sc:.62,at:[wl[0]+3,wl[1]+j],sp:3,plan:()=>[...Array(5)].map(()=>{const a=rnd()*TAU;return{p:[wl[0]+Math.cos(a)*4.2,wl[1]+Math.sin(a)*4.2],sp:rr(2.6,3.2)}}).concat([{w:rr(1,2),k:.15}])}))}
 (X.campo||[]).slice(0,2).forEach(([cx,cz,ry,W,Dd])=>{const ca=Math.cos(ry),sa=Math.sin(ry),wp=(u,v)=>[cx+u*ca+v*sa,cz-u*sa+v*ca];D.push({c:'#4f6f3f',hat:'palha',prop:'cesto',at:wp(-W/2+1,0),sp:.8,plan:()=>{const v=rr(-Dd/2+1,Dd/2-1);return[{p:wp(-W/2+1,v)},{w:rr(4,7),k:.9,arm:.45,osc:2,amp:.1},{p:wp(0,v)},{w:rr(4,7),k:.9,arm:.45,osc:2,amp:.1},{p:wp(W/2-1,v)},{w:rr(4,7),k:.9,arm:.45,osc:2,amp:.1}]}})});
 (X.pal||[]).slice(0,3).forEach((r,k)=>{const p=r.front;D.push({c:any(['#2f5f9a','#3f7a4a','#7a5a3e']),hat:k?'palha':null,at:[p.x,p.z],plan:()=>[{w:rr(8,14),face:vkFace(p.x,p.z,r.deck.x,r.deck.z),arm:.5,osc:.8,amp:.2},{w:4}]})});
 return D}
