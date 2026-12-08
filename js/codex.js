/* Codex: história contada, temas, texto integral e busca. Mapa de lugares para viagem rápida. */
const ICO={boat:'<path d="M3 15h18l-3 4H6zM12 3v11M12 4l6 8h-6"/>',creature:'<path d="M4 15c2-6 6-8 10-7l3-3 1 4c2 1 3 3 3 6H4zM8 15v3M15 15v3"/>',map:'<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',sword:'<path d="M14 4h6v6L9 21l-3-3zM5 15l4 4M3 21l3-3"/>',people:'<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M3 20c0-4 2-6 5-6s5 2 5 6M11 20c0-4 2-6 5-6s5 2 5 6"/>',pact:'<path d="M3 12l4-4 5 3 5-3 4 4-9 7z"/>',spark:'<path d="M12 2l2 7 7 3-7 3-2 7-2-7-7-3 7-3z"/>',coin:'<circle cx="12" cy="12" r="8"/><path d="M12 7v10M9 9h5a2 2 0 0 1 0 4h-4a2 2 0 0 0 0 4h5"/>',tree:'<path d="M12 21v-7M12 3c4 0 7 3 7 7s-3 5-7 5-7-1-7-5 3-7 7-7z"/>',moon:'<path d="M15 3a9 9 0 1 0 6 15A7.5 7.5 0 0 1 15 3z"/>',seat:'<path d="M6 21V9a6 6 0 0 1 12 0v12M4 21h16M9 14h6"/>'};
const HSCN={boat:'regiao',creature:'camada0',map:'regiao',sword:'laminas',people:'vila',pact:'conclave',spark:'santuario',coin:'talassa',tree:'erebo',moon:'ilha',seat:'conclave'};
const norm=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const strip=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const CX={el:$('#codex'),nav:$('#cxNav'),main:$('#cxMain'),q:$('#cxQ'),mode:'hist',entry:null};
const IDX=EL.LORE.map(e=>({e,txt:norm(e.t+' '+(e.sub||'')+' '+strip(e.body))}));
const HIDX=EL.HISTORY.map((h,i)=>({h,i,txt:norm(h.y+' '+h.t+' '+h.p)}));
function markHTML(html,q){if(!q)return html;const words=norm(q).split(/\s+/).filter(w=>w.length>1);if(!words.length)return html;
 return html.replace(/>([^<]+)</g,(m,t)=>{const nt=norm(t);let out='',i=0;const hits=[];words.forEach(w=>{let k=nt.indexOf(w);while(k>=0){hits.push([k,k+w.length]);k=nt.indexOf(w,k+w.length)}});if(!hits.length)return m;hits.sort((a,b)=>a[0]-b[0]);let last=0;hits.forEach(([a,b])=>{if(a<last)return;out+=t.slice(last,a)+'<mark>'+t.slice(a,b)+'</mark>';last=b});return '>'+out+t.slice(last)+'<'})}
function entryHTML(e,q,big){const sc=e.scene&&EL.scenes[e.scene];return`<article class="entry" id="e-${e.id}"><div class="ehead"><div><span class="cat">${e.cat}</span><h2>${markHTML('>'+esc(e.t)+'<',q).slice(1,-1)}</h2><p class="sub">${esc(e.sub||'')}</p></div>${sc?`<button class="b sm gold" data-go="${e.scene}" data-e="${e.id}"><svg><use href="#i-door"/></svg><span>Ver no atlas</span></button>`:''}</div>${markHTML(e.body,q)}${big&&e.rel?`<div class="rel"><span>Leia também</span>${e.rel.filter(r=>EL.byId[r]).map(r=>`<button class="chip" data-open="${r}">${esc(EL.byId[r].t)}</button>`).join('')}</div>`:''}</article>`}
function histHTML(q){return`<h1>A história de Elysium</h1><p class="lead">De uma ilha que nem os pescadores conheciam a um território que o mundo inteiro cobiça. Role para ler, ou clique em "Ver no atlas" para visitar o lugar de cada capítulo.</p><div class="tl">${EL.HISTORY.map((h,i)=>`<section class="ch" id="h-${i}"><div class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICO[h.s]||ICO.spark}</svg></div><p class="yr">${esc(h.y)}</p><h2>${esc(h.t)}</h2>${markHTML('<p>'+h.p+'</p>',q)}<button class="b sm" data-go="${HSCN[h.s]||'ilha'}"><svg><use href="#i-door"/></svg><span>Ver no atlas</span></button></section>`).join('')}</div>`}
function navHTML(){if(CX.mode==='hist')return'<h4>Capítulos</h4>'+EL.HISTORY.map((h,i)=>`<button data-h="${i}">${esc(h.t)}<span class="cnt">${esc(h.y)}</span></button>`).join('');
 return EL.CATS.filter(c=>c!=='História').map(c=>{const es=EL.LORE.filter(e=>e.cat===c);if(!es.length)return'';return`<h4>${c}</h4>`+es.map(e=>`<button data-e="${e.id}" class="${CX.entry===e.id&&CX.mode==='temas'?'on':''}">${esc(e.t)}</button>`).join('')}).join('')}
function cxRender(q){CX.nav.innerHTML=navHTML();$$('.cx-modes button').forEach(b=>b.setAttribute('aria-selected',b.dataset.mode===CX.mode));const m=CX.main;
 if(CX.mode==='busca'){const nq=norm(q||'');const words=nq.split(/\s+/).filter(Boolean);const score=t=>words.reduce((s,w)=>s+(t.includes(w)?1:0),0);
  const hs=words.length?HIDX.filter(x=>score(x.txt)===words.length):[];const es=words.length?IDX.map(x=>({x,s:score(x.txt)+(norm(x.e.t).includes(nq)?3:0)})).filter(r=>r.s>=words.length).sort((a,b)=>b.s-a.s):[];
  const snip=(t)=>{const k=norm(t).indexOf(words[0]);const a=Math.max(0,k-60);return(a?'…':'')+esc(t.slice(a,a+170))+'…'};
  m.innerHTML=`<h1>Busca</h1><p class="lead">${words.length?`${es.length+hs.length} resultado${es.length+hs.length===1?'':'s'} para “${esc(q)}”.`:'Digite uma palavra: Guardiões, Talassa, Lua Azul, Travessia, Giros…'}</p>`+
   (hs.length?'<h3>Na história</h3>'+hs.map(x=>`<button class="res" data-h="${x.i}"><b>${esc(x.h.t)}</b><small>${esc(x.h.y)}</small><p>${markHTML('>'+snip(x.h.p)+'<',q).slice(1,-1)}</p></button>`).join(''):'')+
   (es.length?'<h3>No codex</h3>'+es.map(r=>`<button class="res" data-e="${r.x.e.id}" data-q="1"><b>${esc(r.x.e.t)}</b><small>${r.x.e.cat}</small><p>${markHTML('>'+snip(strip(r.x.e.body))+'<',q).slice(1,-1)}</p></button>`).join(''):'')}
 else if(CX.mode==='hist'){m.innerHTML=histHTML(q);const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in')}),{root:m,threshold:.2});m.querySelectorAll('.ch').forEach(c=>io.observe(c))}
 else if(CX.mode==='temas'){const e=EL.byId[CX.entry]||EL.LORE[0];CX.entry=e.id;m.innerHTML=entryHTML(e,CX.hl,true);const on=CX.nav.querySelector(`[data-e="${e.id}"]`);if(on)on.scrollIntoView({block:'nearest'})}
 else if(CX.mode==='texto'){m.innerHTML=`<h1>Elysium: texto integral</h1><p class="lead">Toda a lore em uma página, para ler de ponta a ponta ou buscar com Ctrl+F.</p><div class="toc">${EL.CATS.map(c=>`<button class="chip" data-cat="${c}">${c}</button>`).join('')}<button class="chip" id="cxPrint">Imprimir</button></div>`+
  `<h2 class="catH" id="c-História">História</h2>`+EL.HISTORY.map(h=>`<article class="entry"><span class="cat">${esc(h.y)}</span><h2>${esc(h.t)}</h2><p>${h.p}</p></article>`).join('')+
  EL.CATS.filter(c=>c!=='História').map(c=>`<h2 class="catH" id="c-${c}">${c}</h2>`+EL.LORE.filter(e=>e.cat===c).map(e=>entryHTML(e,'',false)).join('')).join('');
  const pr=$('#cxPrint');if(pr)pr.onclick=()=>window.print()}
 cxFx(m,q);if(EL.fillPortraits)EL.fillPortraits(m);m.scrollTop=0}
const GLY='アイウエオカキクケコサシスセソ01#$%&<>/=+*';const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function scramble(el,dur){if(RM||!el||el.children.length)return;const fin=el.textContent,n=fin.length,t0=performance.now();const step=()=>{const k=Math.min(1,(performance.now()-t0)/dur),r=Math.floor(k*n);el.textContent=fin.slice(0,r)+Array.from({length:Math.min(n-r,14)},()=>GLY[Math.random()*GLY.length|0]).join('');if(k<1)requestAnimationFrame(step);else el.textContent=fin};step()}
function cxFx(m,q){const now=new Date(),pad=v=>String(v).padStart(2,'0');const reg=CX.mode==='temas'?CX.entry:CX.mode==='hist'?'cronica':CX.mode==='busca'?'consulta':'arquivo-integral';const hx=[...reg].reduce((a,ch)=>(a*31+ch.charCodeAt(0))>>>0,7).toString(16).slice(-5).toUpperCase();
 const bar=document.createElement('div');bar.className='cx-bar';bar.innerHTML=`<span class="dot"></span><span>NÓ <b>TORRE-DE-PESQUISA</b></span><span>CANAL <b>HIFA-${hx.slice(0,2)}</b></span><span>REGISTRO <em>#${hx}</em></span><span>SINC <b>${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}</b></span><i class="prog"></i>`;m.prepend(bar);
 const h=m.querySelector('.entry h2')||m.querySelector('h1');scramble(h,650);const sy=$('#cxSync');if(sy&&!RM){let k=0;clearInterval(CX.syT);CX.syT=setInterval(()=>{k+=9;sy.textContent=Math.min(100,k)+'%';if(k>=100)clearInterval(CX.syT)},40)}}
CX.el.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
 if(t.dataset.close!=null){closeCodex();return}
 if(t.dataset.mode){CX.mode=t.dataset.mode;CX.hl='';cxRender();return}
 if(t.dataset.go){const sid=t.dataset.go,eid=t.dataset.e;closeCodex();go(sid,{then:eid?()=>showInfo(eid):null});return}
 if(t.dataset.open){CX.mode='temas';CX.entry=t.dataset.open;CX.hl='';cxRender();return}
 if(t.dataset.e){CX.hl=t.dataset.q?CX.q.value:'';CX.mode='temas';CX.entry=t.dataset.e;cxRender();return}
 if(t.dataset.h!=null){if(CX.mode!=='hist'){CX.mode='hist';cxRender()}const s=$('#h-'+t.dataset.h);if(s)s.scrollIntoView({behavior:'smooth',block:'start'});return}
 if(t.dataset.cat){const s=document.getElementById('c-'+t.dataset.cat);if(s)s.scrollIntoView({behavior:'smooth'})}});
CX.q.addEventListener('input',()=>{const v=CX.q.value.trim();if(v){CX.mode='busca';cxRender(v)}else{CX.mode='temas';cxRender()}});
let cxPrevFocus=null;
EL.openCodex=(mode,q)=>{cxPrevFocus=document.activeElement;CX.el.hidden=false;CX.mode=mode||'temas';CX.hl='';if(mode==='busca'){CX.q.value=q||'';cxRender(q);setTimeout(()=>CX.q.focus(),30)}else{if(mode==='temas'&&!CX.entry)CX.entry=(cur&&cur.def.lore)||'mae-ilha';cxRender();setTimeout(()=>CX.main.focus(),30)}};
function closeCodex(){CX.el.hidden=true;if(cxPrevFocus&&cxPrevFocus.focus)cxPrevFocus.focus()}
EL.onInfo=info=>{if(info&&info.id)CX.entry=info.id};

/* ---------- mapa de lugares ---------- */
const MP={el:$('#mapa'),relief:null};
const MV={x:-128,y:-126,w:320,h:290};
/* relevo em raster: batimetria, cores hipsométricas, sombra de relevo, curvas de nível e linha de costa */
function mapRelief(){if(MP.relief)return MP.relief;const K=1.5,W=Math.round(MV.w*K),H=Math.round(MV.h*K);const hs=new Float32Array(W*H),fm=new Float32Array(W*H);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=MV.x+i/K,z=MV.y+j/K;hs[j*W+i]=islandH(x,z);fm[j*W+i]=hs[j*W+i]>1.5?forestMask(x,z):0}
 const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),im=g.createImageData(W,H),d=im.data;
 const ramp=[[-18,[16,46,92]],[-8,[26,78,132]],[-2.5,[52,128,170]],[-.6,[96,178,196]],[0,[214,204,160]],[2,[132,176,96]],[8,[104,152,78]],[16,[150,150,96]],[24,[150,122,92]],[32,[200,196,190]],[40,[250,250,252]]];
 const col=h=>{for(let k=1;k<ramp.length;k++)if(h<=ramp[k][0]){const[a,ca]=ramp[k-1],[b,cb]=ramp[k];const t=clamp((h-a)/(b-a),0,1);return[ca[0]+(cb[0]-ca[0])*t,ca[1]+(cb[1]-ca[1])*t,ca[2]+(cb[2]-ca[2])*t]}return ramp[ramp.length-1][1]};
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const p=j*W+i,h=hs[p];let[r,gg,b]=col(h);
  const hx=hs[j*W+Math.min(W-1,i+1)]-hs[j*W+Math.max(0,i-1)],hz=hs[Math.min(H-1,j+1)*W+i]-hs[Math.max(0,j-1)*W+i];
  if(h>0){const sh=clamp(1+(-hx*.55-hz*.75)*.22,.55,1.35);r*=sh;gg*=sh;b*=sh;if(fm[p]>.53&&h<27){r*=.72;gg*=.86;b*=.7}
   const lv=Math.floor(h/6),cn=Math.floor(hs[j*W+Math.min(W-1,i+1)]/6)!==lv||Math.floor(hs[Math.min(H-1,j+1)*W+i]/6)!==lv;if(cn&&h>3){r*=.78;gg*=.74;b*=.66}}
  else{const wv=.94+.06*Math.sin((i+j*.6)*.35+h*1.3);r*=wv;gg*=wv;b*=wv;const lv=Math.floor(h/4);if(Math.floor(hs[j*W+Math.min(W-1,i+1)]/4)!==lv||Math.floor(hs[Math.min(H-1,j+1)*W+i]/4)!==lv){r=r*.86+30;gg=gg*.86+40;b=b*.86+50}}
  const coast=(h>0)!==(hs[j*W+Math.min(W-1,i+1)]>0)||(h>0)!==(hs[Math.min(H-1,j+1)*W+i]>0);if(coast){r=40;gg=46;b=40}
  d[p*4]=r;d[p*4+1]=gg;d[p*4+2]=b;d[p*4+3]=255}
 g.putImageData(im,0,0);MP.relief=c.toDataURL('image/jpeg',.9);return MP.relief}
function mapSVG(){const I=EL.island;const wall='M'+I.WALL.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' L')+'Z';const{x:X0,y:Y0,w:VW,h:VH}=MV;
 const P=[['arcadia',I.CAP[0],I.CAP[1],'Nova Arcádia',9,-7,'start',1],['academia',I.CAP[0]+14,I.CAP[1]+10,'Academia',8,10,'start'],['elevador',I.CAP[0]-12,I.CAP[1]+8,'Poço Central',-8,12,'end'],['vila',I.VILA[0],I.VILA[1],'Vila da Raiz',-8,-6,'end'],['santuario',I.VILA[0]+6,I.VILA[1]+12,'Templo do Ciclo',-8,12,'end'],['ilhotas',0,-92,'Três Ilhotas',0,-10,'middle'],['talassa',I.TAL[0],I.TAL[1],'Talassa',0,26,'middle',1]];
 const INF=[['montes',I.MONT[0],I.MONT[1],'Montes do Vigia'],['poco-mortos',-62,56,'Poço dos Mortos'],['vilas-campo',-30,52,'Vilas do Anel'],['muralha',I.WALL[150][0],I.WALL[150][1],'Muralha']];
 const road=(pts)=>`<path d="M${pts.map(p=>p.join(' ')).join(' L')}" fill="none" stroke="#3a2a1a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/><path d="M${pts.map(p=>p.join(' ')).join(' L')}" fill="none" stroke="#f4e6c4" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>`;
 const river=d=>`<path d="${d}" fill="none" stroke="#3f8fc8" stroke-width="1.5" stroke-linecap="round"/>`;
 const grid=[];for(let x=-100;x<=180;x+=40)grid.push(`<line x1="${x}" y1="${Y0}" x2="${x}" y2="${Y0+VH}"/>`);for(let y=-100;y<=160;y+=40)grid.push(`<line x1="${X0}" y1="${y}" x2="${X0+VW}" y2="${y}"/>`);
 const lx='ABCDEFGH',ticks=[];[-100,-60,-20,20,60,100,140,180].forEach((x,k)=>ticks.push(`<text class="tk" x="${x+20}" y="${Y0+8}">${lx[k]}</text>`));[-100,-60,-20,20,60,100,140].forEach((y,k)=>ticks.push(`<text class="tk" x="${X0+5}" y="${y+23}">${k+1}</text>`));
 const comp=`<g transform="translate(166,-96)"><circle r="17" fill="rgba(8,14,36,.55)" stroke="#e2c07a" stroke-width=".8"/><circle r="13" fill="none" stroke="#e2c07a" stroke-width=".4" stroke-dasharray="1 2"/><path d="M0 -15 L3.4 0 L0 15 L-3.4 0Z" fill="#e2c07a"/><path d="M0 -15 L3.4 0 L-3.4 0Z" fill="#fff6dc"/><path d="M-15 0 L0 -2.6 L15 0 L0 2.6Z" fill="#9a8a5a" opacity=".8"/><text class="cp" y="-20">N</text></g>`;
 const scale=`<g transform="translate(${X0+112},${Y0+VH-14})"><rect width="20" height="3" fill="#f4efe4"/><rect x="20" width="20" height="3" fill="#1a1f33"/><rect x="40" width="20" height="3" fill="#f4efe4"/><rect width="60" height="3" fill="none" stroke="#f4efe4" stroke-width=".5"/><text class="tk" y="-3">0</text><text class="tk" x="60" y="-3">3 km</text></g>`;
 const legend=`<g transform="translate(${X0+VW-80},-66)"><rect width="74" height="46" rx="3" fill="rgba(8,14,36,.72)" stroke="#e2c07a" stroke-width=".5"/><g class="lg"><circle cx="8" cy="9" r="3" fill="#e2c07a" stroke="#2a1a05"/><text x="15" y="11.5">Lugar visitável</text><circle cx="8" cy="19" r="2.6" fill="#7fd8ff" stroke="#0a0f28"/><text x="15" y="21.5">Ponto de interesse</text><path d="M4 29h9" stroke="#b9c0cc" stroke-width="1.4" stroke-dasharray="3 1.5"/><text x="15" y="31.5">Muralha das Marés</text><path d="M4 39h9" stroke="#f4e6c4" stroke-width="1.4"/><text x="15" y="41.5">Estrada</text></g></g>`;
 const cart=`<g transform="translate(${X0+8},${Y0+VH-50})"><rect width="92" height="30" rx="2" fill="rgba(8,14,36,.72)" stroke="#e2c07a" stroke-width=".6"/><text class="ct" x="8" y="13">ELYSIUM</text><text class="cs" x="8" y="24">Carta da ilha · Território Especial</text></g>`;
 return`<svg viewBox="${X0} ${Y0} ${VW} ${VH}" role="img" aria-label="Mapa da ilha em forma de pata de gato"><defs><filter id="mpGlow"><feGaussianBlur stdDeviation="1.4"/></filter></defs>
 <image href="${mapRelief()}" x="${X0}" y="${Y0}" width="${VW}" height="${VH}" preserveAspectRatio="none"/>
 <g stroke="rgba(255,255,255,.12)" stroke-width=".4">${grid.join('')}</g>${ticks.join('')}
 <text class="sea" x="16" y="-112">Mar das Filipinas</text><text class="sea" x="110" y="40">Baía da Ponte</text><text class="sea" x="-30" y="150">Correntes do Sul</text>
 ${river(`M${I.MONT[0]-4} ${I.MONT[1]+6} Q 46 18 52 40 T 60 66`)}${river(`M${I.MONT[0]-10} ${I.MONT[1]-4} Q 6 -40 -10 -58 T -34 -82`)}${river(`M-20 30 Q -50 40 -70 30 T -96 20`)}
 ${road([[I.CAP[0],I.CAP[1]],[-14,18],[I.VILA[0],I.VILA[1]]])}${road([[I.CAP[0],I.CAP[1]],[14,0],[I.MONT[0],I.MONT[1]]])}${road([[I.CAP[0],I.CAP[1]],[28,40],[50,62],[58,70]])}${road([[I.VILA[0],I.VILA[1]],[-30,52]])}${road([[I.CAP[0],I.CAP[1]],[0,-40],[0,-62]])}
 <path d="${wall}" fill="none" stroke="#0a0f28" stroke-width="3" opacity=".45"/><path d="${wall}" fill="none" stroke="#cfd6e2" stroke-width="1.6" stroke-dasharray="5 2.5"/>
 <line x1="62" y1="76" x2="${I.TAL[0]-10}" y2="${I.TAL[1]-8}" stroke="#0a0f28" stroke-width="3.4" opacity=".5"/><line x1="62" y1="76" x2="${I.TAL[0]-10}" y2="${I.TAL[1]-8}" stroke="#f4f6fa" stroke-width="1.8"/><text class="ps" x="${(62+I.TAL[0])/2+4}" y="${(76+I.TAL[1])/2-4}" transform="rotate(37 ${(62+I.TAL[0])/2+4} ${(76+I.TAL[1])/2-4})">Ponte-Selo</text>
 <g fill="#e8eff2" stroke="#2a3550" stroke-width=".8"><circle cx="${I.TAL[0]}" cy="${I.TAL[1]}" r="11"/><circle cx="${I.TAL[0]+12}" cy="${I.TAL[1]-8}" r="5"/><circle cx="${I.TAL[0]-4}" cy="${I.TAL[1]+13}" r="5"/></g><circle cx="${I.TAL[0]}" cy="${I.TAL[1]}" r="4" fill="#ff7ad9" filter="url(#mpGlow)"/>
 <g fill="#e3dccb" stroke="#5a4a3a" stroke-width=".6"><circle cx="${I.CAP[0]}" cy="${I.CAP[1]}" r="9" opacity=".85"/></g>${[0,1,2,3,4,5].map(k=>{const a=k/6*TAU;return`<rect x="${I.CAP[0]+Math.cos(a)*5-1.2}" y="${I.CAP[1]+Math.sin(a)*5-1.2}" width="2.4" height="2.4" fill="#8a7a66"/>`}).join('')}
 <path d="M${I.MONT[0]-7} ${I.MONT[1]+4} l4 -8 l3 4 l3 -7 l4 11" fill="#f3f6fb" stroke="#4a4a4a" stroke-width=".6"/>
 ${INF.map(([id,x,z,n])=>`<g class="rg" tabindex="0" role="button" aria-label="${n}" data-info="${id}"><circle cx="${x}" cy="${z}" r="3.4" fill="#7fd8ff" stroke="#0a0f28" stroke-width="1.2"/><text class="inf" x="${x+6}" y="${z+3.5}">${n}</text></g>`).join('')}
 ${P.map(([id,x,z,n,dx,dy,an,big])=>`<g class="rg" tabindex="0" role="button" aria-label="Ir para ${n}" data-go="${id}"><path d="M${x} ${z-6.4} L${x+5} ${z} L${x} ${z+6.4} L${x-5} ${z}Z" fill="#e2c07a" stroke="#2a1a05" stroke-width="1.3"/><circle cx="${x}" cy="${z}" r="1.6" fill="#2a1a05"/><text class="${big?'big':''}" x="${x+dx}" y="${z+dy}" text-anchor="${an}">${n}</text></g>`).join('')}
 ${comp}${scale}${legend}${cart}
 <rect x="${X0+1}" y="${Y0+1}" width="${VW-2}" height="${VH-2}" fill="none" stroke="#e2c07a" stroke-width="1.2"/><rect x="${X0+3.5}" y="${Y0+3.5}" width="${VW-7}" height="${VH-7}" fill="none" stroke="#e2c07a" stroke-width=".4"/></svg>`}
const GROUPS=[['O mundo',['regiao','ilha']],['Superfície',['arcadia','vila','santuario','ilhotas','talassa']],['Na capital',['conclave','academia','colegio','biblioteca','laminas','giros','elisita','micelio','elevador']],['Interiores',['casa','conclave']],['Érebo',['erebo','camada0','camada1','camada2','camada3','camada4','camada5','camada6']]];
EL.openMap=()=>{MP.el.hidden=false;$('#mpSvg').innerHTML=mapSVG();$('#mpList').innerHTML=GROUPS.map(([g,ids])=>`<h4>${g}</h4><div class="grid">${ids.map(id=>{const d=EL.scenes[id];return`<button class="plc${cur&&cur.id===id?' here':''}" data-go="${id}"><b>${esc(d.title)}</b><span>${esc(d.sub||'')}</span></button>`}).join('')}</div>`).join('');setTimeout(()=>{const b=MP.el.querySelector('.plc');if(b)b.focus()},30)};
MP.el.addEventListener('click',e=>{const t=e.target.closest('[data-go],[data-info],[data-close]');if(!t)return;MP.el.hidden=true;if(t.dataset.go)go(t.dataset.go);else if(t.dataset.info)go('ilha',{then:()=>showInfo(t.dataset.info)})});
MP.el.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList.contains('rg')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
EL.closeTop=()=>{if(!$('#manga').hidden){mgClose();return true}if(!CX.el.hidden){closeCodex();return true}if(!MP.el.hidden){MP.el.hidden=true;return true}return false};
[CX.el,MP.el].forEach(m=>m.addEventListener('click',e=>{if(e.target===m){m.hidden=true}}));
